import { el } from './dom';

const DEFAULT_MESSAGE = `Hey you,

Thank you for tonight. The lights were pretty, but I kept looking at you.

Let's do this again soon.`;

// Both files are optional and kept out of git, so a missing one must not break the build.
const [photo] = Object.values(import.meta.glob<string>('../personal/photo.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }));
const [message] = Object.values(import.meta.glob<string>('../personal/message.txt', { eager: true, query: '?raw', import: 'default' }));

/** His letter at the end of the tour: a photo and a personal message. */
export class LetterCard {
  private readonly root = el('letter');

  constructor() {
    const image = el<HTMLImageElement>('letterPhoto');
    if (photo) image.src = photo;
    image.hidden = !photo;
    el('letterText').textContent = message?.trim() || DEFAULT_MESSAGE;
    el('letterClose').onclick = () => this.hide();
  }

  show() {
    this.root.hidden = false;
    el('letterBody').scrollTop = 0;
  }

  hide() { this.root.hidden = true; }
}
