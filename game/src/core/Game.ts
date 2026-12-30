import * as THREE from 'three';
import { Boy } from '../characters/Boy';
import { Companion } from '../characters/Companion';
import { Girl } from '../characters/Girl';
import { Player } from '../characters/Player';
import { Hud } from '../ui/Hud';
import { Menu } from '../ui/Menu';
import { ResultCard } from '../ui/ResultCard';
import { SpeechBubble } from '../ui/SpeechBubble';
import { Transition } from '../ui/Transition';
import type { Booth } from '../world/attractions/Booth';
import { Ride } from '../world/rides/Ride';
import { World } from '../world/World';
import { AudioPlayer } from './AudioPlayer';
import { CollisionWorld } from './CollisionWorld';
import { HighScores } from './HighScores';
import { Input } from './Input';
import { SettingsStore } from './SettingsStore';
import { MiniGameSession } from '../sessions/MiniGameSession';
import { RideSession } from '../sessions/RideSession';
import type { Session } from '../sessions/Session';
import type { CoupleScene } from '../scenes/CoupleScene';
import { EndingScene } from '../scenes/EndingScene';
import { TitleScene } from '../scenes/TitleScene';
import { Tour } from '../tour/Tour';
import { EndingCard } from '../ui/EndingCard';
import { LetterCard } from '../ui/LetterCard';

const HEART_LINES = ['Best date ever! 💕', 'I like you 🥰', 'You look so cute tonight', 'Aww, for me? 💗'];

