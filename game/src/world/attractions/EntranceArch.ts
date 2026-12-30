import * as THREE from 'three';
import { mat, mesh, sign } from '../builders';
import { Attraction } from './Attraction';

/** The arch behind the starting point. */
export class EntranceArch extends Attraction {
  constructor() {
    super();
    for (const x of [-3.4, 3.4]) {
      this.group.add(mesh(new THREE.CylinderGeometry(0.3, 0.35, 6, 12), mat(0xd8344f), x, 3, 32));
      this.colliders.push({ kind: 'circle', x, z: 32, r: 0.4 });
    }
    for (const s of [1, -1]) {
      const arch = sign('Circus Tour', 7.4);
      arch.position.set(0, 5.9, 32 + s * 0.05);
      if (s < 0) arch.rotation.y = Math.PI;
      this.group.add(arch);
    }
  }
}
