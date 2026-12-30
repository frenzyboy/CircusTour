import * as THREE from 'three';
import type { CollisionWorld, Point } from '../core/CollisionWorld';
import type { Attraction } from './attractions/Attraction';
import { BigTop } from './attractions/BigTop';
import { Booth } from './attractions/Booth';
import { Carousel } from './attractions/Carousel';
import { EntranceArch } from './attractions/EntranceArch';
import { FerrisWheel } from './attractions/FerrisWheel';
import { Grounds } from './attractions/Grounds';
import { LampPosts } from './attractions/LampPosts';
import { Sky } from './Sky';

/** The whole fairground. Add new attractions to the lists here. */
export class World {
  private readonly sky: Sky;
  private readonly booths = [
    new Booth('Shooting Gallery', 50, 0xd8344f),
    new Booth('Balloon Darts', 90, 0x3a7bd5),
    new Booth('Ring Toss', 130, 0x2fa66a),
    new Booth('Knife Throwing', -50, 0x8e44ad),
    new Booth('High Striker', -90, 0xe67e22),
    new Booth('Tightrope', -130, 0x17a2a2),
  ];
  private readonly attractions: Attraction[] = [
    new Grounds(), new LampPosts(), new EntranceArch(), new BigTop(), new Carousel(), new FerrisWheel(), ...this.booths,
  ];

  constructor(scene: THREE.Scene, collision: CollisionWorld) {
    this.sky = new Sky(scene);
    for (const a of this.attractions) {
      scene.add(a.group);
      collision.add(...a.colliders);
    }
    this.addBulbs(scene, this.attractions.flatMap((a) => a.bulbs));
  }

  boothAt(p: Point): Booth | null {
    return this.booths.find((b) => b.contains(p)) ?? null;
  }

  update(time: number) {
    this.attractions.forEach((a) => a.update(time));
  }

  setQuality(high: boolean) {
    this.sky.setQuality(high);
    this.attractions.forEach((a) => a.setQuality(high));
  }

  /** Draws every bulb in one call, which keeps phones fast. */
  private addBulbs(scene: THREE.Scene, bulbs: THREE.Vector3[]) {
    const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), bulbs.length);
    const colors = [0xffd27a, 0xff7a8a, 0x8ad4ff, 0xa8ff9e].map((c) => new THREE.Color(c));
    const m4 = new THREE.Matrix4();
    bulbs.forEach((p, i) => {
      bulbMesh.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z));
      bulbMesh.setColorAt(i, colors[i % 4]);
    });
    bulbMesh.computeBoundingSphere();
    scene.add(bulbMesh);
  }
}
