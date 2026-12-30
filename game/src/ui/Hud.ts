import type { SettingsStore } from '../core/SettingsStore';
import { el } from './dom';

export interface Controls { name: string; action: string; leave: string }

/** Start screen, booth prompt, short messages, and the rotate-your-phone notice. */
export class Hud {
  onStart = () => {};
  set visible(visible: boolean) { el('hud').hidden = !visible; }

  private toastTimer = 0;
  private allowPortrait = false;

  constructor(private readonly settings: SettingsStore) {
    el('startBtn').onclick = () => {
      el('start').hidden = true;
      el('hud').hidden = false;
      this.onStart();
    };
    el('rotateSkip').onclick = () => { this.allowPortrait = true; this.checkRotation(); };
    el('muteBtn').onclick = () => settings.set('muted', !settings.current.muted);
    addEventListener('resize', () => this.checkRotation());
    settings.watch(() => {
      this.checkRotation();
      const { muted } = settings.current;
      el('muteBtn').textContent = muted ? '🔇' : '🔊';
      el('muteBtn').setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
      el('help').textContent = settings.touchMode
        ? 'Joystick to walk, drag the screen to look, ♥ to send a heart.'
        : 'WASD to walk, mouse to look (or drag), Shift to run, H to send a heart, Esc for the menu.';
    });
  }

  /** Names the booth or ride she is standing at. verb: 'Play' or 'Ride'. */
  showActivity(name: string | null, verb = 'Play') {
    this.showBanner(name && `${name} · ${this.settings.touchMode ? `tap ${verb}` : `click to ${verb.toLowerCase()}`} 🎟️`);
    this.setAction(name ? verb : null);
  }

  /** Points the way while she walks between stops. */
  showNext(name: string, number: number, total: number, arrow: string) {
    this.showBanner(`${arrow}  ${name}  ${number}/${total}`);
  }

  /** Swaps the walking buttons for a ride's or game's own, or back again with null. */
  showControls(controls: Controls | null) {
    document.body.classList.toggle('in-activity', !!controls);
    if (!controls) { this.showActivity(null); return; }
    const { name, action, leave } = controls;
    this.showBanner(this.settings.touchMode ? name : `${name} · click: ${action} · X: ${leave.toLowerCase()}`);
    this.setAction(action);
    el('leaveBtn').textContent = leave;
  }

  showScore(score: number, seconds: number, multiplier: number) {
    this.showBanner(`⭐ ${score}   ⏱ ${seconds}${multiplier > 1 ? `   🔥 x${multiplier}` : ''}`);
  }

  /** Text that floats up from a point on the screen (-1 to 1 on both axes). */
  pop(text: string, { x, y }: { x: number; y: number }) {
    const box = document.createElement('div');
    box.className = 'pop';
    box.textContent = text;
    box.style.left = `${(x * 0.5 + 0.5) * 100}%`;
    box.style.top = `${(0.5 - y * 0.5) * 100}%`;
    el('hud').append(box);
    setTimeout(() => box.remove(), 900);
  }

  private showBanner(text: string | null) {
    const box = el('prompt');
    box.hidden = !text;
    if (box.textContent !== text) box.textContent = text;
  }

  private setAction(label: string | null) {
    const button = el<HTMLButtonElement>('playBtn');
    button.disabled = !label;
    button.textContent = label ?? 'Play';
  }

  toast(text: string, ms = 2200) {
    const box = el('toast');
    box.textContent = text;
    box.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => box.classList.remove('show'), ms);
  }

  private checkRotation() {
    el('rotate').hidden = this.allowPortrait || !this.settings.touchMode || innerWidth >= innerHeight;
  }
}
