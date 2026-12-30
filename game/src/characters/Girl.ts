import * as THREE from 'three';
import { Character } from './Character';
import { hairShell, heartGeometry, part, pleatedSkirt, soft } from './parts';

/** The girl: long black hair with bangs, heart top with red sleeves, pleated skirt. */
export class Girl extends Character {
  constructor() {
    super({ skin: '#f7d3bd', hair: '#1b1418', iris: '#5b4744', top: '#e23a4e', laces: '#e23a4e', scale: 0.73 }, soft('#f7f4f0', 0.7));
    this.addOutfit();
    this.addHair();
    this.addBow();
  }

  protected override decorateEye(eye: THREE.Group, side: number) {
    const lash = new THREE.MeshBasicMaterial({ color: '#120c0e' });
    part(new THREE.TorusGeometry(0.115, 0.016, 6, 20, Math.PI * 0.9), lash, eye, [0, 0, 0.05], { rot: [0, 0, Math.PI * 0.05], scale: [1, 1.2, 1], shadow: false });
    part(new THREE.ConeGeometry(0.018, 0.06, 6), lash, eye, [0.12 * side, 0.1, 0.04], { rot: [0, 0, -0.9 * side], shadow: false });
  }

  private addOutfit() {
    const skirt = soft('#f3ece6', 0.7, 0, THREE.DoubleSide);
    for (const leg of this.legs) {
      part(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 14), this.skin, leg, [0, -0.22, 0]);
      part(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 14), this.white, leg, [0, -0.4, 0]);
    }
    part(new THREE.CapsuleGeometry(0.24, 0.16, 8, 20), this.white, this.body, [0, 1.06, 0], { scale: [1, 1, 0.82] });
    part(heartGeometry(), soft(this.look.top, 0.5), this.body, [0, 1.13, 0.2], { scale: [0.13, 0.13, 0.1] });
    part(pleatedSkirt(0.25, 0.48, 0.42, 14), skirt, this.body, [0, 0.71, 0]);
    part(new THREE.TorusGeometry(0.245, 0.03, 8, 28), skirt, this.body, [0, 0.91, 0], { rot: [Math.PI / 2, 0, 0] });
  }

  private addHair() {
    const { hair, head } = this, turn = Math.PI * 2;
    // Top layer, long back, then straight-cut bangs
    hairShell([[0.001, 0.665], [0.25, 0.645], [0.45, 0.56], [0.59, 0.38], [0.645, 0.15], [0.655, -0.1], [0.635, -0.3], [0.58, -0.43], [0.51, -0.46], [0.47, -0.42]], hair, head, 0.72, turn - 1.44);
    hairShell([[0.6, -0.12], [0.56, -0.4], [0.53, -0.7], [0.5, -0.98], [0.46, -1.18], [0.4, -1.27], [0.33, -1.24]], hair, head, 1.32, turn - 2.64);
    hairShell([[0.001, 0.67], [0.25, 0.65], [0.45, 0.565], [0.575, 0.4], [0.615, 0.25], [0.6, 0.17], [0.56, 0.155]], hair, head, -0.95, 1.9);
    for (const side of [-1, 1]) {
      const a = 1.38 * side;
      part(new THREE.CapsuleGeometry(0.07, 0.75, 6, 10), hair, head, [Math.sin(a) * 0.5, -0.72, Math.cos(a) * 0.5], { rot: [0, 0, 0.06 * side] });
      part(new THREE.CapsuleGeometry(0.065, 0.55, 6, 10), hair, head, [0.38 * side, -0.62, 0.15], { rot: [0.12, 0, -0.1 * side], scale: [1, 1, 0.8] });
    }
  }

  private addBow() {
    const bow = new THREE.Group(), red = soft(this.look.top, 0.4);
    bow.position.set(-0.5, 0.33, 0.28);
    bow.rotation.set(0.3, -0.6, 0.6);
    for (const side of [-1, 1]) part(new THREE.ConeGeometry(0.075, 0.15, 12), red, bow, [0.06 * side, 0, 0], { rot: [0, 0, (Math.PI / 2) * side] });
    part(new THREE.SphereGeometry(0.035, 10, 8), red, bow);
    this.head.add(bow);
  }
}
