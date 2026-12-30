import * as THREE from 'three';
import { Boy } from '../characters/Boy';
import { Companion } from '../characters/Companion';
import { Girl } from '../characters/Girl';
import { Player } from '../characters/Player';
import { Hud } from '../ui/Hud';
import { Menu } from '../ui/Menu';
import { SpeechBubble } from '../ui/SpeechBubble';
import type { Booth } from '../world/attractions/Booth';
import { World } from '../world/World';
import { AudioPlayer } from './AudioPlayer';
import { CollisionWorld } from './CollisionWorld';
import { Input } from './Input';
import { SettingsStore } from './SettingsStore';
import { TitleScene } from './TitleScene';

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
  private title: TitleScene | null;
  private booth: Booth | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.input = new Input(canvas, this.settings);
    this.world = new World(this.scene, this.collision);
    this.player = new Player(this.collision);
    const boy = new Boy();
    this.boy = new Companion(this.scene, this.collision, boy);
    this.bubble = new SpeechBubble(boy.bubbleAnchor);
    this.title = new TitleScene(this.scene, this.camera, boy, new Girl());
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
    this.menu.onHome = () => { this.goToEntrance(); this.setMenu(false); };
    this.input.onMenu = () => this.setMenu(true);
    this.input.onHeart = () => { this.sendHeart(); };
    this.input.onAction = () => { if (this.booth) this.hud.toast(`${this.booth.name} opens soon!`); };
    this.player.onFootstep = () => this.audio.footstep();
  }

  /** A soft light she carries, so the boy's face is never in the dark. */
  private addLantern() {
    const lantern = new THREE.PointLight('#ffd2a6', 7, 9);
    lantern.position.set(0, 0.5, 0.3);
    this.camera.add(lantern);
    this.scene.add(this.camera);
  }

  private sendHeart() {
    this.boy.heart();
    this.audio.chime();
    this.bubble.say(HEART_LINES[Math.floor(Math.random() * HEART_LINES.length)]);
  }

  private start() {
    this.title?.close();
    this.title = null;
    this.goToEntrance();
    this.bubble.say('Come on, let\'s go! 🎪', 3);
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
    this.menu.open = open;
    this.input.enabled = !open;
    this.input.reset();
    if (open) document.exitPointerLock?.();
    else this.input.lock();
  }

  private setBooth(next: Booth | null) {
    if (next === this.booth) return;
    this.booth?.highlight(false);
    next?.highlight(true);
    this.booth = next;
    this.hud.showBooth(next?.name ?? null);
    if (next) this.bubble.say(`Ooh, ${next.name}!`);
  }

  private resize() {
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.title?.frame();
    this.camera.updateProjectionMatrix();
  }

  private frame(now: number) {
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (this.input.enabled) {
      this.input.update();
      this.player.update(dt, this.input);
      this.boy.update(dt, this.player.position, this.player.yaw, this.player.moving);
      this.setBooth(this.world.boothAt(this.player.position));
    }
    this.world.update(this.timer.getElapsed());
    if (this.title) this.title.update(dt);
    else this.player.applyTo(this.camera);
    this.bubble.update(this.camera);
    this.renderer.render(this.scene, this.camera);
  }
}
