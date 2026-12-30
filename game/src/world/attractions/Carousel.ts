import * as THREE from 'three';
import { mat, mesh, stripes } from '../builders';
import { Attraction } from './Attraction';

/** The turning carousel in the middle of the fairground. */
export class Carousel extends Attraction {
  private readonly horses: THREE.Group[] = [];

  constructor() {
    super();
    const roof = new THREE.MeshLambertMaterial({ map: stripes('#ffd27a', '#8e44ad', 8), emissive: 0x302010 });
    this.group.add(
      mesh(new THREE.CylinderGeometry(4, 4.2, 0.4, 40), mat(0xd8344f), 0, 0.2, 0),
      mesh(new THREE.CylinderGeometry(0.8, 0.8, 3.6, 20), mat(0xffd27a, 0.2), 0, 2.1, 0),
      mesh(new THREE.ConeGeometry(4.5, 1.6, 40), roof, 0, 4.6, 0),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, arm = new THREE.Group(), h = new THREE.Group();
      const coat = mat([0xffffff, 0xf4b6c2, 0xb6d7f4, 0xf4e2b6][i % 4]);
      arm.rotation.y = a;
      h.position.set(0, 1.4, 3);
      const neck = mesh(new THREE.BoxGeometry(0.28, 0.75, 0.24), coat, 0.5, 0.38, 0);
      neck.rotation.z = -0.4;
      h.add(mesh(new THREE.BoxGeometry(1.1, 0.45, 0.35), coat), neck, mesh(new THREE.BoxGeometry(0.5, 0.24, 0.22), coat, 0.78, 0.7, 0),
        mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), mat(0xd8344f), 0, 0.27, 0));
      for (const [lx, lz] of [[-0.42, -0.1], [-0.42, 0.1], [0.42, -0.1], [0.42, 0.1]]) h.add(mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), coat, lx, -0.42, lz));
      arm.add(h, mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6), mat(0xffd27a), 0, 2.2, 3));
      this.group.add(arm);
      this.horses.push(h);
    }
    this.colliders.push({ kind: 'circle', x: 0, z: 0, r: 4.3 });
  }

  override update(time: number) {
    this.group.rotation.y = time * 0.35;
    this.horses.forEach((h, i) => { h.position.y = 1.4 + Math.sin(time * 2 + i * 2.1) * 0.25; });
  }
}
