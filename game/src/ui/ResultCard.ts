import { el } from './dom';

interface Result { score: number; stars: number; best: number; isBest: boolean; prize: { name: string; emoji: string } }

const TITLES = ['So close!', 'Nice one!', 'Great job!', 'Perfect!'];

/** The card at the end of a mini game. */
export class ResultCard {
  onAgain = () => {};
  onDone = () => {};
  private readonly root = el('result');

  constructor() {
    el('againBtn').onclick = () => this.onAgain();
    el('doneBtn').onclick = () => this.onDone();
  }

  show({ score, stars, best, isBest, prize }: Result) {
    el('resultTitle').textContent = TITLES[stars];
    el('resultStars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    el('resultStars').setAttribute('aria-label', `${stars} of 3 stars`);
    el('resultScore').textContent = `${score}`;
    el('resultBest').textContent = isBest ? 'New best score! 🎉' : `Best: ${best}`;
    el('resultPrize').textContent = `You won ${prize.name}! ${prize.emoji}`;
    this.root.hidden = false;
  }

  hide() { this.root.hidden = true; }
}
