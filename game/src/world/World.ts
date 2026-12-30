import * as THREE from 'three';
import type { CollisionWorld, Point } from '../core/CollisionWorld';
import type { Attraction } from './attractions/Attraction';
import { BigTop } from './attractions/BigTop';
import { Booth } from './attractions/Booth';
import { EntranceArch } from './attractions/EntranceArch';
import { Grounds } from './attractions/Grounds';
import { LampPosts } from './attractions/LampPosts';
import { Carousel } from './rides/Carousel';
import { FerrisWheel } from './rides/FerrisWheel';
import type { Ride } from './rides/Ride';
import { Teacups } from './rides/Teacups';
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
  private readonly rides = [new Carousel(), new FerrisWheel(), new Teacups()];
  private readonly attractions: Attraction[] = [
    new Grounds(), new LampPosts(), new EntranceArch(), new BigTop(), ...this.booths, ...this.rides,
  ];

  constructor(scene: THREE.Scene, collision: CollisionWorld) {
    this.sky = new Sky(scene);
    for (const a of this.attractions) {
      scene.add(a.group);
      collision.add(...a.colliders);
    }
    for (const booth of this.booths) scene.add(booth.spot.mesh);
    this.addBulbs(scene, this.attractions.flatMap((a) => a.bulbs));
  }

  /** The booth or ride whose circle contains p. */
  activityAt(p: Point): Booth | Ride | null {
    return [...this.booths, ...this.rides].find((a) => a.spot.contains(p)) ?? null;
  }

  update(dt: number) {
    this.attractions.forEach((a) => a.update(dt));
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
