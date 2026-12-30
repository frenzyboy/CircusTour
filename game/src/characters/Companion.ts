import * as THREE from 'three';
import type { CollisionWorld, Point } from '../core/CollisionWorld';

const RADIUS = 0.35;
const FOLLOW_DISTANCE = 2.2;

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

function limb(color: number, w: number, len: number, x: number, y: number, tip: number) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const material = new THREE.MeshLambertMaterial({ color });
  const part = new THREE.Mesh(new THREE.CapsuleGeometry(w, len, 4, 8), material);
  part.position.y = -len / 2;
  const end = new THREE.Mesh(new THREE.SphereGeometry(w * 1.25, 10, 8), new THREE.MeshLambertMaterial({ color: tip }));
  end.position.set(0, -len - w * 0.5, w * 0.4);
  part.castShadow = end.castShadow = true;
  pivot.add(part, end);
  return pivot;
}

function heartTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ff5c7a';
  g.beginPath();
  g.moveTo(32, 56);
  g.bezierCurveTo(-8, 28, 10, 2, 32, 20);
  g.bezierCurveTo(54, 2, 72, 28, 32, 56);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The boy. He retraces her steps, then stands beside her when she stops. */
export class Companion {
  readonly group = new THREE.Group();
  private body = new THREE.Group();
  private legs: THREE.Group[];
  private arms: THREE.Group[];
  private hearts: THREE.Sprite[] = [];
  private trail: Point[] = [];
  private beside: Point | null = null;
  private idle = 0;
  private stride = 0;
  private swing = 0;
  private wave = 0;

  constructor(scene: THREE.Scene, private collision: CollisionWorld) {
    const skin = 0xf2c19c, m = (color: number) => new THREE.MeshLambertMaterial({ color });
    const add = (geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
      const o = new THREE.Mesh(geo, m(color));
      o.position.set(x, y, z);
      o.castShadow = true;
      this.body.add(o);
    };
    add(new THREE.CapsuleGeometry(0.24, 0.42, 6, 14), 0x3a6fc4, 0, 1.12, 0);
    add(new THREE.CylinderGeometry(0.09, 0.1, 0.15, 10), skin, 0, 1.52, 0);
    add(new THREE.SphereGeometry(0.21, 20, 16), skin, 0, 1.72, 0);
    add(new THREE.SphereGeometry(0.225, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52).rotateX(-0.35), 0x3a2418, 0, 1.75, -0.015);
    for (const s of [-1, 1]) {
      add(new THREE.SphereGeometry(0.027, 8, 8), 0x20140f, s * 0.075, 1.735, 0.193);
      add(new THREE.SphereGeometry(0.03, 8, 8).scale(1, 0.6, 0.5), 0xf09a90, s * 0.125, 1.67, 0.165);
    }
    add(new THREE.TorusGeometry(0.05, 0.011, 6, 12, Math.PI).rotateZ(Math.PI), 0x8c3a36, 0, 1.665, 0.198);
    this.legs = [-1, 1].map((s) => limb(0x2b2d42, 0.1, 0.62, s * 0.12, 0.82, 0xf5f5f5));
    this.arms = [-1, 1].map((s) => limb(0x3a6fc4, 0.07, 0.46, s * 0.31, 1.36, skin));
    this.body.add(...this.legs, ...this.arms);
    this.group.add(this.body);

    const map = heartTexture();
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
      s.visible = false;
      this.hearts.push(s);
      this.group.add(s);
    }
    scene.add(this.group);
  }

  get position() { return this.group.position; }

  place(p: Point, facing: number) {
    this.group.position.set(p.x, 0, p.z);
    this.group.rotation.y = facing;
    this.trail = [];
    this.beside = null;
    this.idle = 0;
  }

  heart() { this.wave = 2.2; }

  update(dt: number, player: Point, yaw: number, playerMoving: boolean) {
    const me = this.group.position;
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
    if (near < 0.9) {
      const nx = near > 1e-4 ? (me.x - player.x) / near : 1, nz = near > 1e-4 ? (me.z - player.z) / near : 0;
      me.x += nx * Math.min(0.9 - near, 6 * dt);
      me.z += nz * Math.min(0.9 - near, 6 * dt);
    }
    this.collision.resolve(me, RADIUS);

    if (face === null || this.wave > 0) face = Math.atan2(player.x - me.x, player.z - me.z);
    const turn = Math.atan2(Math.sin(face - this.group.rotation.y), Math.cos(face - this.group.rotation.y));
    this.group.rotation.y += turn * Math.min(1, dt * 9);
    this.animate(dt, speed);
  }

  /** A free spot in front of her and to one side, so she can see him. */
  private findSpot(player: Point, yaw: number): Point {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const me = { x: this.group.position.x, z: this.group.position.z };
    const mySide = (me.x - player.x) * rx + (me.z - player.z) * rz >= 0 ? 1 : -1;
    for (const side of [mySide, -mySide]) {
      const spot = { x: player.x + fx * 1.7 + rx * side * 1.2, z: player.z + fz * 1.7 + rz * side * 1.2 };
      const hip = { x: player.x + rx * side * 1.2, z: player.z + rz * side * 1.2 };
      if (this.collision.pathClear(player, spot, RADIUS) && this.collision.pathClear(me, spot, RADIUS)) return spot;
      if (this.collision.pathClear(me, hip, RADIUS)) return hip;
    }
    return me;
  }

  private animate(dt: number, speed: number) {
    this.swing += ((speed > 0 ? Math.min(0.85, 0.3 + speed * 0.08) : 0) - this.swing) * Math.min(1, dt * 10);
    this.stride += dt * (4 + speed * 1.5);
    const s = Math.sin(this.stride) * this.swing;
    this.legs[0].rotation.x = s;
    this.legs[1].rotation.x = -s;
    this.arms[0].rotation.set(-s, 0, -0.1);
    this.arms[1].rotation.set(s, 0, 0.1);
    this.body.position.y = Math.abs(Math.cos(this.stride)) * this.swing * 0.06;

    this.wave = Math.max(0, this.wave - dt);
    if (this.wave > 0) this.arms[1].rotation.set(0, 0, 2.6 + Math.sin(this.wave * 12) * 0.3);
    this.hearts.forEach((h, i) => {
      const t = 2.2 - this.wave - i * 0.2;
      h.visible = this.wave > 0 && t > 0 && t < 1.2;
      if (!h.visible) return;
      h.position.set(Math.sin(i * 2.4 + t * 3) * 0.3, 2 + t * 0.7, 0);
      h.scale.setScalar(0.16 + t * 0.08);
      h.material.opacity = 1 - t / 1.2;
    });
  }
}
