import * as THREE from 'three';
import { Character } from './Character';
import { hairShell, part, soft } from './parts';

const DENIM = '#5b7fae', BUTTON = '#c9a36a';

/** The boy: swoopy black hair, black hooded jacket over a white tee, blue jeans. */
export class Boy extends Character {
  constructor() {
    super({ skin: '#f3c9a6', hair: '#1b1418', iris: '#6b3e1f', top: '#2a2930', laces: '#2a2930', scale: 0.78 });
    this.addJeans();
    this.addJacket();
    this.addEars();
    this.addHair();
  }

  private addJeans() {
    const denim = soft(DENIM, 0.85), hem = soft('#7e9ec6', 0.85);
    for (const leg of this.legs) {
      part(new THREE.CylinderGeometry(0.105, 0.11, 0.4, 16), denim, leg, [0, -0.2, 0]);
      part(new THREE.TorusGeometry(0.105, 0.035, 8, 20), hem, leg, [0, -0.38, 0], { rot: [Math.PI / 2, 0, 0] });
    }
    part(new THREE.CylinderGeometry(0.25, 0.27, 0.16, 20), denim, this.body, [0, 0.6, 0], { scale: [1, 1, 0.85] });
  }

  private addJacket() {
    const jacket = soft(this.look.top, 0.75, 0.5), button = soft(BUTTON, 0.3);
    part(new THREE.CapsuleGeometry(0.27, 0.2, 8, 20), jacket, this.body, [0, 0.95, 0], { scale: [1.05, 1, 0.85] });
    part(new THREE.CapsuleGeometry(0.13, 0.28, 6, 14), this.white, this.body, [0, 0.99, 0.165], { scale: [1, 1, 0.6] });
    part(new THREE.TorusGeometry(0.255, 0.04, 8, 28), jacket, this.body, [0, 0.66, 0], { rot: [Math.PI / 2, 0, 0], scale: [1.05, 0.85, 1] });
    part(new THREE.TorusGeometry(0.2, 0.075, 10, 24), jacket, this.body, [0, 1.33, -0.06], { rot: [Math.PI / 2 - 0.35, 0, 0] });
    for (const side of [-1, 1]) {
      part(new THREE.SphereGeometry(0.022, 8, 6), button, this.body, [0.2 * side, 1, 0.2]);
      part(new THREE.SphereGeometry(0.022, 8, 6), button, this.body, [0.21 * side, 0.82, 0.2]);
    }
  }

  private addEars() {
    for (const side of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(0.555 * side, -0.04, -0.02);
      ear.rotation.y = 0.35 * side;
      part(new THREE.SphereGeometry(0.12, 16, 12), this.skin, ear, [0, 0, 0], { scale: [0.45, 1, 0.8] });
      part(new THREE.SphereGeometry(0.07, 12, 10), this.skinShade, ear, [0.025 * side, 0, 0.01], { scale: [0.35, 1, 0.75], shadow: false });
      this.head.add(ear);
    }
  }

  private addHair() {
    const { hair, head } = this;
    hairShell([[0.001, 0.66], [0.25, 0.645], [0.42, 0.58], [0.55, 0.45], [0.6, 0.33], [0.6, 0.27], [0.55, 0.25]], hair, head);
    hairShell([[0.6, 0.35], [0.615, 0.2], [0.6, 0.08], [0.55, 0.06]], hair, head, 0.95, Math.PI * 2 - 1.9);
    hairShell([[0.61, 0.15], [0.6, -0.05], [0.55, -0.22], [0.48, -0.27]], hair, head, Math.PI - 1, 2);
    for (const a of [-1, 1]) {
      part(new THREE.SphereGeometry(0.12, 14, 12), hair, head, [Math.sin(a) * 0.575, 0.2, Math.cos(a) * 0.575], { scale: [0.65, 1.65, 1], rot: [0, a, -0.15 * a] });
    }
    // Swoopy fringe
    const tuft = (size: number, pos: [number, number, number], scale: [number, number, number], rot: [number, number, number]) =>
      part(new THREE.SphereGeometry(size, 18, 14), hair, head, pos, { scale, rot });
    tuft(0.2, [-0.04, 0.4, 0.44], [1.75, 0.62, 0.85], [-0.55, 0, 0.32]);
    tuft(0.16, [0.27, 0.36, 0.41], [1.3, 0.58, 0.8], [-0.5, 0.45, -0.5]);
    tuft(0.15, [-0.34, 0.31, 0.38], [1.25, 0.55, 0.8], [-0.45, -0.5, 0.65]);
    tuft(0.21, [0.08, 0.6, 0.28], [1.7, 0.65, 1.1], [-0.45, 0, 0.18]);
    tuft(0.17, [-0.3, 0.55, 0.15], [1.3, 0.6, 1.1], [-0.3, -0.3, 0.5]);
    tuft(0.16, [0.34, 0.52, 0.12], [1.2, 0.6, 1.1], [-0.3, 0.3, -0.5]);
    part(new THREE.ConeGeometry(0.07, 0.3, 10), hair, head, [0.12, 0.7, -0.05], { rot: [-0.5, 0, -0.6] });
    part(new THREE.ConeGeometry(0.08, 0.28, 10), hair, head, [-0.2, 0.6, -0.33], { rot: [-1, 0, 0.4] });
  }
}
