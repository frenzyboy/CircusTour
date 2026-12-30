import { Vector3, type Object3D } from 'three';

/** Moves one thrown object along an arc, then reports where it landed. */
export class Toss {
  private readonly from = new Vector3();
  private readonly to = new Vector3();
  private progress = 1;
  private onLand = () => {};

  /** arc: how high it rises. seconds: how long it flies. */
  constructor(readonly object: Object3D, private readonly arc: number, private readonly seconds: number) {
    object.visible = false;
  }

  get flying() { return this.progress < 1; }

  throw(from: Vector3, to: Vector3, onLand: () => void) {
    this.from.copy(from);
    this.to.copy(to);
    this.onLand = onLand;
    this.progress = 0;
    this.object.visible = true;
    this.object.position.copy(from);
  }

  cancel() {
    this.progress = 1;
    this.object.visible = false;
  }

  update(dt: number) {
    if (!this.flying) return;
    this.progress = Math.min(1, this.progress + dt / this.seconds);
    this.object.position.lerpVectors(this.from, this.to, this.progress);
    this.object.position.y += Math.sin(this.progress * Math.PI) * this.arc;
    if (this.progress === 1) this.onLand();
  }
}
