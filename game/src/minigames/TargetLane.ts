import * as THREE from 'three';
import { mat } from '../world/builders';
import { Target, type TargetKind } from './Target';

const HALF_WIDTH = 2.2, FADE = 0.35;

interface LaneOptions { kinds: TargetKind[]; height: number; depth: number; speed: number; color: number }

/** A row of targets sliding across the booth behind a painted wave. */
export class TargetLane {
  readonly group = new THREE.Group();
  readonly targets: Target[];
  private readonly speed: number;
  private time = Math.random() * 10;

  constructor({ kinds, height, depth, speed, color }: LaneOptions) {
    this.speed = speed;
    this.group.position.set(0, height, depth);
    this.targets = kinds.map((kind, i) => {
      const target = new Target(kind);
      target.group.position.x = -HALF_WIDTH + ((i + 0.5) / kinds.length) * HALF_WIDTH * 2;
      target.group.rotation.y = speed < 0 ? Math.PI : 0;
      this.group.add(target.group);
      return target;
    });
    this.group.add(this.buildWave(color));
  }

  update(dt: number) {
    this.time += dt;
    this.targets.forEach((target, i) => {
      const p = target.group.position;
      p.x += this.speed * dt;
      if (Math.abs(p.x) > HALF_WIDTH) {
        p.x = -Math.sign(this.speed) * HALF_WIDTH;
        target.raise();
      }
      p.y = Math.sin(this.time * 3 + i * 1.7) * 0.04;
      // Shrink at the edges, so they slip out of sight instead of blinking away.
      target.group.scale.setScalar(Math.max(0.01, Math.min(1, (HALF_WIDTH - Math.abs(p.x)) / FADE)));
      target.update(dt);
    });
  }

  private buildWave(color: number) {
    const shape = new THREE.Shape();
    shape.moveTo(-2.4, -0.4);
    for (let i = 0; i <= 48; i++) shape.lineTo(-2.4 + i * 0.1, -0.16 + Math.abs(Math.sin(i * 0.39)) * 0.07);
    shape.lineTo(2.4, -0.4);
    const wave = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(color, 0.35));
    wave.position.z = 0.2;
    return wave;
  }
}
