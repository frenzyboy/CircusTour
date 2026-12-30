import type { PerspectiveCamera } from 'three';
import type { Companion } from '../characters/Companion';
import type { Player } from '../characters/Player';
import type { Hud } from '../ui/Hud';
import type { SpeechBubble } from '../ui/SpeechBubble';
import type { Transition } from '../ui/Transition';
import type { Ride } from '../world/rides/Ride';
import type { AudioPlayer } from './AudioPlayer';
import type { Input } from './Input';

const GOODBYES = ['Again! Again! 🥰', 'That was so fun! 💕', 'My legs are wobbly 😂'];

/** Takes the couple through a ride: getting on, riding, and getting off. */
export class RideSession {
  private ride: Ride | null = null;
  private changing = false;

  constructor(
    private readonly player: Player, private readonly boy: Companion, private readonly hud: Hud,
    private readonly bubble: SpeechBubble, private readonly audio: AudioPlayer, private readonly transition: Transition,
  ) {}

  get riding() { return this.ride !== null; }
  /** True while the card covers the screen. */
  get busy() { return this.changing; }

  async board(ride: Ride) {
    if (this.changing || this.ride) return;
    this.changing = true;
    ride.onSay = (line) => this.bubble.say(line, 4);
    ride.onSound = (sound) => this.audio.play(sound);
    await this.transition.play(ride.info.name, ride.info.tagline, () => {
      this.ride = ride;
      ride.begin();
      this.player.face(ride.info.startLook);
      this.hud.showRide(ride.info);
    });
    this.changing = false;
    this.bubble.say(ride.info.greeting, 3);
  }

  act() {
    if (!this.ride || this.changing) return;
    this.ride.act();
    this.audio.play(this.ride.info.sound);
  }

  async leave() {
    const { ride } = this;
    if (!ride || this.changing) return;
    this.changing = true;
    await this.transition.play('What a ride!', 'Where to next? 🎪', () => this.stepOff(ride));
    this.changing = false;
    this.bubble.say(GOODBYES[Math.floor(Math.random() * GOODBYES.length)]);
  }

  /** Ends the ride at once, for going back to the entrance. */
  cancel() {
    if (this.ride) this.stepOff(this.ride);
  }

  /** Call after the world has moved, so both stay exactly on their seats. */
  update(dt: number, input: Input, camera: PerspectiveCamera) {
    const { ride } = this;
    if (!ride) return;
    this.player.look(input);
    this.player.sitOn(ride.herSeat, camera);
    this.boy.sitOn(ride.hisSeat, camera.position, ride.pose, dt);
    if (ride.finished) void this.leave();
  }

  private stepOff(ride: Ride) {
    const { x, z } = ride.spot.position, yaw = ride.facing;
    ride.end();
    this.ride = null;
    this.hud.showRide(null);
    this.player.place(x, z, yaw);
    this.boy.place({ x: x - Math.sin(yaw) * 1.6 + Math.cos(yaw) * 1.1, z: z - Math.cos(yaw) * 1.6 - Math.sin(yaw) * 1.1 }, yaw);
  }
}
