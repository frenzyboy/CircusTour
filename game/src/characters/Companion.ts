import { Quaternion, Vector3, type Object3D, type Scene } from 'three';
import type { CollisionWorld, Point } from '../core/CollisionWorld';
import type { Boy } from './Boy';
import { HeartBurst } from './HeartBurst';
import { Prizes } from './Prizes';

const RADIUS = 0.4;
const FOLLOW_DISTANCE = 2.4;
const PERSONAL_SPACE = 1.1;
const MAX_HEAD_TURN = 1.2;
const STAND_AHEAD = 2.5, STAND_ASIDE = 1.1;

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

/** Moves the boy: he retraces her steps, then stands beside her when she stops. */
export class Companion {
  readonly prizes: Prizes;
  private readonly hearts = new HeartBurst();
  private trail: Point[] = [];
  private beside: Point | null = null;
  private idle = 0;
  private readonly toHer = new Vector3();
  private readonly turn = new Quaternion();

  constructor(scene: Scene, private readonly collision: CollisionWorld, private readonly boy: Boy) {
    boy.bubbleAnchor.add(this.hearts.group);
    scene.add(boy.root);
    this.prizes = new Prizes(boy);
  }

  get position() { return this.boy.root.position; }

  place(p: Point, facing: number) {
    this.boy.stand(p.x, p.z, facing);
    this.prizes.lowRoof = false;
    this.trail = [];
    this.beside = null;
    this.idle = 0;
  }

  heart() { this.hearts.play(); }

  /** He stands where he is, cheering or not. */
  watch(dt: number, cheering: boolean) {
    this.boy.cheering = cheering;
    this.animate(dt, 0);
    if (cheering) this.boy.happy = true;
  }

  /** Keeps him on a ride's seat, turned toward her. */
  sitOn(seat: Object3D, her: Vector3, pose: 'chair' | 'saddle', dt: number) {
    const { root } = this.boy;
    seat.getWorldPosition(root.position);
    seat.getWorldQuaternion(root.quaternion);
    this.toHer.copy(her).sub(root.position).applyQuaternion(this.turn.copy(root.quaternion).invert());
    this.boy.sitting = pose;
    this.boy.headTurn = Math.max(-MAX_HEAD_TURN, Math.min(MAX_HEAD_TURN, Math.atan2(this.toHer.x, this.toHer.z)));
    this.animate(dt, 0);
  }

  update(dt: number, player: Point, yaw: number, playerMoving: boolean) {
    const me = this.position;
    const last = this.trail[this.trail.length - 1];
    if (!last || dist(last, player) > 0.4) this.trail.push({ x: player.x, z: player.z });
    if (this.trail.length > 400) this.trail.shift();

    if (playerMoving) {
      this.idle = 0;
      this.beside = null;
    } else {
      this.idle += dt;
      if (this.idle > 0.4 && !this.beside && dist(me, player) < FOLLOW_DISTANCE + 0.4) this.beside = this.findSpot(player, yaw);
    }

    let target: Point | null = null, stop = 0.08;
    if (this.beside) {
      target = this.beside;
    } else if (dist(me, player) > FOLLOW_DISTANCE) {
      // Cut corners: head for the newest footprint he can walk straight to.
      let i = this.trail.length - 1;
      while (i > 0 && !this.collision.pathClear(me, this.trail[i], RADIUS - 0.05)) i--;
      this.trail.splice(0, i);
      target = this.trail[0];
      if (dist(me, target) < 0.3 && this.trail.length > 1) { this.trail.shift(); target = this.trail[0]; }
      stop = 0.05;
    }

    let speed = 0, face: number | null = null;
    if (target) {
      const d = dist(me, target);
      if (d > stop) {
        const gap = dist(me, player);
        speed = this.beside ? 2.4 : Math.min(8.5, 2.5 + (gap - FOLLOW_DISTANCE) * 3);
        const step = Math.min(d, speed * dt);
        const dx = (target.x - me.x) / d, dz = (target.z - me.z) / d;
        me.x += dx * step;
        me.z += dz * step;
        face = Math.atan2(dx, dz);
      }
    }
    // He gives way when she walks into him.
    const near = dist(me, player);
    if (near < PERSONAL_SPACE) {
      const nx = near > 1e-4 ? (me.x - player.x) / near : 1, nz = near > 1e-4 ? (me.z - player.z) / near : 0;
      me.x += nx * Math.min(PERSONAL_SPACE - near, 6 * dt);
      me.z += nz * Math.min(PERSONAL_SPACE - near, 6 * dt);
    }
    this.collision.resolve(me, RADIUS);

    if (face === null || this.hearts.active) face = Math.atan2(player.x - me.x, player.z - me.z);
    const turn = Math.atan2(Math.sin(face - this.boy.root.rotation.y), Math.cos(face - this.boy.root.rotation.y));
    this.boy.root.rotation.y += turn * Math.min(1, dt * 9);
    this.animate(dt, speed);
  }

  private animate(dt: number, speed: number) {
    this.boy.waving = this.boy.happy = this.hearts.active;
    this.boy.update(dt, speed);
    this.hearts.update(dt);
  }

  /** A free spot in front of her and to one side, so she can see him. */
  private findSpot(player: Point, yaw: number): Point {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const me = { x: this.position.x, z: this.position.z };
    const mySide = (me.x - player.x) * rx + (me.z - player.z) * rz >= 0 ? 1 : -1;
    for (const side of [mySide, -mySide]) {
      const spot = { x: player.x + fx * STAND_AHEAD + rx * side * STAND_ASIDE, z: player.z + fz * STAND_AHEAD + rz * side * STAND_ASIDE };
      const hip = { x: player.x + rx * side * STAND_ASIDE, z: player.z + rz * side * STAND_ASIDE };
      if (this.collision.pathClear(player, spot, RADIUS) && this.collision.pathClear(me, spot, RADIUS)) return spot;
      if (this.collision.pathClear(me, hip, RADIUS)) return hip;
    }
    return me;
  }
}
