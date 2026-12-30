import * as THREE from 'three';
import { mat, mesh } from '../builders';
import { Fireworks } from './Fireworks';
import { Ride } from './Ride';

const RADIUS = 7.5, HUB = 10, CABINS = 12;
const IDLE_SPEED = 0.12, RIDE_SPEED = 0.24, TOP_STOP = 9, SHOW_GAP = 1.3;
/** With the wheel at angle 0, this cabin is at the bottom. */
const THEIR_CABIN = 9;
const COLORS = [0xd8344f, 0xffd27a, 0x3a7bd5, 0x2fa66a];

/** The Ferris wheel. It stops at the top for the view and fireworks. */
export class FerrisWheel extends Ride {
  private readonly wheel = new THREE.Group();
  private readonly cabins: THREE.Group[] = [];
  private readonly fireworks = new Fireworks();
  private speed = IDLE_SPEED;
  private turned = 0;
  private topTime = 0;
  private showTimer = 0;

  constructor() {
    super({
      name: 'Ferris Wheel', tagline: 'All the way to the top 🎡', greeting: 'Here we go… 💕', action: 'Fireworks!', sound: 'boom',
      center: { x: 23, z: -26 }, boardingDistance: 6, lowRoof: true, mustFinish: true, startLook: -0.55,
    });
    this.machine.rotation.y = -0.72;
    this.wheel.position.y = HUB;
    this.machine.add(this.wheel, this.fireworks.points);
    this.addFrame();
    this.addCabins();
    this.colliders.push({ kind: 'box', ...this.info.center, hw: 4.4, hd: 2.4, rot: -0.72 });
  }

  act() {
    this.fireworks.launch((Math.random() - 0.5) * 26, 15 + Math.random() * 9, 24 + Math.random() * 10);
  }

  protected override prepare() {
    this.wheel.rotation.z = 0;
    this.speed = this.turned = this.topTime = this.showTimer = 0;
  }

  protected isOver() { return this.turned >= Math.PI * 2; }

  protected move(dt: number) {
    const stopped = this.boarded && this.turned >= Math.PI && this.topTime < TOP_STOP;
    if (stopped) this.pauseAtTop(dt);
    const target = stopped ? 0 : this.boarded ? RIDE_SPEED : IDLE_SPEED;
    this.speed = stopped ? 0 : this.speed + (target - this.speed) * Math.min(1, dt * 1.5);
    this.wheel.rotation.z += this.speed * dt;
    this.turned += this.speed * dt;
    this.cabins.forEach((c, i) => { c.rotation.z = -this.wheel.rotation.z + Math.sin(this.clock * 1.3 + i) * 0.03; });
    this.fireworks.update(dt);
  }

  private pauseAtTop(dt: number) {
    if (this.topTime === 0) this.onSay('Look, you can see everything from up here ✨');
    this.topTime += dt;
    this.showTimer -= dt;
    if (this.showTimer > 0) return;
    this.showTimer = SHOW_GAP;
    this.act();
    this.onSound('boom');
  }

  private addFrame() {
    const steel = mat(0xe8e0ff, 0.15), purple = mat(0x8e44ad);
    for (const z of [-1.4, 1.4]) {
      this.wheel.add(mesh(new THREE.TorusGeometry(RADIUS, 0.12, 8, 60), steel, 0, 0, z));
      for (let i = 0; i < CABINS / 2; i++) {
        const spoke = mesh(new THREE.BoxGeometry(RADIUS * 2, 0.1, 0.1), steel, 0, 0, z);
        spoke.rotation.z = ((i + 0.5) / (CABINS / 2)) * Math.PI;
        this.wheel.add(spoke);
      }
      for (const side of [-1, 1]) {
        const leg = mesh(new THREE.CylinderGeometry(0.16, 0.2, 10.8, 8), purple, side * 1.95, HUB / 2, z * 1.45);
        leg.rotation.z = side * 0.37;
        this.machine.add(leg);
      }
    }
    const axle = mesh(new THREE.CylinderGeometry(0.3, 0.3, 4.4, 16), purple, 0, HUB, 0);
    axle.rotation.x = Math.PI / 2;
    this.machine.add(axle);
  }

  private addCabins() {
    for (let i = 0; i < CABINS; i++) {
      const angle = (i / CABINS) * Math.PI * 2, cabin = new THREE.Group(), paint = mat(COLORS[i % COLORS.length], 0.35);
      cabin.position.set(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS, 0);
      cabin.add(
        mesh(new THREE.BoxGeometry(3, 0.1, 1.9), paint, 0, -1.95, 0),
        mesh(new THREE.BoxGeometry(3, 0.6, 0.08), paint, 0, -1.65, 0.91),
        mesh(new THREE.BoxGeometry(3, 0.9, 0.08), paint, 0, -1.5, -0.91),
        mesh(new THREE.BoxGeometry(0.06, 2, 0.06), paint, -1.46, -0.95, -0.91),
        mesh(new THREE.BoxGeometry(0.06, 2, 0.06), paint, 1.46, -0.95, -0.91),
        mesh(new THREE.BoxGeometry(3.2, 0.1, 2), paint, 0, 0.05, 0),
      );
      this.wheel.add(cabin);
      this.cabins.push(cabin);
    }
    this.herSeat.position.set(0.85, -1.5, -0.5);
    this.hisSeat.position.set(-0.85, -1.5, 0.15);
    this.hisSeat.rotation.y = 0.8;
    this.cabins[THEIR_CABIN].add(this.herSeat, this.hisSeat);
  }
}
