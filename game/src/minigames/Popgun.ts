import * as THREE from 'three';
import { mat } from '../world/builders';

const RECOIL_TIME = 0.18, CORK_SPEED = 32;
const REST = new THREE.Vector3(0.34, -0.3, -0.85);

/** A toy cork gun held in front of the camera. */
export class Popgun {
  readonly group = new THREE.Group();
  /** Add to the booth; the cork flies in world coordinates. */
  readonly cork: THREE.Mesh;
  private recoil = 0;
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private flight = 1;

  constructor() {
    const wood = mat(0xb5713c, 0.25), red = mat(0xe63950, 0.3), gold = mat(0xffd27a, 0.35);
    const add = (geo: THREE.BufferGeometry, material: THREE.Material, y: number, z: number, tilt = 0) => {
      const m = new THREE.Mesh(geo, material);
      m.position.set(0, y, z);
      m.rotation.x = tilt;
      this.group.add(m);
    };
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 14), red, 0.03, -0.2, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 14), gold, 0.03, -0.49, Math.PI / 2);
    add(new THREE.BoxGeometry(0.06, 0.09, 0.42), wood, -0.03, 0.06);
    add(new THREE.BoxGeometry(0.055, 0.2, 0.09), wood, -0.13, 0.18, -0.35);
    this.group.position.copy(REST);
    this.cork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.08, 10), mat(0xd9a066, 0.4));
    this.cork.visible = false;
  }

  /** target: in world coordinates. */
  fire(target: THREE.Vector3) {
    this.recoil = RECOIL_TIME;
    this.group.lookAt(target);
    this.group.rotateY(Math.PI);
    this.group.updateMatrixWorld();
    this.group.localToWorld(this.from.set(0, 0.03, -0.52));
    this.to.copy(target);
    this.flight = 0;
  }

  update(dt: number) {
    this.recoil = Math.max(0, this.recoil - dt);
    this.group.position.z = REST.z + (this.recoil / RECOIL_TIME) * 0.12;
    this.cork.visible = this.flight < 1;
    if (!this.cork.visible) return;
    this.flight += (CORK_SPEED * dt) / Math.max(0.1, this.from.distanceTo(this.to));
    this.cork.position.lerpVectors(this.from, this.to, Math.min(1, this.flight));
    this.cork.parent?.worldToLocal(this.cork.position);
  }
}
