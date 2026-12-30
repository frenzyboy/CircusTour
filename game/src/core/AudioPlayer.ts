import type { SettingsStore } from './SettingsStore';

export type Sound = 'chime' | 'whoosh' | 'boom' | 'pop' | 'ding' | 'swish' | 'thud';

// A small original waltz: [bass, chord] per bar, and three melody beats per bar (MIDI notes, 0 = rest).
const BARS: [number, number[]][] = [
  [48, [64, 67]], [43, [62, 67]], [48, [64, 67]], [43, [62, 65]],
  [45, [60, 64]], [41, [60, 65]], [43, [59, 65]], [48, [64, 67]],
];
const MELODY = [76, 79, 84, 83, 79, 74, 76, 72, 79, 77, 74, 0, 72, 76, 81, 81, 77, 72, 74, 71, 74, 72, 0, 0];
const BEAT = 0.36;

/** Plays the music and sound effects. Everything is synthesised, so there are no sound files. */
export class AudioPlayer {
  private ctx?: AudioContext;
  private music?: GainNode;
  private effects?: GainNode;
  private beat = 0;
  private nextBeat = 0;

  constructor(private readonly settings: SettingsStore) {}

  /** Must first be called from a tap or click, or browsers keep it silent. */
  start() {
    if (this.ctx) return;
    const ctx = (this.ctx = new AudioContext());
    const music = (this.music = ctx.createGain());
    const effects = (this.effects = ctx.createGain());
    music.connect(ctx.destination);
    effects.connect(ctx.destination);
    this.settings.watch(() => {
      music.gain.value = !this.settings.current.muted && this.settings.current.music ? 0.35 : 0;
      effects.gain.value = !this.settings.current.muted && this.settings.current.sound ? 0.5 : 0;
    });
    document.addEventListener('visibilitychange', () => {
      void (document.hidden ? ctx.suspend() : ctx.resume());
    });
    setInterval(() => this.scheduleMusic(), 100);
  }

  chime() {
    [76, 81, 88].forEach((n, i) => this.note(n, i * 0.08, 0.4, 0.3, 'sine', this.effects));
  }

  play(sound: Sound) {
    if (sound === 'chime') this.chime();
    if (sound === 'whoosh') this.noise(0.5, 500, 1800, 0.35);
    if (sound === 'pop') this.noise(0.09, 2600, 500, 0.5);
    if (sound === 'swish') this.noise(0.16, 1500, 500, 0.25);
    if (sound === 'thud') this.note(38, 0, 0.18, 0.7, 'triangle', this.effects);
    if (sound === 'ding') this.note(88 + Math.floor(Math.random() * 3) * 2, 0.05, 0.3, 0.3, 'sine', this.effects);
    if (sound === 'boom') this.noise(1.1, 900, 80, 0.9);
  }

  footstep() {
    this.note(34 + Math.random() * 4, 0, 0.07, 0.35, 'triangle', this.effects);
  }

  private scheduleMusic() {
    const now = this.ctx!.currentTime;
    if (this.nextBeat < now) this.nextBeat = now + 0.05;
    while (this.nextBeat < now + 0.4) {
      const i = this.beat % MELODY.length, [bass, chord] = BARS[Math.floor(i / 3)], delay = this.nextBeat - now;
      if (i % 3 === 0) this.note(bass, delay, 0.3, 0.3, 'triangle', this.music);
      else chord.forEach((n) => this.note(n, delay, 0.18, 0.08, 'triangle', this.music));
      if (MELODY[i]) this.note(MELODY[i], delay, 0.34, 0.12, 'square', this.music);
      this.beat++;
      this.nextBeat += BEAT;
    }
  }

  /** A burst of noise whose tone slides from one pitch to another. */
  private noise(length: number, from: number, to: number, volume: number) {
    if (!this.ctx || !this.effects) return;
    const { ctx } = this, at = ctx.currentTime, buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(gain).connect(this.effects);
    source.start(at);
  }

  private note(midi: number, delay: number, length: number, volume: number, type: OscillatorType, out?: AudioNode) {
    if (!this.ctx || !out) return;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain(), at = this.ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length);
  }
}
