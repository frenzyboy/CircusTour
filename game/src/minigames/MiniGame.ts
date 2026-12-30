import { Group, Matrix4, Ray, Vector3 } from 'three';
import type { PrizeKind } from '../characters/Prizes';
import type { Sound } from '../core/AudioPlayer';

export interface MiniGameInfo {
  name: string;
  /** Shown on the card while they walk up. */
  tagline: string;
  /** How to play, in a few words. */
  hint: string;
  /** Label of the action button. */
  action: string;
  /** Scores that earn one, two, and three stars. */
  goals: [number, number, number];
  /** What the boy carries for her afterwards. */
  prize: PrizeKind;
}

export interface GameHit {
  points: number;
  streak: number;
  /** In world coordinates. */
  position: Vector3;
}

const ROUND_SECONDS = 30, START_DELAY = 1.2;

/**
 * Base class for booth games. `group` sits inside the booth, in the booth's own
 * coordinates: she stands at +Z looking toward -Z, and the counter is 1 m high.
 */
export abstract class MiniGame {
  abstract readonly info: MiniGameInfo;
  readonly group = new Group();
  /** What she holds in front of the camera. */
  readonly held = new Group();
  score = 0;
  timeLeft = 0;
  onHit = (_hit: GameHit) => {};
  /** Text to show at a place in the world, such as 'Oops!'. */
  onNote = (_text: string, _position: Vector3) => {};
  onSound = (_sound: Sound) => {};

  protected playing = false;
  private streak = 0;
  private delay = 0;

  /** Points are multiplied after 3 and 6 hits in a row. */
  get multiplier() { return this.streak >= 6 ? 3 : this.streak >= 3 ? 2 : 1; }

  begin() {
    this.score = this.streak = 0;
    this.timeLeft = ROUND_SECONDS;
    this.delay = START_DELAY;
    this.playing = true;
    this.reset();
  }

  end() { this.playing = false; }

  /** Runs the clock. Called only during a round. */
  tick(dt: number) {
    this.delay = Math.max(0, this.delay - dt);
    if (this.playing && this.delay === 0) this.timeLeft = Math.max(0, this.timeLeft - dt);
  }

  /** Moves the booth's parts. Runs all the time, so the booth looks alive from outside. */
  abstract update(dt: number): void;
  /** She pressed the action button, aiming along `aim` (world coordinates). */
  abstract act(aim: Ray): void;
  /** Override to set up a new round. */
  protected reset() {}

  protected hit(points: number, position: Vector3) {
    this.streak++;
    const earned = points * this.multiplier;
    this.score += earned;
    this.onHit({ points: earned, streak: this.streak, position });
  }

  /** Where the aim crosses the upright plane at depth z, in the booth's coordinates. */
  protected aimAt(aim: Ray, z: number) {
    const local = new Ray().copy(aim).applyMatrix4(new Matrix4().copy(this.group.matrixWorld).invert());
    return local.at((z - local.origin.z) / local.direction.z, new Vector3());
  }

  protected miss() { this.streak = 0; }
}
