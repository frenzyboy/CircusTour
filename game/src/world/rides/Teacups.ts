import * as THREE from 'three';
import { mat, mesh } from '../builders';
import { Ride } from './Ride';

const DURATION = 30, CUPS = 6, CUP_DISTANCE = 4, SEAT_DISTANCE = 0.85;
const IDLE_TURN = 0.2, RIDE_TURN = 0.45, IDLE_SPIN = 0.4, PUSH = 0.8, MAX_SPIN = 3;
const COLORS = [0xff9ebb, 0x9ed8ff, 0xffe08a, 0xb8f0b0, 0xd9b8ff, 0xffb98a];

/** Spinning teacups. They share a cup, and each tap spins it faster. */
export class Teacups extends Ride {
  private readonly cups: THREE.Group[] = [];
  private turn = IDLE_TURN;
  private spin = IDLE_SPIN;

  constructor() {
    super({
      name: 'Teacups', tagline: 'Hold on to your hat ☕', greeting: 'Spin it! Spin it! 😆', action: 'Spin!', sound: 'whoosh',
      center: { x: -21.5, z: -24 }, boardingDistance: 8.8, startLook: 0,
    });
    this.machine.add(mesh(new THREE.CylinderGeometry(6, 6.2, 0.3, 48), mat(0xb0578d), 0, 0.15, 0));
    this.addTeapot();
    this.addCups();
    this.colliders.push({ kind: 'circle', ...this.info.center, r: 6.3 });
  }

  act() { this.spin = Math.min(MAX_SPIN, this.spin + PUSH); }

  protected override prepare() { this.spin = IDLE_SPIN; }

  protected isOver() { return this.clock > DURATION; }

  protected move(dt: number) {
    this.turn += ((this.boarded ? RIDE_TURN : IDLE_TURN) - this.turn) * Math.min(1, dt * 2);
    this.spin += (IDLE_SPIN - this.spin) * Math.min(1, dt * 0.35);
    this.machine.rotation.y += this.turn * dt;
    this.cups.forEach((cup, i) => { cup.rotation.y += (i === 0 ? this.spin : IDLE_SPIN * (i % 2 ? -1 : 1)) * dt; });
  }

  private addTeapot() {
    const china = mat(0xfff4dc, 0.1), pink = mat(0xe63950, 0.15);
    const spout = mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.4, 12), china, 1.35, 1.7, 0);
    spout.rotation.z = -0.8;
    this.machine.add(
      mesh(new THREE.SphereGeometry(1.15, 24, 18).scale(1, 0.85, 1), china, 0, 1.25, 0), spout,
      mesh(new THREE.TorusGeometry(0.5, 0.1, 10, 24), china, -1.25, 1.35, 0),
      mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.15, 20), pink, 0, 2.2, 0),
      mesh(new THREE.SphereGeometry(0.16, 12, 10), pink, 0, 2.4, 0),
    );
  }

  /** The first cup is theirs. */
  private addCups() {
    const profile = [[0.7, 0.1], [0.95, 0.15], [1.3, 0.5], [1.5, 1.05], [1.42, 1.05], [1.22, 0.55], [0.01, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
    const bowl = new THREE.LatheGeometry(profile, 36), handle = new THREE.TorusGeometry(0.32, 0.08, 8, 20);
    for (let i = 0; i < CUPS; i++) {
      const cup = new THREE.Group(), angle = (i / CUPS) * Math.PI * 2;
      const china = new THREE.MeshLambertMaterial({ color: COLORS[i], side: THREE.DoubleSide });
      cup.position.set(Math.sin(angle) * CUP_DISTANCE, 0.3, Math.cos(angle) * CUP_DISTANCE);
      cup.add(mesh(bowl, china), mesh(handle, china, 1.6, 0.65, 0), mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 20), mat(0xffd27a), 0, 0.95, 0),
        mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), mat(0xffd27a), 0, 0.72, 0));
      this.machine.add(cup);
      this.cups.push(cup);
    }
    this.herSeat.position.set(0, 0.7, -SEAT_DISTANCE);
    this.hisSeat.position.set(0, 0.7, SEAT_DISTANCE);
    this.hisSeat.rotation.y = Math.PI;
    this.cups[0].add(this.herSeat, this.hisSeat);
  }
}
