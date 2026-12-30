import type { PerspectiveCamera } from 'three';
import type { CollisionWorld } from '../core/CollisionWorld';
import type { Input } from '../core/Input';

const EYE = 1.6, WALK = 3.6, RUN = 6.5, RADIUS = 0.35, MAX_PITCH = 1.3;

/** The girl. The camera is her eyes. */
export class Player {
  readonly position = { x: 0, z: 0 };
  yaw = 0;
  moving = false;
  onFootstep = () => {};
  private pitch = 0;
  private bob = 0;

  constructor(private readonly collision: CollisionWorld) {}

  place(x: number, z: number, yaw: number) {
    Object.assign(this.position, { x, z });
    this.yaw = yaw;
    this.pitch = 0;
  }

  update(dt: number, input: Input) {
    const look = input.takeLook();
    this.yaw -= look.x;
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch - look.y));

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

  applyTo(camera: PerspectiveCamera) {
    camera.position.set(this.position.x, EYE + Math.sin(this.bob * 2) * 0.025, this.position.z);
    camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
