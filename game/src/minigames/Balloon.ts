import { Mesh, SphereGeometry, type MeshLambertMaterial, type Vector3 } from 'three';
import { mat } from '../world/builders';

const COLORS = [0xff6b95, 0xffd23f, 0x6cc4ff, 0x9be38a, 0xd9a8ff];
const RADIUS = 0.25, MIN_SIZE = 0.25, EASY = 0.04, FULL_TIME = 0.9, SHAPE = new SphereGeometry(RADIUS, 20, 16).scale(1, 1.12, 1);

/** A balloon on the dart board. It grows, trembles when full, bursts, and starts over. */
export class Balloon {
  readonly mesh = new Mesh(SHAPE, mat(COLORS[0], 0.35));
  private size = 0;
  private growSeconds = 4;
  private wait = 0;
  private full = 0;

  constructor() { this.restart(); }

  get points() { return this.size > 0.85 ? 40 : this.size > 0.55 ? 20 : 10; }

  /** Starts at a random moment, so the board is always mixed. */
  restart() {
    this.refill();
    this.wait = 0;
    this.size = MIN_SIZE + Math.random() * 0.6;
  }

  covers(p: Vector3) {
    if (this.wait > 0) return false;
    const { x, y } = this.mesh.position;
    return Math.hypot(p.x - x, p.y - y) < RADIUS * this.size + EASY;
  }

  pop() {
    this.refill();
    this.wait = 0.4 + Math.random() * 0.6;
  }

  update(dt: number) {
    if (this.wait > 0) {
      this.wait -= dt;
    } else if (this.size < 1) {
      this.size = Math.min(1, this.size + dt / this.growSeconds);
    } else {
      this.full += dt;
      if (this.full > FULL_TIME) this.pop();
    }
    this.mesh.visible = this.wait <= 0;
    this.mesh.scale.setScalar(this.size);
    this.mesh.rotation.z = this.full > 0 ? Math.sin(this.full * 45) * 0.12 : 0;
  }

  private refill() {
    this.size = MIN_SIZE;
    this.full = 0;
    this.growSeconds = 2.5 + Math.random() * 2.5;
    const material = this.mesh.material as MeshLambertMaterial, color = COLORS[Math.floor(Math.random() * COLORS.length)];
    material.color.set(color);
    material.emissive.set(color);
  }
}
