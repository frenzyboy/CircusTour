import * as THREE from 'three';
import { mat, mesh } from '../builders';
import { Attraction } from './Attraction';

/** The Ferris wheel, where the date will end. */
export class FerrisWheel extends Attraction {
  private readonly wheel = new THREE.Group();
  private readonly cabins: THREE.Group[] = [];

  constructor() {
    super();
    this.group.position.set(23, 0, -26);
    this.group.rotation.y = -0.7;
    this.wheel.position.y = 9;
    const steel = mat(0xe8e0ff, 0.15);
    for (const z of [-0.8, 0.8]) {
      this.wheel.add(mesh(new THREE.TorusGeometry(7.5, 0.12, 8, 60), steel, 0, 0, z));
      for (let i = 0; i < 6; i++) {
        const spoke = mesh(new THREE.BoxGeometry(15, 0.1, 0.1), steel, 0, 0, z);
        spoke.rotation.z = (i / 6) * Math.PI;
        this.wheel.add(spoke);
      }
      for (const s of [-1, 1]) {
        const leg = mesh(new THREE.CylinderGeometry(0.16, 0.2, 9.6, 8), mat(0x8e44ad), s * 1.7, 4.5, z * 1.7);
        leg.rotation.z = s * 0.37;
        this.group.add(leg);
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, c = new THREE.Group();
      c.position.set(Math.cos(a) * 7.5, Math.sin(a) * 7.5, 0);
      c.add(mesh(new THREE.BoxGeometry(1.1, 0.7, 1.2), mat([0xd8344f, 0xffd27a, 0x3a7bd5, 0x2fa66a][i % 4], 0.35), 0, -0.8, 0));
      this.wheel.add(c);
      this.cabins.push(c);
    }
    this.group.add(this.wheel);
    this.colliders.push({ kind: 'box', x: 23, z: -26, hw: 4.2, hd: 2, rot: -0.7 });
  }

  override update(time: number) {
    this.wheel.rotation.z = time * 0.12;
    this.cabins.forEach((c) => { c.rotation.z = -this.wheel.rotation.z; });
  }
}
