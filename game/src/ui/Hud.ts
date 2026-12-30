import type { SettingsStore } from '../core/SettingsStore';
import { el } from './dom';

/** Start screen, booth prompt, short messages, and the rotate-your-phone notice. */
export class Hud {
  onStart = () => {};
  private toastTimer = 0;
  private allowPortrait = false;

  constructor(private readonly settings: SettingsStore) {
    el('startBtn').onclick = () => {
      el('start').hidden = true;
      el('hud').hidden = false;
      this.onStart();
    };
    el('rotateSkip').onclick = () => { this.allowPortrait = true; this.checkRotation(); };
    addEventListener('resize', () => this.checkRotation());
    settings.watch(() => {
      this.checkRotation();
      el('help').textContent = settings.touchMode
        ? 'Joystick to walk, drag the screen to look, ♥ to send a heart.'
        : 'WASD to walk, mouse to look, Shift to run, H to send a heart, Esc for the menu.';
    });
  }

  showBooth(name: string | null) {
    el('prompt').hidden = !name;
    el<HTMLButtonElement>('playBtn').disabled = !name;
    if (name) el('prompt').textContent = `${name}: ${this.settings.touchMode ? 'tap PLAY' : 'click to play'}`;
  }

  toast(text: string) {
    const box = el('toast');
    box.textContent = text;
    box.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => box.classList.remove('show'), 2200);
  }

  private checkRotation() {
    el('rotate').hidden = this.allowPortrait || !this.settings.touchMode || innerWidth >= innerHeight;
  }
}