/** Creates every part of the game, connects them, and runs the frame loop. */
export class Game {
  private readonly settings = new SettingsStore();
  private readonly audio = new AudioPlayer(this.settings);
  private readonly hud = new Hud(this.settings);
  private readonly menu = new Menu(this.settings);
  private readonly collision = new CollisionWorld();
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(70, 1, 0.1, 250);
  private readonly timer = new THREE.Timer();
  private readonly renderer: THREE.WebGLRenderer;
  private readonly input: Input;
  private readonly world: World;
  private readonly player: Player;
  private readonly boy: Companion;
  private readonly bubble: SpeechBubble;
  private readonly tour: Tour<Booth | Ride>;
  private readonly body = new Boy();
  private readonly girl = new Girl();
  private readonly endingCard = new EndingCard();
  private readonly letterCard = new LetterCard();
  private readonly transition = new Transition();
  /** The opening or ending shot, while one is showing. */
  private shot: CoupleScene | null;
  private readonly rides: RideSession;
  private readonly games: MiniGameSession;
  private paused = false;
  private activity: Booth | Ride | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.input = new Input(canvas, this.settings);
    this.world = new World(this.scene, this.collision);
    this.player = new Player(this.collision);
    this.tour = new Tour(this.world.route);
    this.boy = new Companion(this.scene, this.collision, this.body);
    this.bubble = new SpeechBubble(this.body.bubbleAnchor);
    this.shot = new TitleScene(this.scene, this.camera, this.body, this.girl);
    this.showCarriedPrizes();
    const { player, hud, bubble, audio, input, camera } = this;
    const stage = { player, boy: this.boy, hud, bubble, audio, input, camera, transition: this.transition };
    this.rides = new RideSession(stage);
    this.games = new MiniGameSession(stage, new HighScores(), new ResultCard());
    this.addLantern();
    this.connect();
  }

  run() {
    this.timer.connect(document);
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  private connect() {
    this.settings.watch(() => {
      const high = this.settings.current.graphics === 'high';
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 2 : 1.25));
      this.world.setQuality(high);
      this.resize();
    });
    addEventListener('resize', () => this.resize());

    this.hud.onStart = () => this.start();
    this.menu.onResume = () => this.setMenu(false);
    this.menu.onRestart = () => { this.session?.cancel(); this.restart(); this.setMenu(false); };
    this.endingCard.onAgain = () => void this.replay();
    this.endingCard.onLetter = () => this.letterCard.show();
    this.rides.onDone = this.games.onDone = (stars) => this.advance(stars);
    this.input.onMenu = () => this.setMenu(true);
    this.input.onHeart = () => { this.sendHeart(); };
    this.input.onAction = (point) => this.act(point);
    this.input.onTap = (point) => this.session?.act(point);
    this.input.onLeave = () => void this.session?.leave();
    this.player.onFootstep = () => this.audio.footstep();
  }

  /** A soft light she carries, so the boy's face is never in the dark. */
  private addLantern() {
    const lantern = new THREE.PointLight('#ffd2a6', 2.6, 9, 1);
    lantern.position.set(0, 0.5, 0.3);
    this.camera.add(lantern);
    this.scene.add(this.camera);
  }

  /** The ride or mini game going on now, if any. */
  private get session(): Session | null {
    return [this.rides, this.games].find((s) => s.active || s.busy) ?? null;
  }

  private act(point?: THREE.Vector2) {
    const { activity } = this;
    if (this.session) { this.session.act(point); return; }
    if (!activity) return;
    if (activity instanceof Ride) void this.rides.board(activity);
    else void this.games.open(activity, activity.game);
    this.setActivity(null);
  }

  /** Opens the current stop when she stands at it; otherwise shows the way. */
  private guide() {
    const { current, number, stops } = this.tour, { position, yaw } = this.player;
    if (!current) return;
    this.setActivity(current.spot.contains(position) ? current : null);
    if (this.activity) return;
    const { x, z } = current.spot.position;
    const turn = Math.atan2(position.x - x, position.z - z) - yaw, side = Math.atan2(Math.sin(turn), Math.cos(turn));
    const arrow = Math.abs(side) < 0.4 ? '⬆️' : Math.abs(side) > 2.4 ? '⬇️' : side > 0 ? '⬅️' : '➡️';
    this.hud.showNext(current.name, number, stops.length, arrow);
  }

  /** A stop is done: on to the next one, or to the ending. */
  private advance(stars: number) {
    this.tour.complete(stars);
    const { current } = this.tour;
    if (current) this.bubble.say(`Next: ${current.name}! ${this.tour.isLast(current) ? 'Our last stop 🎡' : 'Follow the light ✨'}`, 5);
    else this.showEnding();
  }

  private showEnding() {
    const games = this.tour.stops.filter((stop) => !(stop instanceof Ride));
    this.setActivity(null);
    this.hud.visible = false;
    this.input.enabled = false;
    this.input.reset();
    document.exitPointerLock?.();
    this.boy.place({ x: 0, z: 0 }, 0);
    const ending = new EndingScene(this.scene, this.camera, this.body, this.girl);
    ending.onFirework = () => this.audio.play('boom');
    this.shot = ending;
    this.endingCard.show(games.flatMap((stop) => (stop instanceof Ride ? [] : [stop.game.info.prize])), this.tour.totalStars, games.length * 3);
    this.bubble.say('These are all for you 💕', 6);
  }

  /** From the ending back to a fresh tour. */
  private async replay() {
    this.input.lock();
    await this.transition.play('Once more!', 'The circus is still open 🎪', () => {
      this.endingCard.hide();
      this.shot?.close();
      this.shot = null;
      this.hud.visible = true;
      this.restart();
      this.input.enabled = true;
    });
  }

  private restart() {
    this.setActivity(null);
    this.tour.restart();
    this.boy.prizes.clear();
    this.goToEntrance();
  }

  /** After a reload, he still carries what they won before. */
  private showCarriedPrizes() {
    for (const stop of this.tour.visited) if (!(stop instanceof Ride)) this.boy.prizes.add(stop.game.info.prize);
  }

  private sendHeart() {
    this.boy.heart();
    this.audio.chime();
    this.bubble.say(HEART_LINES[Math.floor(Math.random() * HEART_LINES.length)]);
  }

  private start() {
    this.shot?.close();
    this.shot = null;
    this.goToEntrance();
    this.bubble.say(this.tour.number > 1 ? 'Welcome back! 💕' : 'Come on, let\'s go! 🎪', 3);
    this.audio.start();
    this.setMenu(false);
    if (!this.settings.touchMode || !document.documentElement.requestFullscreen) return;
    // Android can go full screen and lock landscape; iPhones ignore both.
    document.documentElement.requestFullscreen()
      .then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
      .catch(() => {});
  }

  private goToEntrance() {
    this.player.place(0, 25, 0);
    this.boy.place({ x: 1.1, z: 22.5 }, 0);
  }

  private setMenu(open: boolean) {
    if (this.session?.busy) return;
    this.menu.open = this.paused = open;
    this.input.enabled = !open;
    this.input.reset();
    if (open) document.exitPointerLock?.();
    else this.input.lock();
  }

  private setActivity(next: Booth | Ride | null) {
    if (next === this.activity) return;
    this.activity?.spot.highlight(false);
    next?.spot.highlight(true);
    this.activity = next;
    if (!next) { this.hud.showActivity(null); return; }
    const isRide = next instanceof Ride, { name } = next;
    this.hud.showActivity(name, isRide ? 'Ride' : 'Play');
    this.bubble.say(isRide ? `Let's ride the ${name}! 💕` : `Ooh, ${name}!`);
  }

  private resize() {
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.shot?.frame();
    this.camera.updateProjectionMatrix();
  }

  private frame(now: number) {
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (this.shot) {
      this.world.update(dt);
      this.shot.update(dt);
    } else if (!this.paused) {
      this.play(dt);
    }
    this.bubble.update(this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  /** One step of the game itself. Skipped while the menu is open, so rides wait too. */
  private play(dt: number) {
    this.input.update();
    this.world.update(dt);
    const { session } = this;
    if (session?.active) {
      session.update(dt);
      return;
    }
    if (!session) {
      this.player.update(dt, this.input);
      this.guide();
    }
    this.boy.update(dt, this.player.position, this.player.yaw, !session && this.player.moving);
    this.player.applyTo(this.camera);
  }
}
