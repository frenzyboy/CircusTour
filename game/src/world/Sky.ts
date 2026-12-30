import * as THREE from 'three';

/** Night sky, stars, and the lights that cover the whole scene. */
export class Sky {
  private readonly moon: THREE.DirectionalLight;

  constructor(scene: THREE.Scene) {
    scene.background = new THREE.Color(0x160d33);
    scene.fog = new THREE.Fog(0x160d33, 35, 110);
    scene.add(new THREE.HemisphereLight(0x9a8cff, 0x7a5a70, 2.4));
    this.moon = new THREE.DirectionalLight(0xffe2c0, 1.6);
    this.moon.position.set(25, 40, 20);
    this.moon.shadow.mapSize.set(2048, 2048);
    Object.assign(this.moon.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, far: 110 });
    this.moon.shadow.bias = -0.0008;
    this.moon.shadow.normalBias = 0.04;
    scene.add(this.moon);
    const stars = new Float32Array(900);
    for (let i = 0; i < 300; i++) {
      const a = Math.random() * Math.PI * 2, h = 0.12 + Math.random() * 0.85, r = Math.sqrt(1 - h * h);
      stars.set([Math.cos(a) * r * 180, h * 180, Math.sin(a) * r * 180], i * 3);
    }
    const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stars, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false })));
  }

  setQuality(high: boolean) {
    this.moon.castShadow = high;
  }
}
