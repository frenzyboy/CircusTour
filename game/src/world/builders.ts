import * as THREE from 'three';

// Small helpers shared by everything in the fairground.

/** Matte material; emissive makes it glow at night. */
export const mat = (color: number, emissive = 0) =>
  new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: emissive });

export function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function stripes(a: string, b: string, count: number) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 4;
  const g = c.getContext('2d')!, w = 256 / (count * 2);
  for (let i = 0; i < count * 2; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w, 0, w + 1, 4); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function sign(text: string, width: number) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d')!;
  const pink = g.createLinearGradient(0, 0, 512, 96);
  pink.addColorStop(0, '#ff6b95');
  pink.addColorStop(1, '#e63950');
  g.fillStyle = pink; g.fillRect(0, 0, 512, 96);
  g.strokeStyle = '#ffe3ec'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88);
  g.fillStyle = '#ffffff'; g.font = '50px Pacifico, cursive';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 48, 470);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, width * 96 / 512), new THREE.MeshBasicMaterial({ map: t }));
}
