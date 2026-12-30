import * as THREE from 'three';
import type { MiniGame } from '../../minigames/MiniGame';
import { mat, mesh, sign, stripes } from '../builders';
import { PlaySpot } from '../PlaySpot';
import { Attraction } from './Attraction';

const SPOT_OFFSET = 3.6, RING_DISTANCE = 20;

/** A mini game stall. It faces the middle, with a glowing circle she stands in to play. */
export class Booth extends Attraction {
  readonly spot: PlaySpot;

  get name() { return this.game.info.name; }

  /** degrees: where it stands around the middle, 0 being the entrance. */
  constructor(degrees: number, color: number, readonly game: MiniGame) {
    super();
    const a = (degrees * Math.PI) / 180, rot = a + Math.PI;
    const x = Math.sin(a) * RING_DISTANCE, z = Math.cos(a) * RING_DISTANCE;
    this.spot = new PlaySpot({ x: x + Math.sin(rot) * SPOT_OFFSET, z: z + Math.cos(rot) * SPOT_OFFSET });
    this.group.position.set(x, 0, z);
    this.group.rotation.y = rot;
    this.colliders.push({ kind: 'box', x, z, hw: 2.6, hd: 1.5, rot });
    this.addStall(color);
    this.group.add(game.group);

    this.group.updateMatrixWorld();
    const corner = (side: number) => this.group.localToWorld(new THREE.Vector3(side * 2.5, 3.25, 1.6));
    this.hangBulbs(corner(-1), corner(1), 0, 10);
  }

  override update(dt: number) {
    this.game.update(dt);
  }

  private addStall(color: number) {
    const hex = `#${color.toString(16).padStart(6, '0')}`;
    const cloth = new THREE.MeshLambertMaterial({ map: stripes('#fff4dc', hex, 5), emissive: 0x3a2a20, side: THREE.DoubleSide });
    this.group.add(
      mesh(new THREE.BoxGeometry(5, 3, 0.15), cloth, 0, 1.5, -1.4),
      mesh(new THREE.BoxGeometry(0.15, 3, 2.8), mat(color), -2.5, 1.5, 0),
      mesh(new THREE.BoxGeometry(0.15, 3, 2.8), mat(color), 2.5, 1.5, 0),
      mesh(new THREE.BoxGeometry(5, 1, 0.5), mat(0x8a5a34), 0, 0.5, 1.2),
      mesh(new THREE.ConeGeometry(3.9, 1.6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.75), mat(color, 0.15), 0, 3.8, 0),
    );
    const title = sign(this.name, 4.2);
    title.position.set(0, 2.75, 1.55);
    this.group.add(title);
  }
}
