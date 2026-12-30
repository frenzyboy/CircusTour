import * as THREE from 'three';
import { mat, mesh } from '../world/builders';
import { MiniGame, type MiniGameInfo } from './MiniGame';

const TOWER_Z = -0.6, BOTTOM = 1.15, TOP = 2.55, GAUGE_WIDTH = 2.6;
const RISE_TIME = 0.3, FALL_TIME = 0.35, SWING_TIME = 0.25;
const START_SPEED = 2.4, SPEED_UP = 0.12, MAX_SPEED = 5;
const GOOD = 0.5, BELL = 0.9;

/** Swing the hammer when the needle is in the middle of the bar, and ring the bell. */
export class HighStriker extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'High Striker', tagline: 'Show your muscles! 💪', hint: 'Swing when the needle is in the green', action: 'Swing!',
    goals: [400, 1300, 2600], prize: 'medal',
  };
  private readonly puck = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 20).rotateX(Math.PI / 2), mat(0xffffff, 0.5), 0, BOTTOM, TOWER_Z + 0.12);
  private readonly bell = mesh(new THREE.SphereGeometry(0.17, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffc93c, 0.5), 0, TOP + 0.08, TOWER_Z + 0.08);
  private readonly needle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  private readonly hammer = this.buildHammer();
  private phase = 0;
  private speed = START_SPEED;
  private power = 0;
  private strike = Infinity;
  private landed = true;

  constructor() {
    super();
    this.group.add(
      mesh(new THREE.BoxGeometry(0.6, TOP - 0.95, 0.1), mat(0x3a7bd5, 0.3), 0, (TOP + 0.95) / 2, TOWER_Z),
      mesh(new THREE.BoxGeometry(0.08, TOP - 1.05, 0.04), mat(0x1b1430), 0, (TOP + 1.05) / 2, TOWER_Z + 0.06),
      this.puck, this.bell, this.needle,
    );
    this.addMarks();
    this.addGauge();
    this.held.add(this.hammer);
  }

  update(dt: number) {
    if (this.landed) this.phase += dt * this.speed;
    this.needle.position.set((Math.sin(this.phase) * GAUGE_WIDTH) / 2, 1.2, 1.27);
    this.strike += dt;
    this.hammer.rotation.x = this.strike < SWING_TIME ? -Math.sin((this.strike / SWING_TIME) * Math.PI) * 1.1 : 0;
    this.bell.rotation.z = this.power >= BELL && !this.landed ? Math.sin(this.strike * 50) * 0.2 : 0;
    this.movePuck();
  }

  act() {
    if (!this.playing || !this.landed) return;
    this.power = 1 - Math.abs(Math.sin(this.phase));
    this.strike = 0;
    this.landed = false;
    this.onSound('thud');
    this.award(this.power);
  }

  protected override reset() {
    this.speed = START_SPEED;
    this.landed = true;
  }

  private award(power: number) {
    const position = this.group.localToWorld(new THREE.Vector3(0, BOTTOM + (TOP - BOTTOM) * power, TOWER_Z));
    if (power < GOOD) { this.miss(); this.onNote('Too soft!', position); return; }
    this.hit(power >= BELL ? 100 : Math.round(power * power * 10) * 5, position);
    if (power >= BELL) this.onSound('chime');
    this.speed = Math.min(MAX_SPEED, this.speed + SPEED_UP);
  }

  private movePuck() {
    const { strike } = this;
    if (this.landed) { this.puck.position.y = BOTTOM; return; }
    const rising = Math.min(1, strike / RISE_TIME), falling = Math.max(0, (strike - RISE_TIME) / FALL_TIME);
    const height = this.power * (1 - (1 - rising) ** 2) * (1 - Math.min(1, falling) ** 2);
    this.puck.position.y = BOTTOM + (TOP - BOTTOM) * height;
    if (falling >= 1) this.landed = true;
  }

  private addMarks() {
    for (let i = 0; i < 5; i++) {
      const y = BOTTOM + ((i + 0.5) / 5) * (TOP - BOTTOM);
      for (const side of [-1, 1]) this.group.add(mesh(new THREE.BoxGeometry(0.14, 0.05, 0.02), mat([0xff6b6b, 0xffa94d, 0xffd43b, 0xa9e34b, 0x51cf66][i], 0.5), 0.18 * side, y, TOWER_Z + 0.06));
    }
  }

  /** Red at the ends, green in the middle. */
  private addGauge() {
    const zones: [number, number][] = [[1, 0xe63950], [0.5, 0xffc93c], [0.12, 0x51cf66]];
    zones.forEach(([width, color], i) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(GAUGE_WIDTH * width, 0.2, 0.04), mat(color, 0.55));
      strip.position.set(0, 1.2, 1.2 + i * 0.012);
      this.group.add(strip);
    });
  }

  private buildHammer() {
    const hammer = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 18).rotateZ(Math.PI / 2), mat(0xe63950, 0.35));
    head.position.y = 0.36;
    hammer.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.7, 10), mat(0xb5713c, 0.3)), head);
    hammer.position.set(0.5, -0.32, -0.9);
    return hammer;
  }
}
