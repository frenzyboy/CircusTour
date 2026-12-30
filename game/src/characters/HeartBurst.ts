import * as THREE from 'three';
import { heartGeometry } from './parts';

const COUNT = 7, DURATION = 2.2, LIFE = 1.3, DELAY = 0.14;

/** Hearts that float up from a character's head. */
export class HeartBurst {
  readonly group = new THREE.Group();
  private readonly hearts: THREE.Mesh[] = [];
  private age = DURATION;

  constructor() {
    const geo = heartGeometry();
    const material = new THREE.MeshStandardMaterial({ color: '#ff4f81', emissive: '#ff2d6f', emissiveIntensity: 0.65, roughness: 0.35 });
    for (let i = 0; i < COUNT; i++) {
      const heart = new THREE.Mesh(geo, material);
      heart.visible = false;
      this.hearts.push(heart);
      this.group.add(heart);
    }
  }

  get active() { return this.age < DURATION; }

  play() { this.age = 0; }

  update(dt: number) {
    this.age += dt;
    this.hearts.forEach((heart, i) => {
      const t = (this.age - i * DELAY) / LIFE;
      heart.visible = t > 0 && t < 1;
      if (!heart.visible) return;
      heart.position.set(Math.sin(i * 2.4 + t * 3) * 0.7, 0.1 + t * 0.9, 0.2);
      heart.rotation.y = Math.sin(t * 6 + i) * 0.6;
      heart.scale.setScalar(Math.sin(t * Math.PI) * 0.2 + 0.001);
    });
  }
}
