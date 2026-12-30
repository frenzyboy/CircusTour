export interface Point { x: number; z: number }

export type Collider =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x: number; z: number; hw: number; hd: number; rot: number };

export const WORLD_RADIUS = 40;

/** Everything solid in the fairground. */
export class CollisionWorld {
  private readonly colliders: Collider[] = [];

  add(...colliders: Collider[]) { this.colliders.push(...colliders); }

  /** Pushes a circle of radius r out of every collider and back inside the fence. */
  resolve(p: Point, r: number) {
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.colliders) {
        const dx = p.x - c.x, dz = p.z - c.z;
        if (c.kind === 'circle') {
          const d = Math.hypot(dx, dz), min = c.r + r;
          if (d < min) {
            const nx = d > 1e-5 ? dx / d : 1, nz = d > 1e-5 ? dz / d : 0;
            p.x = c.x + nx * min;
            p.z = c.z + nz * min;
          }
          continue;
        }
        const cos = Math.cos(c.rot), sin = Math.sin(c.rot);
        let lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
        const cx = Math.max(-c.hw, Math.min(c.hw, lx)), cz = Math.max(-c.hd, Math.min(c.hd, lz));
        const ox = lx - cx, oz = lz - cz, d = Math.hypot(ox, oz);
        if (d >= r) continue;
        if (d > 1e-5) {
          lx = cx + (ox / d) * r;
          lz = cz + (oz / d) * r;
        } else if (c.hw - Math.abs(lx) < c.hd - Math.abs(lz)) {
          lx = (lx < 0 ? -1 : 1) * (c.hw + r);
        } else {
          lz = (lz < 0 ? -1 : 1) * (c.hd + r);
        }
        p.x = c.x + lx * cos + lz * sin;
        p.z = c.z - lx * sin + lz * cos;
      }
      const d = Math.hypot(p.x, p.z), max = WORLD_RADIUS - r;
      if (d > max) { p.x *= max / d; p.z *= max / d; }
    }
  }

  /** Can a circle of radius r walk straight from a to b? */
  pathClear(a: Point, b: Point, r: number) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.3));
    for (let i = 1; i <= steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps, z = a.z + ((b.z - a.z) * i) / steps;
      const q = { x, z };
      this.resolve(q, r);
      if (Math.hypot(q.x - x, q.z - z) > 0.02) return false;
    }
    return true;
  }
}
