import * as THREE from 'three';
import type { Sound } from '../../core/AudioPlayer';
import type { Point } from '../../core/CollisionWorld';
import { mat, mesh, sign } from '../builders';
import { Attraction } from '../attractions/Attraction';
import { PlaySpot } from '../PlaySpot';

export interface RideInfo {
  name: string;
  /** Shown on the card while they get on. */
  tagline: string;
  /** What the boy says once seated. */
  greeting: string;
  /** Label of the action button during the ride. */
  action: string;
  sound: Sound;
  /** Centre of the ride. */
  center: Point;
  /** From the centre to the circle where she boards. */
  boardingDistance: number;
  /** True when the seats are under a roof too low for balloons. */
  lowRoof?: boolean;
  /** True when getting off early does not count as a visit. */
  mustFinish?: boolean;
  /** Which way she looks at first, relative to her seat (positive is left). */
  startLook: number;
}

/**
 * Base class for rides the couple takes together. A subclass builds its moving
 * parts in `machine` and puts both seats on them; seats face their own +Z.
 */
export abstract class Ride extends Attraction {
  readonly spot: PlaySpot;
  readonly herSeat = new THREE.Object3D();
  readonly hisSeat = new THREE.Object3D();
  /** 'chair' sits with legs forward, 'saddle' with legs apart. */
  readonly pose: 'chair' | 'saddle' = 'chair';
  onSay = (_line: string) => {};
  onSound = (_sound: Sound) => {};

  protected readonly machine = new THREE.Group();
  protected boarded = false;
  /** Seconds since the ride began. */
  protected clock = 0;

  constructor(readonly info: RideInfo) {
    super();
    const { center, boardingDistance } = info;
    // Boarding is on the side facing the entrance for the middle ride, and facing the middle for the others.
    const away = Math.hypot(center.x, center.z), dir = away < 1 ? { x: 0, z: 1 } : { x: -center.x / away, z: -center.z / away };
    this.spot = new PlaySpot({ x: center.x + dir.x * boardingDistance, z: center.z + dir.z * boardingDistance });
    this.machine.position.set(center.x, 0, center.z);
    this.group.add(this.machine);
    this.addSign(Math.atan2(dir.x, dir.z));
  }

  get name() { return this.info.name; }

  /** The direction she faces when standing in the circle looking at the ride. */
  get facing() {
    const { center } = this.info, { x, z } = this.spot.position;
    return Math.atan2(x - center.x, z - center.z);
  }

  get finished() { return this.boarded && this.isOver(); }

  begin() {
    this.boarded = true;
    this.clock = 0;
    this.prepare();
  }

  end() { this.boarded = false; }

  override update(dt: number) {
    this.clock += dt;
    this.move(dt);
  }

  /** She pressed the action button. */
  abstract act(): void;
  protected abstract move(dt: number): void;
  protected abstract isOver(): boolean;
  /** Override to put the ride in its starting position. Runs behind the boarding card. */
  protected prepare() {}

  private addSign(yaw: number) {
    const { x, z } = this.spot.position, board = new THREE.Group();
    board.position.set(x + Math.cos(yaw) * 3.2, 0, z - Math.sin(yaw) * 3.2);
    board.rotation.y = yaw;
    board.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8), mat(0x5a3b6e), 0, 1.3, 0));
    for (const side of [0, Math.PI]) {
      const face = sign(this.info.name, 2.6);
      face.rotation.y = side;
      face.position.set(0, 2.3, side ? -0.1 : 0.1);
      board.add(face);
    }
    this.colliders.push({ kind: 'circle', x: board.position.x, z: board.position.z, r: 0.12 });
    this.group.add(board);
  }
}
