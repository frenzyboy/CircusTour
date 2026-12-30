import * as THREE from 'three';
import type { Collider } from '../../core/CollisionWorld';

/** Base class for everything that stands in the fairground. */
export abstract class Attraction {
  readonly group = new THREE.Group();
  /** Solid parts, in world coordinates. */
  readonly colliders: Collider[] = [];
  /** Light bulb positions, in world coordinates. World draws them all at once. */
  readonly bulbs: THREE.Vector3[] = [];

  /** Override to animate. dt is the seconds since the last frame. */
  update(_dt: number) {}

  /** Override to switch costly effects off on slow devices. */
  setQuality(_high: boolean) {}

  /** Hangs a string of n bulbs from a to b. */
  protected hangBulbs(a: THREE.Vector3, b: THREE.Vector3, sag: number, n: number) {
    for (let i = 0; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      p.y -= Math.sin((i / n) * Math.PI) * sag;
      this.bulbs.push(p);
    }
  }
}
