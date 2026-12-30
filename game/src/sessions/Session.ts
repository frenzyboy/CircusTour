import type { PerspectiveCamera, Vector2 } from 'three';
import type { Companion } from '../characters/Companion';
import type { Player } from '../characters/Player';
import type { AudioPlayer } from '../core/AudioPlayer';
import type { Input } from '../core/Input';
import type { Hud } from '../ui/Hud';
import type { SpeechBubble } from '../ui/SpeechBubble';
import type { Transition } from '../ui/Transition';

/** Everything a session needs from the rest of the game. */
export interface Stage {
  player: Player;
  boy: Companion;
  hud: Hud;
  bubble: SpeechBubble;
  audio: AudioPlayer;
  transition: Transition;
  input: Input;
  camera: PerspectiveCamera;
}

/** Something that takes over from walking for a while: a ride or a mini game. */
export abstract class Session {
  /** Called behind the card when a stop is over, after stepping away from it. */
  onDone = (_stars: number) => {};
  private changing = false;

  constructor(protected readonly stage: Stage) {}

  /** True while it is in control. */
  abstract get active(): boolean;
  /** True while the card covers the screen. */
  get busy() { return this.changing; }

  /** point: where she tapped, from -1 to 1 on both axes. Without it, the middle of the screen. */
  abstract act(point?: Vector2): void;
  /** Called every frame, after the world has moved. */
  abstract update(dt: number): void;
  /** Ends with the card. */
  abstract leave(): Promise<void>;
  /** Ends at once, for going back to the entrance. */
  abstract cancel(): void;

  /** Runs `change` while the card hides the screen. */
  protected async behindCard(title: string, line: string, change: () => void) {
    this.changing = true;
    await this.stage.transition.play(title, line, change);
    this.changing = false;
  }

  protected say(lines: string[], seconds?: number) {
    this.stage.bubble.say(lines[Math.floor(Math.random() * lines.length)], seconds);
  }
}
