import { el } from './dom';

const FADE_MS = 500, HOLD_MS = 900;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** A card that covers the screen while the scene changes behind it. */
export class Transition {
  private readonly card = el('cut');

  async play(title: string, line: string, change: () => void) {
    el('cutTitle').textContent = title;
    el('cutLine').textContent = line;
    this.card.classList.add('on');
    await pause(FADE_MS);
    change();
    await pause(HOLD_MS);
    this.card.classList.remove('on');
  }
}
