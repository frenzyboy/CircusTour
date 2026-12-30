import { PointLight, type PerspectiveCamera, type Scene } from 'three';
import type { Boy } from '../characters/Boy';
import type { Girl } from '../characters/Girl';

const COUPLE_Z = 24, CAMERA_DISTANCE = 4.3;
const WIDE = 1.25;

/** The opening shot: the couple in front of the circus. After it, the girl is seen only through her own eyes. */
export class TitleScene {
  private readonly spotlight = new PointLight('#ffd9b0', 22, 9);

  constructor(private readonly scene: Scene, private readonly camera: PerspectiveCamera, private readonly boy: Boy, private readonly girl: Girl) {
    boy.root.position.set(-0.62, 0, COUPLE_Z);
    girl.root.position.set(0.62, 0, COUPLE_Z);
    boy.root.rotation.y = 0.3;
    girl.root.rotation.y = -0.3;
    boy.waving = boy.happy = girl.happy = true;
    this.spotlight.position.set(0, 2.2, COUPLE_Z + 2.6);
    scene.add(girl.root, this.spotlight);
  }

  /** Shifts the picture so the card does not cover the couple. */
  frame() {
    const w = innerWidth, h = innerHeight, wide = w / h > WIDE;
    this.camera.position.set(0, 1.35, COUPLE_Z + CAMERA_DISTANCE);
    this.camera.rotation.set(0, 0, 0);
    this.camera.setViewOffset(w, h, wide ? w * 0.2 : 0, wide ? 0 : h * 0.2, w, h);
  }

  update(dt: number) {
    this.boy.update(dt);
    this.girl.update(dt);
  }

  close() {
    this.scene.remove(this.girl.root);
    this.spotlight.intensity = 0; // removing a light would make every material reload
    this.boy.waving = this.boy.happy = false;
    this.camera.clearViewOffset();
  }
}
