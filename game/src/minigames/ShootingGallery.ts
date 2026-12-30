import { Sphere, Vector3, type Ray } from 'three';
import { MiniGame, type MiniGameInfo } from './MiniGame';
import { Popgun } from './Popgun';
import type { Target } from './Target';
import { TargetLane } from './TargetLane';

const COOLDOWN = 0.28, MISS_DISTANCE = 5.4;

/** Pop the ducks, stars, and hearts with a cork gun before the time runs out. */
export class ShootingGallery extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'Shooting Gallery', tagline: 'Ready, aim, quack! 🦆', hint: 'Ducks 10 · Stars 25 · Hearts 50', action: 'Shoot!',
    goals: [300, 800, 1500], prize: 'teddy',
  };
  private readonly gun = new Popgun();
  private readonly lanes = [
    new TargetLane({ kinds: ['duck', 'duck', 'duck', 'duck'], height: 1.35, depth: -0.2, speed: 0.55, color: 0x2f86d6 }),
    new TargetLane({ kinds: ['duck', 'duck', 'duck'], height: 1.87, depth: -0.6, speed: -0.8, color: 0x3fa0ea }),
    new TargetLane({ kinds: ['star', 'heart', 'star'], height: 2.38, depth: -1, speed: 1.1, color: 0x7cc4f5 }),
  ];
  private cooldown = 0;

  constructor() {
    super();
    this.held.add(this.gun.group);
    this.group.add(...this.lanes.map((lane) => lane.group), this.gun.cork);
  }

  update(dt: number) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.lanes.forEach((lane) => lane.update(dt));
    this.gun.update(dt);
  }

  act(aim: Ray) {
    if (!this.playing || this.cooldown > 0) return;
    this.cooldown = COOLDOWN;
    const { target, position } = this.findHit(aim);
    this.gun.fire(position);
    this.onSound('pop');
    if (!target) { this.miss(); return; }
    target.knockDown();
    this.hit(target.points, position);
    this.onSound('ding');
  }

  protected override reset() {
    this.lanes.forEach((lane) => lane.targets.forEach((target) => target.raise()));
  }

  /** The nearest standing target along the aim, or a spot on the back wall. */
  private findHit(aim: Ray): { target: Target | null; position: Vector3 } {
    let nearest: Target | null = null, best = Infinity;
    const sphere = new Sphere(), point = new Vector3();
    for (const target of this.lanes.flatMap((lane) => lane.targets)) {
      if (!target.standing) continue;
      target.group.getWorldPosition(sphere.center);
      sphere.radius = target.radius;
      if (!aim.intersectSphere(sphere, point)) continue;
      const distance = point.distanceTo(aim.origin);
      if (distance < best) { best = distance; nearest = target; }
    }
    return { target: nearest, position: aim.at(nearest ? best : MISS_DISTANCE, new Vector3()) };
  }
}
