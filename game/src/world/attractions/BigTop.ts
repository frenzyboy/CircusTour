import * as THREE from 'three';
import { mat, mesh, sign, stripes } from '../builders';
import { Attraction } from './Attraction';

/** The main circus tent. */
export class BigTop extends Attraction {
  constructor() {
    super();
    const tent = new THREE.Group();
    tent.position.set(0, 0, -28);
    const canvasMat = new THREE.MeshLambertMaterial({ map: stripes('#d8344f', '#fff4dc', 12), emissive: 0x40101c, side: THREE.DoubleSide });
    tent.add(
      mesh(new THREE.CylinderGeometry(9, 9, 5, 48, 1, true), canvasMat, 0, 2.5, 0),
      mesh(new THREE.ConeGeometry(10, 6.5, 48, 1, true), canvasMat, 0, 8.2, 0),
      mesh(new THREE.BoxGeometry(3.4, 3.6, 0.3), mat(0x2a1145), 0, 1.8, 8.95),
      mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), mat(0xffd27a), 0, 12.4, 0),
      mesh(new THREE.BoxGeometry(1.4, 0.7, 0.05), mat(0xffd27a, 0.5), 0.7, 13.2, 0),
    );
    const top = sign('The Big Top', 5.5);
    top.position.set(0, 4.3, 9.2);
    tent.add(top);
    this.group.add(tent);
    this.colliders.push({ kind: 'circle', x: 0, z: -28, r: 9.2 });
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      this.bulbs.push(new THREE.Vector3(Math.sin(a) * 10, 4.95, -28 + Math.cos(a) * 10));
    }
  }
}
