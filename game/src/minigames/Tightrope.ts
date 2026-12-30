import * as THREE from 'three';
import { Girl } from '../characters/Girl';
import { mat, mesh } from '../world/builders';
import { MiniGame, type MiniGameInfo } from './MiniGame';

const ROPE_Y = 1.42, START_Z = -1.05, END_Z = 0.7, WALK_SPEED = 0.34, STEP = 0.29;
const TOPPLE = 4.5, PUSH = 1.3, DAMPING = 0.6, STEADY = 0.3, FALL = 0.75, FALL_TIME = 1;
const DOLL_SCALE = 0.34, STEP_POINTS = 10, END_POINTS = 60;

/** Keep a tiny acrobat upright. She always tips over; each tap pushes her back the other way. */
export class Tightrope extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'Tightrope', tagline: 'Don\'t look down! 🤸', hint: 'Tap to push her back upright, not too much!', action: 'Balance!',
    goals: [300, 900, 1700], prize: 'heart',
  };
  private readonly doll = new Girl();
  private readonly pivot = new THREE.Group();
  private lean = 0.05;
  private leanSpeed = 0;
  private walked = 0;
  private falling = 0;
  private time = 0;

  constructor() {
    super();
    this.doll.root.scale.setScalar(DOLL_SCALE);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8).rotateZ(Math.PI / 2), mat(0xffd27a, 0.5));
    pole.position.set(0, 0.36, 0.17);
    this.doll.carrying = true;
    this.pivot.add(this.doll.root, pole);
    this.group.add(this.pivot);
    this.addRope();
    this.putAtStart();
  }

  update(dt: number) {
    this.time += dt;
    if (this.falling > 0) this.fall(dt);
    else if (this.playing) this.walk(dt);
    this.doll.update(dt, this.playing && this.falling <= 0 ? WALK_SPEED * 3 : 0);
    this.pivot.rotation.z = -this.lean;
  }

  act() {
    if (!this.playing || this.falling > 0) return;
    this.leanSpeed -= Math.sign(this.lean) * PUSH;
    this.onSound('swish');
  }

  protected override reset() { this.putAtStart(); }

  private walk(dt: number) {
    const wind = Math.sin(this.time * 1.7) * 0.35 + Math.sin(this.time * 2.9) * 0.25;
    this.leanSpeed += (this.lean * TOPPLE + wind - this.leanSpeed * DAMPING) * dt;
    this.lean += this.leanSpeed * dt;
    if (Math.abs(this.lean) > FALL) {
      this.falling = FALL_TIME;
      this.miss();
      this.onSound('thud');
      this.onNote('Whoops! 🙈', this.dollPosition());
      return;
    }
    const before = Math.floor(this.walked / STEP);
    this.walked += WALK_SPEED * dt;
    this.pivot.position.z = START_Z + this.walked;
    if (Math.floor(this.walked / STEP) !== before && Math.abs(this.lean) < STEADY) this.hit(STEP_POINTS, this.dollPosition());
    if (this.pivot.position.z < END_Z) return;
    this.hit(END_POINTS, this.dollPosition());
    this.onSound('chime');
    this.putAtStart();
  }

  private fall(dt: number) {
    this.falling -= dt;
    this.lean += Math.sign(this.lean) * dt * 2;
    this.pivot.position.y -= dt * 1.2;
    if (this.falling <= 0) this.putAtStart();
  }

  private putAtStart() {
    this.lean = Math.random() < 0.5 ? 0.06 : -0.06;
    this.leanSpeed = this.walked = this.falling = 0;
    this.pivot.position.set(0, ROPE_Y, START_Z);
  }

  private dollPosition() {
    return this.group.localToWorld(this.pivot.position.clone().add(new THREE.Vector3(0, 0.9, 0)));
  }

  private addRope() {
    const rope = mesh(new THREE.CylinderGeometry(0.02, 0.02, END_Z - START_Z + 0.4, 8).rotateX(Math.PI / 2), mat(0xfff4dc, 0.4), 0, ROPE_Y - 0.02, (START_Z + END_Z) / 2);
    this.group.add(rope);
    for (const z of [START_Z - 0.15, END_Z + 0.15]) {
      this.group.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.25), mat(0xe63950, 0.3), 0, ROPE_Y - 0.05, z));
      for (const side of [-1, 1]) this.group.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, ROPE_Y - 0.05, 8), mat(0xffd27a, 0.3), 0.2 * side, (ROPE_Y - 0.05) / 2, z));
    }
  }
}
