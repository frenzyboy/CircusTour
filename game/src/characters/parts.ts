import * as THREE from 'three';

// Shapes and materials the characters are built from.

type Vec3 = [number, number, number];
interface PartOptions { scale?: Vec3; rot?: Vec3; shadow?: boolean }

/** Soft, slightly glossy material for skin, cloth, and hair. */
export function soft(color: THREE.ColorRepresentation, roughness = 0.6, sheen = 0, side: THREE.Side = THREE.FrontSide) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, sheen, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.6, side });
}

export function part(geo: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, pos: Vec3 = [0, 0, 0], { scale, rot, shadow = true }: PartOptions = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  if (scale) m.scale.set(...scale);
  if (rot) m.rotation.set(...rot);
  m.castShadow = shadow;
  parent.add(m);
  return m;
}

/** A hair shell: [radius, height] points spun around the head. Angle 0 is the face. */
export function hairShell(points: [number, number][], material: THREE.Material, head: THREE.Object3D, start = 0, length = Math.PI * 2) {
  const profile = points.map(([x, y]) => new THREE.Vector2(x, y));
  return part(new THREE.LatheGeometry(profile, 40, start, length), material, head);
}

export function pleatedSkirt(top: number, bottom: number, height: number, pleats: number) {
  const segments = pleats * 2;
  const geo = new THREE.CylinderGeometry(top, bottom, height, segments, 4, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const towardHem = (height / 2 - pos.getY(i)) / height;
    const k = 1 + ((i % (segments + 1)) % 2 ? 0.07 : -0.02) * towardHem;
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.9, 0.1, -0.45, 0.75, 0, 0.3);
  s.bezierCurveTo(0.45, 0.75, 0.9, 0.1, 0, -0.5);
  return s;
}

/** A puffy heart about 1 unit tall. */
export function heartGeometry() {
  const geo = new THREE.ExtrudeGeometry(heartShape(), { depth: 0.16, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 14 });
  return geo.center();
}

/** Soft round glow, used for blushing cheeks. */
export function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
