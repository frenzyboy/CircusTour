import * as THREE from 'three';
import type { Character } from './Character';
import { heartGeometry, part, soft } from './parts';

export type PrizeKind = 'teddy' | 'balloons' | 'flowers' | 'hat' | 'medal' | 'heart';

export const PRIZES: Record<PrizeKind, { name: string; emoji: string }> = {
  teddy: { name: 'a teddy bear', emoji: '🧸' },
  balloons: { name: 'a bunch of balloons', emoji: '🎈' },
  flowers: { name: 'a flower bouquet', emoji: '💐' },
  hat: { name: 'a ringmaster hat', emoji: '🎩' },
  medal: { name: 'a champion medal', emoji: '🏅' },
  heart: { name: 'a giant heart plushie', emoji: '💖' },
};

const BALLOON_COLORS = ['#ff6b95', '#ffd23f', '#6cc4ff', '#9be38a'];

/** The prizes a character carries around. */
export class Prizes {
  private readonly carried = new Map<PrizeKind, THREE.Object3D>();

  constructor(private readonly owner: Character) {}

  add(kind: PrizeKind) {
    if (this.carried.has(kind)) return;
    const prize = this.build(kind);
    this.carried.set(kind, prize);
    this.owner.carrying = this.carried.has('teddy') || this.carried.has('heart') || this.carried.has('flowers');
    this.owner.tall = this.carried.has('hat');
  }

  clear() {
    this.carried.forEach((prize) => prize.removeFromParent());
    this.carried.clear();
    this.owner.carrying = this.owner.tall = false;
  }

  /** Balloons do not fit under a low roof, so they wait outside. */
  set lowRoof(low: boolean) {
    const balloons = this.carried.get('balloons');
    if (balloons) balloons.visible = !low;
  }

  private build(kind: PrizeKind): THREE.Object3D {
    const group = new THREE.Group();
    switch (kind) {
      case 'teddy': this.buildTeddy(group); this.owner.attach('body', group, 0.36, 0.98, 0.36); break;
      case 'balloons': this.buildBalloons(group); this.owner.attach('body', group, 0.5, 0.95, 0.1); break;
      case 'flowers': this.buildFlowers(group); this.owner.attach('rightHand', group, 0, -0.5, 0.06); break;
      case 'hat': this.buildHat(group); this.owner.attach('head', group, 0, 0.6, 0); break;
      case 'medal': this.buildMedal(group); this.owner.attach('body', group, 0, 1.0, 0.27); break;
      case 'heart': this.buildHeart(group); this.owner.attach('body', group, -0.34, 0.92, 0.36); break;
    }
    return group;
  }

  private buildTeddy(g: THREE.Group) {
    const fur = soft('#b97a45', 0.95, 0.5), light = soft('#e8c39a', 0.95, 0.5), dark = soft('#2a1a14', 0.3);
    part(new THREE.SphereGeometry(0.17, 18, 14), fur, g, [0, 0, 0], { scale: [1, 1.1, 0.9] });
    part(new THREE.SphereGeometry(0.11, 14, 10), light, g, [0, -0.01, 0.08], { scale: [1, 1.1, 0.7] });
    part(new THREE.SphereGeometry(0.15, 18, 14), fur, g, [0, 0.27, 0.02]);
    part(new THREE.SphereGeometry(0.065, 12, 10), light, g, [0, 0.24, 0.15]);
    part(new THREE.SphereGeometry(0.024, 8, 8), dark, g, [0, 0.265, 0.21]);
    for (const side of [-1, 1]) {
      part(new THREE.SphereGeometry(0.055, 12, 10), fur, g, [0.115 * side, 0.39, 0.02]);
      part(new THREE.SphereGeometry(0.018, 8, 8), dark, g, [0.055 * side, 0.31, 0.152]);
      part(new THREE.SphereGeometry(0.06, 12, 10), fur, g, [0.17 * side, 0.07, 0.06], { scale: [0.9, 1.4, 0.9] });
      part(new THREE.SphereGeometry(0.07, 12, 10), fur, g, [0.1 * side, -0.16, 0.09], { scale: [0.9, 0.9, 1.3] });
    }
  }

  private buildBalloons(g: THREE.Group) {
    const string = new THREE.LineBasicMaterial({ color: '#ffffff' });
    BALLOON_COLORS.forEach((color, i) => {
      const top: [number, number, number] = [0.35 + (i % 2) * 0.42, 1.35 + i * 0.2, -0.25 - (i > 1 ? 0.3 : 0)];
      part(new THREE.SphereGeometry(0.21, 18, 14), soft(color, 0.25), g, top, { scale: [1, 1.2, 1] });
      const line = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(top[0], top[1] - 0.25, top[2])]);
      g.add(new THREE.Line(line, string));
    });
  }

  private buildFlowers(g: THREE.Group) {
    g.rotation.x = 0.9;
    part(new THREE.ConeGeometry(0.13, 0.34, 14, 1, true).rotateX(Math.PI), soft('#ffd9e6', 0.8, 0, THREE.DoubleSide), g, [0, 0.12, 0]);
    const petals = ['#ff6b95', '#ffffff', '#ffd23f', '#d9a8ff', '#ff9ebb'];
    petals.forEach((color, i) => {
      const a = (i / petals.length) * Math.PI * 2, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09;
      part(new THREE.IcosahedronGeometry(0.075, 0), soft(color, 0.7), g, [x, 0.34, z]);
      part(new THREE.SphereGeometry(0.028, 8, 8), soft('#ffb52e', 0.6), g, [x * 1.3, 0.4, z * 1.3]);
    });
  }

  private buildHat(g: THREE.Group) {
    const felt = soft('#c8233c', 0.8, 0.4);
    g.rotation.set(-0.1, 0, -0.16);
    part(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 28), felt, g);
    part(new THREE.CylinderGeometry(0.32, 0.28, 0.42, 28), felt, g, [0, 0.22, 0]);
    part(new THREE.CylinderGeometry(0.295, 0.29, 0.09, 28), soft('#ffd27a', 0.4), g, [0, 0.07, 0]);
  }

  private buildMedal(g: THREE.Group) {
    const ribbon = soft('#3a7bd5', 0.7);
    for (const side of [-1, 1]) part(new THREE.BoxGeometry(0.045, 0.32, 0.012), ribbon, g, [0.06 * side, 0.15, -0.01], { rot: [-0.15, 0, -0.35 * side] });
    part(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), soft('#ffc93c', 0.25), g, [0, -0.04, 0.02], { rot: [Math.PI / 2, 0, 0] });
    part(new THREE.CylinderGeometry(0.065, 0.065, 0.035, 24), soft('#ffe39a', 0.25), g, [0, -0.04, 0.024], { rot: [Math.PI / 2, 0, 0] });
  }

  private buildHeart(g: THREE.Group) {
    g.rotation.set(-0.1, -0.15, 0.12);
    part(heartGeometry().scale(0.5, 0.5, 0.65), soft('#ff4f81', 0.85, 0.6), g);
  }
}
