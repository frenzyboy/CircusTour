import { Raycaster, Vector2, Vector3 } from 'three';
import { PRIZES } from '../characters/Prizes';
import type { GameHit, MiniGame } from '../minigames/MiniGame';
import type { HighScores } from '../core/HighScores';
import type { ResultCard } from '../ui/ResultCard';
import type { Booth } from '../world/attractions/Booth';
import { Session, type Stage } from './Session';

const HER_PLACE = new Vector3(0, 0, 4.2), HIS_PLACE = new Vector3(1.75, 0, 1.95);
const LOOK_RANGE = 0.55, WALK_FOV = 70, GAME_FOV = 50, MIN_HALF_WIDTH = 0.5;
const CHEER_TIME = 1.1, CHEERS: Record<number, string[]> = {
  3: ['Nice shot! 👏', 'You got it!'],
  6: ['You\'re on fire! 🔥', 'Wow, so good! 😍'],
  12: ['Unstoppable!! 💥'],
};
const ENDINGS = [['We\'ll get it next time! 💕'], ['Good job! 🥰'], ['That was amazing! 😍'], ['You\'re the best!! 🏆']];
const CENTER = new Vector2(0, 0);

/** Plays a booth's mini game: walking up, playing, the result card, and going back. */
export class MiniGameSession extends Session {
  private booth: Booth | null = null;
  private game: MiniGame | null = null;
  private showingResult = false;
  private stars = 0;
  private cheer = 0;
  private readonly ray = new Raycaster();

  constructor(stage: Stage, private readonly scores: HighScores, private readonly result: ResultCard) {
    super(stage);
    result.onAgain = () => { this.closeResult(); this.startRound(); };
    result.onDone = () => { this.closeResult(); void this.collectPrize(); };
  }

  get active() { return this.game !== null; }

  async open(booth: Booth, game: MiniGame) {
    if (this.busy || this.game) return;
    await this.behindCard(game.info.name, game.info.tagline, () => {
      this.booth = booth;
      this.game = game;
      this.takePlaces(booth);
      this.stage.camera.add(game.held);
      this.stage.hud.showControls({ name: game.info.name, action: game.info.action, leave: 'Leave' });
      this.startRound();
    });
    this.say(['You can do it! 💪', 'I\'m cheering for you! 📣']);
  }

  act(point: Vector2 = CENTER) {
    if (!this.game || this.busy || this.showingResult) return;
    this.ray.setFromCamera(point, this.stage.camera);
    this.game.act(this.ray.ray);
  }

  update(dt: number) {
    const { game } = this, { player, boy, input, camera, hud } = this.stage;
    if (!game) return;
    player.look(input);
    player.applyTo(camera);
    this.fitCamera();
    this.cheer = Math.max(0, this.cheer - dt);
    boy.watch(dt, this.cheer > 0);
    if (this.busy) return;
    game.tick(dt);
    hud.showScore(game.score, Math.ceil(game.timeLeft), game.multiplier);
    if (game.timeLeft <= 0 && !this.showingResult) this.finish(game);
  }

  async leave() {
    if (!this.game || this.busy) return;
    await this.behindCard('See you soon!', 'We can try again 🎪', () => this.stepAway());
  }

  private async collectPrize() {
    const { game } = this;
    if (!game || this.busy) return;
    const { emoji } = PRIZES[game.info.prize];
    await this.behindCard(`You won! ${emoji}`, 'I\'ll carry it for you 💕', () => {
      this.stepAway();
      this.stage.boy.prizes.add(game.info.prize);
      this.onDone(this.stars);
    });
  }

  cancel() {
    if (this.game) this.stepAway();
  }

  private startRound() {
    const { game } = this;
    if (!game) return;
    game.onHit = (hit) => this.celebrate(hit);
    game.onNote = (text, position) => this.stage.hud.pop(text, position.clone().project(this.stage.camera));
    game.onSound = (sound) => this.stage.audio.play(sound);
    game.begin();
    this.stage.hud.toast(game.info.hint, 3500);
  }

  private takePlaces(booth: Booth) {
    const { player, boy } = this.stage, yaw = booth.group.rotation.y;
    const hers = booth.group.localToWorld(HER_PLACE.clone()), his = booth.group.localToWorld(HIS_PLACE.clone());
    player.place(hers.x, hers.z, yaw);
    player.limitLook(LOOK_RANGE);
    boy.place(his, yaw - 0.35);
  }

  /** Zooms in on the booth, but keeps its full width in view on narrow screens. */
  private fitCamera() {
    const { camera } = this.stage;
    const needed = (Math.atan(Math.tan(MIN_HALF_WIDTH) / camera.aspect) * 360) / Math.PI;
    const fov = Math.min(95, Math.max(GAME_FOV, needed));
    if (Math.abs(camera.fov - fov) < 0.01) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  private celebrate({ points, position, streak }: GameHit) {
    const { hud, camera } = this.stage;
    hud.pop(`+${points}`, position.clone().project(camera));
    if (!CHEERS[streak]) return;
    this.cheer = CHEER_TIME;
    this.say(CHEERS[streak]);
  }

  private finish(game: MiniGame) {
    const { input } = this.stage, stars = game.info.goals.filter((goal) => game.score >= goal).length;
    this.showingResult = true;
    this.stars = stars;
    this.cheer = stars ? Infinity : 0;
    game.end();
    const isBest = this.scores.submit(game.info.name, game.score);
    this.result.show({ score: game.score, stars, best: this.scores.get(game.info.name), isBest, prize: PRIZES[game.info.prize] });
    this.say(ENDINGS[stars], 4);
    this.stage.audio.play(stars ? 'chime' : 'whoosh');
    // Turn input off first: releasing the mouse would otherwise open the menu.
    input.enabled = false;
    input.reset();
    document.exitPointerLock?.();
  }

  private closeResult() {
    this.showingResult = false;
    this.cheer = 0;
    this.result.hide();
    this.stage.input.enabled = true;
    this.stage.input.lock();
  }

  private stepAway() {
    const { booth, game } = this, { player, boy, camera, hud } = this.stage;
    if (!booth || !game) return;
    game.end();
    camera.remove(game.held);
    camera.fov = WALK_FOV;
    camera.updateProjectionMatrix();
    hud.showControls(null);
    this.booth = this.game = null;
    this.cheer = 0;
    const yaw = booth.group.rotation.y, { x, z } = booth.spot.position;
    player.limitLook(null);
    player.place(x, z, yaw);
    boy.place({ x: x + Math.cos(yaw) * 1.4, z: z - Math.sin(yaw) * 1.4 }, yaw);
  }
}
