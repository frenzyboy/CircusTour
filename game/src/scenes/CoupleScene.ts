import { PointLight, type PerspectiveCamera, type Scene } from 'three';
import type { Boy } from '../characters/Boy';
import type { Girl } from '../characters/Girl';

const CAMERA_DISTANCE = 4.3, FOV = 70, WIDE = 1.25;

/** A shot of the couple in front of the circus, beside a card. */
export abstract class CoupleScene {
  protected static readonly COUPLE_Z = 24;
  protected readonly spotlight = new PointLight('#ffd9b0', 22, 9);

  constructor(protected readonly scene: Scene, private readonly camera: PerspectiveCamera, protected readonly boy: Boy, protected readonly girl: Girl) {
    const z = CoupleScene.COUPLE_Z;
    boy.stand(-0.62, z, 0.3);
    girl.stand(0.62, z, -0.3);
    boy.happy = girl.happy = true;
    this.spotlight.position.set(0, 2.2, z + 2.6);
    scene.add(girl.root, this.spotlight);
    camera.fov = FOV;
    this.frame();
  }

  /** Shifts the picture so the card does not cover the couple. */
  frame() {
    const w = innerWidth, h = innerHeight, wide = w / h > WIDE;
    this.camera.position.set(0, 1.35, CoupleScene.COUPLE_Z + CAMERA_DISTANCE);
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
    this.boy.waving = this.boy.cheering = this.boy.happy = this.girl.cheering = false;
    this.camera.clearViewOffset();
  }
}
