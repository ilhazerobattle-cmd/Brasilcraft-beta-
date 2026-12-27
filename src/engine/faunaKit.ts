// Kit Fauna Ameacada Low Poly (CC0 1.0) — TODAS as 450 especies.
// Geometria quantizada (posicao int16 + cor por vertice + indices)
// em public/fauna450-0..3.b64.txt, carregada sob demanda 1x e decodificada
// por especie so quando ela nasce (cache pequeno). Poucos vivos por
// vez (spawn rotativo por bioma/habitat) pra nao pesar no Moto G9:
// os 450 estao no jogo, nao 450 vivos ao mesmo tempo.
// Escala = tamanho_real_m do catalogo (minimo visual 0,18 m pros
// bichinhos de 1-2 cm aparecerem; maximo 6 m em terra).
import * as THREE from 'three';
import type { AnimalKind } from './animais.ts';
import { FAUNA_450 } from './faunaCatalogo.ts';
export { FAUNA_450 };
export interface FaunaKitInfo { nome: string; tamanhoRealM: number; ameaca: string }
const ANTIGOS: Partial<Record<AnimalKind, string>> = {
  faunaOnca: 'Onça-pintada', faunaMicoLeao: 'Mico-leão-dourado', faunaAnta: 'Anta',
  faunaAraraLear: 'Arara-azul-de-lear', faunaGaviaoReal: 'Gavião-real',
  faunaPreguica: 'Preguiça-de-coleira', faunaMacacoAranha: 'Macaco-aranha',
  faunaTamandua: 'Tamanduá-bandeira', faunaQueixada: 'Queixada', faunaJararacucu: 'Jararacuçu',
};
export function especieAntiga(kind: AnimalKind): number {
  const nome = ANTIGOS[kind]; if (!nome) return -1;
  return FAUNA_450.findIndex((e) => e[0] === nome);
}
export function ehFaunaKit(kind: AnimalKind): boolean { return kind === 'fauna450' || especieAntiga(kind) >= 0; }
export function nomeFauna(especie: number): string { return FAUNA_450[especie]?.[0] ?? 'Fauna ameaçada'; }
export function categoriaFauna(especie: number): string { return FAUNA_450[especie]?.[1] ?? ''; }
/** Ave do kit (ou arara/gaviao dos kinds antigos): voa, nao anda no chao. */
export function ehAveFauna(kind: string, especie?: number): boolean {
  if (kind === 'faunaAraraLear' || kind === 'faunaGaviaoReal') return true;
  return especie !== undefined && categoriaFauna(especie) === 'aves';
}

// --- Pools por habitat (categoria do catalogo + tamanho) ---
const idxCat = (cats: string[], maxM = 6) => FAUNA_450
  .map((e, i) => ({ e, i })).filter(({ e }) => cats.includes(e[1]) && e[2] <= maxM).map(({ i }) => i);
