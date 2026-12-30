import { PRIZES, type PrizeKind } from '../characters/Prizes';
import { el } from './dom';

/** The card at the end of the tour. */
export class EndingCard {
  onAgain = () => {};
  onLetter = () => {};
  private readonly root = el('ending');

  constructor() {
    el('endingBtn').onclick = () => this.onAgain();
    el('letterBtn').onclick = () => this.onLetter();
  }

  show(prizes: PrizeKind[], stars: number, maxStars: number) {
    el('endingPrizes').textContent = prizes.map((p) => PRIZES[p].emoji).join(' ');
    el('endingStars').textContent = `⭐ ${stars} of ${maxStars} stars`;
    this.root.hidden = false;
  }

  hide() { this.root.hidden = true; }
}
