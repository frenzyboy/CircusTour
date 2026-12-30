import * as THREE from 'three';
import { glowTexture } from '../core/glowTexture';
import { part, soft } from './parts';

export interface Look {
  skin: string;
  hair: string;
  iris: string;
  /** Jacket or sleeves. */
  top: string;
  laces: string;
  scale: number;
}

const HEAD_RADIUS = 0.55;
const SHADOWLESS = { shadow: false };
const HIP_HEIGHT = 0.56;
const { lerp } = THREE.MathUtils;

/**
 * Soft 3D cartoon kid with a big head. Holds everything the boy and girl share:
 * face, arms, shoes, and movement. Front is +Z, the character's left is +X.
 */
export abstract class Character {
  readonly root = new THREE.Group();
  /** Where a speech bubble points to. */
  readonly bubbleAnchor = new THREE.Object3D();
  waving = false;
  cheering = false;
  happy = false;
  sitting: 'chair' | 'saddle' | null = null;
  /** Holds the arms forward, around prizes. */
  carrying = false;
  /** Turns the head left (positive) or right, in radians. */
  headTurn = 0;

  protected readonly body = new THREE.Group();
  protected readonly head = new THREE.Group();
  protected readonly legs: THREE.Group[];
  protected readonly skin: THREE.Material;
  protected readonly skinShade: THREE.Material;
  protected readonly hair: THREE.Material;
  protected readonly white = soft('#f7f4f0', 0.7);

  private readonly arms: THREE.Group[];
  private readonly eyes: THREE.Group[] = [];
  private readonly mouth = new THREE.Group();
  private readonly seed = Math.random() * 10;
  private time = 0;
  private stride = 0;
  private blink = 2;

