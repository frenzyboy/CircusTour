import * as THREE from 'three';
import { mat } from '../world/builders';
import { MiniGame, type MiniGameInfo } from './MiniGame';
import { Toss } from './Toss';

const CENTER = new THREE.Vector3(0, 1.8, -0.9), RADIUS = 0.72, STICK_RADIUS = 0.56;
const AIM_ANGLE = -Math.PI / 2, COOLDOWN = 0.32, KNIVES_PER_WHEEL = 9;
const CLOWN_WIDTH = 0.33, APPLE_WIDTH = 0.2, KNIFE_WIDTH = 0.13;
const HAND = new THREE.Vector3(0.3, 1.2, 3.3);

interface Item { kind: 'clown' | 'apple' | 'knife'; angle: number; object: THREE.Object3D }

/** Stick toy knives in a spinning wheel. Apples are a bonus; the clowns must not be hit. */
export class KnifeThrowing extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'Knife Throwing', tagline: 'Steady hands! 🎯', hint: 'Hit the apples 🍎 · Miss the clowns 🤡', action: 'Throw!',
    goals: [300, 800, 1400], prize: 'hat',
  };
  private readonly wheel = new THREE.Group();
  private readonly knife = new Toss(this.buildKnife(), 0.05, 0.14);
  private items: Item[] = [];
  private stuck = 0;
  private time = 0;
  private direction = 1;
  private cooldown = 0;

  constructor() {
    super();
    this.wheel.position.copy(CENTER);
    this.addWheel();
    this.group.add(this.wheel, this.knife.object);
    this.newWheel();
  }

  update(dt: number) {
    this.time += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.wheel.rotation.z += this.direction * (1.5 + Math.sin(this.time * 0.9) * 0.8) * dt;
    this.knife.update(dt);
  }

  act() {
    if (!this.playing || this.cooldown > 0) return;
    this.cooldown = COOLDOWN;
    this.onSound('swish');
    const to = new THREE.Vector3(CENTER.x, CENTER.y - STICK_RADIUS, CENTER.z + 0.1);
    this.knife.throw(HAND, to, () => this.land(to));
  }

  protected override reset() { this.newWheel(); }

  private land(at: THREE.Vector3) {
    this.knife.cancel();
    if (!this.playing) return;
    const angle = AIM_ANGLE - this.wheel.rotation.z, position = this.group.localToWorld(at.clone());
    if (this.itemAt('clown', angle, CLOWN_WIDTH) || this.itemAt('knife', angle, KNIFE_WIDTH)) {
      this.miss();
      this.onSound('thud');
      this.onNote('Oops! 🤡', position);
      return;
    }
    const apple = this.itemAt('apple', angle, APPLE_WIDTH);
    if (apple) {
      apple.object.removeFromParent();
      this.items = this.items.filter((item) => item !== apple);
    }
    this.addItem('knife', angle);
    this.hit(apple ? 50 : 15, position);
    this.onSound(apple ? 'ding' : 'pop');
    if (++this.stuck >= KNIVES_PER_WHEEL) this.newWheel();
  }

  private itemAt(kind: Item['kind'], angle: number, width: number) {
    return this.items.find((item) => item.kind === kind && Math.abs(Math.atan2(Math.sin(item.angle - angle), Math.cos(item.angle - angle))) < width);
  }

  /** Clears the wheel, places new clowns and apples, and spins the other way. */
  private newWheel() {
    this.items.forEach((item) => item.object.removeFromParent());
    this.items = [];
    this.stuck = 0;
    this.direction *= -1;
    const start = Math.random() * Math.PI * 2;
    ['clown', 'apple', 'apple', 'clown', 'apple'].forEach((kind, i) => this.addItem(kind as Item['kind'], start + (i / 5) * Math.PI * 2));
  }

  private addItem(kind: Item['kind'], angle: number) {
    const object = kind === 'clown' ? this.buildClown() : kind === 'apple' ? this.buildApple() : this.buildKnife();
    object.position.set(Math.cos(angle) * STICK_RADIUS, Math.sin(angle) * STICK_RADIUS, kind === 'knife' ? 0.2 : 0.1);
    object.rotation.z = angle - Math.PI / 2;
    this.wheel.add(object);
    this.items.push({ kind, angle, object });
  }

  private addWheel() {
    const disc = (r: number, color: number, z: number) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 40).rotateX(Math.PI / 2), mat(color, 0.3));
      m.position.z = z;
      this.wheel.add(m);
    };
    disc(RADIUS, 0xffd27a, 0);
    disc(RADIUS - 0.05, 0xe63950, 0.015);
    disc(0.36, 0xfff4dc, 0.03);
    disc(0.16, 0xe63950, 0.045);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    arrow.position.set(CENTER.x, CENTER.y - RADIUS - 0.1, CENTER.z + 0.1);
    this.group.add(arrow);
  }

  private buildClown() {
    const clown = new THREE.Group(), ball = (r: number, color: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color, 0.35));
      m.position.set(x, y, z);
      clown.add(m);
    };
    ball(0.13, 0xffe6d5, 0, 0, 0);
    ball(0.04, 0xff2f4d, 0, -0.01, 0.13);
    for (const side of [-1, 1]) {
      ball(0.075, 0x3fa0ea, 0.13 * side, 0.06, -0.01);
      ball(0.018, 0x1b1418, 0.05 * side, 0.04, 0.12);
    }
    return clown;
  }

  private buildApple() {
    const apple = new THREE.Group();
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6).scale(1.5, 0.5, 1), mat(0x4caf50, 0.4));
    leaf.position.set(0.03, 0.1, 0);
    apple.add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mat(0x7ed957, 0.45)), leaf);
    return apple;
  }

  private buildKnife() {
    const knife = new THREE.Group(), handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 10).rotateX(Math.PI / 2), mat(0x3a7bd5, 0.4));
    handle.position.z = 0.1;
    knife.add(handle, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.2).translate(0, 0, -0.1), mat(0xe8ecf4, 0.4)));
    return knife;
  }
}
