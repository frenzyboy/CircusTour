import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, mesh, stripes } from '../builders';
import { Ride } from './Ride';

const DURATION = 32, IDLE_SPEED = 0.3, RIDE_SPEED = 0.55, BOOST = 0.5, MAX_BOOST = 1;
const PAIRS = 7, OUTER = 3.6, INNER = 1.9, INNER_LEAD = 0.45;
const HORSE_HEIGHT = 1.4, HOP_TIME = 0.8;
const COATS = [0xffffff, 0xf4b6c2, 0xb6d7f4, 0xf4e2b6];

interface Horse { group: THREE.Group; phase: number }

/** The carousel in the middle. They ride two horses side by side. */
export class Carousel extends Ride {
  override readonly pose = 'saddle';
  private readonly horses: Horse[] = [];
  private speed = IDLE_SPEED;
  private boost = 0;
  private hop = 0;

  constructor() {
    super({
      name: 'Carousel', tagline: 'Pick a horse, any horse 🎠', greeting: 'Race you! 🐴', action: 'Giddy up!', sound: 'chime',
      center: { x: 0, z: 0 }, boardingDistance: 7.6, startLook: 0.45,
    });
    this.addPlatform();
    this.addHorses();
    this.colliders.push({ kind: 'circle', x: 0, z: 0, r: 4.8 });
  }

  act() {
    this.boost = Math.min(MAX_BOOST, this.boost + BOOST);
    this.hop = HOP_TIME;
  }

  protected override prepare() { this.boost = this.hop = 0; }

  protected isOver() { return this.clock > DURATION; }

  protected move(dt: number) {
    this.boost = Math.max(0, this.boost - dt * 0.3);
    this.hop = Math.max(0, this.hop - dt);
    const target = this.boarded ? RIDE_SPEED + this.boost : IDLE_SPEED;
    this.speed += (target - this.speed) * Math.min(1, dt * 2);
    this.machine.rotation.y += this.speed * dt;
    const leap = Math.sin((this.hop / HOP_TIME) * Math.PI) * 0.35;
    this.horses.forEach(({ group, phase }, i) => {
      group.position.y = HORSE_HEIGHT + Math.sin(this.clock * 2 + phase) * 0.2 + (i < 2 ? leap : 0);
    });
  }

  private addPlatform() {
    const roof = new THREE.MeshLambertMaterial({ map: stripes('#ffd27a', '#8e44ad', 8), emissive: 0x302010, side: THREE.DoubleSide });
    this.machine.add(
      mesh(new THREE.CylinderGeometry(4.5, 4.7, 0.4, 40), mat(0xd8344f), 0, 0.2, 0),
      mesh(new THREE.CylinderGeometry(0.8, 0.8, 4, 20), mat(0xffd27a, 0.2), 0, 2.2, 0),
      mesh(new THREE.ConeGeometry(5, 1.7, 40, 1, true), roof, 0, 5, 0),
    );
  }

  /** The first pair of horses is theirs. */
  private addHorses() {
    const body = this.horseGeometry();
    for (let i = 0; i < PAIRS; i++) {
      const angle = (i / PAIRS) * Math.PI * 2;
      this.addHorse(body, angle, OUTER, i * 2);
      this.addHorse(body, angle + INNER_LEAD, INNER, i * 2 + 1);
    }
    this.horses[0].group.add(this.herSeat);
    this.horses[1].group.add(this.hisSeat);
    for (const seat of [this.herSeat, this.hisSeat]) {
      seat.position.y = 0.3;
      seat.rotation.y = Math.PI / 2;
    }
  }

  private addHorse(body: THREE.BufferGeometry, angle: number, radius: number, index: number) {
    const arm = new THREE.Group(), horse = new THREE.Group();
    arm.rotation.y = angle;
    horse.position.z = radius;
    horse.add(mesh(body, mat(COATS[index % COATS.length])), mesh(new THREE.BoxGeometry(0.45, 0.1, 0.42), mat(0xd8344f), 0, 0.27, 0));
    arm.add(horse, mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.8, 6), mat(0xffd27a), -0.35, 2.3, radius));
    this.machine.add(arm);
    this.horses.push({ group: horse, phase: index * 2.1 });
  }

  /** One merged shape per horse keeps phones fast. */
  private horseGeometry() {
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0) =>
      new THREE.BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z);
    const legs = [[-0.42, -0.1], [-0.42, 0.1], [0.42, -0.1], [0.42, 0.1]].map(([x, z]) => box(0.1, 0.5, 0.1, x, -0.42, z));
    return mergeGeometries([box(1.1, 0.45, 0.35, 0, 0, 0), box(0.28, 0.75, 0.24, 0.55, 0.38, 0, -0.4), box(0.5, 0.24, 0.22, 0.83, 0.7, 0), ...legs]);
  }
}
