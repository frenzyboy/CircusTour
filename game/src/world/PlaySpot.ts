import * as THREE from 'three';
import type { Point } from '../core/CollisionWorld';

const RADIUS = 2.4, BEAM_HEIGHT = 14, ARROW_HEIGHT = 3.4;

/** A glowing circle on the ground, with a beam and arrow to find it from afar. Only an open spot is shown. */
export class PlaySpot {
  readonly group = new THREE.Group();
  private readonly glow = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  private readonly beam = new THREE.MeshBasicMaterial({ color: 0xff8fb0, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  private readonly marker = new THREE.Group();
  private readonly arrow: THREE.Mesh;
  private time = 0;

  constructor(readonly position: Point) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(RADIUS - 0.18, RADIUS, 40).rotateX(-Math.PI / 2), this.glow);
    ring.position.y = 0.05;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, BEAM_HEIGHT, 24, 1, true), this.beam);
    beam.position.y = BEAM_HEIGHT / 2;
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xff5c86 }));
    this.marker.add(beam, this.arrow);
    this.group.add(ring, this.marker);
    this.group.position.set(position.x, 0, position.z);
  }

  set open(open: boolean) { this.group.visible = open; }

  contains(p: Point) {
    return Math.hypot(this.position.x - p.x, this.position.z - p.z) < RADIUS;
  }

  /** The beam and arrow step aside once she is standing in the circle. */
  highlight(on: boolean) {
    this.glow.opacity = on ? 1 : 0.6;
    this.marker.visible = !on;
  }

  update(dt: number) {
    this.time += dt;
    this.arrow.position.y = ARROW_HEIGHT + Math.sin(this.time * 3) * 0.3;
    this.arrow.rotation.y = this.time * 1.5;
  }
}
