import * as THREE from 'three';
import { WORLD_RADIUS } from '../../core/CollisionWorld';
import { mat, mesh } from '../builders';
import { Attraction } from './Attraction';

/** Grass, paths, the fence, and the trees beyond it. */
export class Grounds extends Attraction {
  constructor() {
    super();
    this.addPaths();
    this.addFence();
    this.addTrees();
  }

  private addPaths() {
    const grass = mesh(new THREE.CircleGeometry(90, 48).rotateX(-Math.PI / 2), mat(0x3b6b45));
    const path = mesh(new THREE.RingGeometry(6, 17, 64).rotateX(-Math.PI / 2), mat(0xc49a6c), 0, 0.02);
    const entry = mesh(new THREE.PlaneGeometry(6, 25).rotateX(-Math.PI / 2), mat(0xc49a6c), 0, 0.015, 27);
    for (const m of [grass, path, entry]) { m.castShadow = false; this.group.add(m); }
  }

  private addFence() {
    const posts = 48;
    const fence = new THREE.InstancedMesh(new THREE.BoxGeometry(5.4, 1.1, 0.15), mat(0xffffff), posts);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < posts; i++) {
      const a = (i / posts) * Math.PI * 2;
      dummy.position.set(Math.sin(a) * (WORLD_RADIUS + 0.4), 0.55, Math.cos(a) * (WORLD_RADIUS + 0.4));
      dummy.rotation.y = a;
      dummy.updateMatrix();
      fence.setMatrixAt(i, dummy.matrix);
      fence.setColorAt(i, new THREE.Color(i % 2 ? 0xd8344f : 0xfff0d8));
    }
    fence.computeBoundingSphere();
    this.group.add(fence);
  }

  private addTrees() {
    const dummy = new THREE.Object3D();
    const leaves = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 7, 7), mat(0x1f4a38), 60);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r = 47 + Math.random() * 14;
      dummy.position.set(Math.sin(a) * r, 3.2, Math.cos(a) * r);
      dummy.scale.setScalar(0.8 + Math.random() * 0.7);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.computeBoundingSphere();
    this.group.add(leaves);
  }
}
