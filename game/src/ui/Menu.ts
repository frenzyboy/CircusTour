import type { Settings, SettingsStore } from '../core/SettingsStore';
import { el } from './dom';

/** The settings menu. */
export class Menu {
  onResume = () => {};
  onRestart = () => {};
  private confirming = false;
  private readonly root = el('menu');
  private readonly rows = el('menuRows');

  constructor(private readonly settings: SettingsStore) {
    this.addChoice('Joystick', 'joystick', [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']]);
    this.addChoice('Joystick side', 'side', [['left', 'Left'], ['right', 'Right']]);
    this.addSlider('Joystick size', 'stickSize', 100, 180, 5);
    this.addSlider('Look speed', 'sensitivity', 0.3, 2.5, 0.1);
    this.addToggle('Music', 'music');
    this.addToggle('Sound effects', 'sound');
    this.addChoice('Graphics', 'graphics', [['high', 'High'], ['low', 'Low (faster)']]);
    el('resumeBtn').onclick = () => this.onResume();
    el('restartBtn').onclick = () => this.confirmRestart();
  }

  set open(open: boolean) {
    this.root.hidden = !open;
    this.setConfirming(false);
  }

  /** Starting over loses the prizes, so it takes two taps. */
  private confirmRestart() {
    if (this.confirming) this.onRestart();
    else this.setConfirming(true);
  }

  private setConfirming(confirming: boolean) {
    this.confirming = confirming;
    el('restartBtn').textContent = confirming ? 'Lose all prizes?' : 'Start over';
  }

  private addRow(label: string, control: HTMLElement) {
    const row = document.createElement('label');
    row.className = 'row';
    row.append(label, control);
    this.rows.append(row);
  }

  private addChoice<K extends 'joystick' | 'side' | 'graphics'>(label: string, key: K, options: [Settings[K], string][]) {
    const select = document.createElement('select');
    for (const [value, text] of options) select.add(new Option(text, value));
    select.value = this.settings.current[key];
    select.onchange = () => this.settings.set(key, select.value as Settings[K]);
    this.addRow(label, select);
  }

  private addSlider(label: string, key: 'stickSize' | 'sensitivity', min: number, max: number, step: number) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'range', min: `${min}`, max: `${max}`, step: `${step}` });
    input.value = `${this.settings.current[key]}`;
    input.oninput = () => this.settings.set(key, Number(input.value));
    this.addRow(label, input);
  }

  private addToggle(label: string, key: 'music' | 'sound') {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = this.settings.current[key];
    input.onchange = () => this.settings.set(key, input.checked);
    this.addRow(label, input);
  }
}
