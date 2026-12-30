import { CoupleScene } from './CoupleScene';

/** The opening shot. After it, the girl is seen only through her own eyes. */
export class TitleScene extends CoupleScene {
  override update(dt: number) {
    this.boy.waving = true;
    super.update(dt);
  }
}
