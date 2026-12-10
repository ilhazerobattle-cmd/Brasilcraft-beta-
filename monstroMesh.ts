import * as THREE from 'three';

/**
 * Monstro do desenho de referência, feito com primitivas do Three.js.
 *
 * Pés no y = 0, altura total ≈ 2.6 unidades, de frente para +Z.
 * Proporções tiradas do desenho: cabeça com crista de espinhos, rosto com
 * olhos negros e dentes, olho em amêndoa no peito, braços muito longos com
 * mãos de dedos finos e garras, olhos nas palmas e no pulso, pernas longas
 * com pés de garras. O contorno de tinta é um casco invertido escuro.
 *
 * Não depende de texturas externas: a pele é gerada em canvas.
 */

export const MONSTRO_HEIGHT = 2.6;

const UP = new THREE.Vector3(0, 1, 0);
const UNIT_SCALE = new THREE.Vector3(1, 1, 1);
const SPHERE = new THREE.SphereGeometry(1, 16, 12); // compartilhada por todas as "bolhas"

interface MonstroMaterials {
  skin: THREE.MeshStandardMaterial;
  ink: THREE.MeshStandardMaterial;
  tooth: THREE.MeshStandardMaterial;
  outline: THREE.MeshBasicMaterial;
}

let matCache: MonstroMaterials | null = null;

function makeSkinTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = '#c9c0ab';
    g.fillRect(0, 0, size, size);

    // Manchas de tom mais escuro, como a sombra do desenho
    for (let i = 0; i < 350; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 3 + Math.random() * 12;
      g.fillStyle = `rgba(110, 100, 85, ${0.04 + Math.random() * 0.08})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // Hachuras finas na vertical, imitando as fibras musculares do desenho
    g.strokeStyle = 'rgba(25, 20, 16, 0.4)';
    g.lineCap = 'round';
    for (let i = 0; i < 280; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 8 + Math.random() * 22;
      const ang = Math.PI / 2 + (Math.random() - 0.5) * 0.7;
      g.lineWidth = 0.6 + Math.random() * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function getMaterials(): MonstroMaterials {
  if (matCache) return matCache;
  matCache = {
    skin: new THREE.MeshStandardMaterial({
      color: 0xbdb4a0,
      map: makeSkinTexture(),
      roughness: 0.9,
      metalness: 0,
    }),
    ink: new THREE.MeshStandardMaterial({ color: 0x14110e, roughness: 0.55 }),
    tooth: new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.35 }),
    outline: new THREE.MeshBasicMaterial({ color: 0x14110e, side: THREE.BackSide }),
  };
  return matCache;
}

function quatFrom(dir: THREE.Vector3): THREE.Quaternion {
  return new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: THREE.Vector3,
  quat: THREE.Quaternion,
  scale: THREE.Vector3,
  outline: boolean,
): void {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pos);
  mesh.quaternion.copy(quat);
  mesh.scale.copy(scale);
  parent.add(mesh);

  if (outline) {
    const edge = new THREE.Mesh(geo, getMaterials().outline);
    edge.position.copy(pos);
    edge.quaternion.copy(quat);
    edge.scale.copy(scale).multiplyScalar(1.05);
    parent.add(edge);
  }
}

/** Elipsoide (cabeça, peito, palma, pé...). */
function blob(
  parent: THREE.Object3D,
  pos: THREE.Vector3,
  sx: number,
  sy: number,
  sz: number,
  mat: THREE.Material,
  outline = true,
): void {
  addPart(parent, SPHERE, mat, pos, new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz), outline);
}

/** Cilindro entre dois pontos (braço, perna, dedo). */
function limb(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  rA: number,
  rB: number,
  mat: THREE.Material,
  outline = true,
): void {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(rB, rA, len, 10, 1);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  addPart(parent, geo, mat, mid, quatFrom(dir), UNIT_SCALE, outline);
}

/** Cone apontando na direção dada, com a base em `base` (espinhos, garras, dentes). */
function spike(
  parent: THREE.Object3D,
  base: THREE.Vector3,
  dir: THREE.Vector3,
  len: number,
  radius: number,
  mat: THREE.Material,
): void {
  const d = dir.clone().normalize();
  const geo = new THREE.ConeGeometry(radius, len, 6);
  const pos = base.clone().add(d.clone().multiplyScalar(len / 2));
  addPart(parent, geo, mat, pos, quatFrom(d), UNIT_SCALE, false);
}

/**
 * Cria o monstro. Adicione o retorno à cena e posicione os pés em y = chão.
 * Use animateMonstro() a cada frame e disposeMonstro() ao remover.
 */
export function createMonstro(): THREE.Group {
  const m = getMaterials();
  const root = new THREE.Group();
  root.name = 'monstro';

  // Corpo separado para a animação (balanço/bob) não mexer na posição de spawn.
  const body = new THREE.Group();
  body.name = 'monstro-corpo';
  root.add(body);
  root.userData.body = body;

  const P = body;

  // --- Cabeça ---
  blob(P, new THREE.Vector3(0, 2.32, 0), 0.2, 0.26, 0.19, m.skin);
  blob(P, new THREE.Vector3(0, 2.12, 0.07), 0.14, 0.1, 0.12, m.skin);

  // Crista de espinhos no alto da cabeça, mais alta no meio e inclinada para trás
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const ang = -0.9 + t * 1.8;
    const base = new THREE.Vector3(Math.sin(ang) * 0.1, 2.5 - Math.abs(ang) * 0.05, -0.03);
    const dir = new THREE.Vector3(Math.sin(ang) * 0.6, 1, -0.35);
    const len = 0.2 + 0.12 * (1 - Math.abs(t - 0.5) * 2);
    spike(P, base, dir, len, 0.045, m.skin);
  }

  // Olhos negros e boca larga com dentes
  for (const s of [-1, 1]) {
    blob(P, new THREE.Vector3(s * 0.085, 2.36, 0.165), 0.07, 0.045, 0.03, m.ink, false);
  }
  blob(P, new THREE.Vector3(0, 2.2, 0.17), 0.12, 0.035, 0.035, m.ink, false);
  for (let i = 0; i < 6; i++) {
    const x = -0.1 + i * 0.04;
    spike(P, new THREE.Vector3(x, 2.215, 0.17), new THREE.Vector3(0, -1, 0.1), 0.05, 0.012, m.tooth);
    spike(P, new THREE.Vector3(x, 2.185, 0.17), new THREE.Vector3(0, 1, 0.1), 0.045, 0.012, m.tooth);
  }

  // --- Pescoço e tronco ---
  limb(P, new THREE.Vector3(0, 2.14, 0), new THREE.Vector3(0, 2.0, 0), 0.09, 0.1, m.skin);
  blob(P, new THREE.Vector3(0, 2.02, 0), 0.5, 0.2, 0.24, m.skin);
  blob(P, new THREE.Vector3(0, 1.85, 0.02), 0.38, 0.4, 0.22, m.skin);
  // Olho em amêndoa no peito
  blob(P, new THREE.Vector3(0, 1.98, 0.22), 0.06, 0.13, 0.025, m.ink, false);
  blob(P, new THREE.Vector3(0, 1.45, 0), 0.26, 0.36, 0.18, m.skin);
  blob(P, new THREE.Vector3(0, 1.22, 0), 0.26, 0.16, 0.17, m.skin);

  // --- Braços muito longos, com mãos de dedos finos e garras ---
  for (const s of [-1, 1]) {
    const S = new THREE.Vector3(s * 0.42, 2.0, 0);
    const E = new THREE.Vector3(s * 0.68, 1.12, 0.03);
    const W = new THREE.Vector3(s * 0.6, 0.66, 0.08);

    blob(P, S, 0.11, 0.11, 0.11, m.skin);
    limb(P, S, E, 0.1, 0.075, m.skin);
    blob(P, E, 0.075, 0.075, 0.075, m.skin);
    limb(P, E, W, 0.07, 0.055, m.skin);
    blob(P, W, 0.06, 0.06, 0.06, m.skin);
    // Olho no pulso
    blob(P, W.clone().add(new THREE.Vector3(0, 0.06, 0.06)), 0.03, 0.05, 0.02, m.ink, false);

    const D = new THREE.Vector3(s * 0.2, -1, 0.1).normalize();
    const palm = W.clone().add(D.clone().multiplyScalar(0.07));
    blob(P, palm, 0.07, 0.11, 0.045, m.skin);
    // Olho na palma
    blob(P, palm.clone().add(new THREE.Vector3(0, 0, 0.045)), 0.025, 0.04, 0.012, m.ink, false);

    for (let k = 0; k < 4; k++) {
      const spread = k - 1.5;
      const base = W.clone()
        .add(D.clone().multiplyScalar(0.13))
        .add(new THREE.Vector3(spread * 0.03, 0, 0));
      const fdir = D.clone().add(new THREE.Vector3(spread * 0.18, 0, 0.02)).normalize();
      const tip = base.clone().add(fdir.clone().multiplyScalar(0.2));
      limb(P, base, tip, 0.024, 0.016, m.skin);
      spike(P, tip, fdir, 0.09, 0.014, m.ink);
    }
  }

  // --- Pernas longas e pés com garras ---
  for (const s of [-1, 1]) {
    const H = new THREE.Vector3(s * 0.14, 1.3, 0);
    const K = new THREE.Vector3(s * 0.16, 0.8, 0);
    const A = new THREE.Vector3(s * 0.14, 0.38, -0.02);

    limb(P, H, K, 0.1, 0.085, m.skin);
    blob(P, K, 0.085, 0.085, 0.085, m.skin);
    limb(P, K, A, 0.07, 0.06, m.skin);
    blob(P, A, 0.065, 0.065, 0.065, m.skin);
    blob(P, new THREE.Vector3(s * 0.14, 0.2, 0.1), 0.09, 0.1, 0.2, m.skin);

    for (let t = 0; t < 4; t++) {
      const x = s * 0.14 + (t - 1.5) * 0.035;
      blob(P, new THREE.Vector3(x, 0.13, 0.27), 0.03, 0.03, 0.03, m.skin);
      spike(P, new THREE.Vector3(x, 0.12, 0.29), new THREE.Vector3(0, -0.5, 1), 0.1, 0.013, m.ink);
    }
  }

  return root;
}

/**
 * Animação simples: balanço ao andar, respiração parado.
 * `time` em segundos (ex.: performance.now() / 1000).
 */
export function animateMonstro(root: THREE.Object3D, time: number, moving: boolean): void {
  const body = root.userData.body as THREE.Object3D | undefined;
  if (!body) return;
  body.position.y = moving ? Math.abs(Math.sin(time * 7)) * 0.08 : Math.sin(time * 1.5) * 0.02;
  body.rotation.z = moving ? Math.sin(time * 3.5) * 0.04 : 0;
}

/** Libera as geometrias criadas para este monstro (a esfera compartilhada fica). */
export function disposeMonstro(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && mesh.geometry !== SPHERE) mesh.geometry.dispose();
  });
}
