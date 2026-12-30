import type { PlaySpot } from '../world/PlaySpot';

/** A place on the tour: a booth or a ride. */
export interface Stop {
  readonly name: string;
  readonly spot: PlaySpot;
}

interface Progress { index: number; stars: Record<string, number> }

const KEY = 'circus-tour-progress';

/** The one-way route. Only the current stop is open; finishing it opens the next. */
export class Tour<T extends Stop> {
  private progress: Progress;

  constructor(readonly stops: T[]) {
    this.progress = this.load();
    this.openCurrent();
  }

  /** The stop to visit now, or null when the tour is over. */
  get current(): T | null { return this.stops[this.progress.index] ?? null; }
  get number() { return this.progress.index + 1; }
  get finished() { return this.current === null; }
  get visited(): T[] { return this.stops.slice(0, this.progress.index); }
  get totalStars() { return Object.values(this.progress.stars).reduce((sum, n) => sum + n, 0); }

  isLast(stop: T) { return stop === this.stops[this.stops.length - 1]; }

  complete(stars = 0) {
    const { current } = this;
    if (!current) return;
    if (stars) this.progress.stars[current.name] = stars;
    this.progress.index++;
    this.openCurrent();
    this.save();
  }

  restart() {
    this.progress = { index: 0, stars: {} };
    this.openCurrent();
    this.save();
  }

  private openCurrent() {
    this.stops.forEach((stop) => { stop.spot.open = stop === this.current; });
  }

  /** A finished tour starts from the beginning next time. */
  private save() {
    try {
      if (this.finished) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify(this.progress));
    } catch { /* storage is blocked in some private windows */ }
  }

  private load(): Progress {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Progress | null;
      if (saved && Number.isInteger(saved.index) && this.stops[saved.index]) return { index: saved.index, stars: saved.stars ?? {} };
    } catch { /* unreadable: start fresh */ }
    return { index: 0, stars: {} };
  }
}
