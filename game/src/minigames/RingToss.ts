import * as THREE from 'three';
import { mat, mesh } from '../world/builders';
import { MiniGame, type MiniGameInfo } from './MiniGame';
import { Toss } from './Toss';

const PER_ROW = 5, SPACING = 0.8, SWEEP = 1.9, REACH = 0.19, STAY = 0.6, COOLDOWN = 0.45, RINGS = 4;
const START_SPEED = 1.3, SPEED_UP = 0.02;
const ROWS = [{ z: 0, y: 1.02 }, { z: -0.8, y: 1.42 }];
const HAND = new THREE.Vector3(0.35, 1.2, 3.3);
const GREEN = 0x3fae74, GOLD = 0xffc93c;

interface Ring { toss: Toss; stay: number }

/** A ring sweeps over the bottles; toss it when it is right above one. */
export class RingToss extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'Ring Toss', tagline: 'Easy as… oh 💍', hint: 'Toss when the arrow is over a bottle · Gold 80', action: 'Toss!',
    goals: [300, 900, 1800], prize: 'flowers',
  };
  private readonly bottles: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>[] = [];
  private readonly rings: Ring[] = [];
  private readonly marker = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  private golden = 0;
  private row = 0;
  private phase = 0;
  private speed = START_SPEED;
  private cooldown = 0;
  private nextRing = 0;

  constructor() {
    super();
    this.addBottles();
    this.group.add(this.marker);
    for (let i = 0; i < RINGS; i++) {
      const toss = new Toss(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 26).rotateX(Math.PI / 2), mat(0xe63950, 0.45)), 0.7, 0.4);
      this.rings.push({ toss, stay: 0 });
      this.group.add(toss.object);
    }
    this.makeGolden(2);
  }

  update(dt: number) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.phase += dt * this.speed;
    const { y, z } = ROWS[this.row];
    this.marker.position.set(Math.sin(this.phase) * SWEEP, y + 0.85 + Math.sin(this.phase * 5) * 0.03, z);
    for (const ring of this.rings) {
      ring.toss.update(dt);
      if (ring.toss.flying || ring.stay <= 0) continue;
      ring.stay -= dt;
      if (ring.stay <= 0) ring.toss.cancel();
    }
  }

  act() {
    if (!this.playing || this.cooldown > 0) return;
    this.cooldown = COOLDOWN;
    const { x } = this.marker.position, { y, z } = ROWS[this.row], first = this.row * PER_ROW;
    const column = Math.round(x / SPACING) + 2, onBottle = Math.abs(x - this.columnX(column)) < REACH && column >= 0 && column < PER_ROW;
    const to = new THREE.Vector3(onBottle ? this.columnX(column) : x, y + (onBottle ? 0.36 : 0.03), z);
    const ring = this.rings[this.nextRing];
    this.nextRing = (this.nextRing + 1) % RINGS;
    ring.stay = STAY;
    this.onSound('swish');
    ring.toss.throw(HAND, to, () => this.land(onBottle ? first + column : null, to));
    this.row = 1 - this.row;
    this.speed += SPEED_UP;
  }

  protected override reset() { this.speed = START_SPEED; }

  private land(bottle: number | null, at: THREE.Vector3) {
    if (!this.playing) return;
    if (bottle === null) { this.miss(); this.onSound('thud'); return; }
    this.hit(bottle === this.golden ? 80 : 30, this.group.localToWorld(at.clone()));
    this.onSound('ding');
    if (bottle === this.golden) this.makeGolden(Math.floor(Math.random() * this.bottles.length));
  }

  private columnX(column: number) { return (column - 2) * SPACING; }

  private makeGolden(index: number) {
    this.golden = index;
    this.bottles.forEach(({ material }, i) => {
      material.color.set(i === index ? GOLD : GREEN);
      material.emissive.set(i === index ? GOLD : GREEN);
    });
  }

  private addBottles() {
    const outline = [[0, 0], [0.12, 0], [0.12, 0.26], [0.045, 0.4], [0.045, 0.54], [0.06, 0.56], [0, 0.56]].map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.LatheGeometry(outline, 18);
    for (const { y, z } of ROWS) {
      this.group.add(mesh(new THREE.BoxGeometry(4.4, y - 0.02, 0.5), mat(0x8a5a34, 0.15), 0, (y - 0.02) / 2, z));
      for (let c = 0; c < PER_ROW; c++) {
        const bottle = new THREE.Mesh(shape, mat(GREEN, 0.3));
        bottle.position.set(this.columnX(c), y, z);
        this.bottles.push(bottle);
        this.group.add(bottle);
      }
    }
  }
}
