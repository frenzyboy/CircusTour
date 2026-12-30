import { Fireworks } from '../world/rides/Fireworks';
import { CoupleScene } from './CoupleScene';

const FIREWORK_GAP = 0.9, CHEER_SECONDS = 4;

/** The last shot: the couple with all the prizes, under fireworks. */
export class EndingScene extends CoupleScene {
  onFirework = () => {};
  private readonly fireworks = new Fireworks();
  private timer = 1.5;
  private time = 0;

  override update(dt: number) {
    this.time += dt;
    this.timer -= dt;
    this.girl.cheering = this.time > 1.5 && this.time < CHEER_SECONDS;
    if (this.timer <= 0) {
      this.timer = FIREWORK_GAP;
      this.fireworks.launch((Math.random() - 0.5) * 34, 13 + Math.random() * 9, -8 - Math.random() * 10);
      this.onFirework();
    }
    if (!this.fireworks.points.parent) this.scene.add(this.fireworks.points);
    this.fireworks.update(dt);
    super.update(dt);
  }

  override close() {
    this.scene.remove(this.fireworks.points, this.spotlight);
    super.close();
  }
}
