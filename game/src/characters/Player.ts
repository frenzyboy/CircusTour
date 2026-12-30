import { Euler, Quaternion, type Object3D, type PerspectiveCamera } from 'three';
import type { CollisionWorld } from '../core/CollisionWorld';
import type { Input } from '../core/Input';

const EYE = 1.6, WALK = 3.6, RUN = 6.5, RADIUS = 0.35, MAX_PITCH = 1.3, SEATED_EYE = 0.92;

/** The girl. The camera is her eyes. */
export class Player {
  readonly position = { x: 0, z: 0 };
  yaw = 0;
  moving = false;
  onFootstep = () => {};
  private pitch = 0;
  private lookCenter = 0;
  private lookRange: number | null = null;
  private bob = 0;
  private readonly turn = new Quaternion();
  private readonly angles = new Euler(0, 0, 0, 'YXZ');

  constructor(private readonly collision: CollisionWorld) {}

  place(x: number, z: number, yaw: number) {
    Object.assign(this.position, { x, z });
    this.face(yaw);
  }

  face(yaw: number) {
    this.yaw = yaw;
    this.pitch = 0;
  }

  /** Lets her turn only this far from where she faces now, or freely with null. */
  limitLook(range: number | null) {
    this.lookCenter = this.yaw;
    this.lookRange = range;
  }

  look(input: Input) {
    const { x, y } = input.takeLook();
    this.yaw -= x;
    if (this.lookRange !== null) this.yaw = Math.max(this.lookCenter - this.lookRange, Math.min(this.lookCenter + this.lookRange, this.yaw));
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch - y));
  }

  update(dt: number, input: Input) {
    this.look(input);
    const { x, y } = input.move;
    this.moving = Math.hypot(x, y) > 0.01;
    if (!this.moving) return;
    const step = (input.running ? RUN : WALK) * dt;
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    this.position.x += (x * cos - y * sin) * step;
    this.position.z += (-x * sin - y * cos) * step;
    this.collision.resolve(this.position, RADIUS);

    const before = Math.floor(this.bob / Math.PI);
    this.bob += dt * (input.running ? 12 : 8.5);
    if (Math.floor(this.bob / Math.PI) !== before) this.onFootstep();
  }

  /** Puts her eyes on a ride's seat. She looks around relative to the way it faces. */
  sitOn(seat: Object3D, camera: PerspectiveCamera) {
    seat.getWorldPosition(camera.position);
    seat.getWorldQuaternion(camera.quaternion);
    this.turn.setFromEuler(this.angles.set(this.pitch, this.yaw + Math.PI, 0));
    camera.quaternion.multiply(this.turn);
    camera.position.y += SEATED_EYE;
  }

  applyTo(camera: PerspectiveCamera) {
    camera.position.set(this.position.x, EYE + Math.sin(this.bob * 2) * 0.025, this.position.z);
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