  constructor(protected readonly look: Look, cuff?: THREE.Material) {
    this.skin = soft(look.skin, 0.55, 0.4);
    this.skinShade = soft(new THREE.Color(look.skin).multiplyScalar(0.88));
    this.hair = soft(look.hair, 0.5, 0, THREE.DoubleSide);
    this.root.scale.setScalar(look.scale);
    this.root.add(this.body);
    this.head.position.y = 1.82;
    this.bubbleAnchor.position.y = 2.65;
    this.body.add(this.head, this.bubbleAnchor);
    part(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 12), this.skin, this.body, [0, 1.38, 0]);
    this.legs = [-1, 1].map((side) => this.buildLeg(side));
    this.arms = [-1, 1].map((side) => this.buildArm(side, cuff));
    this.buildFace();
  }

  /** Fixes something to a part of the body, so it moves along. */
  attach(place: 'body' | 'head' | 'rightHand', object: THREE.Object3D, x: number, y: number, z: number) {
    object.position.set(x, y, z);
    const parent = { body: this.body, head: this.head, rightHand: this.arms[0] }[place];
    parent.add(object);
  }

  /** Raises the speech bubble above a hat. */
  set tall(tall: boolean) { this.bubbleAnchor.position.y = tall ? 3 : 2.65; }

  /** Puts the character on the ground, facing the given way, with nothing else going on. */
  stand(x: number, z: number, facing: number) {
    this.root.position.set(x, 0, z);
    this.root.rotation.set(0, facing, 0);
    this.sitting = null;
    this.headTurn = 0;
    this.waving = this.cheering = false;
  }

  /** speed: how fast the character is walking, in metres per second. */
  update(dt: number, speed = 0) {
    this.time += dt;
    this.animateBody(dt, speed);
    this.animateArms(dt, speed);
    this.animateFace(dt);
  }

  /** A point on the surface of the face. */
  protected onFace(x: number, y: number, out = 0): [number, number, number] {
    const z = Math.sqrt(Math.max(0, HEAD_RADIUS ** 2 - (x / 1.04) ** 2 - (y / 0.97) ** 2)) * 0.97;
    return [x, y, z + out];
  }

  private buildLeg(side: number) {
    const hip = new THREE.Group(), shoe = new THREE.Group();
    hip.position.set(0.12 * side, HIP_HEIGHT, 0);
    shoe.position.set(0, -0.48, 0.05);
    part(new THREE.CapsuleGeometry(0.1, 0.14, 6, 14), soft('#ffffff', 0.5), shoe, [0, 0.02, 0], { rot: [Math.PI / 2, 0, 0], scale: [1.05, 1, 0.85] });
    part(new THREE.BoxGeometry(0.22, 0.04, 0.36), soft('#d9d4cf', 0.7), shoe, [0, -0.06, 0]);
    part(new THREE.BoxGeometry(0.1, 0.02, 0.1), soft(this.look.laces), shoe, [0, 0.1, 0.06], { rot: [0.5, 0, 0] });
    hip.add(shoe);
    this.body.add(hip);
    return hip;
  }

  private buildArm(side: number, cuff?: THREE.Material) {
    const shoulder = new THREE.Group(), sleeve = soft(this.look.top, 0.7, 0.4);
    shoulder.position.set(0.3 * side, 1.26, 0);
    part(new THREE.SphereGeometry(0.088, 14, 10), sleeve, shoulder, [-0.015 * side, -0.03, 0]);
    part(new THREE.CapsuleGeometry(0.075, 0.28, 6, 12), sleeve, shoulder, [0, -0.2, 0]);
    part(new THREE.TorusGeometry(0.07, 0.028, 8, 16), cuff ?? sleeve, shoulder, [0, -0.36, 0], { rot: [Math.PI / 2, 0, 0] });
    part(new THREE.SphereGeometry(0.085, 14, 10), this.skin, shoulder, [0, -0.45, 0], { scale: [0.9, 1.05, 0.75] });
    part(new THREE.SphereGeometry(0.035, 8, 6), this.skin, shoulder, [-0.05 * side, -0.42, 0.04]);
    this.body.add(shoulder);
    return shoulder;
  }

  private buildFace() {
    part(new THREE.SphereGeometry(HEAD_RADIUS, 36, 26), this.skin, this.head, [0, 0, 0], { scale: [1.04, 0.97, 0.97] });
    part(new THREE.SphereGeometry(0.05, 14, 10), this.skinShade, this.head, this.onFace(0, -0.11, -0.015), { scale: [1.2, 0.85, 0.9], shadow: false });
    const blush = new THREE.MeshBasicMaterial({ map: glowTexture(), color: '#ff6f8e', transparent: true, opacity: 0.55, depthWrite: false });
    for (const side of [-1, 1]) {
      this.eyes.push(this.buildEye(side));
      part(new THREE.CapsuleGeometry(0.022, 0.12, 4, 8), this.hair, this.head, this.onFace(0.2 * side, 0.2, 0.005), { rot: [-0.3, 0.35 * side, (Math.PI / 2 + 0.18) * side], shadow: false });
      part(new THREE.PlaneGeometry(0.2, 0.14), blush, this.head, this.onFace(0.31 * side, -0.14, 0.01), { rot: [0, Math.asin(0.31 / HEAD_RADIUS) * side, 0], shadow: false });
    }
    this.buildMouth();
  }

  private buildEye(side: number) {
    const eye = new THREE.Group(), x = 0.2 * side;
    eye.position.set(...this.onFace(x, -0.02, -0.03));
    eye.rotation.set(0.02, Math.asin(x / HEAD_RADIUS) * 0.9, 0);
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    part(new THREE.SphereGeometry(0.135, 24, 18), soft('#ffffff', 0.2), eye, [0, 0, 0], { scale: [0.92, 1.1, 0.45], shadow: false });
    part(new THREE.SphereGeometry(0.106, 24, 18), soft(this.look.iris, 0.25), eye, [0, -0.01, 0.035], { scale: [0.95, 1.05, 0.35], shadow: false });
    part(new THREE.SphereGeometry(0.055, 16, 12), soft('#120c0e', 0.2), eye, [0, -0.01, 0.06], { scale: [1, 1.05, 0.3], shadow: false });
    part(new THREE.SphereGeometry(0.03, 10, 8), shine, eye, [0.035, 0.035, 0.075], SHADOWLESS);
    part(new THREE.SphereGeometry(0.014, 8, 6), shine, eye, [-0.035, -0.04, 0.072], SHADOWLESS);
    this.decorateEye(eye, side);
    this.head.add(eye);
    return eye;
  }

  /** Override to add eyelashes. Runs during construction, so use only what is passed in. */
  protected decorateEye(_eye: THREE.Group, _side: number) {}

  private buildMouth() {
    this.mouth.position.set(...this.onFace(0, -0.25, 0.004));
    this.mouth.rotation.x = 0.45;
    this.head.add(this.mouth);
    const lips = new THREE.Shape();
    lips.moveTo(-0.11, 0.02);
    lips.quadraticCurveTo(0, 0, 0.11, 0.02);
    lips.quadraticCurveTo(0.1, -0.1, 0, -0.11);
    lips.quadraticCurveTo(-0.1, -0.1, -0.11, 0.02);
    const teeth = new THREE.Shape();
    teeth.moveTo(-0.085, 0.012);
    teeth.quadraticCurveTo(0, -0.004, 0.085, 0.012);
    teeth.lineTo(0.075, -0.02);
    teeth.quadraticCurveTo(0, -0.03, -0.075, -0.02);
    const flat = (color: string) => new THREE.MeshBasicMaterial({ color });
    part(new THREE.ShapeGeometry(lips, 16), flat('#5e1a28'), this.mouth, [0, 0, 0], SHADOWLESS);
    part(new THREE.ShapeGeometry(teeth, 12), flat('#fbf7f2'), this.mouth, [0, 0, 0.002], SHADOWLESS);
    part(new THREE.CircleGeometry(0.05, 16), flat('#e0707e'), this.mouth, [0, -0.075, 0.002], { scale: [1.2, 0.55, 1], shadow: false });
  }

  private animateBody(dt: number, speed: number) {
    const k = 1 - Math.exp(-dt * 10), t = this.time + this.seed, moving = speed > 0;
    this.stride += dt * (6 + speed * 2.2);
    const swing = moving ? Math.sin(this.stride) * 0.6 : 0;
    const lift = this.sitting === 'chair' ? -1.4 : this.sitting === 'saddle' ? -0.5 : 0;
    const spread = this.sitting === 'saddle' ? 0.5 : 0;
    this.legs.forEach((leg, i) => {
      const side = i ? 1 : -1;
      leg.rotation.x = lerp(leg.rotation.x, lift - swing * side, k);
      leg.rotation.z = lerp(leg.rotation.z, spread * side, k);
    });
    const hop = this.cheering ? Math.abs(Math.sin(this.time * 6)) * 0.25 : moving ? Math.abs(Math.sin(this.stride)) * 0.05 : 0;
    const seat = this.sitting ? -HIP_HEIGHT + 0.08 : 0; // hips on the seat
    this.body.position.y = lerp(this.body.position.y, seat + hop + Math.sin(t * 2.4) * 0.012, k * 2 > 1 ? 1 : k * 2);
    this.body.rotation.z = Math.sin(t * 1.2) * 0.03;
    this.head.rotation.x = Math.sin(t * 0.7) * 0.04;
    this.head.rotation.y = lerp(this.head.rotation.y, this.headTurn, k);
    this.head.rotation.z = Math.sin(t * 0.9) * 0.06;
  }

  private animateArms(dt: number, speed: number) {
    const k = 1 - Math.exp(-dt * 10);
    const swing = speed > 0 && !this.cheering ? Math.sin(this.stride) * (this.carrying ? 0.1 : 0.5) : 0;
    const reach = this.cheering ? 0 : this.carrying ? -0.95 : this.sitting ? -0.8 : 0;
    let right = -0.12, left = 0.12;
    if (this.waving) right = -2.5 + Math.sin(this.time * 10) * 0.35;
    if (this.cheering) {
      right = -2.7 + Math.sin(this.time * 9) * 0.2;
      left = -right;
    }
    this.arms[0].rotation.z = lerp(this.arms[0].rotation.z, right, k);
    this.arms[1].rotation.z = lerp(this.arms[1].rotation.z, left, k);
    this.arms[0].rotation.x = lerp(this.arms[0].rotation.x, this.waving ? 0 : reach - swing, k);
    this.arms[1].rotation.x = lerp(this.arms[1].rotation.x, reach + swing, k);
  }

  private animateFace(dt: number) {
    const k = 1 - Math.exp(-dt * 10);
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 2 + Math.random() * 3.5;
    this.eyes.forEach((eye) => { eye.scale.y = this.blink < 0 ? 0.1 : this.happy ? 0.8 : 1; });
    this.mouth.scale.x = lerp(this.mouth.scale.x, this.happy ? 1.2 : 1, k);
    this.mouth.scale.y = lerp(this.mouth.scale.y, this.happy ? 1.25 : 0.8, k);
  }
}
