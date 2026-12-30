import { Vector3, type Camera, type Object3D } from 'three';
import { el } from './dom';

const MARGIN = 10;

/** A speech bubble that stays above a character's head. */
export class SpeechBubble {
  private readonly box = el('bubble');
  private readonly point = new Vector3();
  private timer = 0;

  constructor(private readonly anchor: Object3D) {}

  say(text: string, seconds = 2.4) {
    this.box.textContent = text;
    this.box.classList.add('show');
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.box.classList.remove('show'), seconds * 1000);
  }

  update(camera: Camera) {
    camera.updateMatrixWorld();
    this.anchor.getWorldPosition(this.point).project(camera);
    const { x, y, z } = this.point, half = this.box.offsetWidth / 2 + MARGIN;
    // Hidden while he is behind her or well off to the side.
    this.box.style.visibility = z < 1 && Math.abs(x) < 1.2 ? 'visible' : 'hidden';
    const left = Math.min(Math.max((x * 0.5 + 0.5) * innerWidth, half), innerWidth - half);
    const top = Math.max((0.5 - y * 0.5) * innerHeight, this.box.offsetHeight + 70);
    this.box.style.left = `${left}px`;
    this.box.style.top = `${top}px`;
  }
}
