import * as THREE from 'three';
import { mat, mesh } from '../builders';
import { Attraction } from './Attraction';

/** The ring of lamp posts around the carousel, joined by strings of bulbs. */
export class LampPosts extends Attraction {
  private readonly lamps: THREE.PointLight[] = [];

  constructor() {
    super();
    const poleTops: THREE.Vector3[] = [];
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2, x = Math.sin(a) * 12, z = Math.cos(a) * 12;
      this.group.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 5, 8), mat(0x5a3b6e), x, 2.5, z));
      this.colliders.push({ kind: 'circle', x, z, r: 0.12 });
      poleTops.push(new THREE.Vector3(x, 5, z));
      if (i % 3 === 0) {
        const l = new THREE.PointLight(0xffb45e, 60, 18);
        l.position.set(x, 4.6, z);
        this.lamps.push(l);
        this.group.add(l);
      }
    }
    poleTops.forEach((p, i) => this.hangBulbs(p, poleTops[(i + 1) % poleTops.length], 0.8, 9));
  }

  override setQuality(high: boolean) {
    this.lamps.forEach((l) => { l.visible = high; });
  }
}
