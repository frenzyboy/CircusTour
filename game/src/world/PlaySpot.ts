import * as THREE from 'three';
import type { Point } from '../core/CollisionWorld';

const RADIUS = 2.4;

/** A glowing circle on the ground. Standing in it lets her play a booth or board a ride. */
export class PlaySpot {
  readonly mesh: THREE.Mesh;
  private readonly glow = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.35, side: THREE.DoubleSide });

  constructor(readonly position: Point) {
    this.mesh = new THREE.Mesh(new THREE.RingGeometry(RADIUS - 0.18, RADIUS, 40).rotateX(-Math.PI / 2), this.glow);
    this.mesh.position.set(position.x, 0.05, position.z);
  }

  contains(p: Point) {
    return Math.hypot(this.position.x - p.x, this.position.z - p.z) < RADIUS;
  }

  highlight(on: boolean) {
    this.glow.opacity = on ? 1 : 0.35;
  }
}
