import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heartGeometry } from '../characters/parts';
import { mat } from '../world/builders';

export type TargetKind = 'duck' | 'star' | 'heart';

const POINTS: Record<TargetKind, number> = { duck: 10, star: 25, heart: 50 };
/** Slightly larger than they look, to be kind to thumbs. */
const HIT_RADIUS: Record<TargetKind, number> = { duck: 0.27, star: 0.23, heart: 0.22 };
const DOWN_TIME = 1.6, FLIP_SPEED = 12;

/** Something to shoot. It flips down when hit and comes back up a moment later. */
export class Target {
  readonly group = new THREE.Group();
  readonly points: number;
  readonly radius: number;
  private down = 0;

  constructor(kind: TargetKind) {
    this.points = POINTS[kind];
    this.radius = HIT_RADIUS[kind];
    this.group.add(...Target.build(kind));
  }

  get standing() { return this.down === 0 && this.group.scale.x > 0.6; }

  knockDown() { this.down = DOWN_TIME; }

  raise() { this.down = 0; }

  update(dt: number) {
    this.down = Math.max(0, this.down - dt);
    const tilt = this.down > 0 ? -Math.PI / 2 : 0;
    this.group.rotation.x += (tilt - this.group.rotation.x) * Math.min(1, dt * FLIP_SPEED);
  }

  private static build(kind: TargetKind): THREE.Mesh[] {
    if (kind === 'heart') return [new THREE.Mesh(heartGeometry().scale(0.34, 0.34, 0.25), mat(0xff4f81, 0.6))];
    if (kind === 'star') return [new THREE.Mesh(Target.starGeometry(), mat(0xffd23f, 0.6))];
    const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z);
    const body = mergeGeometries([ball(0.2, 0, -0.03, 0, 1.15, 0.8, 0.7), ball(0.13, 0.13, 0.17, 0), ball(0.08, -0.22, 0.05, 0, 1.2, 0.7, 0.7)]);
    const eyes = mergeGeometries([ball(0.022, 0.17, 0.2, 0.115), ball(0.022, 0.17, 0.2, -0.115)]);
    return [
      new THREE.Mesh(body, mat(0xffd94a, 0.4)),
      new THREE.Mesh(ball(0.06, 0.27, 0.15, 0, 1.3, 0.5, 0.9), mat(0xff8a2a, 0.4)),
      new THREE.Mesh(eyes, mat(0x1b1418)),
    ];
  }

  private static starGeometry() {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.09 : 0.2, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }).center();
  }
}
