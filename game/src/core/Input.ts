import { Vector2 } from 'three';
import type { SettingsStore } from './SettingsStore';
import { el } from '../ui/dom';


const CLICK_SLOP = 6;

/** Merges keyboard, mouse, and touch into one set of values the game reads. */
export class Input {
  /** Strafe (x) and forward (y), length at most 1. */
  move = { x: 0, y: 0 };
  /** point: where she clicked, from -1 to 1 on both axes, when the mouse is free. */
  onAction = (_point?: Vector2) => {};
  /** She tapped the picture itself on a touch screen. */
  onTap = (_point: Vector2) => {};
  onHeart = () => {};
  onMenu = () => {};
  onLeave = () => {};
  enabled = false;

  private keys = new Set<string>();
  private stick = { x: 0, y: 0 };
  private look = { x: 0, y: 0 };
  private runToggle = false;
  private lookPointer: number | null = null;
  private last = { x: 0, y: 0 };
  private dragged = 0;
  /** Some viewers (such as embedded pages) never allow mouse capture; then she drags to look. */
  private lockRefused = false;

  constructor(private canvas: HTMLCanvasElement, private settings: SettingsStore) {
    addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      if (e.code === 'Escape') { this.onMenu(); return; }
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'KeyE') this.onAction();
      if (e.code === 'KeyX') this.onLeave();
      if (e.code === 'KeyH') this.onHeart();
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.reset());
    addEventListener('contextmenu', (e) => e.preventDefault());

    // Leaving pointer lock (Esc) opens the menu; the browser swallows that Esc.
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) this.lockRefused = false;
      else if (this.enabled && !this.settings.touchMode) this.onMenu();
    });
    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement) this.addLook(e.movementX, e.movementY, 0.0022);
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (document.pointerLockElement) { this.onAction(); return; }
      if (this.lookPointer !== null) return;
      this.lookPointer = e.pointerId;
      this.dragged = 0;
      this.last = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.lookPointer) return;
      const dx = e.clientX - this.last.x, dy = e.clientY - this.last.y;
      this.dragged += Math.hypot(dx, dy);
      this.addLook(dx, dy, 0.005);
      this.last = { x: e.clientX, y: e.clientY };
    });
    const endLook = (e: PointerEvent) => {
      if (e.pointerId !== this.lookPointer) return;
      this.lookPointer = null;
      if (e.type !== 'pointerup' || this.dragged >= CLICK_SLOP || !this.enabled) return;
      const point = new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      if (this.settings.touchMode) this.onTap(point);
      else this.clickUnlocked(point);
    };
    canvas.addEventListener('pointerup', endLook);
    canvas.addEventListener('pointercancel', endLook);

    this.setupStick();
    el('menuBtn').addEventListener('click', () => this.onMenu());
    el('heartBtn').addEventListener('pointerdown', () => this.onHeart());
    el('playBtn').addEventListener('click', () => this.onAction());
    el('leaveBtn').addEventListener('click', () => this.onLeave());
    el('runBtn').addEventListener('pointerdown', () => this.setRun(!this.runToggle));

    settings.watch(() => {
      document.body.classList.toggle('touch', this.settings.touchMode);
      document.body.classList.toggle('lefty', settings.current.side === 'right');
      document.body.style.setProperty('--stick', `${settings.current.stickSize}px`);
    });
  }

  get running() {
    return this.runToggle || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  /** Capture the mouse on computers. Must be called from a click. */
  lock() {
    if (this.settings.touchMode || !this.canvas.requestPointerLock) return;
    // Browsers refuse a re-lock right after Esc; the next click tries again.
    Promise.resolve(this.canvas.requestPointerLock()).catch(() => { this.lockRefused = true; });
  }

  update() {
    const k = (...codes: string[]) => (codes.some((c) => this.keys.has(c)) ? 1 : 0);
    let x = this.stick.x + k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
    let y = this.stick.y + k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown');
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    this.move = { x, y };
  }

  /** Look movement since the last call, in radians. */
  takeLook() {
    const l = this.look;
    this.look = { x: 0, y: 0 };
    return l;
  }

  reset() {
    this.keys.clear();
    this.stick = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.lookPointer = null;
    this.setRun(false);
    el('knob').style.transform = '';
  }

  private clickUnlocked(point: Vector2) {
    if (this.lockRefused) this.onAction(point);
    this.lock();
  }

  private setRun(on: boolean) {
    this.runToggle = on;
    el('runBtn').classList.toggle('on', on);
  }

  private addLook(dx: number, dy: number, scale: number) {
    if (!this.enabled) return;
    this.look.x += dx * scale * this.settings.current.sensitivity;
    this.look.y += dy * scale * this.settings.current.sensitivity;
  }

  private setupStick() {
    const base = el('stick'), knob = el('knob');
    let id: number | null = null;
    const set = (e: PointerEvent) => {
      const b = base.getBoundingClientRect(), r = b.width / 2;
      let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r;
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      knob.style.transform = `translate(${x * r * 0.7}px, ${y * r * 0.7}px)`;
      this.stick = len < 0.15 ? { x: 0, y: 0 } : { x, y: -y };
    };
    base.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      id = e.pointerId;
      base.setPointerCapture(id);
      set(e);
    });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === id && this.enabled) set(e); });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      this.stick = { x: 0, y: 0 };
      knob.style.transform = '';
    };
    base.addEventListener('pointerup', end);
    base.addEventListener('pointercancel', end);
  }
}
