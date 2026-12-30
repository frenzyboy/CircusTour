import * as THREE from 'three';
import { glowTexture } from '../../core/glowTexture';

const BURSTS = 6, SPARKS = 110, LIFE = 1.8, GRAVITY = 2.2, SPEED = 5.5;
const COLORS = ['#ff6b95', '#ffd27a', '#8ad4ff', '#a8ff9e', '#d9a8ff'].map((c) => new THREE.Color(c));

/** Fireworks over the fairground. All sparks are drawn in one call. */
export class Fireworks {
  readonly points: THREE.Points;
  private readonly positions = new Float32Array(BURSTS * SPARKS * 3);
  private readonly colors = new Float32Array(BURSTS * SPARKS * 3);
  private readonly velocities = new Float32Array(BURSTS * SPARKS * 3);
  private readonly ages = new Array<number>(BURSTS).fill(LIFE);
  private readonly tints = new Array<THREE.Color>(BURSTS).fill(COLORS[0]);
  private next = 0;

  constructor() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    const material = new THREE.PointsMaterial({ size: 1.1, map: glowTexture(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.points = new THREE.Points(geo, material);
    this.points.frustumCulled = false;
    this.points.visible = false;
  }

  launch(x: number, y: number, z: number) {
    const burst = this.next;
    this.next = (this.next + 1) % BURSTS;
    this.ages[burst] = 0;
    this.tints[burst] = COLORS[Math.floor(Math.random() * COLORS.length)];
    const v = new THREE.Vector3();
    for (let i = 0; i < SPARKS; i++) {
      const at = (burst * SPARKS + i) * 3;
      v.randomDirection().multiplyScalar(SPEED * (0.7 + Math.random() * 0.3)).toArray(this.velocities, at);
      this.positions.set([x, y, z], at);
    }
  }

  update(dt: number) {
    this.points.visible = this.ages.some((age) => age < LIFE);
    if (!this.points.visible) return;
    for (let b = 0; b < BURSTS; b++) {
      this.ages[b] += dt;
      const glow = Math.max(0, 1 - this.ages[b] / LIFE), { r, g, b: blue } = this.tints[b];
      for (let at = b * SPARKS * 3; at < (b + 1) * SPARKS * 3; at += 3) {
        this.velocities[at + 1] -= GRAVITY * dt;
        for (let axis = 0; axis < 3; axis++) this.positions[at + axis] += this.velocities[at + axis] * dt;
        this.colors.set([r * glow, g * glow, blue * glow], at);
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}
