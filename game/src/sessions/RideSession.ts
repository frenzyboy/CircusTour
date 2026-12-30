import type { Ride } from '../world/rides/Ride';
import { Session } from './Session';

/** Takes the couple through a ride: getting on, riding, and getting off. */
export class RideSession extends Session {
  private ride: Ride | null = null;

  get active() { return this.ride !== null; }

  async board(ride: Ride) {
    if (this.busy || this.ride) return;
    const { player, hud, bubble, audio } = this.stage, { info } = ride;
    ride.onSay = (line) => bubble.say(line, 4);
    ride.onSound = (sound) => audio.play(sound);
    await this.behindCard(info.name, info.tagline, () => {
      this.ride = ride;
      ride.begin();
      player.face(info.startLook);
      hud.showControls({ name: info.name, action: info.action, leave: 'Get off' });
    });
    this.say([info.greeting], 3);
  }

  act() {
    if (!this.ride || this.busy) return;
    this.ride.act();
    this.stage.audio.play(this.ride.info.sound);
  }

  async leave() {
    const { ride } = this;
    if (!ride || this.busy) return;
    await this.behindCard('What a ride!', 'Hold my hand 💕', () => {
      const { finished } = ride;
      this.stepOff(ride);
      // Getting off early still counts, unless the ride must be finished.
      if (finished || !ride.info.mustFinish) this.onDone(0);
    });
  }

  cancel() {
    if (this.ride) this.stepOff(this.ride);
  }

  /** Runs after the world has moved, so both stay exactly on their seats. */
  update(dt: number) {
    const { ride } = this, { player, boy, input, camera } = this.stage;
    if (!ride) return;
    player.look(input);
    player.sitOn(ride.herSeat, camera);
    boy.prizes.lowRoof = !!ride.info.lowRoof;
    boy.sitOn(ride.hisSeat, camera.position, ride.pose, dt);
    if (ride.finished) void this.leave();
  }

  private stepOff(ride: Ride) {
    const { player, boy, hud } = this.stage, { x, z } = ride.spot.position, yaw = ride.facing;
    ride.end();
    this.ride = null;
    hud.showControls(null);
    player.place(x, z, yaw);
    boy.place({ x: x - Math.sin(yaw) * 1.6 + Math.cos(yaw) * 1.1, z: z - Math.cos(yaw) * 1.6 - Math.sin(yaw) * 1.1 }, yaw);
  }
}
