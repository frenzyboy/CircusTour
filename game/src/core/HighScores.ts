const KEY = 'circus-tour-scores';

/** The best score of each mini game, remembered between visits. */
export class HighScores {
  private readonly scores: Record<string, number>;

  constructor() {
    this.scores = this.load();
  }

  get(game: string) { return this.scores[game] ?? 0; }

  /** Returns true for a new best. */
  submit(game: string, score: number) {
    if (score <= this.get(game)) return false;
    this.scores[game] = score;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.scores));
    } catch { /* storage is blocked in some private windows */ }
    return true;
  }

  private load(): Record<string, number> {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