const POOLS: Record<string, number[]> = {
  tropical: idxCat(['mamiferos', 'aves', 'repteis', 'anfibios', 'invertebrados']),
  mata: idxCat(['mamiferos', 'aves', 'anfibios', 'invertebrados']),
  pantanal: idxCat(['mamiferos', 'aves', 'repteis', 'anfibios']),
  cerrado: idxCat(['mamiferos', 'aves', 'repteis', 'invertebrados']),
  seco: idxCat(['aves', 'repteis', 'invertebrados', 'mamiferos']),
  outono: idxCat(['aves', 'invertebrados', 'anfibios', 'mamiferos']),
  praia: idxCat(['aves', 'repteis', 'invertebrados']),
  rio: idxCat(['peixes'], 4),
  mar: idxCat(['peixes'], 25),
};
export function poolFauna(habitat: string): number[] { return POOLS[habitat] ?? POOLS.cerrado; }
/** Especie rotativa: muda todo dia (colecao ao longo dos dias) e por slot. */
export function especieFaunaRotativa(habitat: string, slot: number): number {
  const pool = poolFauna(habitat);
  const dia = Math.floor(Date.now() / 86400000);
  return pool[Math.abs(dia * 37 + slot * 53) % pool.length];
}
export function especieFaunaAleatoria(habitat: string): number {
  const pool = poolFauna(habitat);
  return pool[Math.floor(Math.random() * pool.length)];
}
export function habitatDoBioma(bioma: string): string {
  if (bioma === 'floresta-tropical-profunda' || bioma === 'amazonia' || bioma === 'selva-bambu') return 'tropical';
  if (bioma === 'mata-atlantica' || bioma === 'manguezal') return 'mata';
  if (bioma === 'pantanal' || bioma === 'pantanal-brasileiro') return 'pantanal';
  if (bioma === 'floresta-outono') return 'outono';
  if (bioma === 'praia') return 'praia';
  if (bioma === 'deserto' || bioma === 'caatinga' || bioma === 'sertao' || bioma === 'vulcao') return 'seco';
  return 'cerrado';
}
// --- Colecao: especies ja vistas (localStorage) ---
const CHAVE_VISTAS = 'brasilcraft-fauna450-vistas';
export function faunaVistas(): number[] {
  try { const v = JSON.parse(localStorage.getItem(CHAVE_VISTAS) || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
export function marcarFaunaVista(especie: number): boolean {
  const vistas = faunaVistas();
  if (vistas.includes(especie)) return false;
  vistas.push(especie);
  try { localStorage.setItem(CHAVE_VISTAS, JSON.stringify(vistas)); } catch { /* sem storage */ }
  return true;
}
// --- Geometria sob demanda ---
let blobPromise: Promise<ArrayBuffer> | null = null;
function carregarBlob(): Promise<ArrayBuffer> {
  if (!blobPromise) {
    blobPromise = Promise.all([0, 1, 2, 3].map((i) =>
      fetch(`${import.meta.env.BASE_URL}fauna450-${i}.b64.txt`)
        .then((r) => { if (!r.ok) throw new Error('fauna450'); return r.text(); })
        .catch(() => fetch(`fauna450-${i}.b64.txt`).then((r) => r.text())),
    )).then((partes) => partes.join(''))
      .then((txt) => {
        const bin = atob(txt.replace(/\s/g, ''));
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out.buffer;
      });
  }
  return blobPromise;
}
const cacheGeo = new Map<number, THREE.BufferGeometry>();
function geometria(especie: number, buf: ArrayBuffer): THREE.BufferGeometry {
  const pronta = cacheGeo.get(especie); if (pronta) return pronta;
  const [, , , , offset, , vertices] = FAUNA_450[especie];
  const posQ = new Int16Array(buf, offset, vertices * 3);
  const pos = new Float32Array(vertices * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = posQ[i] / 30000;
  const corB = new Uint8Array(buf, offset + vertices * 6, vertices * 3);
  const cor = new Float32Array(vertices * 3);
  // Ave escura (tesourao ~preto) sumia achatada no chao: gama levanta
  // a cor mantendo o tom; resto da fauna fica como veio do kit.
  const ehAve = FAUNA_450[especie][1] === 'aves';
  for (let i = 0; i < cor.length; i++) {
    const c = corB[i] / 255;
    cor[i] = ehAve ? Math.pow(c, 0.6) : c;
  }
  const tris = FAUNA_450[especie][7];
  const idx = new Uint16Array(buf.slice(offset + vertices * 9, offset + vertices * 9 + tris * 6));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  if (cacheGeo.size > 28) { const k = cacheGeo.keys().next().value as number; cacheGeo.get(k)?.dispose(); cacheGeo.delete(k); }
  cacheGeo.set(especie, geo); return geo;
}
let material: THREE.MeshLambertMaterial | null = null;
export function escalaFauna(especie: number): number {
  return Math.max(0.18, Math.min(6, FAUNA_450[especie]?.[2] ?? 1));
}
export function createFaunaKitModel(especie: number) {
  // Emissivo leve: barriga da asa (normal pra baixo) nao vira preto total.
  if (!material) material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x232323 });
  const group = new THREE.Group();
  const pose = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  const escala = escalaFauna(especie);
  mesh.scale.setScalar(escala);
  mesh.rotation.y = Math.PI;
  mesh.castShadow = true;
  pose.add(mesh);
  group.add(pose);
  void carregarBlob().then((buf) => {
    mesh.geometry = geometria(especie, buf);
    if (categoriaFauna(especie) === 'peixes') {
      mesh.geometry.computeBoundingBox();
      const tam = new THREE.Vector3();
      mesh.geometry.boundingBox?.getSize(tam);
      pose.position.y = -tam.y * escala * 0.5;
    } else if (categoriaFauna(especie) === 'aves') {
      // Pose do GLB varia: tesourao ja vem voando (asas abertas, fino
      // em Y); arara/gaviao vem em pe pousado (alto em Y). Em pe =
      // inclina pra frente pra voar deitado, cabeca na frente (+Z).
      mesh.geometry.computeBoundingBox();
      const tam = new THREE.Vector3();
      mesh.geometry.boundingBox?.getSize(tam);
      const maior = Math.max(tam.x, tam.y, tam.z, 0.001);
      if (tam.y > maior * 0.55) {
        pose.rotation.x = 0.95;
        pose.position.set(0, escala * 0.32, -escala * 0.36);
      } else {
        pose.position.y = escala * 0.06;
      }
    }
  }).catch(() => undefined);
  return { group, legs: [] as THREE.Mesh[] };
}
