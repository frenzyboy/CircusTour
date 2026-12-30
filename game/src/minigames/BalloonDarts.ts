import * as THREE from 'three';
import { mat } from '../world/builders';
import { Balloon } from './Balloon';
import { MiniGame, type MiniGameInfo } from './MiniGame';
import { Toss } from './Toss';

const COLUMNS = 5, ROWS = 3, BOARD_Z = -1.1, COOLDOWN = 0.3, DARTS = 4;
const HAND = new THREE.Vector3(0.35, 1.25, 3.3);

/** Pop balloons with darts. They keep growing: bigger is worth more, but too big and they burst by themselves. */
export class BalloonDarts extends MiniGame {
  readonly info: MiniGameInfo = {
    name: 'Balloon Darts', tagline: 'Pop, pop, pop! 🎈', hint: 'Bigger balloons = more points', action: 'Throw!',
    goals: [500, 1200, 2200], prize: 'balloons',
  };
  private readonly balloons: Balloon[] = [];
  private readonly darts: Toss[] = [];
  private cooldown = 0;
  private nextDart = 0;

  constructor() {
    super();
    for (let i = 0; i < COLUMNS * ROWS; i++) {
      const balloon = new Balloon();
      balloon.mesh.position.set(-1.8 + (i % COLUMNS) * 0.9, 1.3 + Math.floor(i / COLUMNS) * 0.52, BOARD_Z);
      this.balloons.push(balloon);
      this.group.add(balloon.mesh);
    }
    for (let i = 0; i < DARTS; i++) {
      const dart = new Toss(this.buildDart(), 0.12, 0.17);
      this.darts.push(dart);
      this.group.add(dart.object);
    }
  }

  update(dt: number) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.balloons.forEach((b) => b.update(dt));
    this.darts.forEach((d) => d.update(dt));
  }

  act(aim: THREE.Ray) {
    if (!this.playing || this.cooldown > 0) return;
    this.cooldown = COOLDOWN;
    const to = this.aimAt(aim, BOARD_Z + 0.15), dart = this.darts[this.nextDart];
    this.nextDart = (this.nextDart + 1) % DARTS;
    this.onSound('swish');
    dart.throw(HAND, to, () => this.land(to));
  }

  protected override reset() { this.balloons.forEach((b) => b.restart()); }

  private land(at: THREE.Vector3) {
    if (!this.playing) return;
    const balloon = this.balloons.find((b) => b.covers(at));
    if (!balloon) { this.miss(); return; }
    this.hit(balloon.points, this.group.localToWorld(at.clone()));
    this.onSound('pop');
    balloon.pop();
  }

  private buildDart() {
    const dart = new THREE.Group();
    dart.add(
      new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 8).rotateX(Math.PI / 2), mat(0xffd27a, 0.4)),
      new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4).rotateX(-Math.PI / 2).translate(0, 0, 0.14), mat(0xe63950, 0.5)),
    );
    return dart;
  }
}
