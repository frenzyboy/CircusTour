export interface Settings {
  joystick: 'auto' | 'on' | 'off';
  side: 'left' | 'right';
  stickSize: number;
  sensitivity: number;
  muted: boolean;
  music: boolean;
  sound: boolean;
  graphics: 'low' | 'high';
}

const KEY = 'circus-tour-settings';

/** The player's choices from the menu, remembered between visits. */
export class SettingsStore {
  private readonly coarse = matchMedia('(pointer: coarse)');
  private readonly listeners: (() => void)[] = [];
  private readonly values: Settings;

  constructor() {
    this.values = {
      joystick: 'auto', side: 'left', stickSize: 130, sensitivity: 1,
      muted: false, music: true, sound: true, graphics: this.coarse.matches ? 'low' : 'high',
      ...this.load(),
    };
  }

  get current(): Readonly<Settings> { return this.values; }

  /** True when the on-screen joystick and drag-to-look are in use. */
  get touchMode() {
    const { joystick } = this.values;
    return joystick === 'on' || (joystick === 'auto' && this.coarse.matches);
  }

  set<K extends keyof Settings>(key: K, value: Settings[K]) {
    this.values[key] = value;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.values));
    } catch { /* storage is blocked in some private windows */ }
    this.listeners.forEach((fn) => fn());
  }

  /** Runs fn now and again after every change. */
  watch(fn: () => void) {
    this.listeners.push(fn);
    fn();
  }

  private load(): Partial<Settings> {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
