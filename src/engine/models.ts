import * as THREE from 'three';
import {
  type ArmorLoadout,
  BLOCK_IDS,
  ehArco,
  getItemInfo,
  ITEM_IDS,
  type ShirtStyle,
  type SkinConfig,
  type VehicleType,
} from '../shared/types.ts';
import { createArmorPlateTexture, getEquipmentCanvasTexture } from './equipmentTextures.ts';
import { getBlockFaceTexture } from './textures.ts';
import { ANIMAL_TAMANHO } from './animais.ts';
import { createFaunaKitModel, ehFaunaKit, especieAntiga } from './faunaKit.ts';
import { AQUATIC_ESCALA } from './animaisAquaticos.ts';

// --- Ajudantes para deixar os bichos mais bonitinhos (olhinhos com brilho,
// bochecha rosada, manchinhas) sem pesar: só caixinhas coloridas, sem textura.
function caixaBonita(
  group: THREE.Group,
  size: [number, number, number],
  color: string,
  pos: [number, number, number],
  rot?: [number, number, number],
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshLambertMaterial({ color}),
  );
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  group.add(m);
  return m;
}

// Olho fofinho de frente (+z): branco, pupila preta e pontinho de brilho.
function olhoFofinho(group: THREE.Group, x: number, y: number, z: number, tam = 0.09) {
  caixaBonita(group, [tam, tam * 1.15, 0.03], '#ffffff', [x, y, z]);
  caixaBonita(group, [tam * 0.55, tam * 0.7, 0.035], '#1c1917', [x, y - tam * 0.05, z + 0.005]);
  caixaBonita(group, [tam * 0.22, tam * 0.22, 0.04], '#ffffff', [x + tam * 0.14, y + tam * 0.18, z + 0.008]);
}

// Olho fofinho de lado (animais aquáticos): sx = -1 esquerda, 1 direita.
function olhoFofinhoLado(group: THREE.Group, sx: number, x: number, y: number, z: number, tam = 0.09) {
  caixaBonita(group, [0.03, tam * 1.15, tam], '#ffffff', [sx * x, y, z]);
  caixaBonita(group, [0.035, tam * 0.7, tam * 0.55], '#1c1917', [sx * (x + 0.005), y - tam * 0.05, z]);
  caixaBonita(group, [0.04, tam * 0.22, tam * 0.22], '#ffffff', [sx * (x + 0.008), y + tam * 0.18, z + tam * 0.14]);
}

// Bochechinha rosada dos dois lados da carinha (frente +z).
function bochechas(group: THREE.Group, x: number, y: number, z: number, tam = 0.08) {
  for (const sx of [-1, 1]) {
    caixaBonita(group, [tam, tam * 0.55, 0.025], '#f9a8d4', [sx * x, y, z]);
  }
}


// ============================================================================
// Design de animais estilo Minecraft (pesquisa de referência genérica:
// corpo blocado mais largo que alto, cabeça cúbica grande, focinho saliente,
// pernas retangulares curtas e textura pixelada 16x16 com manchas/listras
// por espécie). Texturas desenhadas por nós, sem copiar modelo de ninguém.
// ============================================================================
type PadraoAnimal = 'pelagem' | 'manchas' | 'listras' | 'la' | 'penas' | 'escamas' | 'casco';
const cacheTexturaAnimal = new Map<string, THREE.CanvasTexture>();

function sombrearCor(hex: string, fator: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * fator)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * fator)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * fator)));
  return `rgb(${r},${g},${b})`;
}

function texturaPixelAnimal(chave: string, base: string, padrao: PadraoAnimal, corPadrao?: string): THREE.CanvasTexture {
  const id = `${chave}|${base}|${padrao}|${corPadrao ?? ''}`;
  const pronta = cacheTexturaAnimal.get(id);
  if (pronta) return pronta;
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32;
  const ctx = c.getContext('2d')!;
  // Semente determinística pelo nome: cada espécie tem seu desenho fixo.
  let seed = 2166136261;
  for (const ch of id) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619); }
  const rand = () => { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000) / 1000; };
  // Grade 16x16 de pixels grandes, igual à linguagem visual do
  // Minecraft, com luz em cima do corpo e sombra embaixo (o bicho
  // ganha volume) e desenho proprio de cada padrao.
  const celula = new Map<string, number>();
  const ruidoCelula = (x: number, y: number) => {
    const k = `${Math.floor(x / 2)},${Math.floor(y / 2)}`;
    if (!celula.has(k)) celula.set(k, rand());
    return celula.get(k)!;
  };
  // Manchas redondas grandes com borda (vaca, cachorro, cabra) e
  // rosetas (onca): centros fixos por especie via semente.
  const centros: [number, number, number][] = [];
  for (let i = 0; i < 5; i++) centros.push([2 + rand() * 12, 2 + rand() * 12, 2 + rand() * 2.2]);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const luzCorpo = 1.07 - (y / 15) * 0.24; // lombo claro, barriga em sombra
      let cor = sombrearCor(base, luzCorpo * (0.93 + ruidoCelula(x, y) * 0.14));
      if (padrao === 'manchas' && corPadrao) {
        let menor = 99;
        for (const [cx, cy, r] of centros) menor = Math.min(menor, Math.hypot(x - cx, y - cy) / r);
        if (chave.includes('onca')) {
          // Roseta da onca: anel escuro com miolo da cor do pelo.
          if (menor > 0.55 && menor < 1 && rand() > 0.15) cor = sombrearCor(corPadrao, 0.95 + rand() * 0.1);
          else if (menor <= 0.55) cor = sombrearCor(base, 0.9 * luzCorpo);
        } else if (menor < 1 && rand() > 0.12) {
          cor = sombrearCor(corPadrao, (menor > 0.8 ? 0.82 : 0.98) * luzCorpo + rand() * 0.06);
        }
      } else if (padrao === 'listras' && corPadrao) {
        // Listras grossas tortinhas (gato, tucunare, camarao).
        const faixa = (x + Math.round(Math.sin(y * 0.7) * 1.2)) % 5;
        if (faixa === 0) cor = sombrearCor(corPadrao, 0.92 * luzCorpo + rand() * 0.08);
        else if (faixa === 1) cor = sombrearCor(base, 0.9 * luzCorpo);
      } else if (padrao === 'la') {
        // La fofa em cachos de 2x2: topo do cacho claro, sombra embaixo.
        const cacho = ruidoCelula(x, y);
        const topoCacho = y % 2 === 0;
        cor = sombrearCor(base, luzCorpo * (topoCacho ? 1.02 + cacho * 0.1 : 0.8 + cacho * 0.1));
      } else if (padrao === 'penas') {
        // Penas em escadinha: fileiras desencontradas com sombra.
        const fileira = Math.floor(y / 2);
        const bordaPena = y % 2 === 1 && (x + fileira * 2) % 4 !== 3;
        cor = sombrearCor(base, luzCorpo * (bordaPena ? 0.84 + rand() * 0.06 : 0.99 + ruidoCelula(x, y) * 0.1));
      } else if (padrao === 'escamas') {
        // Escamas em arco: meia-lua clara com sombra embaixo.
        const fileira = Math.floor(y / 2);
        const dentro = (x + (fileira % 2) * 2) % 4;
        if (y % 2 === 1 && dentro !== 3) cor = sombrearCor(base, 0.78 * luzCorpo);
        else if (dentro === 1 && y % 2 === 0) cor = sombrearCor(base, 1.12 * luzCorpo);
        if (corPadrao && y >= 12) cor = sombrearCor(corPadrao, 0.9 * luzCorpo + rand() * 0.08);
      } else if (padrao === 'casco' && corPadrao) {
        // Placas do casco com moldura escura e brilho no meio.
        const placaX = x % 5, placaY = y % 5;
        if (placaX === 0 || placaY === 0) cor = sombrearCor(base, 0.85 * luzCorpo);
        else if (placaX === 2 && placaY === 2) cor = sombrearCor(corPadrao, 1.18 * luzCorpo);
        else cor = sombrearCor(corPadrao, luzCorpo * (0.92 + ruidoCelula(x, y) * 0.14));
      }
      ctx.fillStyle = cor;
      ctx.fillRect(x * 2, y * 2, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  cacheTexturaAnimal.set(id, tex);
  return tex;
}

function materialAnimal(chave: string, cor: string, padrao: PadraoAnimal = 'pelagem', corPadrao?: string, roughness = 0.95) {
  void roughness; return new THREE.MeshLambertMaterial({ map: texturaPixelAnimal(chave, cor, padrao, corPadrao) });
}

const PADRAO_TERRESTRE: Record<string, { padrao: PadraoAnimal; cor?: string }> = {
  porco: { padrao: 'pelagem' }, macaco: { padrao: 'pelagem' },
  galinha: { padrao: 'penas' }, cavalo: { padrao: 'pelagem' },
  ovelha: { padrao: 'la' }, vaca: { padrao: 'manchas', cor: '#292524' },
  burro: { padrao: 'pelagem' }, cachorro: { padrao: 'manchas', cor: '#451a03' },
  gato: { padrao: 'listras', cor: '#64748b' }, pato: { padrao: 'penas' },
  cabra: { padrao: 'manchas', cor: '#b45309' }, onca: { padrao: 'manchas', cor: '#451a03' },
  arara: { padrao: 'penas', cor: '#facc15' }, tucano: { padrao: 'penas' },
  veado: { padrao: 'manchas', cor: '#fff7ed' }, loboGuara: { padrao: 'pelagem' },
  tamandua: { padrao: 'listras', cor: '#1c1917' }, anta: { padrao: 'pelagem' },
  leao: { padrao: 'pelagem' }, elefante: { padrao: 'pelagem' },
  girafa: { padrao: 'manchas', cor: '#92400e' }, zebra: { padrao: 'listras', cor: '#18181b' },
  hipopotamo: { padrao: 'pelagem' }, crocodilo: { padrao: 'escamas', cor: '#365314' },
  urso: { padrao: 'pelagem' }, lobo: { padrao: 'pelagem' }, raposa: { padrao: 'pelagem' },
  ursoPolar: { padrao: 'pelagem' }, pinguim: { padrao: 'penas' },
  foca: { padrao: 'manchas', cor: '#64748b' }, morsa: { padrao: 'pelagem' },
  raposaArtico: { padrao: 'pelagem' }, corujaNeve: { padrao: 'penas', cor: '#334155' },
  rena: { padrao: 'pelagem' },
  moobloom: { padrao: 'pelagem' }, crab: { padrao: 'pelagem' },
  penguin: { padrao: 'penas' }, barnacle: { padrao: 'pelagem' },
  greatHunger: { padrao: 'pelagem' }, meerkat: { padrao: 'pelagem' },
  ostrich: { padrao: 'penas' }, vulture: { padrao: 'penas' }, termite: { padrao: 'pelagem' },
  redDragon: { padrao: 'pelagem' }, alpaca: { padrao: 'la' },
};
const PADRAO_AQUATICO: Record<string, { padrao: PadraoAnimal; cor?: string }> = {
  peixe: { padrao: 'escamas', cor: '#ffffff' }, tartaruga: { padrao: 'casco', cor: '#365314' },
  golfinho: { padrao: 'pelagem' }, tubarao: { padrao: 'pelagem' },
  baleia: { padrao: 'pelagem' }, polvo: { padrao: 'manchas', cor: '#ea580c' },
  arraia: { padrao: 'manchas', cor: '#f8fafc' }, caranguejo: { padrao: 'escamas' },
  camarao: { padrao: 'listras', cor: '#fff1f2' }, peixeBoi: { padrao: 'pelagem' },
  piranha: { padrao: 'escamas', cor: '#ef4444' }, dourado: { padrao: 'escamas', cor: '#fef08a' },
  tucunare: { padrao: 'listras', cor: '#365314' }, cavaloMarinho: { padrao: 'listras', cor: '#fbbf24' },
  lula: { padrao: 'manchas', cor: '#a21caf' },
};

function createShirtTexture(style: ShirtStyle): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  if (style === 'selecao') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 64, 64);
    // Green collar & sleeve cuffs
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 64, 8);
    ctx.fillRect(0, 56, 64, 8);
    // Blue stripe / chest emblem
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(24, 16, 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 22, 8, 4);
  } else if (style === 'rubronegro') {
    for (let y = 0; y < 64; y += 16) {
      ctx.fillStyle = (y / 16) % 2 === 0 ? '#dc2626' : '#18181b';
      ctx.fillRect(0, y, 64, 16);
    }
  } else if (style === 'floral') {
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, 64, 64);
    const flowers = ['#f43f5e', '#fde047', '#4ade80', '#ffffff'];
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = flowers[i % flowers.length];
      const fx = (i * 19) % 56 + 4;
      const fy = (i * 29) % 56 + 4;
      ctx.fillRect(fx, fy, 5, 5);
    }
  } else if (style === 'explorador') {
    ctx.fillStyle = '#b48a5a';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#785532';
    ctx.fillRect(28, 0, 8, 64);
    ctx.fillRect(8, 20, 14, 14);
    ctx.fillRect(42, 20, 14, 14);
  } else if (style === 'aviador') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(8, 18, 14, 6);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(8, 24, 14, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(30, 0, 4, 64);
  } else if (style === 'papai_noel') {
    // Papai Noel: roupa vermelha, gola e barra de pele branca, cinto
    // preto com fivela dourada e botões.
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 64, 8);
    ctx.fillRect(0, 56, 64, 8);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 34, 64, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(28, 34, 8, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(30, 16, 4, 4);
    ctx.fillRect(30, 26, 4, 4);
    ctx.fillRect(30, 48, 4, 4);
  } else if (style === 'mamae_noel') {
    // Mamãe Noel: vestido vermelho com gola e barra de pele branca e
    // botões brancos.
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 64, 8);
    ctx.fillRect(0, 56, 64, 8);
    ctx.fillRect(28, 12, 8, 40);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(30, 18, 4, 4);
    ctx.fillRect(30, 28, 4, 4);
    ctx.fillRect(30, 38, 4, 4);
  } else if (style === 'blusa_verde') {
    // Blusa verde-azulada com gola clara e cinto marrom.
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#99f6e4';
    ctx.fillRect(24, 0, 16, 8);
    ctx.fillStyle = '#134e4a';
    ctx.fillRect(0, 52, 64, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(29, 52, 6, 6);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(0, 20, 64, 5);
  } else if (style === 'vestido_floral') {
    // Vestido coral com flores brancas/amarelas e barra clara.
    ctx.fillStyle = '#e11d63';
    ctx.fillRect(0, 0, 64, 64);
    const flores = ['#ffffff', '#fde047', '#fda4af'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = flores[i % flores.length];
      const fx = (i * 23) % 54 + 4;
      const fy = (i * 31) % 48 + 6;
      ctx.fillRect(fx, fy, 5, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(fx + 2, fy + 2, 1, 1);
    }
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(0, 56, 64, 8);
    ctx.fillRect(24, 0, 16, 6);
  } else if (style === 'jaqueta_vaqueira') {
    // Jaqueta de couro marrom com camisa xadrez por baixo.
    ctx.fillStyle = '#7c4521';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(24, 6, 16, 58);
    ctx.fillStyle = '#991b1b';
    for (let y = 6; y < 64; y += 10) ctx.fillRect(24, y, 16, 3);
    for (let x = 24; x < 40; x += 8) ctx.fillRect(x, 6, 3, 58);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(10, 18, 6, 6);
    ctx.fillRect(48, 18, 6, 6);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 56, 64, 8);
  } else if (style === 'blusa_saia') {
    // Blusa branca com gola e faixa azul (a saia é a malha da saia).
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(22, 0, 20, 8);
    ctx.fillRect(0, 50, 64, 8);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(0, 20, 64, 5);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(29, 30, 6, 6);
  } else if (style === 'blusa_rosa') {
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(24, 0, 16, 8);
    ctx.fillRect(0, 54, 64, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 24, 8, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(30, 26, 4, 4);
  } else if (style === 'aventureiro') {
    // Camisa azul do aventureiro com as alcas verdes da mochila
    // passando pelos ombros (a mochila de verdade e malha 3D nas
    // costas, ver mochilaGroup em createCharacterModel).
    ctx.fillStyle = '#1593d1';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#0e7cb5';
    ctx.fillRect(0, 52, 64, 12);
    ctx.fillRect(0, 0, 64, 6);
    ctx.fillStyle = '#5b8c2a';
    ctx.fillRect(7, 0, 9, 64);
    ctx.fillRect(48, 0, 9, 64);
    ctx.fillStyle = '#476e20';
    ctx.fillRect(7, 0, 3, 64);
    ctx.fillRect(54, 0, 3, 64);
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(8, 40, 7, 7);
    ctx.fillRect(49, 40, 7, 7);
  } else if (style === 'inscrito') {
    // Camisa do INSCRITO da live (personagem novo, pedido do
    // Gilberto 17/12): vermelha com triangulo branco de play e
    // sininho dourado, pra reconhecer de longe que e o inscrito.
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 64, 7);
    ctx.fillRect(0, 56, 64, 8);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(24, 18); ctx.lineTo(24, 42); ctx.lineTo(44, 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(50, 12, 8, 8);
    ctx.fillRect(52, 20, 4, 4);
  } else if (style === 'ano_novo') {
    // Coleção FELIZ ANO NOVO 2027 (imagem do Gilberto): jaqueta
    // branca aberta, camiseta preta com fogos dourados no peito,
    // bandeirinha do Brasil no ombro e faixas douradas.
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#111111';
    ctx.fillRect(20, 0, 24, 64); // camiseta preta no meio
    // fogos dourados no peito
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(32, 30);
      ctx.lineTo(32 + Math.cos(a) * 11, 30 + Math.sin(a) * 11); ctx.stroke();
    }
    ctx.fillStyle = '#fde047'; ctx.fillRect(29, 27, 6, 6);
    // bandeirinha do Brasil no ombro
    ctx.fillStyle = '#16a34a'; ctx.fillRect(48, 10, 13, 9);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(54, 11); ctx.lineTo(60, 14); ctx.lineTo(54, 18); ctx.lineTo(49, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(52, 13, 4, 4);
    // faixas douradas e pretas na barra
    ctx.fillStyle = '#eab308'; ctx.fillRect(0, 50, 64, 5);
    ctx.fillStyle = '#111111'; ctx.fillRect(0, 56, 64, 4);
    ctx.fillStyle = '#eab308'; ctx.fillRect(0, 61, 64, 3);
    // foguinhos nas mangas
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2;
    for (const cx of [8, 56]) for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx, 34);
      ctx.lineTo(cx + Math.cos(a) * 6, 34 + Math.sin(a) * 6); ctx.stroke();
    }
  } else if (style === 'camiseta_azul') {
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 44, 64, 7);
    ctx.fillRect(24, 14, 16, 16);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(28, 18, 8, 8);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 0, 64, 7);
  } else if (style === 'camisa_xadrez') {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#7f1d1d';
    for (let y = 0; y < 64; y += 16) ctx.fillRect(0, y, 64, 6);
    for (let x = 0; x < 64; x += 16) ctx.fillRect(x, 0, 6, 64);
    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < 64; y += 16) ctx.fillRect(0, y + 7, 64, 2);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(30, 0, 4, 64);
  } else if (style === 'moletom_verde') {
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(18, 38, 28, 18); // bolso canguru
    ctx.fillRect(0, 56, 64, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(28, 8, 3, 14);
    ctx.fillRect(34, 8, 3, 14);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 0, 64, 7);
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, 64, 6);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createFaceTexture(skinTone: string, hairColor: string, feminino = false, aventureiro = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 32, 32);

  if (aventureiro) {
    // Rosto simples da imagem: sem franja (a touca branca cobre a
    // cabeca), olhos pretos ovais e sorrisinho pequeno.
    ctx.fillStyle = '#1e1b18';
    ctx.fillRect(7, 13, 4, 7);
    ctx.fillRect(21, 13, 4, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 14, 2, 2);
    ctx.fillRect(22, 14, 2, 2);
    ctx.fillStyle = '#a85b3a';
    ctx.fillRect(13, 24, 6, 2);
    const texA = new THREE.CanvasTexture(c);
    texA.colorSpace = THREE.SRGBColorSpace;
    texA.magFilter = THREE.NearestFilter;
    texA.needsUpdate = true;
    return texA;
  }

  // Hair bangs at top
  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 32, 7);
  ctx.fillRect(0, 7, 4, 5);
  ctx.fillRect(28, 7, 4, 5);

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(6, 13, 6, 4);
  ctx.fillRect(20, 13, 6, 4);
  ctx.fillStyle = '#1e1b18';
  ctx.fillRect(8, 13, 4, 4);
  ctx.fillRect(20, 13, 4, 4);

  // Eyebrows
  ctx.fillStyle = hairColor;
  ctx.fillRect(6, 10, 6, 2);
  ctx.fillRect(20, 10, 6, 2);

  if (feminino) {
    // Cílios, bochechas rosadas e boca mais suave — reconhecível
    // como personagem feminina sem exagero.
    ctx.fillStyle = '#1e1b18';
    ctx.fillRect(5, 12, 2, 2); ctx.fillRect(11, 12, 2, 2);
    ctx.fillRect(19, 12, 2, 2); ctx.fillRect(25, 12, 2, 2);
    ctx.fillStyle = 'rgba(244,114,182,0.55)';
    ctx.fillRect(3, 19, 5, 3);
    ctx.fillRect(24, 19, 5, 3);
    ctx.fillStyle = '#be4b5e';
    ctx.fillRect(12, 23, 8, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(13, 23, 6, 1);
  } else {
    // Smile
    ctx.fillStyle = '#7c3f2c';
    ctx.fillRect(11, 22, 10, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 22, 8, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createNameplateSprite(name: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 12, 224, 40, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  const textoPlaca = name.slice(0, 24);
  ctx.font = `bold ${textoPlaca.length > 14 ? 17 : 24}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textoPlaca, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.5, 0.38, 1);
  sprite.position.set(0, 2.25, 0);
  return sprite;
}

/** Plaquinha vermelha "INSCRITO" que vai acima do nome, na cabeca
 * do personagem Inscrito da live do YouTube. */
export function criarPlacaInscrito(): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.roundRect(38, 10, 180, 44, 12); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(62, 22); ctx.lineTo(62, 42); ctx.lineTo(80, 32);
  ctx.closePath(); ctx.fill();
  ctx.font = 'bold 27px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('INSCRITO', 148, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(1.35, 0.34, 1);
  sprite.position.set(0, 2.68, 0);
  return sprite;
}

/** Nome flutuante de quem chamou o mob da live, em cima da cabeca
 * dele (inscricao 2 zumbis, like 3 esqueletos, compartilhamento 4 faraos, chat 4). */
export function criarPlacaNomeLive(nome: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 72;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(127, 29, 29, 0.88)';
  ctx.beginPath(); ctx.roundRect(10, 10, 300, 52, 14); ctx.fill();
  ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  const texto = nome.slice(0, 26);
  ctx.font = `bold ${texto.length > 16 ? 24 : 30}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 160, 37);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(1.7, 0.38, 1);
  sprite.position.set(0, 2.3, 0);
  return sprite;
}

function disposeObjectGroup(group: THREE.Group) {
  // Esvazia o slot de verdade: sem remover os filhos, o modelo antigo
  // continuava na mao/armadura mesmo com slot vazio (o Three re-sobe a
  // geometria descartada no proximo frame) e itens empilhavam a cada troca.
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    descartarGrupo(child);
  }
}

/**
 * Libera geometria/material de um grupo inteiro (bicho, mob, NPC,
 * jogador remoto, pistão...). Sem isto, cada despawn vazava dezenas
 * de geometrias na GPU e a sessão longa ia pesando no celular.
 * A textura (map) é cache compartilhado: NÃO dispõe — só a do
 * sprite de nome, que é criada por jogador.
 */
export function descartarGrupo(raiz: THREE.Object3D) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  raiz.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geos.add(mesh.geometry);
    const material = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(material)) material.forEach((m) => mats.add(m));
    else if (material) mats.add(material);
    if ((obj as THREE.Sprite).isSprite) {
      const sm = (obj as THREE.Sprite).material;
      if (sm?.map) sm.map.dispose();
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

export function createHeldVisualMesh(itemId: number): THREE.Group {
  const g = new THREE.Group();
  const info = getItemInfo(itemId);
  if (!info || itemId === 0) return g;

  const isMetal = info.materialTier === 'iron' || info.materialTier === 'gold' || info.materialTier === 'diamond' || info.materialTier === 'emerald';
  const metalness = isMetal ? 0.55 : 0.1;
  const roughness = isMetal ? 0.3 : 0.68;
  const tex = getEquipmentCanvasTexture(itemId);

  const mainMat = new THREE.MeshStandardMaterial({ color: info.previewColor, roughness, metalness });
  const accentMat = new THREE.MeshStandardMaterial({ color: info.accentColor, roughness: roughness + 0.08, metalness });
  const handleMat = new THREE.MeshLambertMaterial({ color: '#784824'});
  const iconMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.45, metalness: metalness * 0.6 });

  if (info.kind === 'pickaxe') {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.4, 0.055), handleMat);
    handle.position.y = 0.14;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), accentMat);
    collar.position.y = 0.31;
    const headCenter = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.065, 0.07), mainMat);
    headCenter.position.y = 0.31;
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.06), mainMat);
    tipL.position.set(-0.16, 0.26, 0);
    tipL.rotation.z = 0.28;
    const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.06), mainMat);
    tipR.position.set(0.16, 0.26, 0);
    tipR.rotation.z = -0.28;
    g.add(handle, collar, headCenter, tipL, tipR);
  } else if (itemId === ITEM_IDS.MOTOSSERRA) {
    // Motosserra na mão: motor laranja, cabo e sabre comprido prateado.
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.13), mainMat);
    motor.position.set(-0.05, 0.16, 0);
    const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), accentMat);
    tampa.position.set(-0.05, 0.27, 0);
    const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), accentMat);
    cabo.position.set(-0.16, 0.1, 0);
    cabo.rotation.z = 0.5;
    const sabre = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.07, 0.03),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35, metalness: 0.6 }),
    );
    sabre.position.set(0.24, 0.2, 0);
    const corrente = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.025, 0.045),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.5, metalness: 0.5 }),
    );
    corrente.position.set(0.24, 0.155, 0);
    g.add(motor, tampa, cabo, sabre, corrente);
  } else if (info.kind === 'axe') {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.4, 0.055), handleMat);
    handle.position.y = 0.14;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.065), mainMat);
    blade.position.set(0.08, 0.27, 0);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.21, 0.05), accentMat);
    edge.position.set(0.16, 0.27, 0);
    g.add(handle, blade, edge);
  } else if (info.kind === 'shovel') {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.05), handleMat);
    handle.position.y = 0.12;
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.04), mainMat);
    scoop.position.set(0, 0.32, 0);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.042), accentMat);
    tip.position.set(0, 0.42, 0);
    g.add(handle, scoop, tip);
  } else if (info.kind === 'bucket') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.105, 0.24, 14, 1, true), mainMat);
    body.position.y = 0.12;
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.02, 14), accentMat);
    bottom.position.y = 0.01;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 20), accentMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.24;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 20, Math.PI), accentMat);
    handle.position.y = 0.24;
    g.add(body, bottom, rim, handle);
    // Balde cheio: superfície da água/lava dentro da boca
    if (itemId !== ITEM_IDS.BUCKET) {
      const fluid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.125, 0.02, 14),
        new THREE.MeshStandardMaterial({ color: info.accentColor, roughness: 0.25, emissive: info.accentColor, emissiveIntensity: itemId === ITEM_IDS.LAVA_BUCKET ? 0.55 : 0.08 }),
      );
      fluid.position.y = 0.225;
      g.add(fluid);
    }
  } else if (info.kind === 'sword') {
    const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.075), accentMat);
    pommel.position.y = -0.04;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), handleMat);
    grip.position.y = 0.03;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.075), accentMat);
    guard.position.y = 0.11;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.38, 0.035), mainMat);
    blade.position.y = 0.32;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 0.032), mainMat);
    tip.position.y = 0.52;
    g.add(pommel, grip, guard, blade, tip);
  } else if (info.kind === 'shield') {
    const shieldTex = createArmorPlateTexture(info.previewColor, info.accentColor, 'chest');
    const shieldMat = new THREE.MeshStandardMaterial({ map: shieldTex, roughness, metalness });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.055), shieldMat);
    board.position.set(0, 0.14, 0);
    const rimTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.07), accentMat);
    rimTop.position.set(0, 0.42, 0);
    const rimBot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.07), accentMat);
    rimBot.position.set(0, -0.14, 0);
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.6, 0.07), accentMat);
    rimL.position.set(-0.21, 0.14, 0);
    const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.6, 0.07), accentMat);
    rimR.position.set(0.21, 0.14, 0);
    const boss = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.09), accentMat);
    boss.position.set(0, 0.16, 0.015);
    g.add(rimL, rimR);
    g.add(board, rimTop, rimBot, boss);
  } else if (itemId === BLOCK_IDS.TOCHA || itemId === BLOCK_IDS.TOCHA_PAREDE_N || itemId === BLOCK_IDS.TOCHA_PAREDE_S || itemId === BLOCK_IDS.TOCHA_PAREDE_L || itemId === BLOCK_IDS.TOCHA_PAREDE_O) {
    // Tocha na mao igual Minecraft, encorpada: cabo grosso, cabeca
    // de carvao e chama viva em dois degraus brilhando (emissivo
    // mais forte e cores quentes de fogo, pedido do Gilberto).
    const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.27, 0.07), handleMat);
    cabo.position.y = 0.1;
    const carvao = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.11, 0.12),
      new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.9, emissive: '#c2410c', emissiveIntensity: 1.5 }),
    );
    carvao.position.y = 0.28;
    // Chama MAIS VIVA (19/12, desenho proprio): maior, nucleo
    // quase branco de tao quente e halo laranja em volta.
    const halo = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, 0.18),
      new THREE.MeshBasicMaterial({ color: '#ff7a00', transparent: true, opacity: 0.15, depthWrite: false }),
    );
    halo.position.y = 0.44;
    const chamaFora = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.17, 0.14),
      new THREE.MeshBasicMaterial({ color: '#ff7a00', transparent: true, opacity: 0.97 }),
    );
    chamaFora.position.y = 0.42;
    const chamaDentro = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.2, 0.08),
      new THREE.MeshBasicMaterial({ color: '#ffcf2e' }),
    );
    chamaDentro.position.y = 0.44;
    const ponta = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.1, 0.05),
      new THREE.MeshBasicMaterial({ color: '#fff8c9' }),
    );
    ponta.position.y = 0.57;
    g.add(cabo, carvao, halo, chamaFora, chamaDentro, ponta);
    g.scale.setScalar(0.78); // nao tampar a tela em 1a pessoa
  } else if (itemId === ITEM_IDS.BOLA_GELO) {
    const bola = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.25, emissive: '#38bdf8', emissiveIntensity: 0.25 }),
    );
    bola.position.y = 0.16;
    const brilho = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    );
    brilho.position.set(-0.05, 0.24, 0.09);
    g.add(bola, brilho);
  } else if (itemId === ITEM_IDS.STICK) {
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.055), handleMat);
    stick.position.y = 0.15;
    g.add(stick);
  } else if (info.kind === 'armor') {
    const armorTex = createArmorPlateTexture(
      info.previewColor,
      info.accentColor,
      info.armorSlot === 'helmet' ? 'helmet' : info.armorSlot === 'boots' ? 'boots' : 'chest',
    );
    const plateMat = new THREE.MeshStandardMaterial({ map: armorTex, roughness, metalness });
    const part = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), plateMat);
    part.position.y = 0.11;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.26), accentMat);
    band.position.y = 0.16;
    g.add(part, band);
  } else if (itemId === BLOCK_IDS.BED) {
    // Cama INTEIRA na mão e no chão (drop): estrado de madeira,
    // colchão, coberta vermelha, travesseiro e cabeceira — não é um
    // bloquinho só. Comprimento no eixo Z (2x a largura, igual 1x2).
    const madeira = new THREE.MeshLambertMaterial({ color: '#8a5a2b'});
    const madeiraEscura = new THREE.MeshLambertMaterial({ color: '#5d3413'});
    const coberta = new THREE.MeshLambertMaterial({ color: '#dc2626'});
    const lencol = new THREE.MeshLambertMaterial({ color: '#f8fafc'});
    const estrado = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.68), madeira);
    estrado.position.y = 0.07;
    const colchao = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.66), lencol);
    colchao.position.y = 0.14;
    const cob = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.045, 0.46), coberta);
    cob.position.set(0, 0.185, 0.09);
    const travesseiro = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), lencol);
    travesseiro.position.set(0, 0.19, -0.23);
    const cabeceira = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.045), madeira);
    cabeceira.position.set(0, 0.15, -0.34);
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.045), madeira);
    pe.position.set(0, 0.09, 0.34);
    g.add(estrado, colchao, cob, travesseiro, cabeceira, pe);
    for (const [lx, lz] of [[-0.14, -0.3], [0.14, -0.3], [-0.14, 0.3], [0.14, 0.3]] as [number, number][]) {
      const perna = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.05), madeiraEscura);
      perna.position.set(lx, 0.035, lz);
      g.add(perna);
    }
  } else if (itemId === ITEM_IDS.LIVRO_PORTAIS || (itemId >= ITEM_IDS.LIVRO_DANO && itemId <= ITEM_IDS.LIVRO_FARMS)) {
    // Livros na mao: livro 3D de verdade — capa colorida do tipo
    // (encantados com aura da cor), paginas claras e lombada.
    const capaMat = itemId >= ITEM_IDS.LIVRO_DANO && itemId <= ITEM_IDS.LIVRO_RUINA_ARTROPODES
      ? new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.4, emissive: info.accentColor, emissiveIntensity: 0.35 })
      : iconMat;
    const capa = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.27, 0.055), capaMat);
    capa.position.y = 0.18;
    const paginas = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.25, 0.04),
      new THREE.MeshLambertMaterial({ color: '#fef3c7'}),
    );
    paginas.position.set(0.012, 0.18, -0.012);
    const lombada = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.27, 0.06), accentMat);
    lombada.position.set(-0.095, 0.18, 0);
    g.add(paginas, capa, lombada);
    g.scale.setScalar(0.78);
  } else if (ehArco(itemId)) {
    // Arco na mão: madeira curvada, corda e flecha encaixada.
    const madeira = new THREE.MeshLambertMaterial({ color: info.previewColor });
    const punho = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), madeira);
    punho.position.y = 0.2;
    g.add(punho);
    for (const lado of [-1, 1]) {
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), madeira);
      seg1.position.set(0.045, 0.2 + lado * 0.18, 0);
      seg1.rotation.z = lado * -0.35;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.035), madeira);
      seg2.position.set(0.13, 0.2 + lado * 0.36, 0);
      seg2.rotation.z = lado * -0.8;
      g.add(seg1, seg2);
    }
    const corda = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.82, 0.012),
      new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
    );
    corda.position.set(0.19, 0.2, 0);
    const haste = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.022), accentMat);
    haste.position.set(0.02, 0.2, 0.02);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 4), accentMat);
    ponta.rotation.z = Math.PI / 2;
    ponta.position.set(-0.24, 0.2, 0.02);
    g.add(corda, haste, ponta);
  } else if (itemId === ITEM_IDS.FLECHA) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), iconMat);
    plate.position.y = 0.18;
    g.add(plate);
  } else if (info.kind === 'food' || info.kind === 'potion' || info.kind === 'material') {
    // Comida, poção e material na mão com a TEXTURA PRÓPRIA de cada um
    // (desenho pixel a pixel em equipmentTextures.ts), igual ao item do
    // Minecraft: plaquinha fina com o desenho na frente e atrás.
    // Antes comida caía num cubinho genérico da cor do item.
    const tam = info.kind === 'food' ? 0.38 : 0.34;
    // Plano fino dos dois lados (sem caixinha: a lateral da caixa virava
    // uma barra colorida feia na frente da câmera em 1ª pessoa).
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), iconMat);
    plate.position.y = tam / 2;
    g.add(plate);
  } else if (info.kind === 'block') {
    // Bloco na mão com a textura DE VERDADE dele (recortada do atlas do
    // mundo: grama com topo verde, fornalha com a boca, baú com
    // fechadura, minério com as pintinhas...), igual ao Minecraft.
    const texTopo = getBlockFaceTexture(itemId, 'top');
    const texLado = getBlockFaceTexture(itemId, 'side');
    const texBaixo = getBlockFaceTexture(itemId, 'bottom');
    if (texTopo && texLado && texBaixo) {
      const matLado = new THREE.MeshLambertMaterial({ map: texLado, alphaTest: 0.4 });
      const matTopo = new THREE.MeshLambertMaterial({ map: texTopo, alphaTest: 0.4 });
      const matBaixo = new THREE.MeshLambertMaterial({ map: texBaixo, alphaTest: 0.4 });
      const fino =
        itemId === BLOCK_IDS.CERCA || itemId === BLOCK_IDS.PORTAO || itemId === BLOCK_IDS.PORTAO_ABERTO;
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.26, fino ? 0.07 : 0.26),
        [matLado, matLado, matTopo, matBaixo, matLado, matLado],
      );
      cube.position.y = 0.13;
      g.add(cube);
    } else {
      // Sem atlas ainda (prévia fora do mundo): usa o desenho do item.
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), iconMat);
      plate.position.y = 0.15;
      g.add(plate);
    }
  } else {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), iconMat);
    plate.position.y = 0.16;
    g.add(plate);
  }
  return g;
}

export function createDroppedItemMesh(itemId: number): THREE.Group {
  const wrapper = new THREE.Group();
  const visual = createHeldVisualMesh(itemId);
  visual.scale.setScalar(1.05);
  wrapper.add(visual);
  return wrapper;
}

export interface CharacterRig {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  heldSlot: THREE.Group;
  offhandSlot: THREE.Group;
  nameSprite: THREE.Sprite | null;
  updateLook: (name: string, skin: SkinConfig) => void;
  setHeldBlock: (itemId: number) => void;
  setOffhandItem: (itemId: number) => void;
  setArmor: (armor?: ArmorLoadout) => void;
  animate: (time: number, walking: boolean, swimming: boolean, sitting: boolean, mining?: boolean, crouching?: boolean, riding?: { speed: number; airborne: boolean; turn: number } | null, blocking?: boolean) => void;
}

export function createCharacterModel(name: string, skin: SkinConfig, showNameplate = true): CharacterRig {
  const group = new THREE.Group();
  // Proporcao igual Minecraft: personagem com ~1,8 bloco de altura
  // (o modelo cru tem ~1,91; olho fica em 1,62 no motor). Passa em
  // porta de 2 blocos e teto de 3+ blocos fica bem acima da cabeca.
  group.scale.setScalar(0.94);

  const skinMat = new THREE.MeshLambertMaterial({ color: skin.skinTone});
  const hairMat = new THREE.MeshLambertMaterial({ color: skin.hairColor});
  const pantsMat = new THREE.MeshLambertMaterial({ color: skin.pantsColor});
  const shoeMat = new THREE.MeshLambertMaterial({ color: '#1e293b'});
  const shirtMat = new THREE.MeshLambertMaterial({
    map: createShirtTexture(skin.shirtStyle),
  });
  const faceMat = new THREE.MeshLambertMaterial({
    map: createFaceTexture(skin.skinTone, skin.hairColor, skin.genero === 'feminino', skin.shirtStyle === 'aventureiro'),
  });

  // Pernas em dois segmentos (coxa + canela, joelho no meio), pivô da
  // coxa no quadril (y = 0.75) e pivô da canela no joelho (y = 0.38).
  // É isso que permite agachar de verdade: o quadril desce, o joelho
  // dobra para frente e o pé continua plantado no chão, igual ao
  // Minecraft — em vez do corpo inteiro afundar no chão.
  const thighGeo = new THREE.BoxGeometry(0.24, 0.4, 0.24);
  const shinGeo = new THREE.BoxGeometry(0.22, 0.32, 0.22);
  const shoeGeo = new THREE.BoxGeometry(0.25, 0.13, 0.28);
  const buildLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.75, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.19;
    thigh.castShadow = true;
    const shin = new THREE.Group();
    shin.position.y = -0.37;
    const shinMesh = new THREE.Mesh(shinGeo, pantsMat);
    shinMesh.position.y = -0.15;
    shinMesh.castShadow = true;
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.31, 0.02);
    // Meia branca do aventureiro (so aparece com a camisa dele).
    const sock = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.13, 0.24),
      new THREE.MeshLambertMaterial({ color: '#f8fafc' }),
    );
    sock.position.y = -0.2;
    sock.visible = false;
    shin.add(shinMesh, shoe, sock);
    leg.add(thigh, shin);
    return { leg, shin, sock };
  };
  const { leg: leftLeg, shin: leftShin, sock: leftSock } = buildLeg(-0.14);
  const { leg: rightLeg, shin: rightShin, sock: rightSock } = buildLeg(0.14);
  const sockMeshes: THREE.Mesh[] = [leftSock, rightSock];
  // Malhas das canelas para trocar calça por pele quando usa saia.
  const shinMeshes: THREE.Mesh[] = [];
  for (const shin of [leftShin, rightShin]) {
    shin.children.forEach((c) => {
      if ((c as THREE.Mesh).geometry === shinGeo) shinMeshes.push(c as THREE.Mesh);
    });
  }

  // Torso (y = 0.75 to 1.43)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.28), shirtMat);
  torso.position.set(0, 1.09, 0);
  torso.castShadow = true;

  // Arms (pivot at shoulder y = 1.38)
  const armGeo = new THREE.BoxGeometry(0.2, 0.62, 0.2);
  const sleeveGeo = new THREE.BoxGeometry(0.22, 0.24, 0.22);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 1.38, 0);
  const lArmMesh = new THREE.Mesh(armGeo, skinMat);
  lArmMesh.position.y = -0.26;
  lArmMesh.castShadow = true;
  const lSleeve = new THREE.Mesh(sleeveGeo, shirtMat);
  lSleeve.position.y = -0.08;
  const offhandSlot = new THREE.Group();
  offhandSlot.position.set(-0.04, -0.58, 0.14);
  offhandSlot.rotation.x = Math.PI * 0.15;
  leftArm.add(lArmMesh, lSleeve, offhandSlot);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 1.38, 0);
  const rArmMesh = new THREE.Mesh(armGeo, skinMat);
  rArmMesh.position.y = -0.26;
  rArmMesh.castShadow = true;
  const rSleeve = new THREE.Mesh(sleeveGeo, shirtMat);
  rSleeve.position.y = -0.08;
  const heldSlot = new THREE.Group();
  heldSlot.position.set(0, -0.58, 0.14);
  heldSlot.rotation.x = Math.PI * 0.2;
  rightArm.add(rArmMesh, rSleeve, heldSlot);

  // Head + Hat (pivot at neck y = 1.43)
  const head = new THREE.Group();
  head.position.set(0, 1.43, 0);

  const headMaterials = [
    skinMat, // +x
    skinMat, // -x
    hairMat, // +y
    skinMat, // -y
    faceMat, // +z (front face)
    hairMat, // -z (back hair)
  ];
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), headMaterials);
  headBox.position.y = 0.24;
  headBox.castShadow = true;
  head.add(headBox);

  // Barba branca do Papai Noel — só aparece quando a camisa é
  // 'papai_noel' (ver updateLook). Mamãe Noel não tem barba.
  const beardMat = new THREE.MeshLambertMaterial({ color: '#f8fafc'});
  const beardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.08), beardMat);
  beardMesh.position.set(0, 0.08, 0.26);
  beardMesh.visible = skin.shirtStyle === 'papai_noel';
  head.add(beardMesh);

  // Cabelo feminino: longo descendo pelas costas e lados, cacheado
  // com volume, ou coque no topo. Fica preso na cabeça, então anda
  // junto em todas as animações (andar, agachar, nadar, montar).
  const cabeloGroup = new THREE.Group();
  head.add(cabeloGroup);
  const buildCabelo = (s: SkinConfig) => {
    while (cabeloGroup.children.length > 0) {
      const ch = cabeloGroup.children[0] as THREE.Mesh;
      ch.geometry?.dispose();
      cabeloGroup.remove(ch);
    }
    if (s.genero !== 'feminino') return;
    const estilo = s.cabelo ?? 'longo';
    const add = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hairMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      cabeloGroup.add(m);
    };
    if (estilo === 'longo') {
      add(0.54, 0.78, 0.12, 0, 0.06, -0.27); // costas até os ombros
      add(0.1, 0.62, 0.4, -0.27, 0.12, -0.04); // lateral esquerda
      add(0.1, 0.62, 0.4, 0.27, 0.12, -0.04); // lateral direita
      add(0.54, 0.14, 0.54, 0, 0.47, 0); // topo
    } else if (estilo === 'cacheado') {
      add(0.62, 0.34, 0.62, 0, 0.42, 0); // volume no topo
      add(0.58, 0.5, 0.14, 0, 0.14, -0.27); // costas
      add(0.14, 0.52, 0.48, -0.28, 0.16, -0.02);
      add(0.14, 0.52, 0.48, 0.28, 0.16, -0.02);
      add(0.2, 0.16, 0.2, -0.24, 0.56, 0.14); // cachinhos
      add(0.2, 0.16, 0.2, 0.24, 0.56, -0.12);
      add(0.2, 0.16, 0.2, 0.02, 0.58, 0.2);
    } else if (estilo === 'coque') {
      add(0.54, 0.16, 0.54, 0, 0.46, 0); // topo preso
      add(0.52, 0.4, 0.1, 0, 0.22, -0.26); // nuca
      add(0.08, 0.34, 0.36, -0.26, 0.24, -0.04);
      add(0.08, 0.34, 0.36, 0.26, 0.24, -0.04);
      const coque = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), hairMat);
      coque.position.set(0, 0.62, -0.14);
      coque.castShadow = true;
      cabeloGroup.add(coque);
    }
  };
  buildCabelo(skin);
  // Torso um pouquinho mais estreito na personagem feminina.
  torso.scale.x = skin.genero === 'feminino' ? 0.92 : 1;

  // Saia de verdade (blusa+saia e vestido): cone de 4 lados na
  // cintura, na cor da saia (pantsColor), com a canela de pele
  // aparecendo embaixo. Presa no tronco, acompanha andar, agachar,
  // nadar e montar. Roupa normal de jogo, sem exagero.
  const saiaMat = new THREE.MeshLambertMaterial({ color: skin.pantsColor, side: THREE.DoubleSide });
  const saiaMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.46, 0.42, 4, 1, true), saiaMat);
  saiaMesh.rotation.y = Math.PI / 4;
  saiaMesh.position.set(0, 0.66, 0);
  saiaMesh.castShadow = true;
  const usaSaia = (s: SkinConfig) =>
    s.genero === 'feminino' && (s.shirtStyle === 'blusa_saia' || s.shirtStyle === 'vestido_floral' || s.shirtStyle === 'mamae_noel');
  const aplicarSaia = (s: SkinConfig) => {
    saiaMesh.visible = usaSaia(s);
    saiaMat.color.set(s.pantsColor);
    // Aventureiro usa SHORTS: coxa na cor do shorts, canela de pele
    // e meia branca por cima do sapato preto.
    const shorts = s.shirtStyle === 'aventureiro';
    for (const m of shinMeshes) m.material = usaSaia(s) || shorts ? skinMat : pantsMat;
    for (const m of sockMeshes) m.visible = shorts;
  };
  aplicarSaia(skin);

  const hatGroup = new THREE.Group();
  hatGroup.position.y = 0.48;
  head.add(hatGroup);

  const buildHat = (hatStyle: SkinConfig['hatStyle']) => {
    while (hatGroup.children.length > 0) {
      const ch = hatGroup.children[0] as THREE.Mesh;
      ch.geometry?.dispose();
      hatGroup.remove(ch);
    }
    if (hatStyle === 'bone') {
      const capMat = new THREE.MeshLambertMaterial({ color: '#16a34a'});
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.52), capMat);
      crown.position.y = 0.04;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.26), new THREE.MeshLambertMaterial({ color: '#facc15'}));
      brim.position.set(0, -0.01, 0.28);
      hatGroup.add(crown, brim);
    } else if (hatStyle === 'bone_ano_novo') {
      // Boné branco da coleção Ano Novo: faixa dourada e coroinha.
      const branco = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
      const dourado = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.6, roughness: 0.3 });
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.54), branco);
      crown.position.y = 0.06;
      const faixa = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.56), dourado);
      faixa.position.y = -0.02;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.28), branco);
      brim.position.set(0, -0.05, 0.3);
      hatGroup.add(crown, faixa, brim);
      for (let i = -1; i <= 1; i++) {
        const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.05), dourado);
        ponta.position.set(i * 0.13, 0.1, 0.28);
        hatGroup.add(ponta);
      }
    } else if (hatStyle === 'palha') {
      const strawMat = new THREE.MeshLambertMaterial({ color: '#e7c676'});
      const bandMat = new THREE.MeshLambertMaterial({ color: '#dc2626'});
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.05, 12), strawMat);
      brim.position.y = 0.01;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.18, 12), strawMat);
      crown.position.y = 0.11;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.05, 12), bandMat);
      band.position.y = 0.05;
      hatGroup.add(brim, crown, band);
    } else if (hatStyle === 'cangaceiro') {
      const leatherMat = new THREE.MeshLambertMaterial({ color: '#7c4521'});
      const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.7, roughness: 0.3 });
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.2, 8), leatherMat);
      crown.position.y = 0.08;
      const frontFlap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.06), leatherMat);
      frontFlap.position.set(0, 0.12, 0.26);
      frontFlap.rotation.x = -0.25;
      const star = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.07), goldMat);
      star.position.set(0, 0.14, 0.27);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 10), leatherMat);
      brim.position.y = 0.01;
      hatGroup.add(crown, frontFlap, star, brim);
    } else if (hatStyle === 'piloto') {
      const helmMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3, metalness: 0.2 });
      const visorMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.1, metalness: 0.85 });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.54), helmMat);
      dome.position.y = -0.02;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.08), visorMat);
      visor.position.set(0, -0.14, 0.24);
      hatGroup.add(dome, visor);
    } else if (hatStyle === 'chef') {
      const white = new THREE.MeshLambertMaterial({ color: '#f8fafc'});
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), white);
      band.position.y = 0.02;
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.62), white);
      top.position.y = 0.24;
      const puff = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.5), white);
      puff.position.y = 0.46;
      hatGroup.add(band, top, puff);
    } else if (hatStyle === 'capacete') {
      const yellow = new THREE.MeshLambertMaterial({ color: '#facc15'});
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), yellow);
      dome.position.y = 0.08;
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.66), yellow);
      brim.position.y = -0.02;
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08),
        new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.2 }));
      lamp.position.set(0, 0.08, 0.3);
      hatGroup.add(dome, brim, lamp);
    } else if (hatStyle === 'coroa') {
      const gold = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.25, emissive: '#a16207', emissiveIntensity: 0.35 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.18, 10), gold);
      band.position.y = 0.06;
      hatGroup.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), gold);
        spike.position.set(Math.sin(a) * 0.32, 0.26, Math.cos(a) * 0.32);
        hatGroup.add(spike);
      }
      const gem = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.06),
        new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.8 }));
      gem.position.set(0, 0.06, 0.36);
      hatGroup.add(gem);
    } else if (hatStyle === 'touca_aventureiro') {
      // Touca branca da imagem: cobre topo, laterais e nuca,
      // deixando so o rosto de fora, com duas orelhinhas em pe.
      const toucaMat = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
      const sombraMat = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
      const topo = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.56), toucaMat);
      topo.position.y = 0.06;
      const lateralE = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.56), toucaMat);
      lateralE.position.set(-0.27, -0.2, 0);
      const lateralD = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.56), toucaMat);
      lateralD.position.set(0.27, -0.2, 0);
      const nuca = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.09), sombraMat);
      nuca.position.set(0, -0.2, -0.27);
      const testa = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.09), toucaMat);
      testa.position.set(0, -0.02, 0.27);
      const orelhaE = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.26, 0.15), toucaMat);
      orelhaE.position.set(-0.19, 0.26, 0);
      const orelhaD = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.26, 0.15), toucaMat);
      orelhaD.position.set(0.19, 0.26, 0);
      for (const m of [topo, lateralE, lateralD, nuca, testa, orelhaE, orelhaD]) m.castShadow = true;
      hatGroup.add(topo, lateralE, lateralD, nuca, testa, orelhaE, orelhaD);
    } else if (hatStyle === 'gorro_natal') {
      // Gorro de Papai Noel: aba de pele branca, cone vermelho caído
      // para trás e pompom branco na ponta.
      const redMat = new THREE.MeshLambertMaterial({ color: '#b91c1c'});
      const furMat = new THREE.MeshLambertMaterial({ color: '#f8fafc'});
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), furMat);
      brim.position.y = 0.02;
      const cone = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.48), redMat);
      cone.position.y = 0.14;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.34), redMat);
      tip.position.set(0, 0.26, -0.1);
      tip.rotation.x = -0.4;
      const pompom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), furMat);
      pompom.position.set(0, 0.32, -0.2);
      hatGroup.add(brim, cone, tip, pompom);
    }
  };

  buildHat(skin.hatStyle);

  // Corpo com pivô no quadril: nadando, o personagem inteiro deita
  // (cabeça pra frente, pés pra trás) girando em volta do quadril,
  // sem deslocar o grupo que a física/câmera controlam. O nome fica
  // fora do corpo para continuar em pé acima da cabeça.
  const body = new THREE.Group();
  body.position.y = 0.9;
  const bodyInner = new THREE.Group();
  bodyInner.position.y = -0.9;
  body.add(bodyInner);
  group.add(body);
  // Tronco/braços/cabeça num grupo só, com pivô no quadril (y = 0.75):
  // agachando, o grupo inteiro desce e inclina para frente junto —
  // antes só a malha do tronco girava no próprio centro e a cabeça e
  // os braços ficavam parados, por isso a pose quase não aparecia.
  const upper = new THREE.Group();
  upper.position.y = 0.75;
  const upperInner = new THREE.Group();
  upperInner.position.y = -0.75;
  upper.add(upperInner);
  // Mochila verde do aventureiro: caixa nas costas com tampa,
  // bolso, fivela e alcinha em cima, igual a imagem. So aparece
  // com a camisa 'aventureiro' (ver aplicarMochila/updateLook).
  const mochilaGroup = new THREE.Group();
  {
    const verde = new THREE.MeshLambertMaterial({ color: '#5b8c2a' });
    const verdeEscuro = new THREE.MeshLambertMaterial({ color: '#476e20' });
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.24), verde);
    corpo.position.set(0, 1.1, -0.28);
    const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.06), verdeEscuro);
    tampa.position.set(0, 1.26, -0.41);
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), verdeEscuro);
    bolso.position.set(0, 0.94, -0.41);
    const fivela = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04),
      new THREE.MeshLambertMaterial({ color: '#3f6212' }));
    fivela.position.set(0, 1.12, -0.43);
    const alcinha = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.08), verdeEscuro);
    alcinha.position.set(0, 1.43, -0.28);
    for (const m of [corpo, tampa, bolso, fivela, alcinha]) {
      m.castShadow = true;
      mochilaGroup.add(m);
    }
  }
  const aplicarMochila = (s: SkinConfig) => {
    mochilaGroup.visible = s.shirtStyle === 'aventureiro';
  };
  aplicarMochila(skin);
  upperInner.add(torso, saiaMesh, mochilaGroup, leftArm, rightArm, head);
  bodyInner.add(leftLeg, rightLeg, upper);

  const helmetArmorGroup = new THREE.Group();
  head.add(helmetArmorGroup);

  const chestArmorGroup = new THREE.Group();
  chestArmorGroup.position.set(0, 1.09, 0);
  upperInner.add(chestArmorGroup);

  const leftPauldronGroup = new THREE.Group();
  leftArm.add(leftPauldronGroup);
  const rightPauldronGroup = new THREE.Group();
  rightArm.add(rightPauldronGroup);

  const leftBootGroup = new THREE.Group();
  leftShin.add(leftBootGroup);
  const rightBootGroup = new THREE.Group();
  rightShin.add(rightBootGroup);
  const leftLegArmorGroup = new THREE.Group();
  leftLeg.add(leftLegArmorGroup);
  const rightLegArmorGroup = new THREE.Group();
  rightLeg.add(rightLegArmorGroup);

  let nameSprite: THREE.Sprite | null = null;
  if (showNameplate) {
    nameSprite = createNameplateSprite(name);
    group.add(nameSprite);
  }

  let currentHeldId = -1;
  let currentOffhandId = -1;
  let currentArmorKey = '';

  const rebuildArmor = (armor?: ArmorLoadout) => {
    const hId = armor?.helmet || 0;
    const cId = armor?.chestplate || 0;
    const lgId = armor?.leggings || 0;
    const bId = armor?.boots || 0;
    const nextKey = `${hId}:${cId}:${lgId}:${bId}`;
    if (nextKey === currentArmorKey) return;
    currentArmorKey = nextKey;

    disposeObjectGroup(helmetArmorGroup);
    disposeObjectGroup(chestArmorGroup);
    disposeObjectGroup(leftPauldronGroup);
    disposeObjectGroup(rightPauldronGroup);
    disposeObjectGroup(leftBootGroup);
    disposeObjectGroup(rightBootGroup);
    disposeObjectGroup(leftLegArmorGroup);
    disposeObjectGroup(rightLegArmorGroup);

    const hInfo = getItemInfo(hId);
    if (hInfo) {
      const tex = createArmorPlateTexture(hInfo.previewColor, hInfo.accentColor, 'helmet');
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: hInfo.tier >= 3 ? 0.28 : 0.6,
        metalness: hInfo.tier >= 3 ? 0.65 : 0.15,
      });
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), mat);
      crown.position.set(0, 0.39, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.14), mat);
      back.position.set(0, 0.2, -0.22);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.44), mat);
      sideL.position.set(-0.24, 0.22, -0.02);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.44), mat);
      sideR.position.set(0.24, 0.22, -0.02);
      const crest = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.14, 0.58),
        new THREE.MeshStandardMaterial({ color: hInfo.accentColor, roughness: 0.35, metalness: 0.5 }),
      );
      crest.position.set(0, 0.52, 0);
      helmetArmorGroup.add(crown, back, sideL, sideR, crest);
    }

    const cInfo = getItemInfo(cId);
    if (cInfo) {
      const tex = createArmorPlateTexture(cInfo.previewColor, cInfo.accentColor, 'chest');
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: cInfo.tier >= 3 ? 0.28 : 0.62,
        metalness: cInfo.tier >= 3 ? 0.65 : 0.15,
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.34), mat);
      chestArmorGroup.add(plate);

      const pGeo = new THREE.BoxGeometry(0.25, 0.26, 0.25);
      const pL = new THREE.Mesh(pGeo, mat);
      pL.position.set(0, -0.07, 0);
      leftPauldronGroup.add(pL);
      const pR = new THREE.Mesh(pGeo, mat);
      pR.position.set(0, -0.07, 0);
      rightPauldronGroup.add(pR);
    }

    const lgInfo = getItemInfo(lgId);
    if (lgInfo) {
      const tex = createArmorPlateTexture(lgInfo.previewColor, lgInfo.accentColor, 'chest');
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: lgInfo.tier >= 3 ? 0.3 : 0.6,
        metalness: lgInfo.tier >= 3 ? 0.6 : 0.15,
      });
      const legGeo = new THREE.BoxGeometry(0.27, 0.4, 0.27);
      const legPlateL = new THREE.Mesh(legGeo, mat);
      legPlateL.position.set(0, -0.19, 0);
      leftLegArmorGroup.add(legPlateL);
      const legPlateR = new THREE.Mesh(legGeo, mat);
      legPlateR.position.set(0, -0.19, 0);
      rightLegArmorGroup.add(legPlateR);
    }

    const bInfo = getItemInfo(bId);
    if (bInfo) {
      const tex = createArmorPlateTexture(bInfo.previewColor, bInfo.accentColor, 'boots');
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: bInfo.tier >= 3 ? 0.3 : 0.6,
        metalness: bInfo.tier >= 3 ? 0.6 : 0.15,
      });
      const bGeo = new THREE.BoxGeometry(0.28, 0.26, 0.32);
      const lb = new THREE.Mesh(bGeo, mat);
      lb.position.set(0, -0.24, 0.02);
      leftBootGroup.add(lb);
      const rb = new THREE.Mesh(bGeo, mat);
      rb.position.set(0, -0.24, 0.02);
      rightBootGroup.add(rb);
    }
  };

  // Estado da animação de nadar: mistura suave entrar/sair da água,
  // fase da braçada e inclinação atual do corpo.
  let swimBlend = 0;
  let crouchBlend = 0;
  // Montaria (cavalo/burro): mistura suave montar/desmontar e fase do
  // trote/galope para o corpo balançar no ritmo do animal.
  let rideBlend = 0;
  let ridePhase = 0;
  let swimPhase = 0;
  let swimPitch = 0;
  let lastAnimateTime: number | null = null;
  const lerpAngle = (a: number, b: number, t: number) => {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  };

  return {
    group,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    heldSlot,
    offhandSlot,
    nameSprite,
    updateLook: (newName: string, newSkin: SkinConfig) => {
      skinMat.color.set(newSkin.skinTone);
      hairMat.color.set(newSkin.hairColor);
      pantsMat.color.set(newSkin.pantsColor);
      shirtMat.map?.dispose();
      shirtMat.map = createShirtTexture(newSkin.shirtStyle);
      shirtMat.needsUpdate = true;
      faceMat.map?.dispose();
      faceMat.map = createFaceTexture(newSkin.skinTone, newSkin.hairColor, newSkin.genero === 'feminino', newSkin.shirtStyle === 'aventureiro');
      faceMat.needsUpdate = true;
      beardMesh.visible = newSkin.shirtStyle === 'papai_noel';
      buildCabelo(newSkin);
      torso.scale.x = newSkin.genero === 'feminino' ? 0.92 : 1;
      aplicarSaia(newSkin);
      aplicarMochila(newSkin);
      buildHat(newSkin.hatStyle);
      if (nameSprite) {
        group.remove(nameSprite);
        nameSprite.material.map?.dispose();
        nameSprite.material.dispose();
        nameSprite = createNameplateSprite(newName);
        group.add(nameSprite);
      }
    },
    setHeldBlock: (itemId: number) => {
      if (itemId === currentHeldId) return;
      currentHeldId = itemId;
      disposeObjectGroup(heldSlot);
      if (itemId > 0) {
        const mesh = createHeldVisualMesh(itemId);
        heldSlot.add(mesh);
      }
    },
    setOffhandItem: (itemId: number) => {
      if (itemId === currentOffhandId) return;
      currentOffhandId = itemId;
      disposeObjectGroup(offhandSlot);
      if (itemId > 0) {
        const mesh = createHeldVisualMesh(itemId);
        offhandSlot.add(mesh);
      }
    },
    setArmor: rebuildArmor,
    animate: (time: number, walking: boolean, swimming: boolean, sitting: boolean, mining = false, crouching = false, riding: { speed: number; airborne: boolean; turn: number } | null = null, blocking = false) => {
      const dt =
        lastAnimateTime === null || time < lastAnimateTime
          ? 1 / 60
          : Math.min(0.05, Math.max(0, time - lastAnimateTime));
      lastAnimateTime = time;
      const headBaseRotX = head.rotation.x;

      leftArm.rotation.z = 0;
      rightArm.rotation.z = 0;
      leftLeg.rotation.z = 0;
      rightLeg.rotation.z = 0;
      leftShin.rotation.set(0, 0, 0);
      rightShin.rotation.set(0, 0, 0);
      leftLeg.position.y = 0.75;
      rightLeg.position.y = 0.75;
      upper.rotation.set(0, 0, 0);
      upper.position.y = 0.75;
      torso.rotation.set(0, 0, 0);
      torso.position.y = 1.09;
      head.position.y = 1.43;

      if (sitting) {
        crouchBlend = 0;
        rideBlend = 0;
        swimBlend = 0;
        swimPitch = 0;
        body.rotation.set(0, 0, 0);
        body.position.y = 0.9;
        if (nameSprite) nameSprite.position.set(0, 2.25, 0);
        leftLeg.rotation.x = -Math.PI / 2.2;
        rightLeg.rotation.x = -Math.PI / 2.2;
        leftArm.rotation.x = -Math.PI / 3;
        rightArm.rotation.x = -Math.PI / 3;
        return;
      }

      // Pose normal (andar/parado/minerar), depois mistura com a de nadar.
      if (walking) {
        const swing = Math.sin(time * 10) * 0.65;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.85;
        rightArm.rotation.x = swing * 0.85;
      } else {
        const idle = Math.sin(time * 2) * 0.04;
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x = idle;
        rightArm.rotation.x = -idle;
      }
      if (mining && !swimming) {
        // Picareta igual Minecraft vista de fora: braco sobe e desce
        // batendo, com a ferramenta inclinada de lado (eixo Y/Z).
        const batida = Math.abs(Math.sin(time * 14));
        rightArm.rotation.x = -0.75 - batida * 1.05;
        rightArm.rotation.y = -0.5 * batida;
        rightArm.rotation.z = 0.15 + 0.35 * batida;
        heldSlot.rotation.z = -0.55 * batida;
      } else {
        rightArm.rotation.y = 0;
        heldSlot.rotation.z = 0;
      }
      // Escudo levantado: braco esquerdo sobe na frente do corpo,
      // segurando o escudo virado para quem ataca (3a pessoa).
      if (blocking && !swimming) {
        leftArm.rotation.x = -1.15;
        leftArm.rotation.z = -0.18;
      }

      // Pose de agachar igual ao Minecraft (sneak): o quadril desce,
      // tronco/cabeça/braços inclinam para frente como um bloco só, os
      // joelhos dobram com os pés plantados no chão e os braços ficam
      // pendurados. A silhueta cai ~0,38 — óbvia de frente, de lado e
      // de costas. Entrada/saída suave com smoothstep, sem tremedeira.
      crouchBlend = THREE.MathUtils.damp(crouchBlend, crouching && !swimming ? 1 : 0, 10, dt);
      if (crouchBlend < 0.002 && !crouching) crouchBlend = 0;
      if (crouchBlend > 0 && !swimming) {
        const c = crouchBlend * crouchBlend * (3 - 2 * crouchBlend);
        const hipY = THREE.MathUtils.lerp(0.75, 0.54, c);
        const lean = 0.68 * c;
        upper.position.y = hipY;
        upper.rotation.x = lean;
        // Cabeça acompanha o tronco, mas compensa parte da inclinação
        // para continuar olhando para frente, como no Minecraft.
        head.rotation.x = headBaseRotX - 0.34 * c;
        // Braços pendurados (quase verticais no mundo, mãos um pouco
        // para trás), balançando devagar ao andar agachado.
        const passo = walking ? Math.sin(time * 5.2) : 0;
        const bracoAlvo = -lean + 0.26 * c;
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, bracoAlvo - passo * 0.22, c);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, bracoAlvo + passo * 0.22, c);
        if (mining) {
          // Minerando agachado, o braço direito continua batendo.
          rightArm.rotation.x = -lean - 0.75 - Math.abs(Math.sin(time * 14)) * 1.05;
        }
        // Pernas: resolve coxa/canela para o pé ficar no alvo (plantado
        // no chão parado; passinho curto e baixo andando agachado).
        const solveLeg = (footY: number, footZ: number) => {
          const L1 = 0.37;
          const L2 = 0.37;
          const dy = hipY - footY;
          const dist = Math.min(L1 + L2 - 0.005, Math.max(0.2, Math.hypot(dy, footZ)));
          const toFoot = Math.atan2(-footZ, dy);
          const alpha = Math.acos(
            THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1),
          );
          const thigh = toFoot - alpha;
          const kneeY = hipY - L1 * Math.cos(thigh);
          const kneeZ = -L1 * Math.sin(thigh);
          const shinWorld = Math.atan2(-(footZ - kneeZ), kneeY - footY);
          return { thigh, shin: shinWorld - thigh };
        };
        const pe = (fase: number) => {
          if (!walking) return { y: 0, z: 0 };
          const s = Math.sin(time * 5.2 + fase);
          return { z: s * 0.19, y: Math.max(0, Math.cos(time * 5.2 + fase)) * 0.06 };
        };
        const peL = pe(0);
        const peR = pe(Math.PI);
        const legL = solveLeg(peL.y, peL.z);
        const legR = solveLeg(peR.y, peR.z);
        leftLeg.position.y = hipY;
        rightLeg.position.y = hipY;
        leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, legL.thigh, c);
        rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, legR.thigh, c);
        leftShin.rotation.x = legL.shin * c;
        rightShin.rotation.x = legR.shin * c;
        if (nameSprite) nameSprite.position.set(0, 2.25 - 0.45 * c, 0.28 * c);
      }


      // Pose de montaria igual ao Minecraft (cavalo/burro): sentado na
      // sela — o corpo desce até o quadril encostar no assento em vez
      // de ficar em pé sobre o animal —, pernas abertas abraçando o
      // corpo dele com joelho dobrado e pé no estribo, tronco ereto
      // inclinando um pouco para frente e braços para frente segurando
      // as rédeas. Andando, o corpo sobe/desce e balança no ritmo do
      // trote/galope; correndo inclina mais; pulando, segura firme com
      // as pernas e levanta as mãos; virando, inclina para o lado da
      // curva. Parado, só respiração leve. Montar/desmontar mistura
      // suave (rideBlend), sem pulo de pose.
      rideBlend = THREE.MathUtils.damp(rideBlend, riding && !swimming ? 1 : 0, 9, dt);
      if (rideBlend < 0.002 && !riding) rideBlend = 0;
      if (rideBlend > 0 && !swimming) {
        const b = rideBlend * rideBlend * (3 - 2 * rideBlend);
        const speed = riding ? riding.speed : 0;
        const airborne = riding ? riding.airborne : false;
        const turn = riding ? THREE.MathUtils.clamp(riding.turn, -1.6, 1.6) : 0;
        ridePhase += dt * (3.6 + speed * 1.05);
        const galope = Math.min(1, speed / 11);
        const trote = Math.min(1, speed / 5);
        // Balanço vertical no ritmo das passadas + respiração parado.
        const bob = Math.abs(Math.sin(ridePhase)) * (0.012 + 0.05 * galope)
          + Math.sin(time * 1.9) * 0.008 * (1 - trote);
        body.position.y = THREE.MathUtils.lerp(body.position.y, 0.9 - 0.6 + bob, b);
        body.rotation.x = THREE.MathUtils.lerp(
          body.rotation.x,
          0.05 + 0.13 * galope + (airborne ? 0.16 : 0) + Math.sin(ridePhase * 2) * 0.03 * trote,
          b,
        );
        body.rotation.z = THREE.MathUtils.lerp(
          body.rotation.z,
          -turn * 0.14 + Math.sin(ridePhase) * 0.035 * trote,
          b,
        );
        // Tronco ereto, inclinando um tiquinho mais ao galopar/pular;
        // cabeça compensa para continuar olhando para onde vai.
        upper.rotation.x = THREE.MathUtils.lerp(upper.rotation.x, 0.06 + 0.1 * galope + (airborne ? 0.12 : 0), b);
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, headBaseRotX - 0.1 - 0.08 * galope, b);
        // Pernas abertas dos lados do animal: coxa para frente e para
        // fora, canela descendo encostada na barriga, pé no estribo.
        // Pulando, aperta mais as pernas (segura firme).
        const aperta = airborne ? 0.1 : 0;
        const coxaX = -1.12 - 0.08 * galope + Math.sin(ridePhase) * 0.04 * trote;
        const coxaZ = 0.46 - aperta;
        const canelaX = 1.28 + 0.1 * galope - Math.sin(ridePhase) * 0.05 * trote;
        leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, coxaX, b);
        rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, coxaX, b);
        leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, -coxaZ, b);
        rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, coxaZ, b);
        leftShin.rotation.x = THREE.MathUtils.lerp(leftShin.rotation.x, canelaX, b);
        rightShin.rotation.x = THREE.MathUtils.lerp(rightShin.rotation.x, canelaX, b);
        leftShin.rotation.z = THREE.MathUtils.lerp(leftShin.rotation.z, 0.14, b);
        rightShin.rotation.z = THREE.MathUtils.lerp(rightShin.rotation.z, -0.14, b);
        // Braços para frente segurando as rédeas, mãos juntinhas na
        // frente da sela, acompanhando o balanço; pulando, mãos sobem.
        // Minerando montado, o braço direito continua batendo.
        const maoX = -0.82 - 0.14 * galope - (airborne ? 0.3 : 0)
          + Math.sin(ridePhase * 2) * 0.05 * trote + Math.sin(time * 1.9) * 0.02 * (1 - trote);
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, maoX, b);
        if (!mining) rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, maoX, b);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.16, b);
        rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.16, b);
        if (nameSprite) nameSprite.position.set(0, THREE.MathUtils.lerp(2.25, 1.72, b), 0.1 * b);
      }

      // Animação de nadar de verdade: entrando na água o corpo deita
      // aos poucos; nadando pra frente é crawl (braçada alternada
      // girando inteira + pernada batendo), parado na água é boiar
      // batendo braço e perna devagar. Saindo, volta ao normal suave.
      swimBlend = THREE.MathUtils.damp(swimBlend, swimming ? 1 : 0, 5.5, dt);
      if (swimBlend < 0.01 && !swimming) {
        swimBlend = 0;
        swimPitch = 0;
        if (rideBlend <= 0) {
          body.rotation.set(0, 0, 0);
          body.position.y = 0.9;
        }
        // Não reseta a pose de agachar aqui: era este reset que anulava
        // o abaixamento todo quadro e o personagem quase não agachava.
        if (nameSprite && crouchBlend <= 0 && rideBlend <= 0) nameSprite.position.set(0, 2.25, 0);
        return;
      }
      const moving = walking;
      swimPhase += dt * (moving ? 7.6 : 3.4);
      const targetPitch = moving ? 1.32 : 0.62;
      swimPitch = THREE.MathUtils.damp(swimPitch, targetPitch, 4.5, dt);
      const b = swimBlend;
      const ph = swimPhase;

      body.rotation.x = swimPitch * b;
      body.rotation.z = Math.sin(ph) * (moving ? 0.13 : 0.05) * b;
      body.position.y = 0.9 + Math.sin(ph * 2) * 0.045 * b;
      head.rotation.x = THREE.MathUtils.lerp(headBaseRotX, moving ? -0.78 : -0.35, b);
      if (nameSprite) {
        nameSprite.position.set(0, THREE.MathUtils.lerp(2.25, 1.6, b), 0.35 * b);
      }

      let swimLeftArmX: number;
      let swimRightArmX: number;
      let swimLeftArmZ: number;
      let swimRightArmZ: number;
      let swimLeftLegX: number;
      let swimRightLegX: number;
      let swimLeftLegZ = 0;
      let swimRightLegZ = 0;
      if (moving) {
        // Braçada de crawl: um braço gira inteiro de cada vez.
        swimLeftArmX = ph;
        swimRightArmX = ph + Math.PI;
        swimLeftArmZ = -0.16;
        swimRightArmZ = 0.16;
        // Pernada batendo rápido, alternada.
        swimLeftLegX = Math.sin(ph * 2) * 0.55;
        swimRightLegX = Math.sin(ph * 2 + Math.PI) * 0.55;
      } else {
        // Boiando: braços remando dos lados e pernas batendo devagar.
        swimLeftArmX = -0.75 + Math.sin(ph) * 0.5;
        swimRightArmX = -0.75 + Math.sin(ph + Math.PI) * 0.5;
        swimLeftArmZ = -0.55;
        swimRightArmZ = 0.55;
        swimLeftLegX = Math.sin(ph * 2) * 0.4;
        swimRightLegX = Math.sin(ph * 2 + Math.PI) * 0.4;
        swimLeftLegZ = -0.14;
        swimRightLegZ = 0.14;
      }
      leftArm.rotation.x = lerpAngle(leftArm.rotation.x, swimLeftArmX, b);
      rightArm.rotation.x = lerpAngle(rightArm.rotation.x, swimRightArmX, b);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, swimLeftArmZ, b);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, swimRightArmZ, b);
      leftLeg.rotation.x = lerpAngle(leftLeg.rotation.x, swimLeftLegX, b);
      rightLeg.rotation.x = lerpAngle(rightLeg.rotation.x, swimRightLegX, b);
      leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, swimLeftLegZ, b);
      rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, swimRightLegZ, b);
      leftShin.rotation.x *= 1 - b;
      rightShin.rotation.x *= 1 - b;
    },
  };
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  propeller: THREE.Object3D | null;
  headlights: THREE.Mesh[];
  type: VehicleType;
}

export function createVehicleModel(type: VehicleType, color: string): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  let propeller: THREE.Object3D | null = null;
  const headlights: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    roughness: 0.25,
    metalness: 0.85,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.6,
    metalness: 0.5,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: '#18181b',
    roughness: 0.92,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    roughness: 0.1,
    metalness: 0.2,
    transparent: true,
    opacity: 0.55,
  });
  const lightMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#facc15',
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.6,
    roughness: 0.3,
  });

  const makeWheel = (x: number, y: number, z: number, radius = 0.42, width = 0.26) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(x, y, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 12), trimMat);
    rim.rotation.z = Math.PI / 2;
    wGroup.add(tire, rim);
    wheels.push(wGroup);
    group.add(wGroup);
  };

  if (type === 'lancha') {
    const whiteHullMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28, metalness: 0.1 });
    const seatMat = new THREE.MeshLambertMaterial({ color: '#1e293b'});
    const teakMat = new THREE.MeshLambertMaterial({ color: '#9a5b2e'});

    // Pointed boat hull using ExtrudeGeometry
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.05, -2.2);
    hullShape.lineTo(1.05, -2.2);
    hullShape.lineTo(1.12, 0.5);
    hullShape.lineTo(0, 2.65);
    hullShape.lineTo(-1.12, 0.5);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.62,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, whiteHullMat);
    hull.position.set(0, 0.78, 0);
    hull.castShadow = true;

    // Painted sporty lower stripe & bow trim
    const accentDeck = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 3.3), bodyMat);
    accentDeck.position.set(0, 0.74, -0.35);

    const teakFloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 2.3), teakMat);
    teakFloor.position.set(0, 0.85, -0.45);

    // Wrap-around tinted windshield
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.42, 0.12), glassMat);
    windshield.position.set(0, 1.15, 0.55);
    windshield.rotation.x = -0.42;

    // Dual racing seats + steering console
    for (const sx of [-0.42, 0.42]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.42), seatMat);
      seat.position.set(sx, 1.05, -0.2);
      group.add(seat);
    }
    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.52), seatMat);
    rearBench.position.set(0, 1.02, -1.35);

    // Chrome bow railing & navigation lights
    const bowLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.24), lightMat);
    bowLight.position.set(0, 0.92, 2.25);
    headlights.push(bowLight);

    // Outboard motor + underwater spinning propeller
    const motorHousing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.75, 0.48), darkMetalMat);
    motorHousing.position.set(0, 0.85, -2.42);
    const motorCap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.5), bodyMat);
    motorCap.position.set(0, 1.24, -2.42);

    propeller = new THREE.Group();
    propeller.position.set(0, 0.36, -2.7);
    const hub = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 10), trimMat);
    hub.rotation.x = -Math.PI / 2;
    propeller.add(hub);
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.04), trimMat);
      blade.rotation.z = (i * Math.PI * 2) / 3;
      blade.position.set(Math.sin(-blade.rotation.z) * 0.18, Math.cos(blade.rotation.z) * 0.18, 0);
      propeller.add(blade);
    }

    group.add(hull, accentDeck, teakFloor, windshield, rearBench, bowLight, motorHousing, motorCap, propeller);
  } else if (type === 'barquinho') {
    // Barquinho de madeira simples (28/12): casco de tabuas com
    // bico, banquinho no meio e remos dos lados.
    const cascoMat = new THREE.MeshLambertMaterial({ color });
    const tabuaMat = new THREE.MeshLambertMaterial({ color: '#b47b44' });
    const escuroMat = new THREE.MeshLambertMaterial({ color: '#6b4423' });
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-0.78, -1.45);
    hullShape.lineTo(0.78, -1.45);
    hullShape.lineTo(0.86, 0.35);
    hullShape.lineTo(0, 1.75);
    hullShape.lineTo(-0.86, 0.35);
    hullShape.closePath();
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.5, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 1,
    });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, cascoMat);
    hull.position.set(0, 0.62, 0);
    hull.castShadow = true;
    const fundo = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 2.2), tabuaMat);
    fundo.position.set(0, 1.24, -0.25);
    const banco = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.42), escuroMat);
    banco.position.set(0, 1.34, -0.55);
    const banco2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.36), escuroMat);
    banco2.position.set(0, 1.34, 0.55);
    group.add(hull, fundo, banco, banco2);
    for (const sx of [-1, 1]) {
      const remo = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.7), tabuaMat);
      remo.position.set(sx * 1.0, 0.78, -0.35);
      remo.rotation.set(0.35, sx * 0.5, sx * 0.25);
      const pa = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.55), escuroMat);
      pa.position.set(sx * 1.32, 0.5, -0.95);
      pa.rotation.set(0.35, sx * 0.5, sx * 0.25);
      group.add(remo, pa);
    }
  } else if (type === 'navio_explorador') {
    const hullMat = new THREE.MeshLambertMaterial({ color});
    const deckMat = new THREE.MeshLambertMaterial({ color: '#b47b44'});
    const darkWoodMat = new THREE.MeshLambertMaterial({ color: '#451a03'});
    const sailMat = new THREE.MeshLambertMaterial({ color: '#fefce8', side: THREE.DoubleSide });
    const greenEmblemMat = new THREE.MeshLambertMaterial({ color: '#16a34a'});
    const goldEmblemMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4, metalness: 0.4 });

    // Wooden ship hull
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.55, -3.2);
    hullShape.lineTo(1.55, -3.2);
    hullShape.lineTo(1.65, 1.1);
    hullShape.lineTo(0, 3.85);
    hullShape.lineTo(-1.65, 1.1);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.set(0, 1.1, 0);
    hull.castShadow = true;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 5.2), deckMat);
    deck.position.set(0, 1.15, -0.35);

    // Raised stern cabin & helm wheel
    const sternDeck = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.75, 1.9), darkWoodMat);
    sternDeck.position.set(0, 1.52, -2.25);
    const helmStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.7, 0.32), darkWoodMat);
    helmStand.position.set(0, 2.2, -1.55);
    const helmWheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 16), goldEmblemMat);
    helmWheel.position.set(0, 2.46, -1.35);

    // Side rails & front bowsprit spar
    for (const sx of [-1.42, 1.42]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 4.6), darkWoodMat);
      rail.position.set(sx, 1.38, -0.45);
      group.add(rail);
    }
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.2, 8), darkWoodMat);
    bowsprit.rotation.x = Math.PI / 2.35;
    bowsprit.position.set(0, 1.55, 3.8);

    // Tall central mast + crossyard + billowing Brazilian Explorer Sail
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 5.2, 10), darkWoodMat);
    mast.position.set(0, 3.7, 0.3);
    mast.castShadow = true;
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), darkWoodMat);
    yard.rotation.z = Math.PI / 2;
    yard.position.set(0, 5.1, 0.35);

    const sail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 0.08), sailMat);
    sail.position.set(0, 3.7, 0.45);
    const greenBadge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.11), greenEmblemMat);
    greenBadge.position.set(0, 3.7, 0.46);
    const goldBadge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.13), goldEmblemMat);
    goldBadge.rotation.z = Math.PI / 4;
    goldBadge.position.set(0, 3.7, 0.47);

    const bowLantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), lightMat);
    bowLantern.position.set(0, 1.68, 2.95);
    headlights.push(bowLantern);

    // Rear rudder & underwater propeller
    propeller = new THREE.Group();
    propeller.position.set(0, 0.35, -3.55);
    const hub = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 10), trimMat);
    hub.rotation.x = -Math.PI / 2;
    propeller.add(hub);
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.05), trimMat);
      blade.rotation.z = (i * Math.PI * 2) / 3;
      blade.position.set(Math.sin(-blade.rotation.z) * 0.2, Math.cos(blade.rotation.z) * 0.2, 0);
      propeller.add(blade);
    }

    group.add(
      hull,
      deck,
      sternDeck,
      helmStand,
      helmWheel,
      bowsprit,
      mast,
      yard,
      sail,
      greenBadge,
      goldBadge,
      bowLantern,
      propeller,
    );
  }

  return { group, wheels, propeller, headlights, type };
}

export function createFirstPersonHand(skin: SkinConfig) {
  const handGroup = new THREE.Group();
  const armMat = new THREE.MeshLambertMaterial({ color: skin.skinTone});
  const sleeveMat = new THREE.MeshLambertMaterial({ color: '#16a34a'});

  // Right hand (main)
  const rightGroup = new THREE.Group();
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.45), armMat);
  rArm.position.set(0.34, -0.28, -0.42);
  rArm.rotation.set(0.32, -0.25, 0.12);
  const rCuff = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.13), sleeveMat);
  rCuff.position.set(0.38, -0.34, -0.25);
  rCuff.rotation.copy(rArm.rotation);
  const rightItemSlot = new THREE.Group();
  rightItemSlot.position.set(0.28, -0.22, -0.56);
  rightItemSlot.rotation.set(0.15, 0.45, -0.1);
  rightGroup.add(rArm, rCuff, rightItemSlot);

  // Left hand (offhand — visible when holding an offhand item)
  const leftGroup = new THREE.Group();
  leftGroup.visible = false;
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.45), armMat);
  lArm.position.set(-0.34, -0.3, -0.42);
  lArm.rotation.set(0.32, 0.25, -0.12);
  const lCuff = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.13), sleeveMat);
  lCuff.position.set(-0.38, -0.36, -0.25);
  lCuff.rotation.copy(lArm.rotation);
  const leftItemSlot = new THREE.Group();
  leftItemSlot.position.set(-0.28, -0.24, -0.56);
  leftItemSlot.rotation.set(0.12, -0.35, 0.08);
  leftGroup.add(lArm, lCuff, leftItemSlot);

  handGroup.add(rightGroup, leftGroup);
  // Mao em 1a pessoa: sem sombra e sem teste de frustum por mesh —
  // ela esta sempre na frente da camera e nao pode pesar no frame.
  handGroup.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) { mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false; }
  });

  let currMain = -1;
  let currOff = -1;

  return {
    group: handGroup,
    rightGroup,
    leftGroup,
    update: (skinCfg: SkinConfig, mainItemId: number, offhandItemId = 0) => {
      armMat.color.set(skinCfg.skinTone);
      if (mainItemId !== currMain) {
        currMain = mainItemId;
        disposeObjectGroup(rightItemSlot);
        if (mainItemId > 0) {
          rightItemSlot.add(createHeldVisualMesh(mainItemId));
        }
      }
      if (offhandItemId !== currOff) {
        currOff = offhandItemId;
        disposeObjectGroup(leftItemSlot);
        if (offhandItemId > 0) {
          leftGroup.visible = true;
          leftItemSlot.add(createHeldVisualMesh(offhandItemId));
        } else {
          leftGroup.visible = false;
        }
      }
    },
  };
}

export function createTrophyModel(color: string) {
  const group = new THREE.Group();
  const pedMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.85,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.9), pedMat);
  base.position.y = 0.14;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 8), goldMat);
  stem.position.y = 0.5;

  const cupGroup = new THREE.Group();
  cupGroup.position.y = 1.25;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.05, 8, 20),
    new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#eab308', emissiveIntensity: 0.4 }),
  );
  cupGroup.add(gem, ring);

  // Subtle vertical beacon beam so players can spot trophies across the biome
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 24, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  beam.position.y = 13;

  group.add(base, stem, cupGroup, beam);
  return { group, cupGroup, beam };
}

export function createSoccerBallModel(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#0f172a';
  for (let y = 8; y < 64; y += 20) {
    for (let x = 8; x < 64; x += 20) {
      ctx.beginPath();
      ctx.arc(x + ((y / 20) % 2) * 8, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 16),
    new THREE.MeshLambertMaterial({ map: tex}),
  );
  ball.castShadow = true;
  return ball;
}

export function createBrazilFlagModel() {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.8, roughness: 0.25 }),
  );
  pole.position.y = 3.1;

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 88;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(0, 0, 128, 88);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.lineTo(116, 44);
  ctx.lineTo(64, 78);
  ctx.lineTo(12, 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(64, 44, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(46, 42, 36, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.6, 8, 2),
    new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide}),
  );
  flag.position.set(1.22, 5.2, 0);
  group.add(pole, flag);
  return { group, flag };
}

export function createToucanModel() {
  const group = new THREE.Group();
  const blackMat = new THREE.MeshLambertMaterial({ color: '#18181b'});
  const yellowMat = new THREE.MeshLambertMaterial({ color: '#facc15'});
  const beakMat = new THREE.MeshLambertMaterial({ color: '#f97316'});

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.56), blackMat);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), yellowMat);
  chest.position.set(0, 0.02, 0.22);
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.36), beakMat);
  beak.position.set(0, 0.06, 0.44);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.3), blackMat);
  leftWing.position.set(-0.38, 0.05, 0);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.3), blackMat);
  rightWing.position.set(0.38, 0.05, 0);

  // Olhinhos, ponta preta do bico, rabo comprido com ponta azul e pezinhos.
  for (const sx of [-1, 1]) olhoFofinhoLado(group, sx, 0.17, 0.1, 0.2, 0.08);
  caixaBonita(group, [0.1, 0.1, 0.1], '#1c1917', [0, 0.04, 0.62]);
  caixaBonita(group, [0.2, 0.05, 0.42], '#18181b', [0, -0.02, -0.45], [0.35, 0, 0]);
  caixaBonita(group, [0.2, 0.05, 0.12], '#2563eb', [0, -0.1, -0.64], [0.35, 0, 0]);
  for (const sx of [-0.08, 0.08]) caixaBonita(group, [0.05, 0.1, 0.05], '#64748b', [sx, -0.2, 0.05]);

  group.add(body, chest, beak, leftWing, rightWing);
  return { group, leftWing, rightWing };
}

export function createCapybaraModel() {
  const group = new THREE.Group();
  const furMat = materialAnimal('capivara', '#7c5338', 'pelagem');
  const darkMat = new THREE.MeshLambertMaterial({ color: '#3b2517'});

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.88), furMat);
  body.position.set(0, 0.4, 0);
  body.castShadow = true;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.48), furMat);
  head.position.set(0, 0.62, 0.48);
  head.castShadow = true;

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.16), darkMat);
  snout.position.set(0, 0.56, 0.72);

  for (const sx of [-0.15, 0.15]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.08), darkMat);
    ear.position.set(sx, 0.82, 0.34);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), darkMat);
    eye.position.set(sx * 1.25, 0.68, 0.62);
    group.add(ear, eye);
  }
  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.BoxGeometry(0.14, 0.24, 0.14);
  for (const [lx, lz] of [
    [-0.18, 0.3],
    [0.18, 0.3],
    [-0.18, -0.3],
    [0.18, -0.3],
  ]) {
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(lx, 0.12, lz);
    leg.castShadow = true;
    legs.push(leg);
    group.add(leg);
  }

  // Carinha fofinha: olhos com brilho, bochecha, barriguinha clara e dentinho.
  for (const sx of [-1, 1]) olhoFofinho(group, sx * 0.11, 0.7, 0.71, 0.09);
  bochechas(group, 0.16, 0.58, 0.7, 0.08);
  caixaBonita(group, [0.44, 0.26, 0.7], '#a97c50', [0, 0.3, 0.02]);
  caixaBonita(group, [0.09, 0.09, 0.03], '#ffffff', [0, 0.46, 0.8]);
  for (const sx of [-0.15, 0.15]) caixaBonita(group, [0.05, 0.06, 0.03], '#d9a066', [sx, 0.82, 0.39]);

  group.add(body, head, snout);
  group.scale.setScalar(0.85); // capivara estilo Minecraft: ~0,75 de altura, comprida e baixa (personagem 1,80; porco 0,90)
  return { group, legs };
}

export function createJacareModel() {
  const group = new THREE.Group();
  const skinMat = materialAnimal('jacare', '#3f6212', 'escamas', '#65a30d');
  const darkMat = new THREE.MeshLambertMaterial({ color: '#365314'});
  const bellyMat = new THREE.MeshLambertMaterial({ color: '#a3a380'});
  const eyeMat = new THREE.MeshLambertMaterial({ color: '#facc15'});

  // Corpo longo e baixo
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 1.5), skinMat);
  body.position.set(0, 0.32, 0);
  body.castShadow = true;

  // Barriga mais clara embaixo
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 1.4), bellyMat);
  belly.position.set(0, 0.2, 0);

  // Cabeça achatada com focinho comprido
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.5), skinMat);
  head.position.set(0, 0.36, 0.95);
  head.castShadow = true;

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.55), darkMat);
  snout.position.set(0, 0.32, 1.42);

  // Olhos amarelos nas laterais da cabeça
  for (const sx of [-0.2, 0.2]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.08), eyeMat);
    eye.position.set(sx, 0.48, 0.95);
    group.add(eye);
  }

  // Placas nas costas
  for (let i = 0; i < 5; i++) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.18), darkMat);
    plate.position.set(0, 0.5, -0.55 + i * 0.3);
    group.add(plate);
  }

  // Cauda longa e achatada
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 1.1), skinMat);
  tail.position.set(0, 0.3, -1.25);
  tail.castShadow = true;

  const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.5), darkMat);
  tailTip.position.set(0, 0.28, -1.95);

  // 4 pernas curtas (animadas pelo motor igual às da capivara)
  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.BoxGeometry(0.14, 0.18, 0.14);
  for (const [lx, lz] of [
    [-0.26, 0.55],
    [0.26, 0.55],
    [-0.26, -0.55],
    [0.26, -0.55],
  ]) {
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(lx, 0.09, lz);
    leg.castShadow = true;
    legs.push(leg);
    group.add(leg);
  }

  // Dentinhos brancos, narinas, brilho nos olhos e placas mais claras.
  for (let i = 0; i < 4; i++) {
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.04, 0.07, 0.04], '#ffffff', [sx * 0.16, 0.24, 1.2 + i * 0.14]);
    }
  }
  for (const sx of [-0.08, 0.08]) {
    caixaBonita(group, [0.05, 0.03, 0.05], '#1a2e05', [sx, 0.4, 1.62]);
    caixaBonita(group, [0.025, 0.025, 0.025], '#ffffff', [sx * 2.5, 0.52, 0.99]);
  }
  for (let i = 0; i < 4; i++) {
    caixaBonita(group, [0.16, 0.05, 0.12], '#65a30d', [0, 0.54, -0.4 + i * 0.3]);
  }

  group.add(body, belly, head, snout, tail, tailTip);
  group.scale.setScalar(0.95); // jacare ~0,55 de altura, baixo igual ao Minecraft
  return { group, legs };
}

// ============================================================================
// Animais do mundo (porco, macaco, galinha, cavalo, ovelha, vaca, burro,
// cachorro, gato, pato, cabra e onça) — modelos de caixa no mesmo estilo
// da capivara e do jacaré. Devolve { group, legs } para o motor animar
// as pernas andando, igual faz com a capivara.
// ============================================================================

import type { AnimalKind } from './animais.ts';
import type { AquaticKind } from './animaisAquaticos.ts';

interface AnimalVisual {
  body: [number, number, number];
  bodyColor: string;
  headColor: string;
  legColor: string;
  headPos: [number, number, number];
  headSize: [number, number, number];
  legSize: [number, number, number];
  legCount: 2 | 4;
  snout?: string;
  ears?: 'curta' | 'comprida' | 'pontuda';
  horns?: string;
  mane?: string;
  tail?: 'curta' | 'comprida' | 'pena';
  wings?: boolean;
  beak?: string;
  wool?: string;
}

const ANIMAL_VISUAL: Record<AnimalKind, AnimalVisual> = {
  porco: { body: [0.56, 0.46, 0.86], bodyColor: '#f4a8b8', headColor: '#f4a8b8', legColor: '#d97b90', headPos: [0, 0.55, 0.5], headSize: [0.44, 0.4, 0.4], legSize: [0.15, 0.22, 0.15], legCount: 4, snout: '#e0708a', ears: 'curta', tail: 'curta' },
  macaco: { body: [0.46, 0.48, 0.54], bodyColor: '#7c4a21', headColor: '#8a5a2b', legColor: '#5d3416', headPos: [0, 0.74, 0.22], headSize: [0.42, 0.4, 0.4], legSize: [0.11, 0.3, 0.11], legCount: 4, snout: '#d9a066', ears: 'curta', tail: 'comprida' },
  galinha: { body: [0.42, 0.44, 0.5], bodyColor: '#f8fafc', headColor: '#f8fafc', legColor: '#f59e0b', headPos: [0, 0.76, 0.16], headSize: [0.3, 0.3, 0.3], legSize: [0.06, 0.22, 0.06], legCount: 2, beak: '#f97316', wings: true, tail: 'pena' },
  cavalo: { body: [0.54, 0.58, 1.2], bodyColor: '#6b4226', headColor: '#6b4226', legColor: '#4a2c17', headPos: [0, 0.95, 0.62], headSize: [0.3, 0.42, 0.5], legSize: [0.13, 0.42, 0.13], legCount: 4, mane: '#2d1a0c', ears: 'pontuda', tail: 'comprida' },
  ovelha: { body: [0.62, 0.54, 0.9], bodyColor: '#f1f5f9', headColor: '#3f3f46', legColor: '#3f3f46', headPos: [0, 0.6, 0.54], headSize: [0.34, 0.34, 0.38], legSize: [0.14, 0.24, 0.14], legCount: 4, wool: '#f8fafc', ears: 'curta' },
  vaca: { body: [0.6, 0.6, 1.05], bodyColor: '#f8fafc', headColor: '#f8fafc', legColor: '#e7e5e4', headPos: [0, 0.74, 0.6], headSize: [0.46, 0.42, 0.44], legSize: [0.16, 0.28, 0.16], legCount: 4, snout: '#f4a8b8', horns: '#d6d3d1', tail: 'comprida' },
  burro: { body: [0.48, 0.52, 1.0], bodyColor: '#a8a29e', headColor: '#a8a29e', legColor: '#78716c', headPos: [0, 0.9, 0.55], headSize: [0.28, 0.4, 0.46], legSize: [0.12, 0.38, 0.12], legCount: 4, mane: '#44403c', ears: 'comprida', tail: 'comprida' },
  cachorro: { body: [0.44, 0.4, 0.8], bodyColor: '#92400e', headColor: '#92400e', legColor: '#78350f', headPos: [0, 0.58, 0.46], headSize: [0.38, 0.36, 0.4], legSize: [0.11, 0.22, 0.11], legCount: 4, snout: '#451a03', ears: 'pontuda', tail: 'curta' },
  gato: { body: [0.4, 0.34, 0.64], bodyColor: '#94a3b8', headColor: '#94a3b8', legColor: '#64748b', headPos: [0, 0.52, 0.36], headSize: [0.34, 0.32, 0.34], legSize: [0.09, 0.18, 0.09], legCount: 4, ears: 'pontuda', tail: 'comprida' },
  pato: { body: [0.44, 0.4, 0.56], bodyColor: '#f8fafc', headColor: '#f8fafc', legColor: '#f59e0b', headPos: [0, 0.66, 0.22], headSize: [0.3, 0.28, 0.3], legSize: [0.06, 0.18, 0.06], legCount: 2, beak: '#f97316', wings: true, tail: 'pena' },
  cabra: { body: [0.48, 0.46, 0.86], bodyColor: '#e7e5e4', headColor: '#e7e5e4', legColor: '#a8a29e', headPos: [0, 0.66, 0.44], headSize: [0.3, 0.32, 0.36], legSize: [0.11, 0.26, 0.11], legCount: 4, horns: '#78716c', ears: 'curta', tail: 'curta' },
  onca: { body: [0.58, 0.54, 1.22], bodyColor: '#d97706', headColor: '#d97706', legColor: '#b45309', headPos: [0, 0.72, 0.66], headSize: [0.46, 0.42, 0.46], legSize: [0.15, 0.32, 0.15], legCount: 4, snout: '#fff7ed', ears: 'curta', tail: 'comprida' },
  arara: { body: [0.42, 0.48, 0.62], bodyColor: '#2563eb', headColor: '#2563eb', legColor: '#44403c', headPos: [0, 0.82, 0.24], headSize: [0.36, 0.36, 0.38], legSize: [0.07, 0.2, 0.07], legCount: 2, beak: '#1c1917', wings: true, tail: 'pena' },
  tucano: { body: [0.44, 0.46, 0.6], bodyColor: '#18181b', headColor: '#18181b', legColor: '#64748b', headPos: [0, 0.8, 0.22], headSize: [0.36, 0.36, 0.38], legSize: [0.07, 0.2, 0.07], legCount: 2, beak: '#f97316', wings: true, tail: 'pena' },
  veado: { body: [0.5, 0.54, 1.0], bodyColor: '#b45309', headColor: '#92400e', legColor: '#78350f', headPos: [0, 0.98, 0.56], headSize: [0.32, 0.38, 0.44], legSize: [0.11, 0.46, 0.11], legCount: 4, snout: '#451a03', ears: 'curta', horns: '#d6c7a8', tail: 'curta' },
  loboGuara: { body: [0.46, 0.5, 1.0], bodyColor: '#c2410c', headColor: '#c2410c', legColor: '#1c1917', headPos: [0, 1.02, 0.56], headSize: [0.34, 0.38, 0.46], legSize: [0.1, 0.58, 0.1], legCount: 4, snout: '#1c1917', ears: 'pontuda', mane: '#7c2d12', tail: 'comprida' },
  tamandua: { body: [0.56, 0.56, 1.1], bodyColor: '#78716c', headColor: '#a8a29e', legColor: '#44403c', headPos: [0, 0.72, 0.62], headSize: [0.3, 0.32, 0.52], legSize: [0.14, 0.34, 0.14], legCount: 4, snout: '#292524', ears: 'curta', tail: 'comprida' },
  anta: { body: [0.68, 0.66, 1.2], bodyColor: '#44403c', headColor: '#44403c', legColor: '#292524', headPos: [0, 0.86, 0.68], headSize: [0.44, 0.46, 0.5], legSize: [0.16, 0.4, 0.16], legCount: 4, snout: '#292524', ears: 'curta', mane: '#1c1917', tail: 'curta' },
  leao: { body: [0.6, 0.56, 1.24], bodyColor: '#d9a441', headColor: '#e3b356', legColor: '#b97f2c', headPos: [0, 0.78, 0.7], headSize: [0.48, 0.46, 0.46], legSize: [0.16, 0.36, 0.16], legCount: 4, snout: '#fff7ed', ears: 'curta', tail: 'comprida' },
  elefante: { body: [0.86, 0.8, 1.35], bodyColor: '#9ca3af', headColor: '#a8b0ba', legColor: '#7d8590', headPos: [0, 0.98, 0.78], headSize: [0.62, 0.62, 0.55], legSize: [0.24, 0.5, 0.24], legCount: 4, tail: 'curta' },
  girafa: { body: [0.54, 0.58, 1.1], bodyColor: '#f2c14e', headColor: '#f2c14e', legColor: '#d9a441', headPos: [0, 1.72, 0.72], headSize: [0.34, 0.4, 0.52], legSize: [0.12, 0.62, 0.12], legCount: 4, snout: '#e7c39a', ears: 'curta', tail: 'comprida' },
  zebra: { body: [0.54, 0.58, 1.18], bodyColor: '#f8fafc', headColor: '#f8fafc', legColor: '#e7e5e4', headPos: [0, 0.98, 0.64], headSize: [0.3, 0.42, 0.5], legSize: [0.13, 0.44, 0.13], legCount: 4, mane: '#18181b', ears: 'pontuda', tail: 'comprida' },
  hipopotamo: { body: [0.82, 0.72, 1.3], bodyColor: '#8b7d9b', headColor: '#9788a8', legColor: '#6f6180', headPos: [0, 0.72, 0.76], headSize: [0.62, 0.5, 0.62], legSize: [0.22, 0.34, 0.22], legCount: 4, snout: '#a793b8', ears: 'curta', tail: 'curta' },
  crocodilo: { body: [0.62, 0.34, 1.45], bodyColor: '#4d7c0f', headColor: '#4d7c0f', legColor: '#365314', headPos: [0, 0.34, 0.82], headSize: [0.5, 0.28, 0.7], legSize: [0.14, 0.16, 0.14], legCount: 4, tail: 'comprida' },
  urso: { body: [0.72, 0.7, 1.2], bodyColor: '#6b4226', headColor: '#7c4a21', legColor: '#4a2c17', headPos: [0, 0.88, 0.68], headSize: [0.52, 0.48, 0.48], legSize: [0.2, 0.42, 0.2], legCount: 4, snout: '#d9a066', ears: 'curta', tail: 'curta' },
  lobo: { body: [0.48, 0.5, 1.02], bodyColor: '#9ca3af', headColor: '#a8b0ba', legColor: '#6b7280', headPos: [0, 0.72, 0.58], headSize: [0.38, 0.38, 0.44], legSize: [0.12, 0.36, 0.12], legCount: 4, snout: '#e7e5e4', ears: 'pontuda', tail: 'comprida' },
  raposa: { body: [0.42, 0.42, 0.82], bodyColor: '#ea580c', headColor: '#f97316', legColor: '#292524', headPos: [0, 0.6, 0.48], headSize: [0.36, 0.34, 0.4], legSize: [0.1, 0.26, 0.1], legCount: 4, snout: '#fff7ed', ears: 'pontuda', tail: 'comprida' },
  // Polo Norte: branco/gelo, cada um com a cara do animal real.
  ursoPolar: { body: [0.76, 0.72, 1.28], bodyColor: '#f8fafc', headColor: '#ffffff', legColor: '#e2e8f0', headPos: [0, 0.9, 0.72], headSize: [0.5, 0.46, 0.5], legSize: [0.21, 0.44, 0.21], legCount: 4, snout: '#e7e5e4', ears: 'curta', tail: 'curta' },
  pinguim: { body: [0.44, 0.58, 0.48], bodyColor: '#1e293b', headColor: '#1e293b', legColor: '#f59e0b', headPos: [0, 0.86, 0.1], headSize: [0.34, 0.32, 0.34], legSize: [0.08, 0.16, 0.12], legCount: 2, beak: '#f59e0b', wings: true },
  foca: { body: [0.52, 0.4, 1.15], bodyColor: '#94a3b8', headColor: '#a8b0ba', legColor: '#64748b', headPos: [0, 0.42, 0.66], headSize: [0.4, 0.36, 0.4], legSize: [0.16, 0.12, 0.24], legCount: 4, snout: '#cbd5e1', tail: 'curta' },
  morsa: { body: [0.78, 0.62, 1.3], bodyColor: '#b45309', headColor: '#c2610f', legColor: '#92400e', headPos: [0, 0.58, 0.76], headSize: [0.56, 0.5, 0.52], legSize: [0.2, 0.16, 0.3], legCount: 4, snout: '#d9a066', tail: 'curta' },
  raposaArtico: { body: [0.42, 0.42, 0.82], bodyColor: '#f8fafc', headColor: '#ffffff', legColor: '#e2e8f0', headPos: [0, 0.6, 0.48], headSize: [0.36, 0.34, 0.4], legSize: [0.1, 0.26, 0.1], legCount: 4, snout: '#e7e5e4', ears: 'pontuda', tail: 'comprida' },
  corujaNeve: { body: [0.44, 0.5, 0.52], bodyColor: '#f8fafc', headColor: '#ffffff', legColor: '#f59e0b', headPos: [0, 0.84, 0.14], headSize: [0.4, 0.36, 0.38], legSize: [0.07, 0.2, 0.07], legCount: 2, beak: '#1c1917', wings: true, tail: 'pena' },
  rena: { body: [0.54, 0.58, 1.08], bodyColor: '#8a5a2b', headColor: '#7c4a21', legColor: '#5d3416', headPos: [0, 1.0, 0.6], headSize: [0.34, 0.4, 0.48], legSize: [0.12, 0.48, 0.12], legCount: 4, snout: '#e7c39a', ears: 'curta', horns: '#d6c7a8', tail: 'curta' },
  // Jacare-do-pantanal: verde-escuro de alagado, focinho largo.
  jacarePantanal: { body: [0.6, 0.32, 1.4], bodyColor: '#3f6212', headColor: '#365314', legColor: '#2c440c', headPos: [0, 0.32, 0.8], headSize: [0.52, 0.26, 0.68], legSize: [0.14, 0.15, 0.14], legCount: 4, tail: 'comprida' },
  // Guarda-Chuva do Brejo tem modelo proprio (createAnimalModel);
  // esta linha so completa o Record.
  guardaChuvaBrejo: { body: [0.62, 2.2, 0.62], bodyColor: '#5b3a1e', headColor: '#5b3a1e', legColor: '#4a2f18', headPos: [0, 2.3, 0], headSize: [0.5, 0.5, 0.5], legSize: [0.16, 0.9, 0.16], legCount: 4 },
  // ===== 18 mobs que a Mojang nao botou (24/12) — design proprio
  // inspirado no conceito de votacao (arte oficial), sem copiar textura.
  // Iceologer: illager de manto azul com pele branca, cristal de gelo.
  iceologer: { body: [0.56, 0.98, 0.38], bodyColor: '#2563eb', headColor: '#b6bfae', legColor: '#172554', headPos: [0, 1.62, 0], headSize: [0.42, 0.5, 0.42], legSize: [0.15, 0.62, 0.15], legCount: 2 },
  // Moobloom: vaca amarela com flores amarelas nas costas/cabeca.
  moobloom: { body: [0.6, 0.6, 1.05], bodyColor: '#facc15', headColor: '#fde047', legColor: '#eab308', headPos: [0, 0.74, 0.6], headSize: [0.46, 0.42, 0.44], legSize: [0.16, 0.28, 0.16], legCount: 4, snout: '#f9a8d4', horns: '#d6d3d1', tail: 'comprida' },
  // Glare: arbusto verde-escuro flutuante, olhao, folhas na cabeca.
  glare: { body: [0.6, 0.54, 0.58], bodyColor: '#4d7c0f', headColor: '#65a30d', legColor: '#365314', headPos: [0, 0.55, 0.08], headSize: [0.5, 0.46, 0.5], legSize: [0.08, 0.12, 0.08], legCount: 2 },
  // Rascal: baixinho de capuz marrom/cinza, narizao, mochila.
  rascal: { body: [0.46, 0.56, 0.38], bodyColor: '#78716c', headColor: '#d9b48c', legColor: '#44403c', headPos: [0, 1.02, 0], headSize: [0.4, 0.42, 0.4], legSize: [0.12, 0.42, 0.12], legCount: 2 },
  // Tuff Golem: estatua de tufo cinza com musgo, segura item na frente.
  tuffGolem: { body: [0.56, 0.64, 0.44], bodyColor: '#a8a29e', headColor: '#c2bcb4', legColor: '#57534e', headPos: [0, 1.02, 0], headSize: [0.44, 0.42, 0.44], legSize: [0.15, 0.36, 0.15], legCount: 2 },
  // Crab: caranguejo azul de mangue, uma garra gigante.
  crab: { body: [0.78, 0.36, 0.64], bodyColor: '#2f7df6', headColor: '#2563eb', legColor: '#1e40af', headPos: [0, 0.42, 0.28], headSize: [0.5, 0.3, 0.34], legSize: [0.09, 0.18, 0.09], legCount: 4 },
  // Penguin: pinguim de crista amarela (rockhopper do conceito).
  penguin: { body: [0.44, 0.58, 0.48], bodyColor: '#1e293b', headColor: '#1e293b', legColor: '#f59e0b', headPos: [0, 0.86, 0.1], headSize: [0.34, 0.32, 0.34], legSize: [0.08, 0.16, 0.12], legCount: 2, beak: '#dc2626', wings: true },
  // Barnacle: monstro do oceano, boca cheia de dentes e tentaculos.
  barnacle: { body: [0.72, 0.58, 0.98], bodyColor: '#0e7490', headColor: '#0891b2', legColor: '#134e4a', headPos: [0, 0.62, 0.5], headSize: [0.62, 0.52, 0.5], legSize: [0.13, 0.24, 0.13], legCount: 4, tail: 'comprida' },
  // The Great Hunger: fera escura de caverna, bocarra com dentes.
  greatHunger: { body: [0.74, 0.64, 1.18], bodyColor: '#52525b', headColor: '#3f3f46', legColor: '#18181b', headPos: [0, 0.68, 0.62], headSize: [0.66, 0.56, 0.55], legSize: [0.16, 0.34, 0.16], legCount: 4, tail: 'comprida' },
  // Wildfire: blaze dourado com placas-escudo girando, flutua.
  wildfire: { body: [0.48, 0.6, 0.48], bodyColor: '#fbbf24', headColor: '#fde68a', legColor: '#f59e0b', headPos: [0, 1.28, 0], headSize: [0.46, 0.44, 0.46], legSize: [0.08, 0.3, 0.08], legCount: 2 },
  // Meerkat: suricato em pe, bege listrado, olho com mascara.
  meerkat: { body: [0.36, 0.52, 0.34], bodyColor: '#d9a066', headColor: '#e7c39a', legColor: '#b97f2c', headPos: [0, 0.98, 0.04], headSize: [0.34, 0.32, 0.34], legSize: [0.09, 0.3, 0.09], legCount: 2, ears: 'curta', tail: 'comprida' },
  // Ostrich: avestruz de pescoco e perna compridos, corpo de penas.
  ostrich: { body: [0.6, 0.64, 0.98], bodyColor: '#57534e', headColor: '#d9a066', legColor: '#c9a07a', headPos: [0, 1.78, 0.42], headSize: [0.3, 0.3, 0.36], legSize: [0.09, 0.85, 0.09], legCount: 2, beak: '#f59e0b', wings: true, tail: 'pena' },
  // Vulture: urubu de cabeca pelada rosa, asas largas.
  vulture: { body: [0.52, 0.56, 0.82], bodyColor: '#44403c', headColor: '#f9a8d4', legColor: '#78716c', headPos: [0, 0.92, 0.34], headSize: [0.3, 0.34, 0.34], legSize: [0.08, 0.34, 0.08], legCount: 2, beak: '#d6d3d1', wings: true, tail: 'pena' },
  // Termite: cupim marrom de abdomen grande.
  termite: { body: [0.42, 0.36, 0.85], bodyColor: '#b97f2c', headColor: '#92400e', legColor: '#78350f', headPos: [0, 0.4, 0.48], headSize: [0.36, 0.32, 0.36], legSize: [0.07, 0.2, 0.07], legCount: 4, tail: 'curta' },
  // Red Dragon: dragao vermelho de asas e chifres.
  redDragon: { body: [0.68, 0.68, 1.48], bodyColor: '#dc2626', headColor: '#ef4444', legColor: '#7f1d1d', headPos: [0, 1.05, 0.85], headSize: [0.5, 0.48, 0.7], legSize: [0.17, 0.5, 0.17], legCount: 4, horns: '#fef3c7', wings: true, tail: 'comprida' },
  // Alpaca: lhama fofinha de pescoco comprido.
  alpaca: { body: [0.58, 0.62, 0.96], bodyColor: '#fde8c8', headColor: '#c98d54', legColor: '#b97f2c', headPos: [0, 1.42, 0.42], headSize: [0.34, 0.42, 0.44], legSize: [0.12, 0.5, 0.12], legCount: 4, ears: 'pontuda', wool: '#fff3d6', tail: 'curta' },
  // Pigman Bodyguard: guarda porco de armadura dourada e machado.
  pigmanBodyguard: { body: [0.62, 0.95, 0.44], bodyColor: '#d97706', headColor: '#f4a8b8', legColor: '#92400e', headPos: [0, 1.68, 0], headSize: [0.48, 0.5, 0.48], legSize: [0.17, 0.66, 0.17], legCount: 2, snout: '#e0708a', ears: 'pontuda' },
  // Shade: sombra escura flutuante de olhos roxos.
  shade: { body: [0.58, 1.05, 0.44], bodyColor: '#312e3f', headColor: '#1e1b2e', legColor: '#18181b', headPos: [0, 1.62, 0], headSize: [0.46, 0.52, 0.46], legSize: [0.1, 0.4, 0.1], legCount: 2 },
  // Kit fauna CC0: visual real vem do GLB (faunaKit.ts); isto e so reserva.
  faunaOnca: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaMicoLeao: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaAnta: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaAraraLear: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaGaviaoReal: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaPreguica: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaMacacoAranha: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaTamandua: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaQueixada: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  faunaJararacucu: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
  fauna450: { body: [0.5, 0.5, 1.0], bodyColor: '#7c5338', headColor: '#7c5338', legColor: '#5d3416', headPos: [0, 0.7, 0.55], headSize: [0.4, 0.38, 0.4], legSize: [0.12, 0.3, 0.12], legCount: 4 },
};

/**
 * Guarda-Chuva do Brejo (foto do Gilberto, 17/12 — refeito igual a
 * imagem a pedido dele: "Ta estranho ele deixa igual da imagem"):
 * mob ALTO de tronco marrom escuro grosso e musgoso, COPA MUITO LARGA
 * tipo guarda-chuva de folhas verdes em camadas com cipos pendurados
 * nas bordas, dois olhos amarelos quadrados brilhantes no tronco alto,
 * musgo verde no peito/ombros e duas pernas grossas de raiz musgosas
 * dentro da agua rasa. Copa bem mais larga que o tronco.
 */
function createGuardaChuvaBrejoModel() {
  const group = new THREE.Group();
  const tronco = '#5a3a1c';
  const troncoEscuro = '#3f2812';
  const troncoClaro = '#75502a';
  const musgo = '#4d7c0f';
  const musgoClaro = '#65a30d';
  const folhas = ['#65a30d', '#84cc16', '#4d7c0f', '#71b31a', '#55850e'];
  // Pseudo-aleatorio deterministico (mesmo desenho em todo spawn).
  const sorte = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // Duas pernas grossas de raiz, afastadas, com musgo no joelho e
  // dedos de raiz na agua (igual a foto: perna e tronco da arvore).
  for (const sx of [-0.44, 0.44]) {
    caixaBonita(group, [0.52, 0.85, 0.56], troncoEscuro, [sx * 1.12, 0.42, 0]);
    caixaBonita(group, [0.46, 0.8, 0.5], tronco, [sx, 1.12, 0]);
    caixaBonita(group, [0.54, 0.34, 0.58], musgo, [sx, 1.42, 0.02]);
    caixaBonita(group, [0.4, 0.3, 0.44], musgoClaro, [sx * 0.96, 1.62, 0.06]);
    // Dedos de raiz pra frente e pros lados, dentro da agua rasa.
    caixaBonita(group, [0.2, 0.22, 0.62], troncoEscuro, [sx, 0.1, 0.42], [0.18, 0, 0]);
    caixaBonita(group, [0.18, 0.2, 0.5], tronco, [sx * 1.45, 0.09, 0.18], [0, sx > 0 ? -0.5 : 0.5, sx > 0 ? -0.15 : 0.15]);
    caixaBonita(group, [0.34, 0.5, 0.1], musgo, [sx, 0.75, 0.27]);
  }

  // Quadril e tronco grosso subindo ate a cabeca (sem pescoco fino).
  caixaBonita(group, [1.12, 0.62, 0.78], tronco, [0, 1.78, 0]);
  caixaBonita(group, [0.98, 0.95, 0.72], tronco, [0, 2.42, 0]);
  caixaBonita(group, [1.06, 0.5, 0.76], troncoEscuro, [0, 2.98, 0]);
  // Cabeca larga de tronco, fundida no corpo, embaixo da copa.
  caixaBonita(group, [1.18, 0.92, 0.84], tronco, [0, 3.55, 0]);
  caixaBonita(group, [1.26, 0.3, 0.9], troncoEscuro, [0, 3.98, 0]);
  // Listras de casca verticais (marrom claro/escuro) no tronco.
  for (let i = 0; i < 14; i++) {
    const lx = -0.48 + sorte(i + 3) * 0.96;
    const ly = 1.75 + sorte(i + 40) * 2.1;
    caixaBonita(group, [0.13, 0.55 + sorte(i + 80) * 0.7, 0.05],
      i % 2 ? troncoClaro : troncoEscuro, [lx, ly, 0.4]);
  }
  for (const sx of [-0.56, 0.56]) {
    caixaBonita(group, [0.05, 1.5, 0.3], troncoEscuro, [sx, 2.6, 0.1]);
    caixaBonita(group, [0.05, 0.9, 0.24], troncoClaro, [sx, 3.5, -0.12]);
  }

  // Olhos amarelos QUADRADOS e grandes, brilhantes, com fundo escuro
  // (a cara da foto: dois quadrados acesos no tronco alto).
  const olhoMat = new THREE.MeshBasicMaterial({ color: '#fbbf24' });
  const olhoCentroMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
  for (const sx of [-0.3, 0.3]) {
    caixaBonita(group, [0.36, 0.36, 0.06], '#1c1005', [sx, 3.62, 0.43]);
    const olho = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.06), olhoMat);
    olho.position.set(sx, 3.62, 0.47);
    group.add(olho);
    const centro = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.03), olhoCentroMat);
    centro.position.set(sx, 3.62, 0.51);
    group.add(centro);
    // Sobrancelha de casca por cima do olho, cara de bravo.
    caixaBonita(group, [0.4, 0.11, 0.08], troncoEscuro, [sx, 3.86, 0.44], [0, 0, sx > 0 ? -0.28 : 0.28]);
  }
  // Boca escura larga embaixo dos olhos.
  caixaBonita(group, [0.44, 0.12, 0.06], '#241505', [0, 3.22, 0.44]);

  // Colar de musgo grosso no peito/ombros, com fios escorrendo
  // (na foto o musgo cobre o peito igual uma barba verde).
  caixaBonita(group, [1.14, 0.36, 0.86], musgo, [0, 2.95, 0.02]);
  for (let i = 0; i < 9; i++) {
    const mx = -0.5 + i * 0.125;
    const comp = 0.35 + sorte(i + 120) * 0.65;
    caixaBonita(group, [0.14, comp, 0.09], i % 2 ? musgoClaro : musgo,
      [mx, 2.82 - comp / 2, 0.42]);
  }
  for (const sx of [-0.58, 0.58]) {
    caixaBonita(group, [0.16, 0.7, 0.5], musgo, [sx, 2.8, 0]);
    // Galho curto de ombro segurando a copa.
    caixaBonita(group, [0.2, 0.95, 0.2], troncoEscuro,
      [sx * 1.35, 3.85, 0], [0, 0, sx > 0 ? -0.65 : 0.65]);
  }
  caixaBonita(group, [0.2, 0.9, 0.2], troncoEscuro, [0, 4.25, -0.3], [0.5, 0, 0]);
  caixaBonita(group, [0.2, 0.9, 0.2], troncoEscuro, [0, 4.25, 0.3], [-0.5, 0, 0]);

  // COPA GUARDA-CHUVA bem larga: cupula de cubinhos de folha em
  // camadas, alta no meio e caindo nas bordas, verde vivo da foto.
  const passo = 0.42;
  const raio = 1.95;
  let n = 0;
  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -4; gz <= 4; gz++) {
      const x = gx * passo;
      const z = gz * passo;
      const r = Math.hypot(x, z);
      if (r > raio) continue;
      n++;
      if (r > 1.62 && sorte(n + 200) < 0.22) continue; // borda irregular
      const altura = 4.32 + (1 - (r / raio) * (r / raio)) * 0.85
        + (sorte(n + 300) - 0.5) * 0.14;
      const cor = folhas[Math.floor(sorte(n + 400) * folhas.length)];
      caixaBonita(group, [0.46, 0.4, 0.46], cor, [x, altura, z]);
      // Segunda camada por baixo na parte de fora: borda grossa caida.
      if (r > 0.95) {
        const cor2 = folhas[Math.floor(sorte(n + 500) * folhas.length)];
        caixaBonita(group, [0.44, 0.36, 0.44], cor2, [x, altura - 0.38, z]);
      }
      if (r < 0.75) {
        caixaBonita(group, [0.44, 0.36, 0.44],
          folhas[Math.floor(sorte(n + 600) * folhas.length)], [x, altura + 0.36, z]);
      }
    }
  }
  // Topinho de folha no alto da copa.
  caixaBonita(group, [0.62, 0.42, 0.62], musgoClaro, [0, 5.62, 0]);
  caixaBonita(group, [0.42, 0.34, 0.42], '#84cc16', [0.12, 5.92, -0.08]);

  // Cipos/folhas pendurados das bordas da copa, em fios de cubinhos
  // de comprimentos variados (na foto penduram ate a altura dos olhos).
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + sorte(i + 700) * 0.3;
    const rr = 1.78 + sorte(i + 750) * 0.22;
    const cx = Math.cos(a) * rr;
    const cz = Math.sin(a) * rr;
    const fios = 3 + Math.floor(sorte(i + 800) * 5);
    for (let f = 0; f < fios; f++) {
      caixaBonita(group, [0.17, 0.2, 0.17],
        folhas[Math.floor(sorte(i * 10 + f + 900) * folhas.length)],
        [cx + (sorte(i + f + 950) - 0.5) * 0.08, 4.28 - f * 0.21, cz]);
    }
  }

  const grupoExterno = new THREE.Group();
  grupoExterno.add(group);
  return { group: grupoExterno, legs: [] as THREE.Mesh[], asas: [] as THREE.Mesh[] };
}

// ============================================================================
// 18 mobs que a Mojang nao botou — MODELOS PROPRIOS do zero (vc314, 24/12,
// "ta horrivel"): cada um com silhueta, proporcao e textura pixel desenhada
// parte por parte, no padrao de mob oficial do Minecraft. Nada de corpo
// generico com detalhe colado, nada de textura copiada da Mojang.
// Frente do modelo = +z. Textura 16x16 por face (cara, lado, topo).
// ============================================================================
type PxMob = (x: number, y: number, w: number, h: number, c: string) => void;
const cacheTexMob = new Map<string, THREE.CanvasTexture>();

function texMob(chave: string, base: string, desenho?: (px: PxMob) => void): THREE.CanvasTexture {
  const pronta = cacheTexMob.get(chave);
  if (pronta) return pronta;
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const ctx = c.getContext('2d')!;
  let seed = 2166136261;
  for (const ch of chave) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619); }
  const rand = () => { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000) / 1000; };
  // Base com variacao pixel sutil (pelagem/tecido), luz no topo, sombra embaixo.
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const f = (1.05 - (y / 15) * 0.16) * (0.95 + rand() * 0.1);
    ctx.fillStyle = sombrearCor(base, f);
    ctx.fillRect(x, y, 1, 1);
  }
  const px: PxMob = (x, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); };
  if (desenho) desenho(px);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  cacheTexMob.set(chave, tex);
  return tex;
}

function matMob(chave: string, base: string, desenho?: (px: PxMob) => void) {
  return new THREE.MeshLambertMaterial({ map: texMob(chave, base, desenho) });
}
function corMob(cor: string) { return new THREE.MeshLambertMaterial({ color: cor }); }
function brilhoMob(cor: string) { return new THREE.MeshBasicMaterial({ color: cor }); }

type MatMob = THREE.Material | THREE.Material[];
function cxMob(g: THREE.Group, size: [number, number, number], pos: [number, number, number],
  mat: MatMob, rot?: [number, number, number]): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = true;
  g.add(m);
  return m;
}
// Caixa com textura por face: [lado, lado, topo, baixo, frente, tras]
function cxFaces(g: THREE.Group, size: [number, number, number], pos: [number, number, number],
  faces: { frente: THREE.Material; lado?: THREE.Material; topo?: THREE.Material; tras?: THREE.Material },
  rot?: [number, number, number]): THREE.Mesh {
  const lado = faces.lado ?? faces.frente;
  const topo = faces.topo ?? lado;
  return cxMob(g, size, pos, [lado, lado, topo, topo, faces.frente, faces.tras ?? lado], rot);
}
// Perna com pivo no quadril (anda sem atravessar o chao).
function pernaMob(g: THREE.Group, legs: THREE.Mesh[], size: [number, number, number],
  pos: [number, number, number], mat: MatMob) {
  const geo = new THREE.BoxGeometry(...size);
  geo.translate(0, -size[1] / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.castShadow = true;
  legs.push(m);
  g.add(m);
  return m;
}
// Olhos estilo Minecraft na textura da cara (grade 16): branco + iris.
function olhosPx(px: PxMob, iris: string, y = 6, x1 = 3, x2 = 11, alt = 2) {
  for (const x of [x1, x2]) {
    px(x, y, 2, alt, '#ffffff');
    px(x + (x < 8 ? 1 : 0), y, 1, alt, iris);
  }
}
function florMob(g: THREE.Group, x: number, y: number, z: number, petala = '#fde047', miolo = '#d97706', esc = 1) {
  cxMob(g, [0.035 * esc, 0.18 * esc, 0.035 * esc], [x, y, z], corMob('#15803d'));
  for (const [dx, dz] of [[0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]] as [number, number][])
    cxMob(g, [0.11 * esc, 0.045 * esc, 0.11 * esc], [x + dx * esc, y + 0.12 * esc, z + dz * esc], corMob(petala));
  cxMob(g, [0.09 * esc, 0.07 * esc, 0.09 * esc], [x, y + 0.14 * esc, z], corMob(miolo));
}

const MOBS18_KINDS = ['iceologer', 'moobloom', 'glare', 'rascal', 'tuffGolem', 'crab', 'penguin',
  'barnacle', 'greatHunger', 'wildfire', 'meerkat', 'ostrich', 'vulture', 'termite',
  'redDragon', 'alpaca', 'pigmanBodyguard', 'shade'];

function createMob18Model(kind: AnimalKind) {
  const g = new THREE.Group();
  const legs: THREE.Mesh[] = [];
  const asas: THREE.Mesh[] = [];

  if (kind === 'iceologer') {
    // Illager alto de manto azul com pele branca, bracos cruzados, cristal.
    const pele = '#9aa88f';
    const cara = matMob('ice-cara', pele, (px) => {
      px(2, 4, 12, 2, '#3f4a3a'); // monocelha brava
      px(3, 6, 2, 2, '#67e8f9'); px(11, 6, 2, 2, '#67e8f9'); px(3, 6, 1, 1, '#ecfeff'); px(11, 6, 1, 1, '#ecfeff');
      px(6, 12, 4, 1, '#5b6650'); // boca seria
      px(0, 0, 16, 2, '#e8eef2'); // borda do capuz
    });
    const ladoCab = matMob('ice-lado', pele, (px) => { px(0, 0, 16, 3, '#dbe7ee'); px(6, 6, 3, 4, '#8a947f'); });
    cxFaces(g, [0.5, 0.62, 0.5], [0, 1.63, 0], { frente: cara, lado: ladoCab, topo: matMob('ice-topo', '#dbe7ee') });
    cxMob(g, [0.14, 0.34, 0.16], [0, 1.5, 0.31], corMob('#8a947f')); // narizao de illager
    // Capuz de pele: topo, laterais e costas, com borda branca na frente.
    cxMob(g, [0.6, 0.14, 0.6], [0, 1.99, -0.02], matMob('ice-capuz', '#172554', (px) => { px(0, 12, 16, 4, '#f1f5f9'); }));
    for (const sx of [-1, 1]) cxMob(g, [0.09, 0.62, 0.56], [sx * 0.29, 1.66, -0.02], matMob('ice-capuz-l', '#1e40af'));
    cxMob(g, [0.6, 0.72, 0.09], [0, 1.62, -0.29], matMob('ice-capuz-t', '#1e40af'));
    // Manto: peito com gola de pele em V, faixa branca, gema de gelo, cinto.
    const manto = matMob('ice-manto', '#1e3a8a', (px) => {
      px(0, 0, 5, 4, '#f1f5f9'); px(11, 0, 5, 4, '#f1f5f9'); px(5, 0, 6, 2, '#f1f5f9');
      px(7, 2, 2, 10, '#e2e8f0'); // faixa central
      px(0, 12, 16, 2, '#172554'); px(6, 12, 4, 2, '#facc15'); // cinto + fivela
      px(1, 5, 2, 6, '#1e40af'); px(13, 5, 2, 6, '#1e40af'); // sombra lateral
    });
    const mantoLado = matMob('ice-manto-l', '#1e40af', (px) => { px(0, 12, 16, 2, '#172554'); px(0, 0, 16, 2, '#dbe7ee'); });
    cxFaces(g, [0.56, 0.78, 0.4], [0, 1.06, 0], { frente: manto, lado: mantoLado });
    cxMob(g, [0.15, 0.15, 0.06], [0, 1.3, 0.22], brilhoMob('#7dd3fc'), [0, 0, Math.PI / 4]); // gema
    // Saia do manto aberta embaixo, barra de pele.
    const saia = matMob('ice-saia', '#1d4ed8', (px) => { px(0, 13, 16, 3, '#f1f5f9'); px(7, 0, 2, 13, '#e2e8f0'); });
    cxFaces(g, [0.66, 0.42, 0.48], [0, 0.5, 0], { frente: saia, lado: matMob('ice-saia-l', '#1e40af', (px) => px(0, 13, 16, 3, '#f1f5f9')) });
    // Bracos cruzados na frente do peito (pose classica de illager).
    for (const sx of [-1, 1]) {
      cxMob(g, [0.15, 0.62, 0.15], [sx * 0.36, 1.12, 0.02], matMob('ice-manga', '#1e40af'), [0, 0, sx * 0.12]);
      cxMob(g, [0.52, 0.14, 0.15], [sx * 0.1, 0.98 + (sx > 0 ? 0.13 : 0), 0.26], matMob('ice-manga2', '#2456c8'), [0, sx * 0.25, sx * 0.1]);
      cxMob(g, [0.13, 0.13, 0.13], [sx * -0.24, 0.98 + (sx > 0 ? 0.13 : 0), 0.3], corMob(pele)); // mao
    }
    for (const sx of [-1, 1]) pernaMob(g, legs, [0.17, 0.34, 0.19], [sx * 0.14, 0.34, 0], matMob('ice-bota', '#172554', (px) => px(0, 12, 16, 4, '#0b1120')));
    // Cajado de cristal de gelo na mao direita (referencia do Gilberto).
    cxMob(g, [0.07, 1.7, 0.07], [0.52, 0.95, 0.18], corMob('#1e293b'), [0, 0, 0.06]);
    cxMob(g, [0.22, 0.34, 0.22], [0.57, 1.95, 0.18], brilhoMob('#7dd3fc'), [0.5, 0.5, 0]);
    cxMob(g, [0.13, 0.24, 0.13], [0.42, 1.82, 0.22], brilhoMob('#bae6fd'), [0.4, 0, 0.6]);
    cxMob(g, [0.13, 0.24, 0.13], [0.7, 1.84, 0.14], brilhoMob('#a5e3fc'), [0, 0.4, -0.6]);
    cxMob(g, [0.14, 0.14, 0.14], [0.5, 1.28, 0.2], corMob('#9aa88f')); // mao no cajado
    // Cristal de gelo flutuando sobre a cabeca.
    cxMob(g, [0.2, 0.42, 0.2], [0, 2.42, 0], brilhoMob('#a5e3fc'), [0.5, 0.5, 0]);
    cxMob(g, [0.11, 0.26, 0.11], [0.24, 2.28, 0.06], brilhoMob('#7dd3fc'), [0.4, 0, 0.6]);
    cxMob(g, [0.11, 0.26, 0.11], [-0.24, 2.28, -0.06], brilhoMob('#bae6fd'), [0, 0.4, -0.6]);
  }

  else if (kind === 'moobloom') {
    // Vaca amarela de botao-de-ouro: corpo de vaca, flores nas costas.
    const corpoLado = matMob('moo-corpo', '#f2d06b', (px) => {
      px(2, 3, 5, 5, '#d97706'); px(10, 8, 4, 4, '#d97706'); px(12, 2, 3, 3, '#b45309');
      px(0, 13, 16, 3, '#f7d774'); // barriga clara
    });
    const corpoTopo = matMob('moo-topo', '#f2d06b', (px) => { px(3, 4, 4, 4, '#d97706'); px(10, 10, 4, 3, '#b45309'); });
    cxFaces(g, [0.62, 0.56, 1.04], [0, 0.62, -0.04], { frente: corpoLado, lado: corpoLado, topo: corpoTopo });
    const cara = matMob('moo-cara', '#f7dc8a', (px) => {
      olhosPx(px, '#3b2f13', 5, 2, 12);
      px(0, 0, 16, 2, '#eab308');
    });
    const ladoCab = matMob('moo-cab-l', '#f2d06b', (px) => { px(11, 5, 2, 2, '#ffffff'); px(12, 5, 1, 2, '#3b2f13'); px(3, 8, 4, 4, '#d97706'); });
    cxFaces(g, [0.48, 0.44, 0.42], [0, 0.74, 0.62], { frente: cara, lado: ladoCab, topo: matMob('moo-cab-t', '#f7dc8a') });
    // Focinho rosa largo com narinas e boca.
    const foc = matMob('moo-foc', '#f4a8b8', (px) => {
      px(3, 5, 3, 4, '#c2516d'); px(10, 5, 3, 4, '#c2516d'); px(5, 12, 6, 1, '#c2516d');
    });
    cxFaces(g, [0.38, 0.26, 0.16], [0, 0.64, 0.88], { frente: foc, lado: matMob('moo-foc-l', '#eda0b2') });
    for (const sx of [-1, 1]) {
      // Orelha horizontal com dentro rosa + chifrinho creme.
      cxMob(g, [0.24, 0.09, 0.14], [sx * 0.36, 0.88, 0.58], corMob('#eab308'), [0, 0, sx * -0.25]);
      cxMob(g, [0.16, 0.05, 0.1], [sx * 0.38, 0.86, 0.62], corMob('#f9a8d4'), [0, 0, sx * -0.25]);
      cxMob(g, [0.07, 0.18, 0.07], [sx * 0.17, 1.02, 0.56], corMob('#e7e0c8'), [0, 0, sx * -0.3]);
      cxMob(g, [0.06, 0.1, 0.06], [sx * 0.22, 1.13, 0.56], corMob('#f3ecd9'), [0, 0, sx * -0.7]);
    }
    for (const [lx, lz] of [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.42], [0.2, -0.42]] as [number, number][])
      pernaMob(g, legs, [0.17, 0.36, 0.17], [lx, 0.36, lz], matMob('moo-perna', '#eab308', (px) => px(0, 12, 16, 4, '#57534e')));
    cxMob(g, [0.3, 0.18, 0.3], [0, 0.3, -0.34], corMob('#f4a8b8')); // ubere
    cxMob(g, [0.07, 0.5, 0.07], [0, 0.62, -0.62], corMob('#d97706'), [0.25, 0, 0]); // rabo
    cxMob(g, [0.12, 0.18, 0.12], [0, 0.36, -0.68], corMob('#92400e'));
    florMob(g, 0.12, 0.94, 0.24); florMob(g, -0.18, 0.94, -0.18); florMob(g, 0.16, 0.94, -0.42, '#fde047', '#d97706', 0.85);
    florMob(g, 0.14, 1.0, 0.6, '#fde047', '#d97706', 0.9);
  }

  else if (kind === 'glare') {
    // Arbusto flutuante: camadas de folha, olhao, bracinhos de galho.
    const folha = (chave: string, base: string) => matMob(chave, base, (px) => {
      for (let i = 0; i < 26; i++) px((i * 7) % 16, (i * 11) % 16, 2, 2, i % 2 ? '#3f6212' : '#84cc16');
    });
    const cara = matMob('glare-cara', '#4d7c0f', (px) => {
      for (let i = 0; i < 18; i++) px((i * 9) % 16, (i * 5) % 16, 2, 2, i % 2 ? '#3f6212' : '#65a30d');
      px(1, 4, 5, 5, '#fef08a'); px(10, 4, 5, 5, '#fef08a'); // olhao brilhando
      px(3, 6, 2, 3, '#1a2e05'); px(11, 6, 2, 3, '#1a2e05');
      px(3, 6, 1, 1, '#ffffff'); px(11, 6, 1, 1, '#ffffff');
      px(6, 12, 4, 1, '#1a2e05'); // boquinha
    });
    cxFaces(g, [0.58, 0.52, 0.56], [0, 0.52, 0], { frente: cara, lado: folha('glare-lado', '#4d7c0f'), topo: folha('glare-topo', '#65a30d') });
    cxMob(g, [0.48, 0.2, 0.46], [0, 0.86, 0], folha('glare-cima', '#65a30d'));
    cxMob(g, [0.42, 0.18, 0.4], [0, 0.2, 0], folha('glare-baixo', '#3f6212'));
    // Folhas espetadas em volta do topo.
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      cxMob(g, [0.2, 0.34, 0.05], [Math.cos(a) * 0.3, 0.98, Math.sin(a) * 0.27],
        corMob(i % 2 ? '#65a30d' : '#84cc16'), [Math.sin(a) * 0.55, 0, Math.cos(a) * -0.55]);
    }
    for (const sx of [-1, 1]) {
      cxMob(g, [0.36, 0.07, 0.07], [sx * 0.44, 0.46, 0.08], corMob('#365314'), [0, 0, sx * 0.55]); // bracinho
      cxMob(g, [0.16, 0.16, 0.04], [sx * 0.6, 0.36, 0.1], corMob('#65a30d'), [0, 0, sx * 0.6]); // maozinha folha
      pernaMob(g, legs, [0.09, 0.16, 0.09], [sx * 0.13, 0.14, 0.02], corMob('#365314'));
    }
    florMob(g, 0.2, 1.02, 0.14, '#f9a8d4', '#fde047', 0.8);
    // Cipos e folhas pendurados embaixo (referencia: arbusto com raiz).
    for (let i = 0; i < 9; i++) {
      const vx = -0.24 + i * 0.06, vh = 0.18 + (i % 3) * 0.09;
      cxMob(g, [0.05, vh, 0.05], [vx, 0.14 - vh / 2 + 0.12, 0.2], corMob(i % 2 ? '#3f6212' : '#65a30d'), [0.15, 0, (i - 4) * 0.06]);
      cxMob(g, [0.05, vh * 0.8, 0.05], [vx, 0.14 - vh * 0.4 + 0.12, -0.22], corMob('#4d7c0f'), [-0.15, 0, (4 - i) * 0.06]);
    }
  }

  else if (kind === 'rascal') {
    // Baixinho de capuz, narizao, orelhao e mochila de tesouro.
    const pele = '#d9b48c';
    const cara = matMob('ras-cara', pele, (px) => {
      olhosPx(px, '#292524', 6);
      px(2, 4, 4, 1, '#5b4632'); px(10, 4, 4, 1, '#5b4632'); // sobrancelha
      px(6, 12, 4, 1, '#8a6544');
      px(0, 0, 16, 2, '#6b5a4a');
    });
    cxFaces(g, [0.46, 0.46, 0.44], [0, 0.98, 0], { frente: cara, lado: matMob('ras-cab-l', pele), topo: matMob('ras-cab-t', '#6b5a4a') });
    cxMob(g, [0.13, 0.26, 0.18], [0, 0.88, 0.28], corMob('#c49a6c')); // narizao
    for (const sx of [-1, 1]) cxMob(g, [0.2, 0.12, 0.06], [sx * 0.32, 1.04, 0], corMob(pele), [0, 0, sx * 0.35]); // orelhao
    // Capuz com ponta pra tras e borda.
    cxMob(g, [0.56, 0.16, 0.54], [0, 1.26, -0.02], matMob('ras-capuz', '#6b5a4a', (px) => px(0, 13, 16, 3, '#4a3d31')));
    for (const sx of [-1, 1]) cxMob(g, [0.08, 0.46, 0.5], [sx * 0.26, 1.02, -0.03], matMob('ras-capuz-l', '#5d4e3f'));
    cxMob(g, [0.34, 0.3, 0.34], [0, 1.42, -0.14], matMob('ras-ponta', '#6b5a4a'), [-0.5, 0, 0]);
    // Tunica com cinto, bolsinho e cachecol verde.
    const tunica = matMob('ras-tunica', '#7a6a58', (px) => {
      px(0, 0, 16, 3, '#4d7c0f'); // cachecol
      px(0, 10, 16, 2, '#3f3226'); px(6, 10, 4, 2, '#facc15');
      px(2, 5, 4, 4, '#66573f'); px(11, 6, 3, 3, '#66573f'); // bolsos
      px(7, 3, 2, 7, '#66573f');
    });
    cxFaces(g, [0.48, 0.52, 0.36], [0, 0.55, 0], { frente: tunica, lado: matMob('ras-tunica-l', '#6b5a4a') });
    // Mochila verde com aba, fivela e item brilhando saindo.
    cxMob(g, [0.44, 0.54, 0.24], [0, 0.62, -0.32], matMob('ras-mochila', '#4d7c0f', (px) => {
      px(0, 0, 16, 5, '#3f6212'); px(6, 4, 4, 3, '#facc15'); px(2, 9, 5, 5, '#65a30d');
    }));
    cxMob(g, [0.16, 0.24, 0.16], [0.12, 1.0, -0.34], brilhoMob('#38bdf8'), [0.4, 0.4, 0]); // gema
    cxMob(g, [0.14, 0.2, 0.14], [-0.14, 0.98, -0.32], brilhoMob('#facc15'), [0.3, 0, 0.4]); // ouro
    for (const sx of [-1, 1]) {
      cxMob(g, [0.13, 0.46, 0.13], [sx * 0.32, 0.58, 0.02], matMob('ras-manga', '#6b5a4a'), [0, 0, sx * 0.18]);
      cxMob(g, [0.12, 0.12, 0.12], [sx * 0.37, 0.34, 0.04], corMob(pele));
      pernaMob(g, legs, [0.15, 0.3, 0.16], [sx * 0.12, 0.3, 0], matMob('ras-bota', '#44403c', (px) => px(0, 12, 16, 4, '#292524')));
    }
  }

  else if (kind === 'tuffGolem') {
    // Estatua de tufo com musgo, segurando uma flor na frente.
    const pedra = (chave: string, base: string, musgo = true) => matMob(chave, base, (px) => {
      px(0, 5, 16, 1, '#8a8478'); px(0, 11, 16, 1, '#8a8478'); // junta da pedra
      px(5, 0, 1, 5, '#8a8478'); px(11, 6, 1, 5, '#8a8478');
      if (musgo) { px(1, 1, 5, 3, '#65a30d'); px(11, 12, 4, 3, '#4d7c0f'); px(13, 2, 3, 2, '#84cc16'); }
    });
    const cara = matMob('tuff-cara', '#b8b0a0', (px) => {
      px(0, 0, 16, 3, '#65a30d'); px(2, 3, 4, 2, '#4d7c0f'); // musgo na testa
      px(2, 7, 3, 2, '#3f3a30'); px(11, 7, 3, 2, '#3f3a30'); // olho de pedra
      px(3, 7, 1, 1, '#fde047'); px(12, 7, 1, 1, '#fde047');
      px(7, 9, 2, 3, '#9c9484'); // nariz
      px(6, 13, 4, 1, '#6b6558');
    });
    cxFaces(g, [0.48, 0.46, 0.46], [0, 1.0, 0], { frente: cara, lado: pedra('tuff-cab-l', '#a8a090'), topo: pedra('tuff-cab-t', '#b8b0a0') });
    cxMob(g, [0.2, 0.16, 0.2], [0, 1.3, 0], pedra('tuff-topete', '#a8a090')); // topetinho de pedra
    for (const sx of [-1, 1]) cxMob(g, [0.1, 0.2, 0.12], [sx * 0.29, 1.08, 0], pedra('tuff-orelha', '#9c9484'));
    // Corpo de estatua: ombro largo, cintura, base.
    cxFaces(g, [0.6, 0.3, 0.46], [0, 0.66, 0], { frente: pedra('tuff-ombro', '#a8a090'), lado: pedra('tuff-ombro-l', '#9c9484') });
    const peito = matMob('tuff-peito', '#b0a892', (px) => {
      px(0, 5, 16, 1, '#8a8478'); px(1, 8, 5, 4, '#65a30d'); px(11, 1, 4, 3, '#4d7c0f');
      px(6, 2, 4, 4, '#8a8478'); px(7, 3, 2, 2, '#facc15'); // selo dourado
    });
    cxFaces(g, [0.52, 0.34, 0.42], [0, 0.36, 0], { frente: peito, lado: pedra('tuff-peito-l', '#9c9484') });
    // Bracos pra frente segurando a flor.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.16, 0.16, 0.5], [sx * 0.3, 0.62, 0.28], pedra('tuff-braco', '#a8a090'), [0.25, sx * -0.15, 0]);
      cxMob(g, [0.17, 0.15, 0.17], [sx * 0.16, 0.56, 0.52], pedra('tuff-mao', '#9c9484'));
      pernaMob(g, legs, [0.18, 0.22, 0.2], [sx * 0.15, 0.22, 0], pedra('tuff-pe', '#8a8478', false));
    }
    florMob(g, 0, 0.58, 0.56, '#f472b6', '#fde047', 1.25);
  }

  else if (kind === 'crab') {
    // Caranguejo azul de mangue: casco largo, garra gigante erguida.
    const casco = matMob('crab-casco', '#2f7df6', (px) => {
      px(0, 6, 16, 2, '#1d4ed8'); px(7, 0, 2, 16, '#2563eb');
      px(2, 2, 3, 2, '#60a5fa'); px(11, 10, 3, 2, '#60a5fa'); px(3, 11, 2, 2, '#93c5fd');
    });
    const cascoTopo = matMob('crab-topo', '#3b82f6', (px) => {
      px(0, 7, 16, 2, '#2563eb'); px(7, 0, 2, 16, '#2563eb');
      px(2, 2, 4, 3, '#60a5fa'); px(10, 11, 4, 3, '#60a5fa');
    });
    cxFaces(g, [0.88, 0.34, 0.66], [0, 0.4, -0.04], { frente: casco, lado: casco, topo: cascoTopo });
    cxMob(g, [0.72, 0.16, 0.52], [0, 0.62, -0.06], cascoTopo); // casco de cima
    cxMob(g, [0.6, 0.2, 0.1], [0, 0.36, 0.32], matMob('crab-cara', '#60a5fa', (px) => {
      px(5, 9, 6, 2, '#172554'); px(1, 6, 3, 3, '#f9a8d4'); px(12, 6, 3, 3, '#f9a8d4');
    }));
    // Olhos no talo.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.06, 0.24, 0.06], [sx * 0.15, 0.76, 0.3], corMob('#1e40af'), [0, 0, sx * -0.15]);
      cxMob(g, [0.14, 0.14, 0.14], [sx * 0.19, 0.92, 0.32], corMob('#ffffff'));
      cxMob(g, [0.08, 0.08, 0.05], [sx * 0.19, 0.92, 0.4], corMob('#1c1917'));
    }
    // Garra GIGANTE (direita, erguida, pinca aberta).
    cxMob(g, [0.18, 0.18, 0.44], [0.52, 0.42, 0.3], corMob('#2563eb'), [0, -0.5, 0]);
    const garra = matMob('crab-garra', '#2f7df6', (px) => { px(2, 2, 5, 4, '#60a5fa'); px(10, 10, 4, 3, '#1d4ed8'); });
    cxMob(g, [0.42, 0.5, 0.3], [0.78, 0.72, 0.44], garra, [0, -0.3, -0.15]);
    cxMob(g, [0.34, 0.16, 0.24], [0.88, 1.08, 0.5], corMob('#60a5fa'), [0, -0.3, 0.6]); // pinca de cima
    cxMob(g, [0.3, 0.14, 0.22], [0.68, 1.04, 0.4], corMob('#93c5fd'), [0, -0.3, -0.45]); // pinca de baixo
    // Garra menor (esquerda).
    cxMob(g, [0.15, 0.15, 0.36], [-0.5, 0.36, 0.28], corMob('#2563eb'), [0, 0.5, 0]);
    cxMob(g, [0.28, 0.32, 0.24], [-0.68, 0.48, 0.42], garra, [0, 0.35, 0.1]);
    cxMob(g, [0.22, 0.12, 0.18], [-0.76, 0.7, 0.48], corMob('#60a5fa'), [0, 0.35, -0.5]);
    // Pernas de caranguejo dos lados (segmentadas).
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const lz = 0.16 - i * 0.24;
      const p = pernaMob(g, legs, [0.09, 0.34, 0.09], [sx * 0.48, 0.34, lz], corMob('#1e40af'));
      p.rotation.z = sx * 0.7;
      cxMob(g, [0.4, 0.08, 0.08], [sx * 0.68, 0.1, lz - 0.04], corMob('#2563eb'), [0, sx * (0.35 - i * 0.3), sx * 0.25]);
    }
  }

  else if (kind === 'penguin') {
    // Pinguim-de-crista: corpo preto, barriga branca, crista amarela.
    const corpo = matMob('pen-corpo', '#232c3d', (px) => {
      px(4, 2, 8, 12, '#ffffff'); px(5, 1, 6, 1, '#ffffff'); // barriga
      px(4, 13, 8, 1, '#e2e8f0');
    });
    const corpoLado = matMob('pen-corpo-l', '#1e293b', (px) => { px(12, 2, 4, 12, '#f1f5f9'); });
    cxFaces(g, [0.46, 0.6, 0.46], [0, 0.46, 0], { frente: corpo, lado: corpoLado, topo: matMob('pen-topo', '#1e293b') });
    cxMob(g, [0.38, 0.18, 0.38], [0, 0.82, 0.02], matMob('pen-peito', '#232c3d', (px) => px(4, 0, 8, 16, '#ffffff')));
    const cara = matMob('pen-cara', '#232c3d', (px) => {
      px(3, 8, 10, 8, '#ffffff'); // queixo branco
      olhosPx(px, '#1c1917', 5, 3, 11);
      px(0, 8, 3, 3, '#fb923c'); px(13, 8, 3, 3, '#fb923c'); // bochecha laranja
    });
    cxFaces(g, [0.4, 0.38, 0.4], [0, 1.08, 0.03], { frente: cara, lado: matMob('pen-cab-l', '#1e293b', (px) => { px(10, 9, 6, 7, '#ffffff'); px(12, 5, 2, 2, '#ffffff'); px(13, 5, 1, 2, '#1c1917'); }), topo: matMob('pen-cab-t', '#232c3d') });
    // Bico vermelho-alaranjado em duas partes.
    cxMob(g, [0.18, 0.09, 0.22], [0, 1.04, 0.3], corMob('#dc2626'), [0.15, 0, 0]);
    cxMob(g, [0.14, 0.07, 0.16], [0, 0.97, 0.28], corMob('#f97316'), [0.3, 0, 0]);
    // Crista amarela espetada pra tras dos lados.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.05, 0.3, 0.09], [sx * 0.24, 1.34, -0.02], corMob('#fde047'), [0.3, 0, sx * 0.75]);
      cxMob(g, [0.05, 0.24, 0.08], [sx * 0.18, 1.38, 0.06], corMob('#facc15'), [0.15, 0, sx * 0.45]);
      cxMob(g, [0.05, 0.2, 0.07], [sx * 0.12, 1.4, -0.08], corMob('#fde047'), [0.5, 0, sx * 0.25]);
      // Nadadeira.
      const asa = cxMob(g, [0.07, 0.5, 0.24], [sx * 0.3, 0.52, -0.02], matMob('pen-asa', '#17202f'), [0, 0, sx * 0.28]);
      asas.push(asa);
      pernaMob(g, legs, [0.11, 0.18, 0.12], [sx * 0.12, 0.18, 0.02], corMob('#f59e0b'));
      cxMob(g, [0.18, 0.05, 0.28], [sx * 0.13, 0.025, 0.12], corMob('#f59e0b')); // pezinho
    }
    cxMob(g, [0.24, 0.1, 0.2], [0, 0.24, -0.3], corMob('#17202f'), [0.5, 0, 0]); // rabinho
  }

  else if (kind === 'barnacle') {
    // Monstro do oceano: bocarra, tentaculos, conchas nas costas.
    const corpoLado = matMob('bar-corpo', '#0e7490', (px) => {
      for (let i = 0; i < 14; i++) px((i * 5) % 16, (i * 7) % 16, 3, 2, i % 2 ? '#155e75' : '#0891b2');
      px(0, 13, 16, 3, '#a5f3fc');
    });
    cxFaces(g, [0.74, 0.56, 0.98], [0, 0.5, -0.12], { frente: corpoLado, lado: corpoLado, topo: matMob('bar-topo', '#0891b2') });
    // Cabeca: mandibula de cima e de baixo abertas, boca escura, dentes.
    cxMob(g, [0.66, 0.3, 0.52], [0, 0.82, 0.48], matMob('bar-cab', '#0891b2', (px) => {
      for (let i = 0; i < 10; i++) px((i * 6) % 16, (i * 4) % 16, 3, 2, '#0e7490');
    }), [-0.12, 0, 0]);
    cxMob(g, [0.58, 0.34, 0.06], [0, 0.6, 0.72], corMob('#450a0a')); // fundo da boca
    cxMob(g, [0.34, 0.07, 0.3], [0, 0.48, 0.72], corMob('#e11d63'), [0.25, 0, 0]); // lingua
    cxMob(g, [0.6, 0.18, 0.48], [0, 0.38, 0.52], matMob('bar-queixo', '#0e7490'), [0.3, 0, 0]);
    for (let i = 0; i < 6; i++) {
      cxMob(g, [0.07, 0.18, 0.06], [-0.25 + i * 0.1, 0.68, 0.74], corMob('#ffffff'), [0.2, 0, 0]);
      cxMob(g, [0.06, 0.14, 0.05], [-0.2 + i * 0.085, 0.5, 0.76], corMob('#fef3c7'), [-0.2, 0, 0]);
    }
    // Olhos amarelos em cima da cabeca.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.16, 0.14, 0.16], [sx * 0.2, 1.02, 0.44], corMob('#155e75'));
      cxMob(g, [0.11, 0.11, 0.05], [sx * 0.2, 1.03, 0.53], brilhoMob('#facc15'));
      cxMob(g, [0.05, 0.07, 0.04], [sx * 0.2, 1.03, 0.56], corMob('#1c1917'));
    }
    // Conchas (barnacles) brancas e rosas nas costas.
    for (const [cx2, cz, s] of [[-0.2, 0.12, 1], [0.18, -0.14, 1.2], [-0.06, -0.4, 0.9], [0.26, 0.28, 0.8], [-0.28, -0.3, 0.75]] as [number, number, number][]) {
      cxMob(g, [0.2 * s, 0.14 * s, 0.2 * s], [cx2, 0.84, cz], corMob('#f1f5f9'));
      cxMob(g, [0.12 * s, 0.1 * s, 0.12 * s], [cx2, 0.94, cz], corMob('#f9a8d4'));
      cxMob(g, [0.06 * s, 0.05 * s, 0.06 * s], [cx2, 1.0, cz], corMob('#be185d'));
    }
    // Tentaculos segmentados dos lados da boca, com ventosas claras.
    for (const sx of [-1, 1]) for (let t = 0; t < 3; t++) {
      let tx = sx * (0.36 + t * 0.1), ty = 0.42, tz = 0.55 - t * 0.12;
      for (let seg = 0; seg < 4; seg++) {
        const s = 0.13 - seg * 0.02;
        cxMob(g, [s, s, 0.2], [tx, ty, tz], corMob(seg % 2 ? '#0f766e' : '#14b8a6'));
        cxMob(g, [s * 0.6, 0.03, 0.08], [tx, ty - s / 2, tz + 0.04], corMob('#ccfbf1'));
        tx += sx * 0.07; ty -= 0.07; tz += 0.14;
      }
    }
    for (const [lx, lz] of [[-0.26, 0.24], [0.26, 0.24], [-0.26, -0.44], [0.26, -0.44]] as [number, number][])
      pernaMob(g, legs, [0.16, 0.26, 0.2], [lx, 0.26, lz], matMob('bar-perna', '#155e75'));
    cxMob(g, [0.3, 0.24, 0.6], [0, 0.46, -0.82], matMob('bar-rabo', '#0e7490'), [0.15, 0, 0]);
    cxMob(g, [0.44, 0.06, 0.3], [0, 0.52, -1.12], corMob('#14b8a6'), [0.3, 0, 0]); // nadadeira do rabo
  }

  else if (kind === 'greatHunger') {
    // Fera escura de caverna: bocarra, olhos vermelhos, espinhos.
    const corpoLado = matMob('hun-corpo', '#4b4b52', (px) => {
      for (let i = 0; i < 20; i++) px((i * 6) % 16, (i * 9) % 16, 2, 3, i % 2 ? '#3a3a41' : '#5b5b63');
      px(0, 13, 16, 3, '#2e2e34');
    });
    cxFaces(g, [0.76, 0.62, 1.14], [0, 0.62, -0.1], { frente: corpoLado, lado: corpoLado, topo: matMob('hun-topo', '#43434b') });
    // Cabeca enorme: cranio, focinho de cima, queixo aberto.
    cxMob(g, [0.68, 0.44, 0.56], [0, 0.88, 0.52], matMob('hun-cab', '#3f3f46', (px) => {
      for (let i = 0; i < 12; i++) px((i * 7) % 16, (i * 5) % 16, 2, 2, '#2e2e34');
    }));
    cxMob(g, [0.6, 0.36, 0.06], [0, 0.62, 0.8], corMob('#450a0a')); // boca
    cxMob(g, [0.36, 0.07, 0.32], [0, 0.48, 0.78], corMob('#b91c1c'), [0.25, 0, 0]); // lingua
    cxMob(g, [0.62, 0.18, 0.5], [0, 0.4, 0.58], matMob('hun-queixo', '#35353c'), [0.32, 0, 0]);
    for (let i = 0; i < 6; i++) {
      cxMob(g, [0.07, 0.22, 0.06], [-0.26 + i * 0.105, 0.74, 0.82], corMob('#ffffff'), [0.15, 0, 0]);
      cxMob(g, [0.06, 0.16, 0.05], [-0.21 + i * 0.09, 0.52, 0.84], corMob('#fef3c7'), [-0.15, 0, 0]);
    }
    for (const sx of [-1, 1]) {
      // Olho vermelho brilhando sob a sobrancelha.
      cxMob(g, [0.2, 0.08, 0.06], [sx * 0.19, 1.06, 0.8], corMob('#18181b'), [0, 0, sx * -0.4]);
      cxMob(g, [0.12, 0.12, 0.05], [sx * 0.19, 0.96, 0.81], brilhoMob('#ef4444'));
      cxMob(g, [0.05, 0.05, 0.04], [sx * 0.19, 0.96, 0.84], brilhoMob('#fecaca'));
      // Orelha/chifre pra tras.
      cxMob(g, [0.09, 0.34, 0.09], [sx * 0.26, 1.22, 0.36], corMob('#27272a'), [-0.6, 0, sx * -0.3]);
    }
    // Espinhos nas costas.
    for (const pz of [0.34, 0.02, -0.3, -0.6])
      cxMob(g, [0.14, 0.32, 0.14], [0, 1.02, pz], corMob('#27272a'), [0.45, 0, 0]);
    for (const [lx, lz] of [[-0.27, 0.32], [0.27, 0.32], [-0.27, -0.5], [0.27, -0.5]] as [number, number][]) {
      pernaMob(g, legs, [0.2, 0.34, 0.22], [lx, 0.34, lz], matMob('hun-perna', '#35353c'));
      for (let i = 0; i < 3; i++)
        cxMob(g, [0.05, 0.07, 0.16], [lx + (i - 1) * 0.07, 0.035, lz + 0.16], corMob('#e7e5e4'), [0.4, 0, 0]); // garra
    }
    cxMob(g, [0.34, 0.3, 0.66], [0, 0.58, -0.94], matMob('hun-rabo', '#3f3f46'), [0.2, 0, 0]);
    cxMob(g, [0.16, 0.3, 0.16], [0, 0.78, -1.24], corMob('#27272a'), [0.6, 0, 0]);
  }

  else if (kind === 'wildfire') {
    // Blaze dourado: cabeca, placas-escudo, nucleo de fogo, varinhas.
    const cara = matMob('wild-cara', '#f6c453', (px) => {
      px(2, 4, 4, 2, '#7c2d12'); px(10, 4, 4, 2, '#7c2d12'); // sobrancelha brava
      olhosPx(px, '#7c2d12', 6);
      px(5, 11, 6, 2, '#7c2d12'); px(6, 11, 1, 2, '#ffffff'); px(9, 11, 1, 2, '#ffffff'); // boca com dente
      px(0, 0, 16, 2, '#d97706');
    });
    cxFaces(g, [0.52, 0.52, 0.52], [0, 1.42, 0], { frente: cara, lado: matMob('wild-cab-l', '#f0b93e', (px) => { px(0, 0, 16, 2, '#d97706'); px(6, 6, 4, 4, '#d97706'); }), topo: matMob('wild-cab-t', '#f6c453') });
    // Chama na cabeca.
    cxMob(g, [0.24, 0.36, 0.24], [0, 1.84, 0], brilhoMob('#f97316'), [0.45, 0.45, 0]);
    cxMob(g, [0.15, 0.28, 0.15], [0.14, 1.92, 0.06], brilhoMob('#fde047'), [0.3, 0, 0.45]);
    cxMob(g, [0.13, 0.22, 0.13], [-0.16, 1.88, -0.05], brilhoMob('#fb923c'), [0, 0.4, -0.45]);
    // Nucleo de fogo girando embaixo da cabeca.
    cxMob(g, [0.4, 0.42, 0.4], [0, 0.98, 0], brilhoMob('#f97316'), [0.5, 0.5, 0]);
    cxMob(g, [0.26, 0.3, 0.26], [0, 0.98, 0], brilhoMob('#fde047'), [0.4, 0, 0.4]);
    // 4 placas-escudo douradas em volta, com gema vermelha.
    const placa = matMob('wild-placa', '#fdf3d8', (px) => {
      px(0, 0, 16, 2, '#ea580c'); px(0, 14, 16, 2, '#ea580c');
      px(0, 0, 2, 16, '#ea580c'); px(14, 0, 2, 16, '#ea580c');
      px(2, 2, 12, 12, '#fdeec9');
      px(7, 4, 2, 8, '#dc2626'); px(4, 7, 8, 2, '#dc2626'); // losango
      px(6, 6, 4, 4, '#dc2626'); px(7, 7, 2, 2, '#fca5a5');
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.55;
      cxMob(g, [0.46, 0.72, 0.08], [Math.cos(a) * 0.56, 1.08, Math.sin(a) * 0.56], placa, [0, -a + Math.PI / 2, 0]);
    }
    // Bracos de varinha de blaze + varinhas penduradas embaixo.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.1, 0.56, 0.1], [sx * 0.42, 1.14, 0.1], matMob('wild-vara', '#d97706', (px) => { px(0, 5, 16, 2, '#92400e'); px(0, 11, 16, 2, '#92400e'); }), [0, 0, sx * 0.35]);
      cxMob(g, [0.14, 0.14, 0.14], [sx * 0.52, 0.86, 0.12], brilhoMob('#f97316'), [0.4, 0.4, 0]);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pernaMob(g, legs, [0.09, 0.44, 0.09], [Math.cos(a) * 0.26, 0.72, Math.sin(a) * 0.26],
        matMob('wild-vara2', '#e8a020', (px) => { px(0, 12, 16, 4, '#f97316'); }));
    }
  }

  else if (kind === 'meerkat') {
    // Suricato em pe vigiando: mascara, barriga clara, rabo com ponta preta.
    const corpo = matMob('mee-corpo', '#c99a5e', (px) => {
      px(4, 3, 8, 11, '#f3e2c2'); // barriga
      px(0, 2, 16, 2, '#a97c42'); px(0, 13, 16, 3, '#a97c42');
    });
    const corpoLado = matMob('mee-corpo-l', '#c99a5e', (px) => {
      px(0, 3, 16, 2, '#8a5f2b'); px(0, 8, 16, 2, '#8a5f2b'); px(12, 0, 4, 16, '#f3e2c2');
    });
    cxFaces(g, [0.38, 0.56, 0.34], [0, 0.52, 0], { frente: corpo, lado: corpoLado, topo: matMob('mee-topo', '#c99a5e') });
    const cara = matMob('mee-cara', '#dcb27c', (px) => {
      px(1, 4, 6, 5, '#5b3a1a'); px(9, 4, 6, 5, '#5b3a1a'); // mascara
      px(3, 6, 2, 2, '#ffffff'); px(11, 6, 2, 2, '#ffffff');
      px(4, 6, 1, 2, '#1c1917'); px(11, 6, 1, 2, '#1c1917');
      px(5, 11, 6, 4, '#f3e2c2'); // focinho claro
    });
    cxFaces(g, [0.38, 0.36, 0.36], [0, 0.98, 0.02], { frente: cara, lado: matMob('mee-cab-l', '#dcb27c', (px) => { px(11, 5, 4, 4, '#5b3a1a'); px(12, 6, 2, 2, '#ffffff'); px(13, 6, 1, 2, '#1c1917'); }), topo: matMob('mee-cab-t', '#c99a5e') });
    cxMob(g, [0.18, 0.14, 0.16], [0, 0.9, 0.24], corMob('#e8cc9e')); // focinho
    cxMob(g, [0.09, 0.07, 0.06], [0, 0.93, 0.33], corMob('#3b2410')); // nariz
    for (const sx of [-1, 1]) {
      cxMob(g, [0.12, 0.12, 0.06], [sx * 0.21, 1.12, 0], corMob('#8a5f2b')); // orelhinha
      cxMob(g, [0.07, 0.07, 0.04], [sx * 0.22, 1.12, 0.04], corMob('#5b3a1a'));
      // Patinha da frente juntinha no peito.
      cxMob(g, [0.1, 0.34, 0.1], [sx * 0.16, 0.62, 0.2], corMob('#dcb27c'), [0.65, 0, sx * 0.2]);
      cxMob(g, [0.1, 0.1, 0.12], [sx * 0.1, 0.46, 0.3], corMob('#8a5f2b'));
      pernaMob(g, legs, [0.13, 0.26, 0.14], [sx * 0.11, 0.26, 0], matMob('mee-perna', '#b98a4e'));
      cxMob(g, [0.16, 0.06, 0.26], [sx * 0.12, 0.03, 0.1], corMob('#8a5f2b')); // pe
    }
    // Rabo comprido no chao com ponta preta.
    cxMob(g, [0.09, 0.09, 0.5], [0.08, 0.14, -0.38], corMob('#c99a5e'), [0.35, 0.25, 0]);
    cxMob(g, [0.1, 0.1, 0.24], [0.2, 0.06, -0.62], corMob('#3b2410'), [0.15, 0.4, 0]);
  }

  else if (kind === 'ostrich') {
    // Avestruz: corpo de penas, pescoco comprido, perna de corredor.
    const corpoLado = matMob('ost-corpo', '#26221f', (px) => {
      for (let i = 0; i < 18; i++) px((i * 5) % 16, (i * 8) % 16, 3, 2, i % 2 ? '#38302a' : '#5d5044');
      px(0, 13, 16, 3, '#2e2822');
    });
    cxFaces(g, [0.62, 0.66, 1.0], [0, 1.12, -0.06], { frente: corpoLado, lado: corpoLado, topo: matMob('ost-topo', '#332e2a') });
    // Asas de pena com ponta branca dos lados.
    for (const sx of [-1, 1]) {
      const asa = cxMob(g, [0.08, 0.5, 0.78], [sx * 0.36, 1.12, -0.1],
        matMob('ost-asa', '#1c1917', (px) => { px(0, 11, 16, 5, '#f1f5f9'); for (let i = 0; i < 8; i++) px((i * 6) % 16, (i * 4) % 10, 3, 2, '#55483c'); }),
        [0.12, 0, sx * 0.14]);
      asas.push(asa);
    }
    // Rabo de pluma branca.
    cxMob(g, [0.5, 0.42, 0.3], [0, 1.42, -0.62], matMob('ost-rabo', '#f8fafc', (px) => {
      for (let i = 0; i < 10; i++) px((i * 6) % 16, (i * 7) % 16, 2, 3, '#e2e8f0');
    }), [0.4, 0, 0]);
    // Pescoco comprido em dois segmentos (pele rosada).
    cxMob(g, [0.24, 0.62, 0.26], [0, 1.62, 0.4], matMob('ost-pescoco', '#e8a8a0', (px) => { px(0, 12, 16, 4, '#4a4038'); }), [-0.22, 0, 0]);
    cxMob(g, [0.2, 0.5, 0.22], [0, 2.06, 0.52], matMob('ost-pescoco2', '#eda9a0'), [-0.1, 0, 0]);
    const cara = matMob('ost-cara', '#eda9a0', (px) => {
      olhosPx(px, '#292524', 5, 2, 12);
      px(1, 3, 4, 1, '#292524'); px(11, 3, 4, 1, '#292524'); // cilios
    });
    cxFaces(g, [0.3, 0.3, 0.38], [0, 2.42, 0.56], { frente: cara, lado: matMob('ost-cab-l', '#eda9a0', (px) => { px(11, 5, 2, 2, '#ffffff'); px(12, 5, 1, 2, '#292524'); }), topo: matMob('ost-cab-t', '#e8a8a0') });
    cxMob(g, [0.22, 0.09, 0.3], [0, 2.38, 0.86], corMob('#f59e0b'), [0.12, 0, 0]); // bico chato
    cxMob(g, [0.16, 0.06, 0.2], [0, 2.31, 0.82], corMob('#d9a07a'), [0.2, 0, 0]);
    cxMob(g, [0.18, 0.16, 0.2], [0, 2.64, 0.48], corMob('#f8fafc')); // penacho
    // Pernas: coxa de pena, canela fina, dois dedos.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.2, 0.4, 0.24], [sx * 0.17, 0.72, 0.08], matMob('ost-coxa', '#4a4038'));
      pernaMob(g, legs, [0.1, 0.56, 0.1], [sx * 0.17, 0.56, 0.08], matMob('ost-canela', '#e0a098', (px) => { px(0, 5, 16, 1, '#a97a52'); px(0, 10, 16, 1, '#a97a52'); }));
      cxMob(g, [0.09, 0.06, 0.3], [sx * 0.14, 0.03, 0.2], corMob('#8a6544'));
      cxMob(g, [0.08, 0.06, 0.2], [sx * 0.24, 0.03, 0.14], corMob('#8a6544'), [0, sx * 0.5, 0]);
    }
  }

  else if (kind === 'vulture') {
    // Urubu: corpo curvado, cabeca pelada rosa, gola branca, asa larga.
    const corpoLado = matMob('vul-corpo', '#3d342c', (px) => {
      for (let i = 0; i < 18; i++) px((i * 5) % 16, (i * 8) % 16, 3, 2, i % 2 ? '#2e2822' : '#50443a');
    });
    cxFaces(g, [0.56, 0.6, 0.92], [0, 0.66, -0.08], { frente: corpoLado, lado: corpoLado, topo: matMob('vul-topo', '#463b32'), }, [0.18, 0, 0]);
    // Asas dobradas em camadas de pena.
    for (const sx of [-1, 1]) {
      const asa = cxMob(g, [0.09, 0.52, 0.86], [sx * 0.34, 0.72, -0.14],
        matMob('vul-asa', '#2e2822', (px) => { for (let r = 0; r < 4; r++) px(0, 3 + r * 3, 16, 1, '#50443a'); px(0, 14, 16, 2, '#1c1917'); }),
        [0.15, 0, sx * 0.12]);
      asas.push(asa);
      cxMob(g, [0.07, 0.34, 0.5], [sx * 0.4, 0.5, -0.42], corMob('#1c1917'), [0.35, 0, sx * 0.2]); // ponta da asa
    }
    // Rabo em leque.
    cxMob(g, [0.44, 0.07, 0.42], [0, 0.62, -0.72], matMob('vul-rabo', '#2e2822', (px) => {
      for (let i = 0; i < 5; i++) px(1 + i * 3, 0, 1, 16, '#50443a');
    }), [0.35, 0, 0]);
    // Gola de penas brancas + pescoco pelado rosa.
    cxMob(g, [0.5, 0.3, 0.5], [0, 0.96, 0.34], matMob('vul-gola', '#f8fafc', (px) => {
      for (let i = 0; i < 14; i++) px((i * 6) % 16, (i * 9) % 16, 2, 3, '#e2e8f0');
    }));
    cxMob(g, [0.2, 0.3, 0.2], [0, 1.18, 0.4], corMob('#e89aa8'), [0.3, 0, 0]);
    const cara = matMob('vul-cara', '#eda4b2', (px) => {
      olhosPx(px, '#7c2d12', 5, 2, 12);
      px(1, 3, 5, 2, '#c97a8a'); px(10, 3, 5, 2, '#c97a8a'); // pele enrugada
      px(6, 12, 4, 2, '#c97a8a');
    });
    cxFaces(g, [0.32, 0.34, 0.36], [0, 1.42, 0.48], { frente: cara, lado: matMob('vul-cab-l', '#eda4b2', (px) => { px(11, 5, 2, 2, '#ffffff'); px(12, 5, 1, 2, '#7c2d12'); }), topo: matMob('vul-cab-t', '#e89aa8') });
    // Bico curvo de carniceiro.
    cxMob(g, [0.16, 0.14, 0.26], [0, 1.38, 0.76], corMob('#d6cfc2'), [0.25, 0, 0]);
    cxMob(g, [0.13, 0.2, 0.14], [0, 1.28, 0.88], corMob('#a89e8c'), [0.7, 0, 0]);
    for (const sx of [-1, 1]) {
      pernaMob(g, legs, [0.11, 0.38, 0.11], [sx * 0.14, 0.38, 0.06], matMob('vul-perna', '#a89e8c', (px) => { px(0, 5, 16, 1, '#8a7f6c'); px(0, 10, 16, 1, '#8a7f6c'); }));
      for (let i = 0; i < 3; i++)
        cxMob(g, [0.06, 0.05, 0.2], [sx * 0.14 + (i - 1) * 0.08, 0.025, 0.18], corMob('#57534e'), [0, (i - 1) * 0.45, 0]); // garra
    }
  }

  else if (kind === 'termite') {
    // Cupim: cabeca com mandibula, antenas, abdomen grande listrado.
    const cara = matMob('ter-cara', '#8a5a2b', (px) => {
      olhosPx(px, '#2e1a08', 5, 2, 12);
      px(5, 12, 6, 2, '#5b3a1a');
    });
    cxFaces(g, [0.4, 0.36, 0.4], [0, 0.48, 0.52], { frente: cara, lado: matMob('ter-cab-l', '#8a5a2b', (px) => { px(11, 5, 2, 2, '#ffffff'); px(12, 5, 1, 2, '#2e1a08'); }), topo: matMob('ter-cab-t', '#96652f') });
    for (const sx of [-1, 1]) {
      // Mandibula curva.
      cxMob(g, [0.08, 0.08, 0.26], [sx * 0.16, 0.4, 0.8], corMob('#4a2c10'), [0, sx * -0.45, 0]);
      cxMob(g, [0.06, 0.06, 0.18], [sx * 0.08, 0.4, 0.94], corMob('#3b2410'), [0, sx * 0.5, 0]);
      // Antena com cotovelo e bolinha na ponta.
      cxMob(g, [0.045, 0.34, 0.045], [sx * 0.13, 0.82, 0.58], corMob('#5b3a1a'), [0.45, 0, sx * -0.35]);
      cxMob(g, [0.04, 0.26, 0.04], [sx * 0.26, 1.0, 0.72], corMob('#5b3a1a'), [0.9, 0, sx * -0.7]);
      cxMob(g, [0.09, 0.09, 0.09], [sx * 0.36, 1.06, 0.86], corMob('#d97706'));
    }
    // Torax.
    cxFaces(g, [0.42, 0.38, 0.44], [0, 0.44, 0.12], { frente: matMob('ter-torax', '#a97c42'), lado: matMob('ter-torax-l', '#96652f', (px) => { px(0, 6, 16, 2, '#7c5226'); }) });
    // Abdomen grande em segmentos listrados, afunilando.
    const abd = (chave: string) => matMob(chave, '#e8cc9e', (px) => {
      px(0, 0, 3, 16, '#b97f2c'); px(13, 0, 3, 16, '#b97f2c'); px(0, 13, 16, 3, '#d9b47c');
    });
    cxMob(g, [0.52, 0.48, 0.4], [0, 0.46, -0.3], abd('ter-abd1'));
    cxMob(g, [0.56, 0.52, 0.38], [0, 0.46, -0.66], abd('ter-abd2'));
    cxMob(g, [0.46, 0.42, 0.34], [0, 0.44, -0.98], abd('ter-abd3'));
    cxMob(g, [0.32, 0.3, 0.26], [0, 0.42, -1.24], abd('ter-abd4'));
    // 6 perninhas segmentadas.
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const lz = 0.3 - i * 0.26;
      const p = pernaMob(g, legs, [0.07, 0.3, 0.07], [sx * 0.24, 0.3, lz], corMob('#7c5226'));
      p.rotation.z = sx * 0.65;
      cxMob(g, [0.34, 0.06, 0.06], [sx * 0.44, 0.08, lz - 0.03], corMob('#8a5a2b'), [0, sx * (0.4 - i * 0.35), sx * 0.2]);
    }
  }

  else if (kind === 'redDragon') {
    // Dragao vermelho: corpo longo, pescoco erguido, asas de membrana.
    const escama = (chave: string, base: string) => matMob(chave, base, (px) => {
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++)
        px(i * 4 + (r % 2) * 2, r * 4 + 3, 3, 1, '#991b1b');
    });
    cxFaces(g, [0.68, 0.64, 1.5], [0, 0.78, -0.14], { frente: escama('dra-corpo', '#c22e2e'), lado: escama('dra-corpo-l', '#c22e2e'), topo: escama('dra-topo', '#d13a3a') });
    // Barriga de placas creme.
    for (const pz of [0.44, 0.14, -0.16, -0.46, -0.74])
      cxMob(g, [0.48, 0.14, 0.24], [0, 0.44, pz], matMob('dra-barriga', '#f3dfae', (px) => px(0, 13, 16, 3, '#d9c48a')));
    // Pescoco erguido em dois segmentos.
    cxMob(g, [0.44, 0.6, 0.48], [0, 1.14, 0.66], escama('dra-pescoco', '#c22e2e'), [-0.7, 0, 0]);
    cxMob(g, [0.38, 0.46, 0.42], [0, 1.42, 0.96], escama('dra-pescoco2', '#cb3434'), [-0.45, 0, 0]);
    for (const [py, pz] of [[1.34, 0.42], [1.62, 0.66], [1.86, 0.84]] as [number, number][])
      cxMob(g, [0.1, 0.24, 0.1], [0, py, pz], corMob('#7f1d1d'), [0.5, 0, 0]); // espinho do pescoco
    // Cabeca longa com focinho, chifres e dentes.
    const cara = matMob('dra-cara', '#cb3434', (px) => {
      px(1, 3, 5, 2, '#7f1d1d'); px(10, 3, 5, 2, '#7f1d1d');
      olhosPx(px, '#b45309', 5, 2, 12);
    });
    cxFaces(g, [0.48, 0.44, 0.54], [0, 1.68, 1.18], { frente: cara, lado: escama('dra-cab-l', '#c22e2e'), topo: escama('dra-cab-t', '#d13a3a') });
    cxMob(g, [0.38, 0.26, 0.46], [0, 1.6, 1.58], matMob('dra-focinho', '#b92b2b', (px) => {
      px(3, 3, 3, 3, '#7f1d1d'); px(10, 3, 3, 3, '#7f1d1d'); // narina
    }));
    cxMob(g, [0.34, 0.13, 0.42], [0, 1.44, 1.56], corMob('#a32424'), [0.18, 0, 0]); // queixo
    for (let i = 0; i < 4; i++) {
      cxMob(g, [0.055, 0.15, 0.05], [-0.14 + i * 0.09, 1.46, 1.76], corMob('#ffffff'));
      cxMob(g, [0.05, 0.11, 0.045], [-0.1 + i * 0.07, 1.54, 1.74], corMob('#fef3c7'));
    }
    for (const sx of [-1, 1]) {
      cxMob(g, [0.09, 0.5, 0.09], [sx * 0.18, 2.04, 1.0], corMob('#f3e5c0'), [-0.65, 0, sx * -0.25]); // chifre
      cxMob(g, [0.2, 0.26, 0.05], [sx * 0.32, 1.76, 0.98], corMob('#e0655a'), [0, sx * 0.5, sx * 0.4]); // orelha/barbatana
    }
    // Asas: braco osseo + membrana em paineis.
    for (const sx of [-1, 1]) {
      const asa = new THREE.Group();
      asa.position.set(sx * 0.34, 1.12, 0.24);
      const membrana = matMob('dra-membrana', '#e0655a', (px) => {
        for (let i = 0; i < 5; i++) px(i * 3, 0, 1, 16, '#b92b2b');
        px(0, 13, 16, 3, '#c22e2e');
      });
      cxMob(asa, [1.2, 0.05, 0.95], [sx * 0.64, 0.26, -0.38], membrana, [0, sx * -0.22, sx * 0.3]);
      cxMob(asa, [1.0, 0.045, 0.8], [sx * 1.38, 0.5, -0.72], membrana, [0, sx * -0.35, sx * 0.42]);
      cxMob(asa, [1.5, 0.09, 0.11], [sx * 0.72, 0.42, 0.02], corMob('#991b1b'), [0, sx * -0.18, sx * 0.34]); // braco
      cxMob(asa, [0.09, 0.3, 0.09], [sx * 1.42, 0.72, -0.2], corMob('#f3e5c0'), [0, 0, sx * -0.5]); // garra da asa
      g.add(asa);
      asas.push(asa.children[0] as THREE.Mesh);
    }
    // Espinhos nas costas.
    for (const pz of [0.4, 0.06, -0.28, -0.6])
      cxMob(g, [0.12, 0.3, 0.12], [0, 1.2, pz], corMob('#7f1d1d'), [0.45, 0, 0]);
    for (const [lx, lz] of [[-0.26, 0.42], [0.26, 0.42], [-0.26, -0.68], [0.26, -0.68]] as [number, number][]) {
      cxMob(g, [0.26, 0.34, 0.3], [lx, 0.56, lz], escama('dra-coxa', '#b92b2b')); // coxa
      pernaMob(g, legs, [0.19, 0.44, 0.21], [lx, 0.44, lz], escama('dra-perna', '#a32424'));
      for (let i = 0; i < 3; i++)
        cxMob(g, [0.06, 0.07, 0.18], [lx + (i - 1) * 0.08, 0.035, lz + 0.18], corMob('#f3e5c0'), [0.4, 0, 0]);
    }
    // Rabo longo afunilando com ponta em espada.
    cxMob(g, [0.42, 0.4, 0.7], [0, 0.72, -1.2], escama('dra-rabo', '#b92b2b'), [0.12, 0, 0]);
    cxMob(g, [0.3, 0.28, 0.66], [0, 0.66, -1.82], escama('dra-rabo2', '#a32424'), [0.18, 0, 0]);
    cxMob(g, [0.18, 0.18, 0.56], [0, 0.62, -2.38], corMob('#991b1b'), [0.22, 0, 0]);
    cxMob(g, [0.34, 0.3, 0.08], [0, 0.72, -2.72], corMob('#7f1d1d'), [0.3, 0, Math.PI / 4]);
  }

  else if (kind === 'alpaca') {
    // Alpaca da referencia do Gilberto (vc315): branca e fofa, pescoco
    // comprido, cara clara caprichada, manta grande azul/vermelho/amarelo
    // pendurada nas laterais e coleira vermelha. Sem cara marrom, sem
    // topete achatado, sem la quadriculada.
    const la = (chave: string, base = '#fbf3e2') => matMob(chave, base, (px) => {
      // Fios de la suaves (nada de xadrez): tufinhos claros e sombra leve.
      for (const [x, y] of [[1,2],[6,1],[11,3],[3,7],[9,6],[13,9],[2,12],[8,11],[12,14],[5,14]] as [number,number][]) {
        px(x, y, 3, 2, '#fffdf6'); px(x, y + 2, 3, 1, '#f0e2c8');
      }
    });
    // Corpo fofo em camadas: tronco, barriga baixa e laterais de la.
    cxFaces(g, [0.62, 0.58, 1.0], [0, 0.74, -0.06], { frente: la('alp2-corpo'), lado: la('alp2-corpo-l'), topo: la('alp2-topo') });
    cxMob(g, [0.66, 0.34, 0.9], [0, 0.56, -0.06], la('alp2-barriga', '#efe0c6'));
    for (const sx of [-1, 1]) cxMob(g, [0.14, 0.44, 0.78], [sx * 0.35, 0.72, -0.08], la('alp2-lateral', '#fff6e6'));
    // Costas de la aparecendo na frente e atras da manta.
    cxMob(g, [0.56, 0.2, 0.3], [0, 1.06, 0.3], la('alp2-ombro', '#fffaf0'));
    cxMob(g, [0.56, 0.22, 0.3], [0, 1.05, -0.44], la('alp2-garupa', '#fffaf0'));
    // Manta tecida: topo + paineis grandes pendurados dos dois lados,
    // azul com borda vermelha, losangos amarelo/laranja e franjinha.
    const mantaDesenho = (px: PxMob) => {
      px(0, 0, 16, 2, '#dc2626'); px(0, 13, 16, 1, '#dc2626');
      px(0, 2, 16, 1, '#facc15'); px(0, 12, 16, 1, '#facc15');
      for (let i = 0; i < 4; i++) {
        const x = 1 + i * 4;
        px(x + 1, 4, 2, 1, '#facc15'); px(x, 5, 4, 2, '#f97316'); px(x + 1, 7, 2, 1, '#facc15');
        px(x + 1, 9, 2, 2, '#ffffff');
      }
      for (let i = 0; i < 8; i++) px(i * 2, 14, 1, 2, i % 2 ? '#facc15' : '#dc2626'); // franja
    };
    const manta = matMob('alp2-manta', '#1e40af', mantaDesenho);
    cxMob(g, [0.74, 0.09, 0.68], [0, 1.12, -0.1], manta);
    for (const sx of [-1, 1])
      cxFaces(g, [0.07, 0.46, 0.66], [sx * 0.4, 0.88, -0.1], { frente: manta, lado: manta });
    // Pescoco comprido de la + peitinho fofo na frente.
    cxMob(g, [0.34, 0.8, 0.36], [0, 1.14, 0.42], la('alp2-pescoco'), [-0.1, 0, 0]);
    cxMob(g, [0.3, 0.62, 0.14], [0, 1.12, 0.62], la('alp2-peito', '#fffaf0'), [-0.1, 0, 0]);
    // Coleira vermelha com desenhos amarelos, logo abaixo da cabeca.
    cxMob(g, [0.44, 0.14, 0.46], [0, 1.44, 0.47],
      matMob('alp2-coleira', '#dc2626', (px) => {
        px(0, 0, 16, 2, '#991b1b'); px(0, 14, 16, 2, '#991b1b');
        for (let i = 0; i < 4; i++) { px(1 + i * 4, 5, 2, 6, '#facc15'); px(2 + i * 4, 7, 1, 2, '#ffffff'); }
      }), [-0.1, 0, 0]);
    // Cabeca clara e comprida, cara caprichada.
    const cara = matMob('alp2-cara', '#f8efdc', (px) => {
      for (const ex of [2, 11]) { px(ex, 5, 3, 4, '#2b1a0c'); px(ex, 5, 1, 1, '#ffffff'); }
      px(1, 4, 4, 1, '#d9bd8f'); px(11, 4, 4, 1, '#d9bd8f'); // cilio suave
      px(0, 10, 3, 3, '#f6c6c6'); px(13, 10, 3, 3, '#f6c6c6'); // bochecha
      px(6, 13, 4, 2, '#e8cc9e');
    });
    // Lateral SEM olho (vc316): os 2 olhos ficam so na frente; com olho
    // na lateral, de lado/3-4 apareciam 3 olhos (reclamacao do Gilberto).
    const ladoCab = matMob('alp3-cab-l', '#f3e5cb', (px) => {
      px(2, 3, 3, 2, '#fffaf0'); px(8, 2, 3, 2, '#fffaf0'); px(12, 3, 3, 2, '#fffaf0');
      px(12, 10, 3, 3, '#f6c6c6'); // bochecha
    });
    cxFaces(g, [0.38, 0.46, 0.46], [0, 1.7, 0.52], { frente: cara, lado: ladoCab, topo: la('alp2-cab-t', '#fffaf0') });
    // Focinho claro saliente, narinas e boquinha.
    cxFaces(g, [0.27, 0.22, 0.24], [0, 1.58, 0.82], {
      frente: matMob('alp2-focinho', '#efdcba', (px) => {
        px(4, 5, 2, 3, '#8a5a2b'); px(10, 5, 2, 3, '#8a5a2b');
        px(6, 11, 4, 1, '#8a5a2b'); px(7, 12, 2, 2, '#8a5a2b');
      }),
      lado: matMob('alp2-focinho-l', '#e8d2ab'),
    });
    // Topetinho fofo (pequeno, nao prancha) + orelhas altas de alpaca.
    cxMob(g, [0.3, 0.15, 0.34], [0, 1.98, 0.48], la('alp2-topete', '#fffaf0'));
    cxMob(g, [0.24, 0.13, 0.26], [0, 2.07, 0.48], la('alp2-topete2', '#ffffff'));
    for (const sx of [-1, 1]) {
      cxMob(g, [0.1, 0.36, 0.08], [sx * 0.21, 2.03, 0.46], la('alp2-orelha', '#f8efdc'), [0, 0, sx * 0.22]);
      cxMob(g, [0.05, 0.26, 0.04], [sx * 0.23, 2.03, 0.51], corMob('#f2a7b8'), [0, 0, sx * 0.22]);
    }
    // Pernas: coxa de la, canela clara e casco marrom.
    for (const [lx, lz] of [[-0.19, 0.3], [0.19, 0.3], [-0.19, -0.42], [0.19, -0.42]] as [number, number][]) {
      cxMob(g, [0.22, 0.32, 0.24], [lx, 0.5, lz], la('alp2-coxa', '#fff6e6'));
      pernaMob(g, legs, [0.14, 0.44, 0.15], [lx, 0.44, lz],
        matMob('alp2-perna', '#e6cf9f', (px) => { px(0, 11, 16, 2, '#c9a86a'); px(0, 13, 16, 3, '#6b4a2a'); }));
    }
    cxMob(g, [0.26, 0.26, 0.2], [0, 0.94, -0.64], la('alp2-rabo', '#fffaf0')); // rabinho fofo
  }
  else if (kind === 'pigmanBodyguard') {
    // Guarda porco de armadura dourada, capacete com crista, machado.
    const ouro = (chave: string, base = '#e8a820') => matMob(chave, base, (px) => {
      px(0, 0, 16, 2, '#f6c453'); px(0, 14, 16, 2, '#b45309');
      px(1, 4, 2, 8, '#f6c453'); px(13, 4, 2, 8, '#b45309');
    });
    const cara = matMob('pig-cara', '#e8a0a8', (px) => {
      px(1, 4, 5, 2, '#7c2d12'); px(10, 4, 5, 2, '#7c2d12'); // sobrancelha
      olhosPx(px, '#7c2d12', 6, 2, 12);
      px(0, 0, 16, 2, '#d98a94');
    });
    cxFaces(g, [0.5, 0.52, 0.5], [0, 1.66, 0], { frente: cara, lado: matMob('pig-cab-l', '#e8a0a8', (px) => { px(11, 6, 2, 2, '#ffffff'); px(12, 6, 1, 2, '#7c2d12'); }), topo: matMob('pig-cab-t', '#e8a0a8') });
    // Focinho com narinas + presas pra cima.
    cxMob(g, [0.3, 0.22, 0.16], [0, 1.56, 0.3], matMob('pig-focinho', '#d98a94', (px) => {
      px(3, 5, 3, 5, '#a34a58'); px(10, 5, 3, 5, '#a34a58');
    }));
    for (const sx of [-1, 1]) {
      cxMob(g, [0.07, 0.22, 0.07], [sx * 0.19, 1.46, 0.3], corMob('#fff7ed'), [0, 0, sx * -0.15]); // presa
      cxMob(g, [0.16, 0.2, 0.06], [sx * 0.3, 1.86, 0], corMob('#e8a0a8'), [0, 0, sx * 0.4]); // orelha
    }
    // Capacete dourado com crista vermelha.
    cxMob(g, [0.58, 0.2, 0.58], [0, 1.98, 0], ouro('pig-capacete'));
    cxMob(g, [0.56, 0.14, 0.1], [0, 1.86, 0.26], ouro('pig-aba'));
    cxMob(g, [0.1, 0.34, 0.56], [0, 2.22, 0], matMob('pig-crista', '#c22e2e', (px) => {
      for (let i = 0; i < 5; i++) px(i * 3, 0, 2, 16, '#991b1b');
    }));
    // Peitoral dourado com selo, cinto e saia de placas.
    const peito = matMob('pig-peito', '#e8a820', (px) => {
      px(0, 0, 16, 2, '#f6c453'); px(7, 2, 2, 8, '#b45309');
      px(5, 4, 6, 5, '#f6c453'); px(7, 5, 2, 3, '#c22e2e'); // selo vermelho
      px(0, 12, 16, 2, '#5b3a1a'); px(6, 12, 4, 2, '#f6c453');
    });
    cxFaces(g, [0.64, 0.72, 0.46], [0, 1.06, 0], { frente: peito, lado: ouro('pig-peito-l') });
    for (let i = 0; i < 5; i++)
      cxMob(g, [0.13, 0.3, 0.05], [-0.26 + i * 0.13, 0.62, 0.24], ouro('pig-placa', i % 2 ? '#d97706' : '#e8a820'), [0.15, 0, 0]);
    for (const sx of [-1, 1]) {
      // Ombreira em camadas + braco musculoso com bracelete.
      cxMob(g, [0.34, 0.2, 0.4], [sx * 0.46, 1.42, 0], ouro('pig-ombreira', '#f0b93e'));
      cxMob(g, [0.3, 0.16, 0.36], [sx * 0.48, 1.28, 0], ouro('pig-ombreira2', '#d97706'));
      cxMob(g, [0.2, 0.62, 0.22], [sx * 0.48, 0.92, 0.02], matMob('pig-braco', '#e8a0a8', (px) => { px(0, 10, 16, 4, '#e8a820'); }), [0, 0, sx * 0.1]);
      cxMob(g, [0.19, 0.18, 0.19], [sx * 0.52, 0.58, 0.04], corMob('#e8a0a8'));
      pernaMob(g, legs, [0.21, 0.56, 0.23], [sx * 0.16, 0.56, 0], matMob('pig-perna', '#8a5a3a', (px) => { px(0, 11, 16, 5, '#3f2a18'); px(0, 0, 16, 3, '#e8a820'); }));
    }
    // Machado de ouro grande na mao direita.
    cxMob(g, [0.08, 1.15, 0.08], [0.58, 0.85, 0.16], corMob('#7c5226'), [0, 0, 0.1]);
    cxMob(g, [0.4, 0.52, 0.08], [0.78, 1.32, 0.16], ouro('pig-machado', '#f0b93e'));
    cxMob(g, [0.26, 0.4, 0.06], [0.78, 1.32, 0.21], matMob('pig-machado2', '#fde68a'));
    cxMob(g, [0.12, 0.16, 0.1], [0.58, 1.5, 0.16], corMob('#b45309'));
  }

  else if (kind === 'shade') {
    // Sombra flutuante: capuz, olhos roxos, manto rasgado em camadas.
    const manto = (chave: string, base: string) => matMob(chave, base, (px) => {
      for (let i = 0; i < 12; i++) px((i * 6) % 16, (i * 9) % 16, 2, 4, '#241f33');
    });
    const cara = matMob('sha-cara', '#100d1a', (px) => {
      px(2, 6, 4, 3, '#c084fc'); px(10, 6, 4, 3, '#c084fc');
      px(3, 7, 2, 1, '#f3e8ff'); px(11, 7, 2, 1, '#f3e8ff');
      px(6, 12, 4, 1, '#7e22ce');
    });
    cxFaces(g, [0.46, 0.5, 0.46], [0, 1.62, 0], { frente: cara, lado: manto('sha-cab-l', '#1e1a2e'), topo: manto('sha-cab-t', '#241f33') });
    // Capuz com borda roxa.
    cxMob(g, [0.58, 0.16, 0.58], [0, 1.94, -0.02], manto('sha-capuz', '#2e2750'));
    cxMob(g, [0.6, 0.08, 0.6], [0, 1.85, -0.02], corMob('#7e22ce'));
    for (const sx of [-1, 1]) cxMob(g, [0.09, 0.56, 0.54], [sx * 0.28, 1.62, -0.03], manto('sha-capuz-l', '#2a2347'));
    cxMob(g, [0.58, 0.66, 0.09], [0, 1.58, -0.29], manto('sha-capuz-t', '#241f33'));
    cxMob(g, [0.3, 0.36, 0.3], [0, 2.14, -0.14], manto('sha-ponta', '#2e2750'), [-0.55, 0, 0]);
    // Corpo do manto afunilando, peito com gema roxa.
    const peito = matMob('sha-peito', '#2a2347', (px) => {
      px(7, 2, 2, 12, '#4c1d95');
      px(6, 4, 4, 4, '#a855f7'); px(7, 5, 2, 2, '#e9d5ff');
      px(0, 0, 16, 2, '#7e22ce');
    });
    cxFaces(g, [0.56, 0.72, 0.44], [0, 1.06, 0], { frente: peito, lado: manto('sha-corpo-l', '#241f33') });
    cxMob(g, [0.48, 0.4, 0.38], [0, 0.58, 0], manto('sha-baixo', '#1e1a2e'));
    // Barra rasgada: pontas em alturas diferentes.
    for (let i = 0; i < 6; i++) {
      const h = 0.34 + (i % 3) * 0.14;
      cxMob(g, [0.13, h, 0.1], [-0.27 + i * 0.11, 0.42 - h / 2 + 0.18, 0.1], manto('sha-rasgo', i % 2 ? '#2e2750' : '#1e1a2e'), [0, 0, (i - 2.5) * 0.1]);
      cxMob(g, [0.13, h * 0.85, 0.1], [-0.27 + i * 0.11, 0.42 - h * 0.42 + 0.18, -0.14], manto('sha-rasgo2', '#241f33'), [0, 0, (2.5 - i) * 0.1]);
    }
    // Bracos longos de manga larga com garra palida.
    for (const sx of [-1, 1]) {
      cxMob(g, [0.18, 0.78, 0.2], [sx * 0.4, 1.0, 0.06], manto('sha-manga', '#241f33'), [0.2, 0, sx * 0.3]);
      cxMob(g, [0.24, 0.24, 0.26], [sx * 0.52, 0.62, 0.14], manto('sha-punho', '#2e2750'), [0.2, 0, sx * 0.3]);
      for (let i = 0; i < 3; i++)
        cxMob(g, [0.045, 0.26, 0.045], [sx * 0.56 + (i - 1) * 0.07, 0.42, 0.2], corMob('#d8cdea'), [0.45, 0, (i - 1) * 0.2]);
    }
    // Fumacinhas roxas flutuando.
    for (const [wx, wy, wz] of [[-0.5, 0.5, 0.2], [0.54, 0.72, -0.1], [-0.44, 1.3, -0.24], [0.48, 1.5, 0.24]] as [number, number, number][])
      cxMob(g, [0.13, 0.13, 0.13], [wx, wy, wz], brilhoMob('#7e22ce'), [0.5, 0.5, 0]);
  }

  const externo = new THREE.Group();
  g.scale.setScalar(ANIMAL_TAMANHO[kind].escala);
  externo.add(g);
  return { group: externo, legs, asas };
}

export function createAnimalModel(kind: AnimalKind, opcoes?: { woolColor?: string; woolRare?: boolean; faunaEspecie?: number }) {
  if (kind === 'guardaChuvaBrejo') return createGuardaChuvaBrejoModel();
  if (ehFaunaKit(kind)) return createFaunaKitModel(opcoes?.faunaEspecie ?? Math.max(0, especieAntiga(kind)));
  if (MOBS18_KINDS.includes(kind)) return createMob18Model(kind);
  const v = ANIMAL_VISUAL[kind];
  const group = new THREE.Group();
  const desenho = PADRAO_TERRESTRE[kind] ?? { padrao: 'pelagem' as PadraoAnimal };
  const bodyMat = materialAnimal(kind, v.bodyColor, desenho.padrao, desenho.cor);
  const headMat = materialAnimal(`${kind}-cabeca`, v.headColor, kind === 'ovelha' ? 'pelagem' : desenho.padrao, desenho.cor);
  const legMat = materialAnimal(`${kind}-perna`, v.legColor, 'pelagem');
  const darkMat = new THREE.MeshLambertMaterial({ color: '#1c1917'});

  const bodyY = v.legSize[1] + v.body[1] / 2;
  const body = new THREE.Mesh(new THREE.BoxGeometry(...v.body), bodyMat);
  body.position.set(0, bodyY, 0);
  body.castShadow = true;
  group.add(body);

  if (v.wool) {
    const woolMat = new THREE.MeshStandardMaterial({
      map: texturaPixelAnimal(`la-${opcoes?.woolColor ?? v.wool}`, opcoes?.woolColor ?? v.wool ?? '#f8fafc', 'la'),
      roughness: 1,
      // Lã dourada rara brilha um pouquinho, para dar para reconhecer.
      emissive: opcoes?.woolRare ? '#b45309' : '#000000',
      emissiveIntensity: opcoes?.woolRare ? 0.45 : 0,
    });
    const wool = new THREE.Mesh(new THREE.BoxGeometry(v.body[0] + 0.12, v.body[1] + 0.1, v.body[2] + 0.08), woolMat);
    wool.position.set(0, bodyY + 0.04, 0);
    wool.castShadow = true;
    group.add(wool);
  }


  // Pescoço blocado inclinado ligando corpo e cabeça (silhueta Minecraft).
  if (kind === 'cavalo' || kind === 'burro' || kind === 'cabra' || kind === 'vaca' || kind === 'veado' || kind === 'loboGuara' || kind === 'anta' || kind === 'zebra' || kind === 'girafa' || kind === 'leao' || kind === 'lobo' || kind === 'raposa' || kind === 'rena' || kind === 'raposaArtico') {
    const pescoco = new THREE.Mesh(new THREE.BoxGeometry(v.headSize[0] * 0.72, 0.42, 0.3), bodyMat);
    pescoco.position.set(0, (bodyY + v.headPos[1]) / 2 + 0.04, v.body[2] / 2 - 0.02);
    pescoco.rotation.x = -0.55;
    pescoco.castShadow = true;
    group.add(pescoco);
  }

  const head = new THREE.Mesh(new THREE.BoxGeometry(...v.headSize), headMat);
  if (v.wool) {
    // Topete de lã na cabeça, da mesma cor da lã do corpo.
    const tuft = new THREE.Mesh(
      new THREE.BoxGeometry(v.headSize[0] + 0.08, 0.14, v.headSize[2] + 0.04),
      new THREE.MeshStandardMaterial({
        map: texturaPixelAnimal(`la-${opcoes?.woolColor ?? v.wool}`, opcoes?.woolColor ?? v.wool ?? '#f8fafc', 'la'),
        roughness: 1,
        emissive: opcoes?.woolRare ? '#b45309' : '#000000',
        emissiveIntensity: opcoes?.woolRare ? 0.45 : 0,
      }),
    );
    tuft.position.set(v.headPos[0], v.headPos[1] + v.headSize[1] / 2 + 0.05, v.headPos[2]);
    tuft.castShadow = true;
    group.add(tuft);
  }
  head.position.set(...v.headPos);
  head.castShadow = true;
  group.add(head);

  if (v.snout) {
    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(v.headSize[0] * 0.62, v.headSize[1] * 0.42, 0.22),
      new THREE.MeshLambertMaterial({ color: v.snout}),
    );
    snout.position.set(v.headPos[0], v.headPos[1] - v.headSize[1] * 0.08, v.headPos[2] + v.headSize[2] / 2 + 0.09);
    group.add(snout);
  }
  if (v.beak) {
    const beak = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.14),
      new THREE.MeshLambertMaterial({ color: v.beak}),
    );
    beak.position.set(v.headPos[0], v.headPos[1] - 0.02, v.headPos[2] + v.headSize[2] / 2 + 0.05);
    group.add(beak);
  }
  if (v.ears === 'comprida') {
    for (const sx of [-0.1, 0.1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.07), headMat);
      ear.position.set(v.headPos[0] + sx, v.headPos[1] + v.headSize[1] / 2 + 0.12, v.headPos[2]);
      group.add(ear);
    }
  } else if (v.ears === 'pontuda') {
    for (const sx of [-0.1, 0.1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.06), headMat);
      ear.position.set(v.headPos[0] + sx, v.headPos[1] + v.headSize[1] / 2 + 0.05, v.headPos[2]);
      group.add(ear);
    }
  } else if (v.ears === 'curta') {
    for (const sx of [-0.1, 0.1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.06), headMat);
      ear.position.set(v.headPos[0] + sx, v.headPos[1] + v.headSize[1] / 2 + 0.02, v.headPos[2]);
      group.add(ear);
    }
  }
  if (v.horns) {
    const hornMat = new THREE.MeshLambertMaterial({ color: v.horns});
    for (const sx of [-0.12, 0.12]) {
      const horn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), hornMat);
      horn.position.set(v.headPos[0] + sx, v.headPos[1] + v.headSize[1] / 2 + 0.06, v.headPos[2]);
      group.add(horn);
    }
  }
  if (v.mane) {
    const mane = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, v.body[1] * 0.8, v.body[2] * 0.7),
      new THREE.MeshLambertMaterial({ color: v.mane}),
    );
    mane.position.set(0, bodyY + v.body[1] * 0.25, -v.body[2] * 0.1);
    group.add(mane);
  }
  const asas: THREE.Mesh[] = [];
  if (v.wings) {
    const aveGrande = kind === 'arara' || kind === 'tucano';
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(aveGrande ? 0.62 : 0.05, aveGrande ? 0.06 : 0.22, aveGrande ? 0.34 : 0.3),
        bodyMat,
      );
      wing.position.set(sx * (v.body[0] / 2 + (aveGrande ? 0.3 : 0.03)), bodyY + (aveGrande ? 0.16 : 0), -0.02);
      wing.castShadow = true;
      asas.push(wing);
      group.add(wing);
    }
  }
  if (v.tail === 'comprida') {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), legMat);
    tail.position.set(0, bodyY + 0.05, -v.body[2] / 2 - 0.22);
    group.add(tail);
  } else if (v.tail === 'curta') {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), legMat);
    tail.position.set(0, bodyY + 0.08, -v.body[2] / 2 - 0.05);
    group.add(tail);
  } else if (v.tail === 'pena') {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.18), bodyMat);
    tail.position.set(0, bodyY + 0.12, -v.body[2] / 2 - 0.06);
    group.add(tail);
  }

  // Olhinhos fofinhos com brilho + bochecha rosada (os 18 mobs tem
  // cara propria no detalhe deles, sem bochecha/barriga generica).
  const MOBS18 = ['iceologer','moobloom','glare','rascal','tuffGolem','crab','penguin','barnacle','greatHunger','wildfire','meerkat','ostrich','vulture','termite','redDragon','alpaca','pigmanBodyguard','shade'];
  const ehMob18 = MOBS18.includes(kind);
  const faceZ = v.headPos[2] + v.headSize[2] / 2 + 0.01;
  const eyeX = Math.min(0.13, v.headSize[0] * 0.32);
  if (!ehMob18) {
    for (const sx of [-1, 1]) olhoFofinho(group, v.headPos[0] + sx * eyeX, v.headPos[1] + 0.05, faceZ, 0.085);
    bochechas(group, v.headSize[0] * 0.42, v.headPos[1] - 0.07, faceZ, 0.075);
  }

  // Barriguinha/peitinho mais claro (menos na ovelha, que é lã fofa).
  if (!v.wool && !ehMob18 && kind !== 'galinha' && kind !== 'pato') {
    caixaBonita(group, [v.body[0] * 0.72, v.body[1] * 0.55, v.body[2] * 0.8], '#fff7ed', [0, bodyY - v.body[1] * 0.18, 0.02]);
  }

  // Detalhes de cada espécie, para reconhecer de longe e ficar bonitinho.
  const topoCabeca = v.headPos[1] + v.headSize[1] / 2;
  if (kind === 'porco') {
    for (const sx of [-0.06, 0.06]) caixaBonita(group, [0.045, 0.07, 0.03], '#9d2c4a', [sx, v.headPos[1] - 0.03, faceZ + 0.15]);
    // Rabinho enrolado (espiral de caixinhas)
    caixaBonita(group, [0.05, 0.05, 0.12], '#e0708a', [0, bodyY + 0.14, -v.body[2] / 2 - 0.1]);
    caixaBonita(group, [0.05, 0.12, 0.05], '#e0708a', [0.04, bodyY + 0.18, -v.body[2] / 2 - 0.14]);
    caixaBonita(group, [0.1, 0.05, 0.05], '#e0708a', [0, bodyY + 0.24, -v.body[2] / 2 - 0.14]);
  } else if (kind === 'vaca') {
    // Manchas pretas no corpo e na cara, úbere rosado e focinho com narinas.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.03, 0.3, 0.38], '#292524', [sx * (v.body[0] / 2 + 0.01), bodyY + 0.08, -0.12]);
      caixaBonita(group, [0.03, 0.2, 0.24], '#292524', [sx * (v.body[0] / 2 + 0.01), bodyY - 0.1, 0.28]);
    }
    caixaBonita(group, [0.2, 0.16, 0.03], '#292524', [0.1, v.headPos[1] + 0.08, faceZ - 0.005]);
    caixaBonita(group, [0.3, 0.16, 0.3], '#f9a8d4', [0, bodyY - v.body[1] / 2 - 0.02, -0.22]);
    for (const sx of [-0.07, 0.07]) caixaBonita(group, [0.05, 0.05, 0.03], '#9d2c4a', [sx, v.headPos[1] - 0.03, faceZ + 0.15]);
    caixaBonita(group, [0.09, 0.18, 0.09], '#292524', [0, bodyY - 0.12, -v.body[2] / 2 - 0.42]);
  } else if (kind === 'galinha') {
    // Crista vermelha, barbelinha e rabo de penas levantado.
    caixaBonita(group, [0.06, 0.12, 0.2], '#dc2626', [0, topoCabeca + 0.05, v.headPos[2]]);
    caixaBonita(group, [0.07, 0.12, 0.06], '#dc2626', [0, v.headPos[1] - 0.16, faceZ + 0.02]);
    for (const rz of [-0.06, 0.06]) {
      caixaBonita(group, [0.16, 0.3, 0.05], '#e2e8f0', [rz, bodyY + 0.22, -v.body[2] / 2 - 0.08], [-0.6, 0, rz * 2]);
    }
  } else if (kind === 'pato') {
    // Bico largo e achatado, penacho e peitinho marrom de pato-real.
    caixaBonita(group, [0.2, 0.05, 0.2], '#fbbf24', [0, v.headPos[1] - 0.04, faceZ + 0.08]);
    caixaBonita(group, [0.3, 0.26, 0.06], '#92400e', [0, bodyY + 0.02, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.05, 0.1, 0.05], '#f8fafc', [0, topoCabeca + 0.04, v.headPos[2] - 0.04], [-0.4, 0, 0]);
  } else if (kind === 'ovelha') {
    // Lã fofinha: bolinhas de lã por cima do corpo (mesma cor, com o brilho da rara).
    const fluffMat = new THREE.MeshStandardMaterial({
      map: texturaPixelAnimal(`la-${opcoes?.woolColor ?? v.wool}`, opcoes?.woolColor ?? v.wool ?? '#f8fafc', 'la'),
      roughness: 1,
      emissive: opcoes?.woolRare ? '#b45309' : '#000000',
      emissiveIntensity: opcoes?.woolRare ? 0.45 : 0,
    });
    for (const [fx, fz] of [[-0.18, 0.22], [0.18, 0.22], [-0.18, -0.22], [0.18, -0.22], [0, 0], [-0.2, 0], [0.2, 0]] as [number, number][]) {
      const fluff = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.3), fluffMat);
      fluff.position.set(fx, bodyY + v.body[1] / 2 + 0.1, fz);
      fluff.castShadow = true;
      group.add(fluff);
    }
  } else if (kind === 'cavalo' || kind === 'burro') {
    // Focinho mais claro com narinas, franjinha e ferradura escura é nas patas.
    const focinho = kind === 'cavalo' ? '#a97c50' : '#e7e5e4';
    caixaBonita(group, [0.24, 0.26, 0.18], focinho, [0, v.headPos[1] - 0.12, faceZ + 0.02]);
    for (const sx of [-0.06, 0.06]) caixaBonita(group, [0.045, 0.045, 0.03], '#292524', [sx, v.headPos[1] - 0.1, faceZ + 0.12]);
    caixaBonita(group, [0.16, 0.18, 0.1], v.mane ?? '#44403c', [0, topoCabeca + 0.02, v.headPos[2] + 0.08]);
    if (kind === 'burro') {
      caixaBonita(group, [0.34, 0.3, 0.04], '#e7e5e4', [0, bodyY, v.body[2] / 2 + 0.01]);
      for (const sx of [-0.1, 0.1]) caixaBonita(group, [0.04, 0.22, 0.03], '#f9a8d4', [sx, topoCabeca + 0.12, v.headPos[2] + 0.045]);
    }
  } else if (kind === 'cachorro') {
    // Mancha no olho, língua de fora, coleira vermelha e rabo abanando para cima.
    caixaBonita(group, [0.16, 0.18, 0.03], '#451a03', [-0.1, v.headPos[1] + 0.04, faceZ - 0.005]);
    caixaBonita(group, [0.09, 0.14, 0.04], '#f472b6', [0, v.headPos[1] - 0.18, faceZ + 0.12], [0.3, 0, 0]);
    caixaBonita(group, [0.36, 0.09, 0.4], '#dc2626', [0, v.headPos[1] - 0.2, v.headPos[2] - 0.06]);
    caixaBonita(group, [0.08, 0.3, 0.08], '#92400e', [0, bodyY + 0.24, -v.body[2] / 2 - 0.1], [-0.7, 0, 0]);
  } else if (kind === 'gato') {
    // Listrinhas, focinho rosado, bigodes e rabo com ponta branca.
    for (const lz of [-0.18, 0.02, 0.22]) caixaBonita(group, [v.body[0] + 0.02, 0.06, 0.08], '#64748b', [0, bodyY + v.body[1] / 2 - 0.02, lz]);
    caixaBonita(group, [0.07, 0.05, 0.03], '#f472b6', [0, v.headPos[1] - 0.05, faceZ + 0.01]);
    for (const sx of [-1, 1]) {
      for (const wy of [-0.03, 0.03]) {
        caixaBonita(group, [0.18, 0.015, 0.015], '#f8fafc', [sx * (v.headSize[0] / 2 + 0.07), v.headPos[1] - 0.05 + wy, faceZ]);
      }
      caixaBonita(group, [0.045, 0.08, 0.03], '#f9a8d4', [sx * 0.1, topoCabeca + 0.05, v.headPos[2] + 0.04]);
    }
    caixaBonita(group, [0.09, 0.22, 0.09], '#f8fafc', [0, bodyY + 0.22, -v.body[2] / 2 - 0.4], [-0.5, 0, 0]);
  } else if (kind === 'cabra') {
    // Barbicha, chifre curvado para trás e manchinha marrom.
    caixaBonita(group, [0.1, 0.2, 0.06], '#d6d3d1', [0, v.headPos[1] - 0.24, faceZ - 0.02]);
    for (const sx of [-0.12, 0.12]) caixaBonita(group, [0.06, 0.06, 0.24], '#78716c', [sx, topoCabeca + 0.12, v.headPos[2] - 0.1], [0.5, 0, 0]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.03, 0.24, 0.3], '#b45309', [sx * (v.body[0] / 2 + 0.01), bodyY + 0.04, -0.1]);
  } else if (kind === 'macaco') {
    // Carinha e barriguinha bege, orelhas redondas e rabo enrolado para cima.
    caixaBonita(group, [0.28, 0.24, 0.04], '#e7c39a', [0, v.headPos[1] - 0.02, faceZ - 0.005]);
    caixaBonita(group, [0.3, 0.34, 0.04], '#e7c39a', [0, bodyY, v.body[2] / 2 + 0.01]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.05, 0.14, 0.14], '#d9a066', [sx * (v.headSize[0] / 2 + 0.02), v.headPos[1] + 0.04, v.headPos[2]]);
    caixaBonita(group, [0.07, 0.4, 0.07], '#5d3416', [0, bodyY + 0.28, -v.body[2] / 2 - 0.34], [-0.6, 0, 0]);
  } else if (kind === 'onca') {
    // Rosetas pretas da onça-pintada, peito branco e focinho claro.
    for (const sx of [-1, 1]) {
      for (const [sy, sz] of [[0.14, 0.3], [-0.06, 0.05], [0.12, -0.22], [-0.08, -0.4]] as [number, number][]) {
        caixaBonita(group, [0.03, 0.13, 0.13], '#451a03', [sx * (v.body[0] / 2 + 0.01), bodyY + sy, sz]);
      }
    }
    for (const [ox, oz] of [[-0.12, 0.2], [0.12, -0.05], [-0.1, -0.32]] as [number, number][]) {
      caixaBonita(group, [0.13, 0.03, 0.13], '#451a03', [ox, bodyY + v.body[1] / 2 + 0.01, oz]);
    }
    caixaBonita(group, [0.24, 0.14, 0.1], '#fff7ed', [0, v.headPos[1] - 0.12, faceZ + 0.08]);
    caixaBonita(group, [0.07, 0.05, 0.03], '#9d2c4a', [0, v.headPos[1] - 0.05, faceZ + 0.14]);
  }
  else if (kind === 'arara') {
    // Arara-azul: peito amarelo, cara branca, bico preto forte e rabo azul comprido.
    caixaBonita(group, [0.32, 0.34, 0.05], '#facc15', [0, bodyY, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.28, 0.22, 0.04], '#ffffff', [0, v.headPos[1] - 0.02, faceZ - 0.005]);
    caixaBonita(group, [0.16, 0.2, 0.24], '#1c1917', [0, v.headPos[1] - 0.08, faceZ + 0.1], [0.35, 0, 0]);
    caixaBonita(group, [0.2, 0.05, 0.85], '#1d4ed8', [0, bodyY - 0.08, -v.body[2] / 2 - 0.42], [0.28, 0, 0]);
    caixaBonita(group, [0.14, 0.04, 0.3], '#facc15', [0, bodyY + 0.2, -0.05]);
  } else if (kind === 'tucano') {
    // Tucano: peito amarelo, bico laranja gigante com ponta preta, rabo com azul.
    caixaBonita(group, [0.34, 0.36, 0.05], '#facc15', [0, bodyY + 0.04, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.18, 0.2, 0.55], '#f97316', [0, v.headPos[1] - 0.02, faceZ + 0.24], [0.12, 0, 0]);
    caixaBonita(group, [0.14, 0.14, 0.16], '#1c1917', [0, v.headPos[1] - 0.08, faceZ + 0.52]);
    caixaBonita(group, [0.24, 0.05, 0.55], '#18181b', [0, bodyY - 0.06, -v.body[2] / 2 - 0.26], [0.3, 0, 0]);
    caixaBonita(group, [0.2, 0.04, 0.16], '#2563eb', [0, bodyY - 0.16, -v.body[2] / 2 - 0.52], [0.3, 0, 0]);
  } else if (kind === 'veado' || kind === 'rena') {
    // Veado-campeiro: galhada ramificada, pintas brancas e rabinho claro.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.06, 0.55, 0.06], '#d6c7a8', [sx * 0.16, topoCabeca + 0.28, v.headPos[2] - 0.04], [0, 0, sx * -0.35]);
      caixaBonita(group, [0.05, 0.3, 0.05], '#d6c7a8', [sx * 0.3, topoCabeca + 0.42, v.headPos[2] - 0.04], [0, 0, sx * 0.7]);
      caixaBonita(group, [0.05, 0.26, 0.05], '#d6c7a8', [sx * 0.24, topoCabeca + 0.3, v.headPos[2] + 0.08], [0.6, 0, sx * -0.3]);
      for (const [sy, sz] of [[0.16, 0.24], [-0.04, -0.02], [0.12, -0.3]] as [number, number][])
        caixaBonita(group, [0.03, 0.11, 0.11], '#fff7ed', [sx * (v.body[0] / 2 + 0.01), bodyY + sy, sz]);
    }
    caixaBonita(group, [0.12, 0.22, 0.08], '#fff7ed', [0, bodyY + 0.1, -v.body[2] / 2 - 0.08]);
  } else if (kind === 'loboGuara') {
    // Lobo-guará: orelhão, focinho preto comprido, juba e ponta do rabo branca.
    for (const sx of [-1, 1]) caixaBonita(group, [0.07, 0.2, 0.04], '#f9a8d4', [sx * 0.1, topoCabeca + 0.08, v.headPos[2] + 0.04]);
    caixaBonita(group, [0.18, 0.16, 0.3], '#1c1917', [0, v.headPos[1] - 0.08, faceZ + 0.1]);
    caixaBonita(group, [0.1, 0.34, 0.1], '#fff7ed', [0, bodyY + 0.02, -v.body[2] / 2 - 0.44], [-0.4, 0, 0]);
  } else if (kind === 'tamandua') {
    // Tamanduá-bandeira: focinho tubo, faixa preta no ombro, garras e rabão peludo.
    caixaBonita(group, [0.16, 0.16, 0.55], '#a8a29e', [0, v.headPos[1] - 0.06, faceZ + 0.24]);
    caixaBonita(group, [0.12, 0.12, 0.12], '#1c1917', [0, v.headPos[1] - 0.06, faceZ + 0.52]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.03, 0.42, 0.16], '#1c1917', [sx * (v.body[0] / 2 + 0.01), bodyY + 0.02, 0.28], [0.5, 0, 0]);
      caixaBonita(group, [0.05, 0.16, 0.05], '#fff7ed', [sx * 0.18, 0.08, v.body[2] / 2 - 0.02], [0.5, 0, 0]);
    }
    caixaBonita(group, [0.34, 0.5, 0.85], '#57534e', [0, bodyY + 0.18, -v.body[2] / 2 - 0.42], [0.35, 0, 0]);
  } else if (kind === 'anta') {
    // Anta: trombinha curta, crina preta, orelha com ponta branca e corpo robusto.
    caixaBonita(group, [0.2, 0.34, 0.24], '#292524', [0, v.headPos[1] - 0.18, faceZ + 0.1], [0.45, 0, 0]);
    caixaBonita(group, [0.14, 0.1, 0.14], '#57534e', [0, v.headPos[1] - 0.34, faceZ + 0.2]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.09, 0.07, 0.05], '#ffffff', [sx * 0.1, topoCabeca + 0.05, v.headPos[2]]);
    caixaBonita(group, [0.1, 0.3, 0.8], '#1c1917', [0, bodyY + v.body[1] / 2 + 0.08, 0.08]);
  } else if (kind === 'leao') {
    // Juba enorme e bonita em volta da cabeça, focinho claro, nariz e tufo no rabo.
    caixaBonita(group, [0.86, 0.86, 0.34], '#92400e', [0, v.headPos[1], v.headPos[2] - 0.18]);
    caixaBonita(group, [0.72, 0.72, 0.2], '#b45309', [0, v.headPos[1], v.headPos[2] - 0.02]);
    for (const [jx, jy] of [[-0.36, 0.3], [0.36, 0.3], [-0.4, -0.05], [0.4, -0.05], [-0.3, -0.36], [0.3, -0.36], [0, 0.42]] as [number, number][])
      caixaBonita(group, [0.22, 0.22, 0.22], '#78350f', [jx, v.headPos[1] + jy, v.headPos[2] - 0.14]);
    caixaBonita(group, [0.28, 0.16, 0.12], '#fff7ed', [0, v.headPos[1] - 0.14, faceZ + 0.1]);
    caixaBonita(group, [0.09, 0.06, 0.04], '#9d2c4a', [0, v.headPos[1] - 0.06, faceZ + 0.17]);
    caixaBonita(group, [0.16, 0.2, 0.16], '#451a03', [0, bodyY + 0.02, -v.body[2] / 2 - 0.5]);
  } else if (kind === 'elefante') {
    // Orelhas gigantes, tromba comprida em segmentos e presas brancas.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.06, 0.62, 0.52], '#8b95a1', [sx * (v.headSize[0] / 2 + 0.05), v.headPos[1], v.headPos[2] - 0.08], [0, 0, sx * 0.18]);
      caixaBonita(group, [0.05, 0.44, 0.36], '#f9a8d4', [sx * (v.headSize[0] / 2 + 0.09), v.headPos[1] - 0.04, v.headPos[2] - 0.06], [0, 0, sx * 0.18]);
      caixaBonita(group, [0.07, 0.34, 0.07], '#fff7ed', [sx * 0.2, v.headPos[1] - 0.38, faceZ + 0.12], [0.5, 0, sx * 0.15]);
    }
    caixaBonita(group, [0.24, 0.42, 0.24], '#9ca3af', [0, v.headPos[1] - 0.3, faceZ + 0.08]);
    caixaBonita(group, [0.2, 0.44, 0.2], '#8b95a1', [0, v.headPos[1] - 0.68, faceZ + 0.16], [0.25, 0, 0]);
    caixaBonita(group, [0.16, 0.34, 0.16], '#9ca3af', [0, v.headPos[1] - 1.0, faceZ + 0.3], [0.7, 0, 0]);
  } else if (kind === 'girafa') {
    // Pescoço bem comprido inclinado, ossicones, manchas e crina curta.
    caixaBonita(group, [0.3, 1.05, 0.34], '#f2c14e', [0, 1.28, 0.52], [-0.42, 0, 0]);
    for (const sx of [-1, 1]) {
      for (const [sy, sz] of [[0.18, 0.28], [-0.08, -0.02], [0.14, -0.34]] as [number, number][])
        caixaBonita(group, [0.03, 0.16, 0.16], '#92400e', [sx * (v.body[0] / 2 + 0.01), bodyY + sy, sz]);
      caixaBonita(group, [0.06, 0.22, 0.06], '#92400e', [sx * 0.11, topoCabeca + 0.1, v.headPos[2]]);
      caixaBonita(group, [0.1, 0.1, 0.1], '#451a03', [sx * 0.11, topoCabeca + 0.24, v.headPos[2]]);
    }
    caixaBonita(group, [0.08, 0.9, 0.12], '#92400e', [0, 1.34, 0.34], [-0.42, 0, 0]);
    caixaBonita(group, [0.14, 0.2, 0.14], '#451a03', [0, bodyY - 0.05, -v.body[2] / 2 - 0.5]);
  } else if (kind === 'zebra') {
    // Listras pretas no corpo/pescoço, focinho preto e crina em pé.
    for (const lz of [0.36, 0.12, -0.12, -0.36]) caixaBonita(group, [v.body[0] + 0.03, v.body[1] + 0.03, 0.09], '#18181b', [0, bodyY, lz]);
    caixaBonita(group, [0.24, 0.24, 0.18], '#292524', [0, v.headPos[1] - 0.12, faceZ + 0.04]);
    caixaBonita(group, [0.07, 0.5, 0.4], '#18181b', [0, v.headPos[1] + 0.18, v.headPos[2] - 0.22], [-0.5, 0, 0]);
  } else if (kind === 'hipopotamo') {
    // Focinho enorme, narinas em cima, dentões e orelhinhas.
    caixaBonita(group, [0.56, 0.34, 0.24], '#a793b8', [0, v.headPos[1] - 0.1, faceZ + 0.08]);
    for (const sx of [-0.16, 0.16]) {
      caixaBonita(group, [0.09, 0.07, 0.09], '#57496b', [sx, v.headPos[1] + 0.1, faceZ + 0.14]);
      caixaBonita(group, [0.08, 0.18, 0.08], '#fff7ed', [sx, v.headPos[1] - 0.34, faceZ + 0.16]);
      caixaBonita(group, [0.1, 0.1, 0.06], '#f9a8d4', [sx * 1.5, topoCabeca + 0.03, v.headPos[2]]);
    }
  } else if (kind === 'crocodilo') {
    // Focinho longo com dentes, olhos em cima e placas nas costas/rabo.
    caixaBonita(group, [0.44, 0.16, 0.5], '#3f6212', [0, v.headPos[1] - 0.06, faceZ + 0.2]);
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1])
      caixaBonita(group, [0.045, 0.09, 0.045], '#ffffff', [sx * 0.2, v.headPos[1] - 0.16, faceZ + 0.02 + i * 0.11]);
    for (const sx of [-0.14, 0.14]) caixaBonita(group, [0.11, 0.1, 0.11], '#365314', [sx, topoCabeca + 0.03, v.headPos[2] + 0.05]);
    for (const pz of [0.42, 0.14, -0.14, -0.42, -0.7]) caixaBonita(group, [0.3, 0.1, 0.16], '#365314', [0, bodyY + v.body[1] / 2 + 0.04, pz]);
    caixaBonita(group, [0.34, 0.22, 0.8], '#3f6212', [0, bodyY - 0.02, -v.body[2] / 2 - 0.38]);
  } else if (kind === 'urso') {
    // Orelhas redondas, focinho bege grande e peito claro.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.16, 0.16, 0.08], '#4a2c17', [sx * 0.2, topoCabeca + 0.04, v.headPos[2]]);
      caixaBonita(group, [0.09, 0.09, 0.04], '#d9a066', [sx * 0.2, topoCabeca + 0.04, v.headPos[2] + 0.05]);
    }
    caixaBonita(group, [0.32, 0.24, 0.18], '#d9a066', [0, v.headPos[1] - 0.12, faceZ + 0.06]);
    caixaBonita(group, [0.12, 0.08, 0.05], '#1c1917', [0, v.headPos[1] - 0.04, faceZ + 0.16]);
  } else if (kind === 'lobo') {
    // Focinho claro comprido, peito branco e rabo peludo.
    caixaBonita(group, [0.2, 0.18, 0.3], '#e7e5e4', [0, v.headPos[1] - 0.1, faceZ + 0.1]);
    caixaBonita(group, [0.08, 0.06, 0.05], '#1c1917', [0, v.headPos[1] - 0.05, faceZ + 0.26]);
    caixaBonita(group, [0.34, 0.4, 0.06], '#f8fafc', [0, bodyY, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.2, 0.34, 0.55], '#6b7280', [0, bodyY + 0.05, -v.body[2] / 2 - 0.3], [0.35, 0, 0]);
  } else if (kind === 'raposa') {
    // Orelhas com ponta preta, peito branco e rabão laranja de ponta branca.
    for (const sx of [-1, 1]) caixaBonita(group, [0.07, 0.12, 0.05], '#1c1917', [sx * 0.1, topoCabeca + 0.1, v.headPos[2]]);
    caixaBonita(group, [0.28, 0.32, 0.06], '#ffffff', [0, bodyY, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.3, 0.36, 0.7], '#ea580c', [0, bodyY + 0.08, -v.body[2] / 2 - 0.36], [0.3, 0, 0]);
    caixaBonita(group, [0.26, 0.3, 0.24], '#ffffff', [0, bodyY - 0.02, -v.body[2] / 2 - 0.72], [0.3, 0, 0]);
  } else if (kind === 'ursoPolar') {
    // Orelha redonda branca, focinho claro e nariz preto grande.
    for (const sx of [-1, 1]) caixaBonita(group, [0.15, 0.15, 0.08], '#e2e8f0', [sx * 0.19, topoCabeca + 0.04, v.headPos[2]]);
    caixaBonita(group, [0.3, 0.22, 0.2], '#e7e5e4', [0, v.headPos[1] - 0.12, faceZ + 0.08]);
    caixaBonita(group, [0.14, 0.09, 0.05], '#1c1917', [0, v.headPos[1] - 0.04, faceZ + 0.19]);
  } else if (kind === 'pinguim') {
    // Barriga branca, cara branca e nadadeira preta dos lados.
    caixaBonita(group, [0.32, 0.48, 0.05], '#ffffff', [0, bodyY - 0.02, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.26, 0.22, 0.04], '#ffffff', [0, v.headPos[1] - 0.04, faceZ - 0.005]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.06, 0.42, 0.2], '#0f172a', [sx * (v.body[0] / 2 + 0.04), bodyY, 0], [0, 0, sx * 0.25]);
  } else if (kind === 'foca') {
    // Bigode, focinho claro e nadadeira de tras.
    caixaBonita(group, [0.26, 0.16, 0.12], '#e2e8f0', [0, v.headPos[1] - 0.1, faceZ + 0.04]);
    for (const sx of [-1, 1]) for (const wy of [-0.02, 0.03])
      caixaBonita(group, [0.16, 0.015, 0.015], '#f8fafc', [sx * 0.18, v.headPos[1] - 0.08 + wy, faceZ + 0.08]);
    caixaBonita(group, [0.4, 0.08, 0.34], '#64748b', [0, bodyY - 0.1, -v.body[2] / 2 - 0.16], [0.3, 0, 0]);
  } else if (kind === 'morsa') {
    // Presas de marfim compridas, bigode grosso e focinho largo.
    for (const sx of [-0.15, 0.15]) caixaBonita(group, [0.07, 0.52, 0.07], '#fff7ed', [sx, v.headPos[1] - 0.48, faceZ + 0.1], [0.12, 0, 0]);
    caixaBonita(group, [0.44, 0.24, 0.16], '#d9a066', [0, v.headPos[1] - 0.16, faceZ + 0.06]);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++)
      caixaBonita(group, [0.2, 0.02, 0.02], '#fff7ed', [sx * 0.26, v.headPos[1] - 0.14 - i * 0.05, faceZ + 0.12]);
  } else if (kind === 'raposaArtico') {
    // Rabao branco peludo e peito branco (camuflagem na neve).
    caixaBonita(group, [0.32, 0.38, 0.72], '#ffffff', [0, bodyY + 0.08, -v.body[2] / 2 - 0.36], [0.3, 0, 0]);
    caixaBonita(group, [0.28, 0.32, 0.06], '#ffffff', [0, bodyY, v.body[2] / 2 + 0.01]);
  } else if (kind === 'corujaNeve') {
    // Cara branca redonda, olho amarelo e pintinha escura na asa.
    caixaBonita(group, [0.32, 0.28, 0.04], '#ffffff', [0, v.headPos[1] - 0.02, faceZ - 0.005]);
    for (const sx of [-0.1, 0.1]) caixaBonita(group, [0.07, 0.07, 0.03], '#facc15', [sx, v.headPos[1] + 0.04, faceZ + 0.01]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.03, 0.2, 0.3], '#334155', [sx * (v.body[0] / 2 + 0.01), bodyY + 0.05, -0.05]);
  }


  // ===== Detalhe dos 18 mobs que a Mojang nao botou: cada um com a
  // cara do conceito de votacao, desenhado por nos (caixinhas).
  if (kind === 'iceologer') {
    // Manto azul com gola de pele branca, faixa, nariz de illager,
    // sobrancelha brava e CRISTAL DE GELO flutuando sobre a cabeca.
    caixaBonita(group, [0.58, 0.34, 0.44], '#f8fafc', [0, 1.28, 0]);
    caixaBonita(group, [0.56, 0.16, 0.42], '#0ea5e9', [0, 0.78, 0]);
    caixaBonita(group, [0.14, 0.3, 0.12], '#8a947f', [0, v.headPos[1] - 0.16, faceZ + 0.05]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.16, 0.05, 0.04], '#292524', [sx * 0.11, v.headPos[1] + 0.14, faceZ], [0, 0, sx * -0.45]);
      caixaBonita(group, [0.13, 0.72, 0.13], '#1e40af', [sx * 0.36, 0.98, 0], [0, 0, sx * 0.18]);
      caixaBonita(group, [0.12, 0.14, 0.12], '#a8b0a0', [sx * 0.43, 0.6, 0]);
    }
    caixaBonita(group, [0.2, 0.34, 0.2], '#7dd3fc', [0, topoCabeca + 0.42, 0], [0.6, 0.6, 0]);
    caixaBonita(group, [0.12, 0.22, 0.12], '#e0f2fe', [0.16, topoCabeca + 0.3, 0.05], [0.4, 0, 0.5]);
    caixaBonita(group, [0.12, 0.22, 0.12], '#bae6fd', [-0.16, topoCabeca + 0.3, -0.05], [0, 0.4, -0.5]);
  } else if (kind === 'moobloom') {
    // Flores amarelas (botao-de-ouro) nas costas, cabeca e rabo.
    const flor = (x: number, y: number, z: number) => {
      caixaBonita(group, [0.05, 0.16, 0.05], '#15803d', [x, y, z]);
      caixaBonita(group, [0.16, 0.08, 0.16], '#fde047', [x, y + 0.12, z]);
      caixaBonita(group, [0.08, 0.06, 0.08], '#f59e0b', [x, y + 0.17, z]);
    };
    void flor;
    for (const sx of [-1, 1]) caixaBonita(group, [0.03, 0.26, 0.32], '#b45309', [sx * (v.body[0] / 2 + 0.01), bodyY + 0.05, -0.14]);
    caixaBonita(group, [0.28, 0.15, 0.28], '#f9a8d4', [0, bodyY - v.body[1] / 2 - 0.02, -0.22]);
  } else if (kind === 'glare') {
    // Folhas espetadas, olhao verde-claro e bracinhos de galho.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      caixaBonita(group, [0.16, 0.3, 0.05], i % 2 ? '#4d7c0f' : '#65a30d',
        [Math.cos(a) * 0.26, topoCabeca + 0.08, v.headPos[2] + Math.sin(a) * 0.2], [Math.sin(a) * 0.6, 0, Math.cos(a) * -0.6]);
    }
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.34, 0.07, 0.07], '#365314', [sx * 0.42, 0.5, 0.05], [0, 0, sx * 0.5]);
    }
    caixaBonita(group, [0.18, 0.06, 0.04], '#1a2e05', [0, v.headPos[1] - 0.16, faceZ]);
  } else if (kind === 'rascal') {
    // Capuz marrom pontudo, narizao, mochila com item brilhando.
    caixaBonita(group, [0.5, 0.34, 0.5], '#78350f', [0, topoCabeca - 0.02, v.headPos[2] - 0.03]);
    caixaBonita(group, [0.3, 0.34, 0.3], '#92400e', [0, topoCabeca + 0.24, v.headPos[2] - 0.08], [-0.35, 0, 0]);
    caixaBonita(group, [0.13, 0.24, 0.16], '#b98a5e', [0, v.headPos[1] - 0.1, faceZ + 0.06]);
    caixaBonita(group, [0.4, 0.5, 0.2], '#365314', [0, 0.82, -0.3]);
    caixaBonita(group, [0.14, 0.2, 0.14], '#facc15', [0.1, 1.14, -0.32], [0.4, 0.4, 0]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.11, 0.55, 0.11], '#57534e', [sx * 0.3, 0.78, 0], [0, 0, sx * 0.15]);
    caixaBonita(group, [0.46, 0.12, 0.38], '#292524', [0, 0.56, 0]);
  } else if (kind === 'tuffGolem') {
    // Placas de tufo, musgo, olho de pedra e bracos segurando flor.
    caixaBonita(group, [0.58, 0.18, 0.48], '#57534e', [0, 1.06, 0]);
    caixaBonita(group, [0.4, 0.14, 0.06], '#4d7c0f', [-0.08, 0.86, 0.23]);
    caixaBonita(group, [0.3, 0.12, 0.06], '#65a30d', [0.14, topoCabeca + 0.02, v.headPos[2] + 0.1]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.09, 0.11, 0.04], '#facc15', [sx * 0.11, v.headPos[1] + 0.05, faceZ]);
      caixaBonita(group, [0.13, 0.5, 0.13], '#78716c', [sx * 0.34, 0.72, 0.14], [0.7, 0, sx * 0.1]);
    }
    caixaBonita(group, [0.05, 0.3, 0.05], '#15803d', [0, 0.62, 0.42]);
    caixaBonita(group, [0.2, 0.12, 0.2], '#ec4899', [0, 0.82, 0.42]);
    caixaBonita(group, [0.1, 0.08, 0.1], '#fde047', [0, 0.9, 0.42]);
  } else if (kind === 'crab') {
    // Garra gigante de um lado, garra menor do outro, olhos no talo.
    caixaBonita(group, [0.46, 0.52, 0.52], '#2563eb', [0.64, 0.5, 0.42], [0, -0.4, 0]);
    caixaBonita(group, [0.3, 0.2, 0.42], '#1d4ed8', [0.72, 0.68, 0.55], [0.5, -0.4, 0]);
    caixaBonita(group, [0.26, 0.26, 0.34], '#3b82f6', [-0.55, 0.36, 0.38], [0, 0.4, 0]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.06, 0.26, 0.06], '#1e40af', [sx * 0.14, 0.72, 0.36]);
      caixaBonita(group, [0.12, 0.12, 0.12], '#1c1917', [sx * 0.14, 0.88, 0.36]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.42, 0.07, 0.07], '#1e40af', [sx * 0.52, 0.2, 0.22 - i * 0.24], [0, sx * (0.5 - i * 0.35), sx * 0.35]);
    }
    caixaBonita(group, [0.6, 0.1, 0.5], '#60a5fa', [0, 0.62, -0.02]);
  } else if (kind === 'penguin') {
    // Barriga branca, crista amarela espetada, nadadeiras.
    caixaBonita(group, [0.32, 0.48, 0.05], '#ffffff', [0, bodyY - 0.02, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.26, 0.2, 0.04], '#ffffff', [0, v.headPos[1] - 0.05, faceZ - 0.005]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.05, 0.24, 0.05], '#facc15', [sx * 0.16, topoCabeca + 0.06, v.headPos[2]], [0, 0, sx * 0.7]);
      caixaBonita(group, [0.06, 0.42, 0.2], '#0f172a', [sx * (v.body[0] / 2 + 0.04), bodyY, 0], [0, 0, sx * 0.25]);
    }
  } else if (kind === 'barnacle') {
    // Bocarra aberta com dentes, tentaculos e olho no topo.
    caixaBonita(group, [0.56, 0.3, 0.08], '#450a0a', [0, v.headPos[1] - 0.08, faceZ]);
    for (let i = 0; i < 5; i++) {
      caixaBonita(group, [0.07, 0.16, 0.05], '#ffffff', [-0.2 + i * 0.1, v.headPos[1] + 0.02, faceZ + 0.03]);
      caixaBonita(group, [0.07, 0.13, 0.05], '#ffffff', [-0.16 + i * 0.09, v.headPos[1] - 0.2, faceZ + 0.03]);
    }
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.1, 0.12, 0.1], '#facc15', [sx * 0.18, topoCabeca + 0.06, v.headPos[2] + 0.08]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.09, 0.09, 0.55], '#0f766e', [sx * (0.3 + i * 0.12), 0.24, 0.55 - i * 0.1], [0.3, sx * (0.3 + i * 0.25), 0]);
    }
    caixaBonita(group, [0.5, 0.14, 0.7], '#2dd4bf', [0, bodyY + 0.32, -0.05]);
  } else if (kind === 'greatHunger') {
    // Bocarra gigante que abre, dentes, olhos vermelhos, garras.
    caixaBonita(group, [0.6, 0.34, 0.1], '#450a0a', [0, v.headPos[1] - 0.1, faceZ]);
    for (let i = 0; i < 6; i++) {
      caixaBonita(group, [0.07, 0.2, 0.06], '#ffffff', [-0.25 + i * 0.1, v.headPos[1] + 0.03, faceZ + 0.04]);
      caixaBonita(group, [0.07, 0.16, 0.06], '#fef3c7', [-0.2 + i * 0.09, v.headPos[1] - 0.24, faceZ + 0.04]);
    }
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.1, 0.1, 0.05], '#ef4444', [sx * 0.17, v.headPos[1] + 0.2, faceZ]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.05, 0.16, 0.05], '#ffffff', [sx * 0.3 + (i - 1) * 0.08, 0.1, v.body[2] / 2 - 0.02], [0.6, 0, 0]);
      caixaBonita(group, [0.08, 0.3, 0.08], '#18181b', [sx * 0.2, topoCabeca + 0.12, v.headPos[2] - 0.1], [0, 0, sx * -0.4]);
    }
    caixaBonita(group, [0.4, 0.16, 0.9], '#52525b', [0, bodyY + 0.36, -0.08]);
  } else if (kind === 'wildfire') {
    // Placas-escudo douradas em volta, nucleo de fogo, olhos bravos.
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      caixaBonita(group, [0.42, 0.62, 0.08], i % 2 ? '#d97706' : '#f59e0b',
        [Math.cos(a) * 0.52, 0.95, Math.sin(a) * 0.52], [0, -a + Math.PI / 2, 0]);
    }
    caixaBonita(group, [0.34, 0.4, 0.34], '#f97316', [0, 0.62, 0], [0.5, 0.5, 0]);
    caixaBonita(group, [0.2, 0.26, 0.2], '#fde047', [0, 0.6, 0], [0.4, 0, 0.4]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.09, 0.5, 0.09], '#f59e0b', [sx * 0.36, 1.0, 0], [0, 0, sx * 0.3]);
    }
  } else if (kind === 'meerkat') {
    // Mascara escura nos olhos, barriga clara, rabo com ponta preta.
    caixaBonita(group, [0.28, 0.14, 0.04], '#451a03', [0, v.headPos[1] + 0.05, faceZ - 0.005]);
    caixaBonita(group, [0.24, 0.36, 0.04], '#fff7ed', [0, bodyY, v.body[2] / 2 + 0.01]);
    caixaBonita(group, [0.14, 0.12, 0.16], '#b98a5e', [0, v.headPos[1] - 0.08, faceZ + 0.04]);
    caixaBonita(group, [0.09, 0.3, 0.09], '#1c1917', [0, bodyY - 0.1, -v.body[2] / 2 - 0.48], [0.5, 0, 0]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.09, 0.34, 0.09], '#d9a066', [sx * 0.24, 0.68, 0.08], [0.4, 0, sx * 0.2]);
  } else if (kind === 'ostrich') {
    // Pescoco comprido, asas de pena, rabo fofo branco.
    caixaBonita(group, [0.2, 0.95, 0.22], '#d9a066', [0, 1.32, 0.4], [-0.18, 0, 0]);
    caixaBonita(group, [0.5, 0.3, 0.3], '#f8fafc', [0, bodyY + 0.34, -0.34]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.07, 0.44, 0.7], '#292524', [sx * (v.body[0] / 2 + 0.05), bodyY + 0.05, -0.05], [0, 0, sx * 0.15]);
    caixaBonita(group, [0.2, 0.08, 0.24], '#fbbf24', [0, v.headPos[1] - 0.04, faceZ + 0.06]);
  } else if (kind === 'vulture') {
    // Gola de penas brancas, bico curvo, asas enormes abertas.
    caixaBonita(group, [0.44, 0.24, 0.44], '#f8fafc', [0, 0.74, 0.3]);
    caixaBonita(group, [0.14, 0.22, 0.2], '#d6d3d1', [0, v.headPos[1] - 0.1, faceZ + 0.06], [0.5, 0, 0]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.85, 0.07, 0.5], '#1c1917', [sx * 0.72, bodyY + 0.28, -0.05], [0, 0, sx * 0.22]);
      caixaBonita(group, [0.5, 0.06, 0.36], '#44403c', [sx * 1.05, bodyY + 0.42, -0.08], [0, 0, sx * 0.35]);
    }
  } else if (kind === 'termite') {
    // Abdomen listrado grande, antenas e mandibula.
    caixaBonita(group, [0.48, 0.42, 0.55], '#e7c39a', [0, 0.42, -0.42]);
    for (const lz of [-0.24, -0.42, -0.6]) caixaBonita(group, [0.5, 0.44, 0.07], '#92400e', [0, 0.42, lz]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.04, 0.3, 0.04], '#451a03', [sx * 0.1, 0.72, 0.58], [0.5, 0, sx * -0.4]);
      caixaBonita(group, [0.06, 0.06, 0.2], '#451a03', [sx * 0.13, 0.34, faceZ + 0.06], [0, sx * 0.4, 0]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.34, 0.06, 0.06], '#78350f', [sx * 0.36, 0.18, 0.3 - i * 0.28], [0, sx * (0.4 - i * 0.3), sx * 0.3]);
    }
  } else if (kind === 'redDragon') {
    // Asas vermelhas grandes, barriga clara, espinhos, focinho com dentes.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [1.35, 0.07, 0.95], '#991b1b', [sx * 1.0, bodyY + 0.48, -0.18], [0, sx * -0.2, sx * 0.16]);
      caixaBonita(group, [0.9, 0.06, 0.7], '#dc2626', [sx * 1.45, bodyY + 0.62, -0.32], [0, sx * -0.25, sx * 0.28]);
      caixaBonita(group, [0.09, 0.34, 0.09], '#fef3c7', [sx * 0.18, topoCabeca + 0.18, v.headPos[2] - 0.12], [-0.5, 0, sx * -0.25]);
    }
    caixaBonita(group, [0.44, 0.5, 1.25], '#fef3c7', [0, bodyY - 0.16, 0.02]);
    for (const pz of [0.5, 0.15, -0.2, -0.55, -0.9])
      caixaBonita(group, [0.12, 0.26, 0.12], '#7f1d1d', [0, bodyY + 0.44, pz], [0.4, 0, 0]);
    caixaBonita(group, [0.4, 0.24, 0.34], '#b91c1c', [0, v.headPos[1] - 0.14, faceZ + 0.1]);
    for (let i = 0; i < 4; i++) caixaBonita(group, [0.06, 0.14, 0.05], '#ffffff', [-0.15 + i * 0.1, v.headPos[1] - 0.3, faceZ + 0.24]);
    caixaBonita(group, [0.3, 0.3, 0.9], '#b91c1c', [0, bodyY, -v.body[2] / 2 - 0.45]);
    caixaBonita(group, [0.36, 0.08, 0.3], '#991b1b', [0, bodyY + 0.12, -v.body[2] / 2 - 0.95]);
  } else if (kind === 'alpaca') {
    // Pescoco de la, topete fofo, focinho claro.
    caixaBonita(group, [0.34, 0.85, 0.36], '#f5f0e6', [0, 1.05, 0.4], [-0.15, 0, 0]);
    caixaBonita(group, [0.44, 0.26, 0.46], '#ffffff', [0, topoCabeca + 0.06, v.headPos[2]]);
    caixaBonita(group, [0.24, 0.2, 0.2], '#e7c39a', [0, v.headPos[1] - 0.12, faceZ + 0.04]);
    for (const [fx, fz] of [[-0.16, 0.2], [0.16, 0.2], [-0.16, -0.24], [0.16, -0.24], [0, -0.02]] as [number, number][])
      caixaBonita(group, [0.32, 0.26, 0.32], '#ffffff', [fx, bodyY + v.body[1] / 2 + 0.12, fz]);
  } else if (kind === 'pigmanBodyguard') {
    // Armadura dourada com ombreira, capacete, machado de ouro.
    caixaBonita(group, [0.68, 0.5, 0.5], '#f59e0b', [0, 1.18, 0]);
    caixaBonita(group, [0.56, 0.24, 0.56], '#d97706', [0, topoCabeca + 0.04, v.headPos[2]]);
    caixaBonita(group, [0.2, 0.3, 0.08], '#b45309', [0, topoCabeca + 0.28, v.headPos[2]]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.26, 0.22, 0.3], '#fbbf24', [sx * 0.42, 1.36, 0]);
      caixaBonita(group, [0.15, 0.7, 0.15], '#f4a8b8', [sx * 0.44, 0.98, 0], [0, 0, sx * 0.12]);
      caixaBonita(group, [0.07, 0.12, 0.04], '#ffffff', [sx * 0.07, v.headPos[1] - 0.2, faceZ + 0.12]);
    }
    caixaBonita(group, [0.07, 0.85, 0.07], '#78350f', [0.52, 0.85, 0.12], [0, 0, 0.15]);
    caixaBonita(group, [0.34, 0.4, 0.07], '#facc15', [0.66, 1.18, 0.12]);
    caixaBonita(group, [0.64, 0.16, 0.46], '#292524', [0, 0.78, 0]);
  } else if (kind === 'shade') {
    // Manto rasgado flutuante, olhos roxos brilhantes, garras.
    for (let i = 0; i < 5; i++)
      caixaBonita(group, [0.14, 0.5 - (i % 2) * 0.18, 0.1], '#27272a', [-0.24 + i * 0.12, 0.42, 0], [0, 0, (i - 2) * 0.12]);
    caixaBonita(group, [0.52, 0.3, 0.48], '#09090b', [0, topoCabeca - 0.02, v.headPos[2] - 0.02]);
    for (const sx of [-1, 1]) {
      const olho = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04),
        new THREE.MeshBasicMaterial({ color: '#c084fc' }));
      olho.position.set(sx * 0.12, v.headPos[1] + 0.04, faceZ);
      group.add(olho);
      caixaBonita(group, [0.13, 0.8, 0.13], '#18181b', [sx * 0.38, 1.05, 0.05], [0.25, 0, sx * 0.35]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.045, 0.24, 0.045], '#e9d5ff', [sx * 0.52 + (i - 1) * 0.07, 0.62, 0.16], [0.4, 0, 0]);
    }
    caixaBonita(group, [0.2, 0.08, 0.04], '#3b0764', [0, v.headPos[1] - 0.18, faceZ]);
  }

  // ===== Design v2 dos 18 (24/12, "tao feios arruma"): detalhe
  // caprichado por cima, cara fiel ao conceito, cor viva.
  const olhoVivo = (x: number, y: number, z: number, cor = '#1c1917', tam = 0.1) => {
    caixaBonita(group, [tam, tam * 1.25, 0.035], '#ffffff', [x, y, z]);
    caixaBonita(group, [tam * 0.58, tam * 0.78, 0.04], cor, [x, y - tam * 0.04, z + 0.006]);
    caixaBonita(group, [tam * 0.24, tam * 0.24, 0.045], '#ffffff', [x + tam * 0.15, y + tam * 0.2, z + 0.01]);
  };
  if (kind === 'iceologer') {
    // Capuz de pele em volta da cara, manto com faixa branca e gema.
    caixaBonita(group, [0.54, 0.16, 0.52], '#f8fafc', [0, topoCabeca + 0.03, v.headPos[2] - 0.02]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.1, 0.44, 0.46], '#e2e8f0', [sx * 0.26, v.headPos[1], v.headPos[2] - 0.02]);
      olhoVivo(sx * 0.12, v.headPos[1] + 0.07, faceZ, '#0369a1', 0.1);
    }
    caixaBonita(group, [0.16, 0.78, 0.05], '#f8fafc', [0, 1.0, 0.21]);
    caixaBonita(group, [0.14, 0.14, 0.06], '#38bdf8', [0, 1.24, 0.23], [0, 0, 0.78]);
    caixaBonita(group, [0.6, 0.14, 0.44], '#172554', [0, 0.52, 0]);
    caixaBonita(group, [0.16, 0.1, 0.05], '#facc15', [0, 0.52, 0.23]);
  } else if (kind === 'moobloom') {
    // Cara de vaca fofa, orelha rosa, flores grandes de 5 petalas.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.14, v.headPos[1] + 0.08, faceZ, '#451a03', 0.11);
      caixaBonita(group, [0.18, 0.08, 0.1], '#f9a8d4', [sx * 0.32, v.headPos[1] + 0.14, v.headPos[2]], [0, 0, sx * 0.4]);
      caixaBonita(group, [0.05, 0.05, 0.03], '#be185d', [sx * 0.08, v.headPos[1] - 0.04, faceZ + 0.16]);
      caixaBonita(group, [0.03, 0.3, 0.36], '#d97706', [sx * (v.body[0] / 2 + 0.015), bodyY + 0.06, 0.18]);
    }
    const florGrande = (x: number, y: number, z: number) => {
      caixaBonita(group, [0.05, 0.2, 0.05], '#16a34a', [x, y, z]);
      for (const [px, pz] of [[0.11, 0], [-0.11, 0], [0, 0.11], [0, -0.11]] as [number, number][])
        caixaBonita(group, [0.13, 0.07, 0.13], '#fef08a', [x + px, y + 0.15, z + pz]);
      caixaBonita(group, [0.1, 0.09, 0.1], '#f59e0b', [x, y + 0.18, z]);
    };
    florGrande(0.05, bodyY + 0.36, 0.3); florGrande(-0.2, bodyY + 0.36, -0.28);
    florGrande(0.18, topoCabeca + 0.04, v.headPos[2] - 0.08);
    caixaBonita(group, [0.1, 0.2, 0.1], '#d97706', [0, bodyY - 0.05, -v.body[2] / 2 - 0.46]);
  } else if (kind === 'glare') {
    // Arbusto fofo: folha clara, olhao brilhando, florzinha.
    for (const sx of [-1, 1]) olhoVivo(sx * 0.14, v.headPos[1] + 0.05, faceZ, '#365314', 0.15);
    caixaBonita(group, [0.14, 0.05, 0.04], '#1a2e05', [0, v.headPos[1] - 0.14, faceZ + 0.01]);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      caixaBonita(group, [0.2, 0.36, 0.06], i % 2 ? '#84cc16' : '#65a30d',
        [Math.cos(a) * 0.3, topoCabeca + 0.14, v.headPos[2] + Math.sin(a) * 0.24], [Math.sin(a) * 0.55, 0, Math.cos(a) * -0.55]);
    }
    caixaBonita(group, [0.36, 0.3, 0.05], '#a3e635', [0, 0.42, 0.3]);
    caixaBonita(group, [0.12, 0.1, 0.12], '#f9a8d4', [0.24, topoCabeca + 0.2, 0.18]);
    caixaBonita(group, [0.12, 0.1, 0.12], '#fde047', [-0.26, topoCabeca + 0.16, 0.1]);
  } else if (kind === 'rascal') {
    // Cara aberta no capuz, orelhao, mochila com tesouro, botinha.
    caixaBonita(group, [0.36, 0.36, 0.04], '#e7c39a', [0, v.headPos[1] - 0.02, faceZ - 0.01]);
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.11, v.headPos[1] + 0.08, faceZ + 0.02, '#292524', 0.1);
      caixaBonita(group, [0.16, 0.2, 0.06], '#d9b48c', [sx * 0.3, v.headPos[1] + 0.02, v.headPos[2]], [0, 0, sx * 0.3]);
      caixaBonita(group, [0.14, 0.1, 0.2], '#451a03', [sx * 0.12, 0.05, 0.08]);
    }
    caixaBonita(group, [0.12, 0.06, 0.04], '#92400e', [0, v.headPos[1] - 0.2, faceZ + 0.08]);
    caixaBonita(group, [0.42, 0.16, 0.24], '#84cc16', [0, 1.06, -0.3]);
    caixaBonita(group, [0.16, 0.22, 0.16], '#38bdf8', [-0.12, 1.2, -0.32], [0.4, 0.4, 0]);
    caixaBonita(group, [0.3, 0.34, 0.05], '#a8a29e', [0, 0.8, 0.2]);
    caixaBonita(group, [0.12, 0.12, 0.05], '#facc15', [0, 0.56, 0.21]);
  } else if (kind === 'tuffGolem') {
    // Estatua clara com musgo, cara de pedra fofa, flor na mao.
    caixaBonita(group, [0.38, 0.34, 0.04], '#d6d0c4', [0, v.headPos[1], faceZ - 0.01]);
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.11, v.headPos[1] + 0.06, faceZ + 0.02, '#57534e', 0.1);
      caixaBonita(group, [0.12, 0.2, 0.12], '#78716c', [sx * 0.3, topoCabeca + 0.06, v.headPos[2]]);
    }
    caixaBonita(group, [0.14, 0.05, 0.04], '#57534e', [0, v.headPos[1] - 0.13, faceZ + 0.02]);
    caixaBonita(group, [0.5, 0.14, 0.06], '#65a30d', [0, 1.0, 0.24]);
    caixaBonita(group, [0.34, 0.3, 0.05], '#b8b0a0', [0, 0.72, 0.23]);
    caixaBonita(group, [0.14, 0.14, 0.05], '#facc15', [0, 0.72, 0.27], [0, 0, 0.78]);
    caixaBonita(group, [0.62, 0.16, 0.5], '#78716c', [0, 0.34, 0]);
  } else if (kind === 'crab') {
    // Garra gigante erguida com pinca aberta, casco brilhante.
    caixaBonita(group, [0.5, 0.14, 0.56], '#93c5fd', [0, 0.66, -0.02]);
    caixaBonita(group, [0.44, 0.5, 0.2], '#3b82f6', [0.78, 0.78, 0.5], [0, -0.35, -0.2]);
    caixaBonita(group, [0.36, 0.18, 0.18], '#60a5fa', [0.92, 1.08, 0.56], [0, -0.35, 0.55]);
    caixaBonita(group, [0.3, 0.16, 0.16], '#2563eb', [0.66, 1.06, 0.44], [0, -0.35, -0.5]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.13, 0.13, 0.05], '#ffffff', [sx * 0.14, 0.9, 0.43]);
      caixaBonita(group, [0.07, 0.07, 0.04], '#1c1917', [sx * 0.14, 0.9, 0.46]);
    }
    caixaBonita(group, [0.24, 0.06, 0.04], '#172554', [0, 0.38, 0.48]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.1, 0.08, 0.04], '#f9a8d4', [sx * 0.24, 0.42, 0.47]);
  } else if (kind === 'penguin') {
    // Crista amarela espetada, bochecha laranja, pezinho.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.1, v.headPos[1] + 0.06, faceZ, '#1c1917', 0.09);
      caixaBonita(group, [0.06, 0.3, 0.06], '#fde047', [sx * 0.2, topoCabeca + 0.12, v.headPos[2]], [0, 0, sx * 0.85]);
      caixaBonita(group, [0.05, 0.22, 0.05], '#facc15', [sx * 0.13, topoCabeca + 0.14, v.headPos[2] + 0.04], [0, 0, sx * 0.45]);
      caixaBonita(group, [0.1, 0.08, 0.04], '#fb923c', [sx * 0.15, v.headPos[1] - 0.06, faceZ]);
      caixaBonita(group, [0.16, 0.06, 0.24], '#f59e0b', [sx * 0.12, 0.03, 0.14]);
    }
    caixaBonita(group, [0.16, 0.1, 0.18], '#ef4444', [0, v.headPos[1] - 0.08, faceZ + 0.06]);
  } else if (kind === 'barnacle') {
    // Lingua rosa, conchinhas nas costas, tentaculo com ventosa.
    caixaBonita(group, [0.3, 0.08, 0.2], '#f472b6', [0, v.headPos[1] - 0.22, faceZ + 0.08], [0.35, 0, 0]);
    for (const [cx, cz] of [[-0.2, 0.1], [0.16, -0.12], [-0.05, -0.36], [0.24, 0.24]] as [number, number][]) {
      caixaBonita(group, [0.18, 0.14, 0.18], '#f8fafc', [cx, bodyY + 0.36, cz]);
      caixaBonita(group, [0.1, 0.08, 0.1], '#f9a8d4', [cx, bodyY + 0.45, cz]);
    }
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.19, topoCabeca + 0.1, v.headPos[2] + 0.16, '#7c2d12', 0.11);
      caixaBonita(group, [0.12, 0.12, 0.12], '#5eead4', [sx * 0.52, 0.18, 0.72]);
      caixaBonita(group, [0.1, 0.1, 0.1], '#5eead4', [sx * 0.66, 0.3, 0.5]);
    }
  } else if (kind === 'greatHunger') {
    // Fera de caverna: espinho nas costas, lingua, garra branca.
    caixaBonita(group, [0.34, 0.08, 0.22], '#b91c1c', [0, v.headPos[1] - 0.28, faceZ + 0.08], [0.3, 0, 0]);
    for (const pz of [0.42, 0.1, -0.22, -0.54])
      caixaBonita(group, [0.14, 0.3, 0.14], '#27272a', [0, bodyY + 0.48, pz], [0.45, 0, 0]);
    for (const sx of [-1, 1]) {
      const olho = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.04),
        new THREE.MeshBasicMaterial({ color: '#ef4444' }));
      olho.position.set(sx * 0.18, v.headPos[1] + 0.22, faceZ + 0.02);
      group.add(olho);
      caixaBonita(group, [0.2, 0.06, 0.04], '#18181b', [sx * 0.18, v.headPos[1] + 0.33, faceZ + 0.01], [0, 0, sx * -0.5]);
      caixaBonita(group, [0.2, 0.44, 0.2], '#3f3f46', [sx * 0.42, 0.42, 0.42], [0.4, 0, sx * 0.2]);
    }
  } else if (kind === 'wildfire') {
    // Placas douradas grandes na frente, chama na cabeca, nucleo.
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.4, 0.72, 0.09], '#f59e0b', [sx * 0.5, 1.0, 0.34], [0, sx * -0.35, 0]);
      caixaBonita(group, [0.3, 0.56, 0.05], '#fde68a', [sx * 0.5, 1.0, 0.4], [0, sx * -0.35, 0]);
      caixaBonita(group, [0.14, 0.14, 0.05], '#ea580c', [sx * 0.5, 1.0, 0.44], [0, sx * -0.35, 0.78]);
      olhoVivo(sx * 0.11, v.headPos[1] + 0.05, faceZ, '#7c2d12', 0.1);
    }
    caixaBonita(group, [0.2, 0.34, 0.2], '#f97316', [0, topoCabeca + 0.16, 0], [0.4, 0.4, 0]);
    caixaBonita(group, [0.12, 0.24, 0.12], '#fde047', [0.1, topoCabeca + 0.26, 0.05], [0.3, 0, 0.4]);
    caixaBonita(group, [0.18, 0.06, 0.04], '#7c2d12', [0, v.headPos[1] - 0.13, faceZ + 0.01]);
  } else if (kind === 'meerkat') {
    // Suricato em pe vigiando: mascara, orelhinha, patinha na frente.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.1, v.headPos[1] + 0.06, faceZ + 0.01, '#292524', 0.1);
      caixaBonita(group, [0.11, 0.11, 0.05], '#92400e', [sx * 0.19, v.headPos[1] + 0.12, v.headPos[2]]);
      caixaBonita(group, [0.1, 0.3, 0.1], '#e7c39a', [sx * 0.2, 0.72, 0.16], [0.7, 0, sx * 0.15]);
      caixaBonita(group, [0.16, 0.06, 0.22], '#92400e', [sx * 0.12, 0.03, 0.12]);
    }
    caixaBonita(group, [0.08, 0.06, 0.05], '#451a03', [0, v.headPos[1] - 0.07, faceZ + 0.13]);
    for (const ly of [0.86, 0.7, 0.54]) caixaBonita(group, [0.38, 0.07, 0.36], '#b97f2c', [0, ly, -0.02]);
  } else if (kind === 'ostrich') {
    // Pescoco com anel, penacho, asa com ponta branca, rabão fofo.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.09, v.headPos[1] + 0.05, faceZ, '#292524', 0.09);
      caixaBonita(group, [0.06, 0.36, 0.62], '#f8fafc', [sx * (v.body[0] / 2 + 0.09), bodyY - 0.02, -0.18], [0.3, 0, sx * 0.15]);
      caixaBonita(group, [0.18, 0.06, 0.26], '#92400e', [sx * 0.13, 0.03, 0.1]);
    }
    caixaBonita(group, [0.16, 0.18, 0.16], '#f8fafc', [0, topoCabeca + 0.07, v.headPos[2] - 0.04]);
    caixaBonita(group, [0.24, 0.1, 0.26], '#e7c39a', [0, 1.28, 0.44]);
    caixaBonita(group, [0.54, 0.4, 0.34], '#ffffff', [0, bodyY + 0.36, -0.42], [0.3, 0, 0]);
  } else if (kind === 'vulture') {
    // Cabeca pelada rosa, gola branca fofa, asa com pena separada.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.09, v.headPos[1] + 0.07, faceZ, '#7c2d12', 0.09);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.34, 0.06, 0.16], i % 2 ? '#292524' : '#57534e',
          [sx * (1.18 + i * 0.1), bodyY + 0.5 - i * 0.07, -0.3 + i * 0.22], [0, sx * 0.3, sx * 0.3]);
    }
    caixaBonita(group, [0.5, 0.3, 0.5], '#ffffff', [0, 0.78, 0.28]);
    caixaBonita(group, [0.3, 0.24, 0.3], '#fda4af', [0, v.headPos[1] + 0.1, v.headPos[2]]);
  } else if (kind === 'termite') {
    // Abdomen grande listrado, antena com bolinha, olhinho.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.11, v.headPos[1] + 0.06, faceZ, '#451a03', 0.1);
      caixaBonita(group, [0.09, 0.09, 0.09], '#f59e0b', [sx * 0.2, 0.92, 0.68]);
    }
    caixaBonita(group, [0.52, 0.46, 0.6], '#f3d9ae', [0, 0.44, -0.48]);
    for (const lz of [-0.3, -0.48, -0.66]) caixaBonita(group, [0.54, 0.48, 0.08], '#b45309', [0, 0.44, lz]);
    caixaBonita(group, [0.2, 0.08, 0.05], '#451a03', [0, v.headPos[1] - 0.1, faceZ + 0.02]);
  } else if (kind === 'redDragon') {
    // Asa com membrana clara, barriga de placa, chifre e garra.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.15, v.headPos[1] + 0.1, faceZ, '#7f1d1d', 0.11);
      caixaBonita(group, [1.1, 0.05, 0.72], '#fca5a5', [sx * 1.05, bodyY + 0.42, -0.22], [0, sx * -0.2, sx * 0.14]);
      caixaBonita(group, [0.08, 0.44, 0.08], '#fef3c7', [sx * 0.2, topoCabeca + 0.24, v.headPos[2] - 0.16], [-0.6, 0, sx * -0.3]);
      for (let i = 0; i < 3; i++)
        caixaBonita(group, [0.05, 0.16, 0.05], '#ffffff', [sx * 0.28 + (i - 1) * 0.09, 0.08, v.body[2] / 2 - 0.04], [0.6, 0, 0]);
    }
    for (const pz of [0.42, 0.12, -0.18, -0.48])
      caixaBonita(group, [0.46, 0.12, 0.2], '#fde68a', [0, bodyY - 0.34, pz]);
    caixaBonita(group, [0.16, 0.3, 0.16], '#991b1b', [0, bodyY + 0.3, -v.body[2] / 2 - 0.92], [0.5, 0, 0.78]);
    for (const sx of [-0.09, 0.09]) caixaBonita(group, [0.06, 0.06, 0.04], '#7f1d1d', [sx, v.headPos[1] - 0.02, faceZ + 0.26]);
  } else if (kind === 'alpaca') {
    // Cara marrom fofa, topete de la, orelha comprida.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.1, v.headPos[1] + 0.07, faceZ, '#451a03', 0.1);
      caixaBonita(group, [0.09, 0.26, 0.07], '#c98d54', [sx * 0.16, topoCabeca + 0.12, v.headPos[2] - 0.04], [0, 0, sx * 0.25]);
      caixaBonita(group, [0.1, 0.08, 0.04], '#f9a8d4', [sx * 0.14, v.headPos[1] - 0.06, faceZ]);
    }
    caixaBonita(group, [0.48, 0.3, 0.5], '#fff7ed', [0, topoCabeca + 0.1, v.headPos[2]]);
    caixaBonita(group, [0.2, 0.14, 0.16], '#f3d9ae', [0, v.headPos[1] - 0.14, faceZ + 0.08]);
    caixaBonita(group, [0.08, 0.05, 0.04], '#92400e', [0, v.headPos[1] - 0.1, faceZ + 0.17]);
    for (const [fx, fz] of [[-0.2, 0.28], [0.2, 0.28], [-0.2, -0.3], [0.2, -0.3]] as [number, number][])
      caixaBonita(group, [0.34, 0.3, 0.34], '#fff7ed', [fx, bodyY + 0.18, fz]);
  } else if (kind === 'pigmanBodyguard') {
    // Guarda de ouro: capacete com crista, ombreira, machado grande.
    for (const sx of [-1, 1]) {
      olhoVivo(sx * 0.13, v.headPos[1] + 0.08, faceZ, '#7c2d12', 0.1);
      caixaBonita(group, [0.05, 0.08, 0.04], '#9d2c4a', [sx * 0.06, v.headPos[1] - 0.04, faceZ + 0.16]);
      caixaBonita(group, [0.3, 0.26, 0.34], '#fde047', [sx * 0.44, 1.42, 0]);
      caixaBonita(group, [0.18, 0.12, 0.24], '#451a03', [sx * 0.14, 0.06, 0.06]);
    }
    caixaBonita(group, [0.6, 0.18, 0.6], '#facc15', [0, topoCabeca + 0.02, v.headPos[2]]);
    caixaBonita(group, [0.12, 0.36, 0.5], '#dc2626', [0, topoCabeca + 0.28, v.headPos[2]]);
    caixaBonita(group, [0.4, 0.44, 0.06], '#fde68a', [0, 1.18, 0.27]);
    caixaBonita(group, [0.16, 0.16, 0.06], '#b45309', [0, 1.18, 0.31], [0, 0, 0.78]);
    caixaBonita(group, [0.08, 1.0, 0.08], '#92400e', [0.58, 0.9, 0.18], [0, 0, 0.12]);
    caixaBonita(group, [0.42, 0.5, 0.08], '#fde047', [0.76, 1.3, 0.18]);
    caixaBonita(group, [0.3, 0.36, 0.06], '#fef9c3', [0.76, 1.3, 0.23]);
  } else if (kind === 'shade') {
    // Sombra roxa: capuz com borda, olho brilhando, manto em camada.
    caixaBonita(group, [0.56, 0.14, 0.52], '#7e22ce', [0, topoCabeca + 0.02, v.headPos[2] - 0.02]);
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.09, 0.5, 0.46], '#4c1d95', [sx * 0.28, v.headPos[1] - 0.04, v.headPos[2] - 0.02]);
      const olho = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.04),
        new THREE.MeshBasicMaterial({ color: '#e9d5ff' }));
      olho.position.set(sx * 0.12, v.headPos[1] + 0.05, faceZ + 0.01);
      group.add(olho);
    }
    caixaBonita(group, [0.22, 0.09, 0.04], '#a855f7', [0, v.headPos[1] - 0.18, faceZ + 0.01]);
    caixaBonita(group, [0.5, 0.7, 0.06], '#3b3554', [0, 1.05, 0.24]);
    caixaBonita(group, [0.16, 0.16, 0.05], '#c084fc', [0, 1.24, 0.28], [0, 0, 0.78]);
    for (let i = 0; i < 5; i++)
      caixaBonita(group, [0.15, 0.62 - (i % 2) * 0.2, 0.1], i % 2 ? '#4c1d95' : '#312e3f',
        [-0.26 + i * 0.13, 0.4, 0.06], [0, 0, (i - 2) * 0.14]);
  }

  const legs: THREE.Mesh[] = [];
  const legGeo = new THREE.BoxGeometry(...v.legSize);
  const legSpots: [number, number][] =
    v.legCount === 2
      ? [[-0.1, 0.05], [0.1, 0.05]]
      : [
          [-v.body[0] / 2 + 0.08, v.body[2] / 2 - 0.1],
          [v.body[0] / 2 - 0.08, v.body[2] / 2 - 0.1],
          [-v.body[0] / 2 + 0.08, -v.body[2] / 2 + 0.1],
          [v.body[0] / 2 - 0.08, -v.body[2] / 2 + 0.1],
        ];
  for (const [lx, lz] of legSpots) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, v.legSize[1] / 2, lz);
    leg.castShadow = true;
    legs.push(leg);
    group.add(leg);
    // Patinha/casco mais escuro na pontinha da perna.
    if (v.legCount === 4) {
      caixaBonita(group, [v.legSize[0] + 0.02, 0.07, v.legSize[2] + 0.04], '#44403c', [lx, 0.035, lz + 0.01]);
    }
  }

  // Tamanho da vida real, igual ao Minecraft (ANIMAL_TAMANHO): escala
  // por dentro, num grupo interno, para o piscar ao apanhar (que mexe
  // na escala do grupo de fora) não apagar o tamanho do animal.
  const grupoExterno = new THREE.Group();
  group.scale.setScalar(ANIMAL_TAMANHO[kind].escala);
  grupoExterno.add(group);
  return { group: grupoExterno, legs, asas };
}

// ============================================================================
// Animais aquáticos (peixe, tartaruga, golfinho, tubarão, baleia, polvo,
// arraia, caranguejo, camarão, peixe-boi, piranha, dourado, tucunaré,
// cavalo-marinho e lula) — modelos de caixa no mesmo estilo da capivara
// e do jacaré, mas com a origem no CENTRO do corpo (o motor posiciona o
// grupo direto na altura de nado, dentro da água). Devolve
// { group, tail, fins }: `tail` é a cauda principal (o motor balança ela)
// e `fins` são nadadeiras/tentáculos/pernas (o motor mexe elas de leve).
// ============================================================================

interface AquaticVisual {
  body: [number, number, number];
  bodyColor: string;
  bellyColor?: string;
  tail: 'vertical' | 'horizontal' | 'fan' | 'tentacles' | 'paddle' | 'thin' | 'legs' | 'none';
  tailColor?: string;
  dorsal?: boolean;
  pectoral?: boolean;
  snout?: string;
  shell?: string;
  claws?: boolean;
  antennae?: boolean;
  vertical?: boolean;
  spots?: string;
}

const AQUATIC_VISUAL: Record<AquaticKind, AquaticVisual> = {
  peixe: { body: [0.3, 0.35, 0.7], bodyColor: '#fb923c', bellyColor: '#ffedd5', tail: 'vertical', tailColor: '#f97316', dorsal: true, pectoral: true },
  tartaruga: { body: [0.7, 0.3, 0.9], bodyColor: '#4d7c0f', bellyColor: '#a3a380', tail: 'paddle', tailColor: '#4d7c0f', shell: '#365314', pectoral: true },
  golfinho: { body: [0.45, 0.45, 1.6], bodyColor: '#64748b', bellyColor: '#e2e8f0', tail: 'horizontal', tailColor: '#64748b', dorsal: true, pectoral: true, snout: '#64748b' },
  tubarao: { body: [0.5, 0.5, 2.0], bodyColor: '#94a3b8', bellyColor: '#f8fafc', tail: 'vertical', tailColor: '#94a3b8', dorsal: true, pectoral: true, snout: '#94a3b8' },
  baleia: { body: [1.1, 1.0, 3.2], bodyColor: '#475569', bellyColor: '#cbd5e1', tail: 'horizontal', tailColor: '#475569', pectoral: true },
  polvo: { body: [0.6, 0.6, 0.6], bodyColor: '#c2410c', tail: 'tentacles', tailColor: '#9a3412' },
  arraia: { body: [1.2, 0.12, 1.0], bodyColor: '#78350f', bellyColor: '#d6d3d1', tail: 'thin', tailColor: '#451a03' },
  caranguejo: { body: [0.5, 0.18, 0.4], bodyColor: '#dc2626', tail: 'legs', tailColor: '#991b1b', claws: true, antennae: false },
  camarao: { body: [0.18, 0.18, 0.55], bodyColor: '#fb7185', tail: 'fan', tailColor: '#f43f5e', antennae: true },
  peixeBoi: { body: [0.8, 0.7, 1.8], bodyColor: '#78716c', bellyColor: '#a8a29e', tail: 'paddle', tailColor: '#78716c', pectoral: true },
  piranha: { body: [0.25, 0.3, 0.5], bodyColor: '#9ca3af', bellyColor: '#ef4444', tail: 'vertical', tailColor: '#6b7280', dorsal: true },
  dourado: { body: [0.35, 0.4, 0.9], bodyColor: '#facc15', bellyColor: '#fef9c3', tail: 'vertical', tailColor: '#eab308', dorsal: true, pectoral: true },
  tucunare: { body: [0.35, 0.4, 0.85], bodyColor: '#65a30d', bellyColor: '#d9f99d', tail: 'vertical', tailColor: '#4d7c0f', dorsal: true, pectoral: true, spots: '#1a2e05' },
  cavaloMarinho: { body: [0.18, 0.55, 0.18], bodyColor: '#f59e0b', tail: 'none', vertical: true },
  lula: { body: [0.4, 0.7, 0.4], bodyColor: '#e879f9', tail: 'tentacles', tailColor: '#c026d3', pectoral: true },
  // Boto-cor-de-rosa: rosa de verdade, bico comprido, so no Pantanal.
  boto: { body: [0.42, 0.42, 1.5], bodyColor: '#f472b6', bellyColor: '#fbcfe8', tail: 'horizontal', tailColor: '#ec4899', dorsal: true, pectoral: true, snout: '#f9a8d4' },
};

export function createAquaticModel(kind: AquaticKind, variante = 0): {
  group: THREE.Group;
  tail: THREE.Mesh | null;
  fins: THREE.Mesh[];
} {
  const vBase = AQUATIC_VISUAL[kind];
  // Cardume colorido: peixe tropical muda de cor por variante.
  const coresPeixe: [string, string][] = [
    ['#fb923c', '#f97316'], ['#38bdf8', '#0284c7'], ['#facc15', '#eab308'],
    ['#f472b6', '#db2777'], ['#4ade80', '#16a34a'], ['#a78bfa', '#7c3aed'],
  ];
  const v = kind === 'peixe'
    ? { ...vBase, bodyColor: coresPeixe[variante % coresPeixe.length][0], tailColor: coresPeixe[variante % coresPeixe.length][1] }
    : vBase;
  const group = new THREE.Group();
  const [bw, bh, bl] = v.body;
  const desenhoAq = PADRAO_AQUATICO[kind] ?? { padrao: 'escamas' as PadraoAnimal };
  const bodyMat = materialAnimal(`aq-${kind}`, v.bodyColor, desenhoAq.padrao, desenhoAq.cor);
  const darkMat = new THREE.MeshLambertMaterial({ color: '#1c1917'});
  const tailMat = materialAnimal(`aq-${kind}-cauda`, v.tailColor ?? v.bodyColor, 'escamas');
  const fins: THREE.Mesh[] = [];
  let tail: THREE.Mesh | null = null;

  const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bl), bodyMat);
  body.castShadow = true;
  group.add(body);

  if (v.bellyColor) {
    const belly = new THREE.Mesh(
      new THREE.BoxGeometry(bw * 0.8, bh * 0.4, bl * 0.85),
      new THREE.MeshLambertMaterial({ color: v.bellyColor}),
    );
    belly.position.set(0, -bh * 0.28, 0);
    group.add(belly);
  }


  // Cabeça blocada dos peixes: segmento da frente + faixa da guelra.
  if (kind === 'peixe' || kind === 'piranha' || kind === 'dourado' || kind === 'tucunare' || kind === 'tubarao' || kind === 'golfinho' || kind === 'boto') {
    caixaBonita(group, [bw * 0.92, bh * 0.96, bl * 0.3], v.bodyColor, [0, bh * 0.03, bl * 0.36]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.025, bh * 0.7, 0.05], sombrearCor(v.bodyColor, 0.72), [sx * (bw / 2 + 0.01), 0, bl * 0.2]);
  }

  if (v.shell) {
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(bw + 0.08, bh * 0.55, bl + 0.04),
      new THREE.MeshLambertMaterial({ color: v.shell}),
    );
    shell.position.set(0, bh * 0.3, 0);
    shell.castShadow = true;
    group.add(shell);
  }

  // Olhinhos fofinhos nas laterais, perto da frente (+z), com brilho.
  const olhoTam = kind === 'baleia' || kind === 'tubarao' ? 0.11 : 0.09;
  for (const sx of [-1, 1]) {
    olhoFofinhoLado(group, sx, bw / 2 + 0.01, bh * 0.12, bl * 0.28, olhoTam);
  }
  // Bochechinha nos mais fofinhos.
  if (kind === 'polvo' || kind === 'golfinho' || kind === 'boto' || kind === 'peixeBoi' || kind === 'tartaruga' || kind === 'cavaloMarinho' || kind === 'lula') {
    for (const sx of [-1, 1]) {
      caixaBonita(group, [0.025, 0.06, 0.1], '#f9a8d4', [sx * (bw / 2 + 0.012), -bh * 0.08, bl * 0.3]);
    }
  }

  // Detalhes de cada espécie aquática.
  if (kind === 'peixe') {
    // Listras de peixe tropical (branca e azul) e boquinha.
    for (const lz of [0.12, -0.08]) caixaBonita(group, [bw + 0.02, bh * 0.92, 0.09], lz > 0 ? '#ffffff' : '#38bdf8', [0, 0, lz]);
    caixaBonita(group, [0.12, 0.05, 0.04], '#9a3412', [0, -0.05, bl / 2 + 0.01]);
  } else if (kind === 'tartaruga') {
    // Desenho do casco: placas mais claras e cabecinha para fora.
    for (const [px, pz] of [[0, 0.22], [-0.18, -0.05], [0.18, -0.05], [0, -0.3]] as [number, number][]) {
      caixaBonita(group, [0.22, 0.04, 0.24], '#65a30d', [px, bh * 0.62, pz]);
    }
    caixaBonita(group, [0.26, 0.22, 0.26], '#4d7c0f', [0, 0.02, bl / 2 + 0.12]);
    for (const sx of [-1, 1]) olhoFofinho(group, sx * 0.07, 0.08, bl / 2 + 0.26, 0.07);
    bochechas(group, 0.11, -0.02, bl / 2 + 0.25, 0.06);
  } else if (kind === 'golfinho' || kind === 'boto') {
    // Sorrisinho e barriga clarinha até a cauda.
    caixaBonita(group, [0.16, 0.04, 0.04], '#334155', [0, -0.12, bl / 2 + 0.28]);
    caixaBonita(group, [bw * 0.6, 0.06, bl * 0.5], '#f1f5f9', [0, -bh * 0.42, 0.1]);
  } else if (kind === 'tubarao') {
    // Dentinhos, guelras e barriga branca (perigoso, mas bem feito).
    for (let i = 0; i < 4; i++) caixaBonita(group, [0.05, 0.08, 0.04], '#ffffff', [-0.09 + i * 0.06, -0.16, bl / 2 + 0.2]);
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 3; i++) caixaBonita(group, [0.025, bh * 0.5, 0.04], '#64748b', [sx * (bw / 2 + 0.01), 0, bl * 0.18 - i * 0.09]);
    }
  } else if (kind === 'baleia') {
    // Riscas da barriga, jato de água fofinho e boquinha.
    for (let i = 0; i < 4; i++) caixaBonita(group, [bw * 0.7, 0.04, 0.06], '#94a3b8', [0, -bh * 0.46, bl * 0.28 - i * 0.22]);
    caixaBonita(group, [0.1, 0.3, 0.1], '#7dd3fc', [0, bh / 2 + 0.14, bl * 0.3]);
    caixaBonita(group, [0.24, 0.12, 0.1], '#bae6fd', [0, bh / 2 + 0.32, bl * 0.3]);
    caixaBonita(group, [0.5, 0.05, 0.04], '#334155', [0, -bh * 0.18, bl / 2 + 0.01]);
  } else if (kind === 'polvo') {
    // Manchinhas na cabeça e boquinha de "o".
    for (const [px, py, pz] of [[-0.16, 0.24, 0.1], [0.14, 0.3, -0.06], [0, 0.18, 0.24]] as [number, number, number][]) {
      caixaBonita(group, [0.12, 0.1, 0.12], '#ea580c', [px, py, pz]);
    }
    caixaBonita(group, [0.08, 0.08, 0.04], '#7c2d12', [0, -0.12, bl / 2 + 0.01]);
  } else if (kind === 'arraia') {
    // Pintinhas brancas nas asas e olhinhos em cima.
    for (const [px, pz] of [[-0.4, 0.15], [0.4, 0.15], [-0.25, -0.2], [0.25, -0.2], [0, 0.3]] as [number, number][]) {
      caixaBonita(group, [0.1, 0.03, 0.1], '#f8fafc', [px, bh / 2 + 0.01, pz]);
    }
    for (const sx of [-0.14, 0.14]) caixaBonita(group, [0.07, 0.06, 0.07], '#1c1917', [sx, bh / 2 + 0.03, bl * 0.34]);
  } else if (kind === 'caranguejo') {
    // Olhinhos no cabinho, sorrisinho e garras maiores.
    for (const sx of [-0.12, 0.12]) {
      caixaBonita(group, [0.04, 0.16, 0.04], '#991b1b', [sx, bh / 2 + 0.07, bl * 0.3]);
      caixaBonita(group, [0.09, 0.09, 0.09], '#1c1917', [sx, bh / 2 + 0.17, bl * 0.3]);
      caixaBonita(group, [0.03, 0.03, 0.03], '#ffffff', [sx + 0.02, bh / 2 + 0.2, bl * 0.3 + 0.03]);
    }
    caixaBonita(group, [0.14, 0.04, 0.03], '#7f1d1d', [0, -0.02, bl / 2 + 0.01]);
  } else if (kind === 'camarao') {
    // Listrinhas do corpinho segmentado e olhinhos no cabinho.
    for (const lz of [0.1, -0.05, -0.2]) caixaBonita(group, [bw + 0.02, bh + 0.02, 0.05], '#fff1f2', [0, 0, lz]);
    for (const sx of [-0.06, 0.06]) {
      caixaBonita(group, [0.03, 0.12, 0.03], '#be123c', [sx, bh / 2 + 0.05, bl * 0.32]);
      caixaBonita(group, [0.07, 0.07, 0.07], '#1c1917', [sx, bh / 2 + 0.13, bl * 0.32]);
    }
  } else if (kind === 'peixeBoi') {
    // Focinho redondinho com narinas e bigodinhos.
    caixaBonita(group, [0.42, 0.34, 0.2], '#a8a29e', [0, -0.08, bl / 2 + 0.06]);
    for (const sx of [-0.09, 0.09]) caixaBonita(group, [0.06, 0.04, 0.03], '#44403c', [sx, 0.02, bl / 2 + 0.17]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.16, 0.015, 0.015], '#e7e5e4', [sx * 0.28, -0.14, bl / 2 + 0.12]);
  } else if (kind === 'piranha') {
    // Dentinhos afiados e olho vermelho (perigosa, mas bonitinha).
    for (let i = 0; i < 3; i++) caixaBonita(group, [0.04, 0.07, 0.04], '#ffffff', [-0.05 + i * 0.05, -0.1, bl / 2 + 0.01]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.04, 0.05, 0.05], '#dc2626', [sx * (bw / 2 + 0.02), bh * 0.12, bl * 0.28]);
  } else if (kind === 'dourado') {
    // Brilho dourado nas escamas.
    for (const sx of [-1, 1]) {
      for (const lz of [0.18, -0.02, -0.22]) caixaBonita(group, [0.025, 0.12, 0.1], '#fef08a', [sx * (bw / 2 + 0.01), 0.04, lz]);
    }
  } else if (kind === 'tucunare') {
    // Faixa escura no meio e pintinha no rabo, igual ao tucunaré de verdade.
    caixaBonita(group, [bw + 0.02, 0.1, bl * 0.8], '#365314', [0, 0.02, 0]);
    for (const sx of [-1, 1]) caixaBonita(group, [0.03, 0.09, 0.09], '#1a2e05', [sx * 0.05, 0.05, -bl / 2 - 0.14]);
  } else if (kind === 'cavaloMarinho') {
    // Anéis da barriguinha, nadadeira nas costas e rabinho enrolado.
    for (let i = 0; i < 3; i++) caixaBonita(group, [bw + 0.02, 0.05, 0.14], '#fbbf24', [0, 0.12 - i * 0.16, 0.03]);
    caixaBonita(group, [0.04, 0.2, 0.16], '#fde68a', [0, 0.08, -0.16], [0.4, 0, 0]);
    caixaBonita(group, [0.12, 0.12, 0.12], '#f59e0b', [0, -bh / 2 - 0.08, 0.06]);
    caixaBonita(group, [0.1, 0.1, 0.1], '#d97706', [0, -bh / 2 - 0.14, 0.16]);
    caixaBonita(group, [0.08, 0.08, 0.08], '#f59e0b', [0, -bh / 2 - 0.08, 0.24]);
    caixaBonita(group, [0.05, 0.12, 0.05], '#d97706', [0, bh / 2 + 0.16, 0.02]);
  } else if (kind === 'lula') {
    // Pintinhas roxas e nadadeiras maiores nas laterais da cabeça.
    for (const [px, py] of [[-0.12, 0.18], [0.12, 0.05], [-0.08, -0.1]] as [number, number][]) {
      caixaBonita(group, [0.1, 0.1, 0.03], '#a21caf', [px, py, bl / 2 + 0.01]);
    }
    for (const sx of [-1, 1]) caixaBonita(group, [0.2, 0.3, 0.05], '#f0abfc', [sx * (bw / 2 + 0.08), bh * 0.28, 0], [0, 0, sx * 0.5]);
  }

  if (v.snout) {
    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(bw * 0.45, bh * 0.35, 0.32),
      new THREE.MeshLambertMaterial({ color: v.snout}),
    );
    snout.position.set(0, -bh * 0.05, bl / 2 + 0.14);
    group.add(snout);
  }

  if (v.dorsal) {
    const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.05, bh * 0.55, bl * 0.3), bodyMat);
    dorsal.position.set(0, bh / 2 + bh * 0.22, -bl * 0.05);
    group.add(dorsal);
  }

  if (v.spots) {
    const spotMat = new THREE.MeshLambertMaterial({ color: v.spots});
    for (const sx of [-1, 1]) {
      for (const sz of [-0.15, 0.1]) {
        const spot = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.12), spotMat);
        spot.position.set(sx * (bw / 2 + 0.01), 0, sz);
        group.add(spot);
      }
    }
  }

  if (v.antennae) {
    for (const sx of [-0.05, 0.05]) {
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.4), darkMat);
      ant.position.set(sx, bh * 0.1, bl / 2 + 0.2);
      group.add(ant);
    }
  }

  // Cauda (atrás, -z). O motor balança ela: vertical/thin no eixo Y,
  // horizontal/fan/paddle no eixo X, tentacles no eixo X.
  const backZ = -bl / 2;
  if (v.tail === 'vertical') {
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, bh * 1.1, 0.35), tailMat);
    tail.position.set(0, 0, backZ - 0.16);
    tail.userData.wagAxis = 'y';
  } else if (v.tail === 'horizontal' || v.tail === 'paddle') {
    tail = new THREE.Mesh(new THREE.BoxGeometry(bw * 1.2, 0.06, 0.42), tailMat);
    tail.position.set(0, 0, backZ - 0.18);
    tail.userData.wagAxis = 'x';
  } else if (v.tail === 'fan') {
    tail = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.9, 0.05, 0.25), tailMat);
    tail.position.set(0, 0, backZ - 0.1);
    tail.userData.wagAxis = 'x';
  } else if (v.tail === 'thin') {
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), tailMat);
    tail.position.set(0, 0, backZ - 0.45);
    tail.userData.wagAxis = 'y';
  } else if (v.tail === 'tentacles') {
    // 8 tentáculos pendurados embaixo da cabeça (polvo/lula)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), tailMat);
      tent.position.set(Math.cos(a) * 0.18, -bh / 2 - 0.22, Math.sin(a) * 0.18 - 0.05);
      tent.userData.wagAxis = 'x';
      tent.userData.wagSign = i % 2 === 0 ? 1 : -1;
      fins.push(tent);
      group.add(tent);
    }
  } else if (v.tail === 'legs') {
    // Caranguejo: 6 perninhas nas laterais + 2 garras na frente
    for (let i = 0; i < 3; i++) {
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), tailMat);
        leg.position.set(sx * (bw / 2 + 0.13), -bh * 0.2, -0.12 + i * 0.12);
        leg.userData.wagAxis = 'z';
        leg.userData.wagSign = sx;
        fins.push(leg);
        group.add(leg);
      }
    }
  }
  if (tail) {
    tail.castShadow = true;
    group.add(tail);
  }

  if (v.claws) {
    for (const sx of [-1, 1]) {
      const claw = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.12, 0.22),
        new THREE.MeshLambertMaterial({ color: '#991b1b'}),
      );
      claw.position.set(sx * (bw / 2 + 0.05), 0, bl / 2 + 0.08);
      group.add(claw);
    }
  }

  if (v.pectoral) {
    for (const sx of [-1, 1]) {
      const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.28), bodyMat);
      flipper.position.set(sx * (bw / 2 + 0.15), -bh * 0.1, bl * 0.12);
      flipper.userData.wagAxis = 'z';
      flipper.userData.wagSign = sx;
      fins.push(flipper);
      group.add(flipper);
    }
  }

  if (v.vertical) {
    // Cavalo-marinho: cabecinha na frente, em cima, e rabinho enrolado
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.2), bodyMat);
    head.position.set(0, bh / 2 + 0.05, 0.08);
    group.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), bodyMat);
    snout.position.set(0, bh / 2 + 0.05, 0.24);
    group.add(snout);
  }

  // Tamanho de verdade também nos aquáticos (baleia/tubarão grandes).
  const grupoExterno = new THREE.Group();
  group.scale.setScalar(AQUATIC_ESCALA[kind]);
  grupoExterno.add(group);
  return { group: grupoExterno, tail, fins };
}

export type NightMobKind = 'zombie' | 'skeleton' | 'spider' | 'boss' | 'finalboss' | 'goldboss' | 'vultrox' | 'sombra' | 'capitao' | 'mumia' | 'farao';

// Tamanho dos chefões serpente (pedido do Gilberto: bem maior, e o Rei
// de 500 de vida BEM maior que o Boitatá comum). O modelo tem ~3,9
// unidades de comprimento e ~1,9 de altura, então:
// Boitatá 4.8 = ~19 blocos de comprimento e ~9 de altura;
// Rei 8.4 = ~33 blocos de comprimento e ~16 de altura (coroa/chamas).
// O motor usa as mesmas escalas na colisão, no alcance e na hitbox.
export const BOITATA_ESCALA = 4.8;
export const REI_BOITATA_ESCALA = 8.4;

export interface NightMobRig {
  group: THREE.Group;
  kind: NightMobKind;
  setBurning: (on: boolean) => void;
  animate: (elapsed: number, walking: boolean, hitFlash: boolean, aim?: number) => void;
  /** VULTROX: invisibilidade (corpo some, olhos/chifres entregam). */
  setInvisivel?: (on: boolean) => void;
  /** VULTROX: barreira roxa (protecao sombria). */
  setBarreira?: (on: boolean) => void;
}

export function createNightMobModel(kind: NightMobKind): NightMobRig {
  const group = new THREE.Group();
  const flashMaterials: (THREE.MeshStandardMaterial | THREE.MeshLambertMaterial)[] = [];


  // VULTROX — Guardiao da Escuridao (imagem nova do Gilberto 17/12):
  // ser ALTO preto/roxo de armadura e manto preto com brilho roxo,
  // coroa preta de pontas, olhos roxos brilhantes, FOICE grande
  // preta/roxa numa mao, ORBE roxo flutuando na outra e aura roxa.
  // "Um ser das trevas que protege os misterios do mundo."
  if (kind === 'vultrox') {
    const preto = new THREE.MeshStandardMaterial({ color: '#0b0b14', roughness: 0.85, emissive: '#150430', emissiveIntensity: 0.55 });
    const armadura = new THREE.MeshStandardMaterial({ color: '#1b1626', roughness: 0.6, emissive: '#2a0a4a', emissiveIntensity: 0.6 });
    const armaduraClara = new THREE.MeshStandardMaterial({ color: '#2e2440', roughness: 0.55, emissive: '#3b1170', emissiveIntensity: 0.65 });
    const roxo = new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#9333ea', emissiveIntensity: 2.0, roughness: 0.3 });
    const roxoClaro = new THREE.MeshBasicMaterial({ color: '#f3e8ff' });
    const roxoMedio = new THREE.MeshStandardMaterial({ color: '#7e22ce', emissive: '#7e22ce', emissiveIntensity: 1.45, roughness: 0.35 });
    const roxoEscuro = new THREE.MeshStandardMaterial({ color: '#3b0764', emissive: '#581c87', emissiveIntensity: 1.0, roughness: 0.45 });
    const materiaisCorpo = [preto, armadura, armaduraClara];
    const materiaisBrilho = [roxo, roxoMedio, roxoEscuro];
    const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx;
      pai.add(m); return m;
    };
    const corpo = new THREE.Group(); group.add(corpo);

    // Manto/saia longa em camadas, rasgada em pontas roxas embaixo
    // (na foto ele nao tem pernas: o manto desce ate o chao).
    const manto = new THREE.Group(); corpo.add(manto);
    caixa(manto, 0.78, 0.55, 0.55, preto, 0, 1.18, 0);
    caixa(manto, 0.95, 0.55, 0.66, armadura, 0, 0.78, 0);
    caixa(manto, 1.12, 0.5, 0.78, preto, 0, 0.42, 0);
    caixa(manto, 1.28, 0.34, 0.9, armadura, 0, 0.14, 0);
    for (let i = 0; i < 9; i++) {
      const px = -0.56 + i * 0.14;
      caixa(manto, 0.13, 0.3 + (i % 3) * 0.12, 0.1, i % 2 ? roxoEscuro : preto, px, -0.08, 0.4, px * 0.35);
      caixa(manto, 0.13, 0.26 + ((i + 1) % 3) * 0.12, 0.1, i % 2 ? preto : roxoEscuro, px, -0.06, -0.42, px * 0.35);
    }
    // Faixa roxa brilhante na barra do manto, frente.
    caixa(manto, 1.0, 0.09, 0.05, roxoMedio, 0, 0.3, 0.42);
    caixa(manto, 0.8, 0.08, 0.05, roxo, 0, 0.62, 0.36);

    // Tronco largo de armadura com placas e nucleo roxo no peito.
    caixa(corpo, 0.92, 0.72, 0.58, armadura, 0, 1.78, 0);
    caixa(corpo, 1.02, 0.42, 0.64, armaduraClara, 0, 2.12, 0);
    caixa(corpo, 0.8, 0.3, 0.52, preto, 0, 1.42, 0);
    // Cinto de corrente com fivela roxa.
    caixa(corpo, 0.86, 0.13, 0.56, armaduraClara, 0, 1.34, 0);
    caixa(corpo, 0.18, 0.16, 0.06, roxo, 0, 1.34, 0.3);
    for (const cx of [-0.3, -0.15, 0.15, 0.3]) caixa(corpo, 0.08, 0.08, 0.05, roxoEscuro, cx, 1.34, 0.3);
    // Nucleo roxo em losango no peito + runas descendo.
    caixa(corpo, 0.3, 0.3, 0.07, roxo, 0, 1.98, 0.33, Math.PI / 4);
    caixa(corpo, 0.16, 0.16, 0.08, roxoClaro, 0, 1.98, 0.34, Math.PI / 4);
    caixa(corpo, 0.09, 0.4, 0.06, roxoMedio, 0, 1.62, 0.31);
    caixa(corpo, 0.34, 0.07, 0.06, roxoMedio, 0, 1.74, 0.31);
    // Placas do peitoral dos lados.
    for (const sx of [-1, 1]) {
      caixa(corpo, 0.34, 0.5, 0.08, armaduraClara, sx * 0.32, 1.92, 0.3, sx * 0.12);
      caixa(corpo, 0.1, 0.34, 0.06, roxoEscuro, sx * 0.32, 1.92, 0.35);
    }

    // Ombreiras grandes em camadas, pontas pra fora.
    for (const sx of [-1, 1]) {
      caixa(corpo, 0.52, 0.24, 0.62, armadura, sx * 0.66, 2.32, 0, sx * -0.18);
      caixa(corpo, 0.44, 0.2, 0.54, armaduraClara, sx * 0.7, 2.16, 0, sx * -0.22);
      caixa(corpo, 0.34, 0.18, 0.44, preto, sx * 0.74, 2.02, 0, sx * -0.26);
      caixa(corpo, 0.12, 0.3, 0.12, roxoEscuro, sx * 0.88, 2.42, 0, sx * -0.5);
    }

    // Cabeca de elmo preto, olhos roxos acesos e COROA preta de
    // pontas com brilho roxo (igual a foto).
    const cabeca = new THREE.Group(); cabeca.position.set(0, 2.62, 0); corpo.add(cabeca);
    caixa(cabeca, 0.52, 0.56, 0.48, preto, 0, 0, 0);
    caixa(cabeca, 0.58, 0.2, 0.52, armadura, 0, 0.24, 0);
    caixa(cabeca, 0.4, 0.22, 0.42, armadura, 0, -0.34, 0.03);
    for (const sx of [-1, 1]) {
      caixa(cabeca, 0.17, 0.08, 0.05, roxo, sx * 0.13, 0.03, 0.25, sx * -0.18);
      caixa(cabeca, 0.08, 0.045, 0.055, roxoClaro, sx * 0.13, 0.03, 0.26, sx * -0.18);
      caixa(cabeca, 0.2, 0.07, 0.06, armaduraClara, sx * 0.13, 0.14, 0.25, sx * -0.3);
    }
    caixa(cabeca, 0.1, 0.16, 0.05, roxoMedio, 0, -0.2, 0.25);
    // Coroa: aro + 7 pontas, a do meio mais alta, pontas roxas.
    caixa(cabeca, 0.62, 0.16, 0.56, armadura, 0, 0.4, 0);
    const pontas: [number, number, number][] = [
      [-0.28, 0.34, 0.1], [-0.19, 0.46, 0.16], [-0.09, 0.56, 0.2], [0, 0.66, 0.22],
      [0.09, 0.56, 0.2], [0.19, 0.46, 0.16], [0.28, 0.34, 0.1],
    ];
    for (const [px, alt, pz] of pontas) {
      caixa(cabeca, 0.11, alt, 0.11, preto, px, 0.46 + alt / 2, pz - 0.12, px * -0.55);
      caixa(cabeca, 0.07, 0.12, 0.07, roxo, px * 1.12, 0.5 + alt, pz - 0.12, px * -0.55);
    }
    caixa(cabeca, 0.12, 0.12, 0.06, roxo, 0, 0.4, 0.3, Math.PI / 4);

    // Braco direito (esquerda de quem olha) descendo com a FOICE
    // grande preta/roxa: cabo longo e lamina curva em degraus.
    const bracoFoice = new THREE.Group(); bracoFoice.position.set(-0.72, 2.2, 0); corpo.add(bracoFoice);
    caixa(bracoFoice, 0.26, 0.62, 0.28, armadura, -0.08, -0.3, 0, 0.14);
    caixa(bracoFoice, 0.22, 0.58, 0.24, preto, -0.16, -0.82, 0.04, 0.1);
    caixa(bracoFoice, 0.24, 0.2, 0.24, armaduraClara, -0.2, -1.14, 0.06);
    const foice = new THREE.Group(); foice.position.set(-0.2, -1.18, 0.1); bracoFoice.add(foice);
    caixa(foice, 0.09, 3.1, 0.09, preto, 0, 0.55, 0, 0.06);
    caixa(foice, 0.13, 0.3, 0.13, roxoEscuro, 0.02, -0.85, 0);
    caixa(foice, 0.16, 0.22, 0.16, roxoMedio, -0.08, 2.08, 0);
    // Lamina curva: degraus descendo pra fora, fio roxo brilhante.
    const lamina: [number, number, number, number][] = [
      [0.28, 2.22, 0.52, -0.35], [0.66, 2.14, 0.5, -0.62], [0.98, 1.94, 0.46, -0.92],
      [1.2, 1.64, 0.42, -1.22], [1.32, 1.3, 0.38, -1.5], [1.36, 0.96, 0.32, -1.75],
    ];
    for (const [lx, ly, tam, rz] of lamina) {
      caixa(foice, tam, 0.2, 0.07, armadura, lx, ly, 0, rz);
      caixa(foice, tam * 0.92, 0.09, 0.08, roxo, lx + 0.05, ly - 0.13, 0, rz);
    }
    caixa(foice, 0.12, 0.34, 0.08, roxo, 1.38, 0.68, 0, -1.95);

    // Braco esquerdo levantado segurando o ORBE roxo flutuante
    // com anel de energia (igual a foto).
    const bracoOrbe = new THREE.Group(); bracoOrbe.position.set(0.72, 2.2, 0); corpo.add(bracoOrbe);
    caixa(bracoOrbe, 0.26, 0.58, 0.28, armadura, 0.14, -0.26, 0.05, -0.4);
    caixa(bracoOrbe, 0.22, 0.52, 0.24, preto, 0.42, -0.52, 0.18, -1.15, -0.3);
    caixa(bracoOrbe, 0.26, 0.16, 0.26, armaduraClara, 0.62, -0.34, 0.34);
    for (let d = 0; d < 4; d++) {
      caixa(bracoOrbe, 0.06, 0.24, 0.06, preto, 0.52 + d * 0.07, -0.16, 0.4, -0.3 + d * 0.18, -0.5);
    }
    const orbe = new THREE.Group(); orbe.position.set(0.66, 0.08, 0.42); bracoOrbe.add(orbe);
    const orbeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), roxoMedio);
    orbe.add(orbeMesh);
    const orbeCentro = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), roxoClaro);
    orbe.add(orbeCentro);
    const anel = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.035, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.85 }),
    );
    anel.rotation.x = Math.PI / 2.4; orbe.add(anel);
    const anel2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.025, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.6 }),
    );
    anel2.rotation.x = Math.PI / 1.7; anel2.rotation.y = 0.6; orbe.add(anel2);

    // Aura roxa: particulas quadradas subindo em volta + brilho no chao.
    const particulas: { mesh: THREE.Mesh; fase: number; raio: number; altura: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), i % 3 === 0 ? roxoClaro : roxo);
      group.add(p);
      particulas.push({ mesh: p, fase: i * 0.83, raio: 0.8 + (i % 4) * 0.26, altura: 0.2 + (i % 7) * 0.45 });
    }
    const brilhoChao = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 26),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.32, depthWrite: false }),
    );
    brilhoChao.rotation.x = -Math.PI / 2; brilhoChao.position.y = 0.03; group.add(brilhoChao);
    const brilhoChao2 = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 26),
      new THREE.MeshBasicMaterial({ color: '#d8b4fe', transparent: true, opacity: 0.34, depthWrite: false }),
    );
    brilhoChao2.rotation.x = -Math.PI / 2; brilhoChao2.position.y = 0.045; group.add(brilhoChao2);
    const barreira = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 18, 14),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    );
    barreira.position.y = 1.7; barreira.scale.set(1, 1.4, 1); barreira.visible = false; group.add(barreira);
    const barreiraFio = new THREE.Mesh(
      new THREE.SphereGeometry(1.27, 12, 9),
      new THREE.MeshBasicMaterial({ color: '#e9d5ff', transparent: true, opacity: 0.35, wireframe: true, depthWrite: false }),
    );
    barreiraFio.position.copy(barreira.position); barreiraFio.scale.copy(barreira.scale); barreiraFio.visible = false; group.add(barreiraFio);

    let invisivel = false;
    return {
      group,
      kind,
      setBurning: () => {},
      setInvisivel: (on) => {
        invisivel = on;
        for (const m of materiaisCorpo) { m.transparent = on; m.opacity = on ? 0.1 : 1; m.depthWrite = !on; }
        for (const m of materiaisBrilho) { m.transparent = on; m.opacity = on ? 0.75 : 1; }
        (brilhoChao.material as THREE.MeshBasicMaterial).opacity = on ? 0.1 : 0.32;
        (brilhoChao2.material as THREE.MeshBasicMaterial).opacity = on ? 0.12 : 0.34;
      },
      setBarreira: (on) => { barreira.visible = on; barreiraFio.visible = on; },
      animate: (elapsed, walking, hitFlash, aim = 0) => {
        for (const m of materiaisCorpo) {
          m.emissive.setHex(hitFlash ? 0xef4444 : m === preto ? 0x150430 : m === armadura ? 0x2a0a4a : 0x3b1170);
          m.emissiveIntensity = hitFlash ? 0.9 : 0.6;
        }
        corpo.position.y = 0.14 + Math.sin(elapsed * 1.9) * 0.08;
        corpo.rotation.z = Math.sin(elapsed * 1.2) * 0.035;
        corpo.rotation.x = walking ? 0.1 : Math.sin(elapsed * 1.5) * 0.025;
        manto.rotation.y = Math.sin(elapsed * 1.6) * 0.05;
        cabeca.rotation.y = Math.sin(elapsed * 0.8) * 0.12;
        cabeca.rotation.x = aim > 0 ? 0.2 * aim : Math.sin(elapsed * 1.3) * 0.04;
        // Foice: repouso ao lado; atacando, levanta e corta.
        bracoFoice.rotation.x = Math.sin(elapsed * (walking ? 3.6 : 1.6)) * 0.12 - aim * 1.7;
        bracoFoice.rotation.z = 0.1 + aim * 0.45;
        foice.rotation.z = Math.sin(elapsed * 1.4) * 0.05 + aim * 0.6;
        // Orbe flutuando e pulsando na outra mao.
        bracoOrbe.rotation.x = -0.15 - aim * 0.9 + Math.sin(elapsed * 2.0) * 0.06;
        orbe.position.y = 0.08 + Math.sin(elapsed * 2.6) * 0.07;
        const pulsoOrbe = 1 + Math.sin(elapsed * 4.2) * 0.14 + aim * 0.35;
        orbe.scale.setScalar(pulsoOrbe);
        anel.rotation.z = elapsed * 2.4;
        anel2.rotation.z = -elapsed * 1.8;
        for (const p of particulas) {
          const a = elapsed * 1.0 + p.fase;
          p.mesh.position.set(Math.cos(a) * p.raio, p.altura + Math.sin(elapsed * 1.9 + p.fase * 2) * 0.18, Math.sin(a) * p.raio);
          p.mesh.rotation.set(elapsed + p.fase, elapsed * 1.3 + p.fase, 0);
          p.mesh.visible = !invisivel || p.fase % 2 < 1;
        }
        const pulso = 0.28 + Math.sin(elapsed * 3.2) * 0.08;
        if (!invisivel) {
          (brilhoChao.material as THREE.MeshBasicMaterial).opacity = pulso;
          (brilhoChao2.material as THREE.MeshBasicMaterial).opacity = pulso + 0.05;
        }
        if (barreira.visible) {
          barreira.rotation.y = elapsed * 1.6;
          barreiraFio.rotation.y = -elapsed * 2.2;
          const bp = 1 + Math.sin(elapsed * 6) * 0.035;
          barreira.scale.set(bp, 1.4 * bp, bp);
          barreiraFio.scale.set(bp, 1.4 * bp, bp);
        }
      },
    };
  }

  // SOMBRA invocada pelo VULTROX: versao pequena e fraca, magra,
  // de chifres roxos e garras, dissolvendo em pixels roxos.
  if (kind === 'sombra') {
    const grande = false;
    const preto = new THREE.MeshStandardMaterial({ color: '#0a0a12', roughness: 0.92, emissive: '#12041f', emissiveIntensity: 0.5 });
    const preto2 = new THREE.MeshStandardMaterial({ color: '#171221', roughness: 0.9, emissive: '#1e0533', emissiveIntensity: 0.55 });
    const roxo = new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#9333ea', emissiveIntensity: 1.9, roughness: 0.35 });
    const roxoClaro = new THREE.MeshBasicMaterial({ color: '#e9d5ff' });
    const roxoMedio = new THREE.MeshStandardMaterial({ color: '#7e22ce', emissive: '#7e22ce', emissiveIntensity: 1.35, roughness: 0.4 });
    const roxoEscuro = new THREE.MeshStandardMaterial({ color: '#3b0764', emissive: '#581c87', emissiveIntensity: 0.95, roughness: 0.5 });
    const garraMat = new THREE.MeshStandardMaterial({ color: '#050508', roughness: 0.55, emissive: '#2e1065', emissiveIntensity: 0.45 });
    const materiaisCorpo = [preto, preto2, garraMat];
    const materiaisBrilho = [roxo, roxoMedio, roxoEscuro];
    const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx;
      pai.add(m); return m;
    };
    const corpo = new THREE.Group(); group.add(corpo);
    // Parte de baixo dissolvendo: funil preto->roxo com pixels soltos.
    caixa(corpo, 0.52, 0.42, 0.36, preto, 0, 1.02, 0);
    caixa(corpo, 0.44, 0.36, 0.3, preto2, 0, 0.72, 0);
    caixa(corpo, 0.34, 0.32, 0.24, roxoEscuro, 0, 0.46, 0);
    caixa(corpo, 0.24, 0.26, 0.18, roxoMedio, 0, 0.24, 0);
    const pixels: THREE.Mesh[] = [];
    const pixelPos: [number, number, number][] = [
      [-0.3, 0.34, 0.1], [0.28, 0.28, -0.08], [-0.18, 0.12, -0.14], [0.16, 0.1, 0.16],
      [0, 0.05, 0], [-0.36, 0.55, -0.05], [0.38, 0.62, 0.06], [0.05, 0.16, -0.2],
    ];
    for (const [px, py, pz] of pixelPos) {
      pixels.push(caixa(corpo, 0.11, 0.11, 0.11, Math.abs(px) > 0.3 ? roxoEscuro : roxo, px, py, pz));
    }
    // Tronco magro e ombros.
    caixa(corpo, 0.56, 0.78, 0.34, preto, 0, 1.58, 0);
    caixa(corpo, 0.78, 0.2, 0.38, preto2, 0, 1.94, 0);
    // Marca roxa no peito: losango em cima + runa vertical.
    caixa(corpo, 0.17, 0.17, 0.05, roxo, 0, 1.82, 0.19, Math.PI / 4);
    caixa(corpo, 0.07, 0.07, 0.055, roxoClaro, 0, 1.82, 0.2, Math.PI / 4);
    caixa(corpo, 0.09, 0.42, 0.05, roxo, 0, 1.48, 0.19);
    caixa(corpo, 0.3, 0.08, 0.05, roxo, 0, 1.58, 0.19);
    caixa(corpo, 0.2, 0.07, 0.05, roxoMedio, 0, 1.3, 0.19);
    // Cabeca preta, olhos roxos retangulares acesos.
    const cabeca = new THREE.Group(); cabeca.position.set(0, 2.24, 0); corpo.add(cabeca);
    caixa(cabeca, 0.46, 0.5, 0.42, preto, 0, 0, 0);
    caixa(cabeca, 0.34, 0.18, 0.36, preto2, 0, -0.3, 0.02);
    for (const sx of [-1, 1]) {
      caixa(cabeca, 0.15, 0.09, 0.04, roxo, sx * 0.12, 0.04, 0.22);
      caixa(cabeca, 0.07, 0.045, 0.045, roxoClaro, sx * 0.12, 0.04, 0.225);
      // Chifre curvo em degraus, subindo e curvando pra dentro.
      const degraus: [number, number, number, number][] = [
        [0.3, 0.3, 0.15, -0.5], [0.42, 0.52, 0.13, -0.85], [0.46, 0.76, 0.11, -1.2],
        [0.4, 0.98, 0.09, -1.55], [0.28, 1.14, 0.07, -1.9],
      ];
      for (const [dx, dy, tam, rz] of degraus) {
        caixa(cabeca, tam, 0.3, tam, roxo, sx * dx, dy, -0.02, sx * rz * 0.42);
      }
    }
    // Bracos bem longos: preto no ombro, degrade roxo, garra enorme.
    const bracos: THREE.Group[] = [];
    const maos: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const braco = new THREE.Group(); braco.position.set(sx * 0.44, 1.92, 0); corpo.add(braco);
      caixa(braco, 0.2, 0.55, 0.22, preto, sx * 0.05, -0.26, 0, sx * 0.1);
      caixa(braco, 0.18, 0.5, 0.2, preto2, sx * 0.11, -0.72, 0, sx * 0.12);
      caixa(braco, 0.16, 0.45, 0.18, roxoEscuro, sx * 0.17, -1.12, 0, sx * 0.12);
      caixa(braco, 0.15, 0.42, 0.17, roxoMedio, sx * 0.22, -1.48, 0, sx * 0.1);
      caixa(braco, 0.14, 0.3, 0.16, roxo, sx * 0.26, -1.78, 0, sx * 0.08);
      const mao = new THREE.Group(); mao.position.set(sx * 0.3, -1.95, 0); braco.add(mao);
      caixa(mao, 0.3, 0.24, 0.16, garraMat, 0, -0.05, 0);
      // Quatro dedos longos curvados (dois degraus cada).
      for (let d = 0; d < 4; d++) {
        const dx = -0.13 + d * 0.087;
        caixa(mao, 0.055, 0.34, 0.06, garraMat, dx, -0.3, 0.02, dx * 1.4, 0.25);
        caixa(mao, 0.045, 0.3, 0.05, garraMat, dx * 1.25, -0.56, 0.1, dx * 1.8, 0.75);
      }
      // Polegar de garra por dentro.
      caixa(mao, 0.055, 0.3, 0.06, garraMat, -sx * 0.18, -0.24, 0.05, sx * 0.7, 0.4);
      bracos.push(braco); maos.push(mao);
    }
    // Particulas roxas quadradas flutuando em volta.
    const particulas: { mesh: THREE.Mesh; fase: number; raio: number; altura: number }[] = [];
    const nPart = grande ? 18 : 8;
    for (let i = 0; i < nPart; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.07, 0.07),
        i % 3 === 0 ? roxoClaro : roxo,
      );
      group.add(p);
      particulas.push({ mesh: p, fase: i * 0.83, raio: 0.65 + (i % 4) * 0.22, altura: 0.3 + (i % 6) * 0.42 });
    }
    // Brilho roxo no chao.
    const brilhoChao = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 24),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.3, depthWrite: false }),
    );
    brilhoChao.rotation.x = -Math.PI / 2; brilhoChao.position.y = 0.03;
    group.add(brilhoChao);
    const brilhoChao2 = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 24),
      new THREE.MeshBasicMaterial({ color: '#d8b4fe', transparent: true, opacity: 0.32, depthWrite: false }),
    );
    brilhoChao2.rotation.x = -Math.PI / 2; brilhoChao2.position.y = 0.045;
    group.add(brilhoChao2);
    // Barreira roxa (protecao sombria), escondida ate ativar.
    const barreira = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 18, 14),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    );
    barreira.position.y = 1.45; barreira.scale.set(1, 1.45, 1); barreira.visible = false;
    group.add(barreira);
    const barreiraFio = new THREE.Mesh(
      new THREE.SphereGeometry(1.07, 12, 9),
      new THREE.MeshBasicMaterial({ color: '#e9d5ff', transparent: true, opacity: 0.35, wireframe: true, depthWrite: false }),
    );
    barreiraFio.position.copy(barreira.position); barreiraFio.scale.copy(barreira.scale); barreiraFio.visible = false;
    group.add(barreiraFio);
    if (!grande) group.scale.setScalar(0.52);
    let invisivel = false;
    return {
      group,
      kind,
      setBurning: () => {},
      setInvisivel: (on) => {
        invisivel = on;
        for (const m of materiaisCorpo) { m.transparent = on; m.opacity = on ? 0.1 : 1; m.depthWrite = !on; }
        for (const m of materiaisBrilho) { m.transparent = on; m.opacity = on ? 0.75 : 1; }
        (brilhoChao.material as THREE.MeshBasicMaterial).opacity = on ? 0.1 : 0.3;
        (brilhoChao2.material as THREE.MeshBasicMaterial).opacity = on ? 0.12 : 0.32;
      },
      setBarreira: (on) => { barreira.visible = on; barreiraFio.visible = on; },
      animate: (elapsed, walking, hitFlash, aim = 0) => {
        for (const m of materiaisCorpo) {
          m.emissive.setHex(hitFlash ? 0xef4444 : m === preto ? 0x12041f : m === preto2 ? 0x1e0533 : 0x2e1065);
          m.emissiveIntensity = hitFlash ? 0.85 : 0.5;
        }
        // Flutuando: sobe e desce devagar, balancando.
        corpo.position.y = 0.16 + Math.sin(elapsed * 2.1) * 0.09;
        corpo.rotation.z = Math.sin(elapsed * 1.3) * 0.045;
        corpo.rotation.x = walking ? 0.13 : Math.sin(elapsed * 1.7) * 0.03;
        cabeca.rotation.y = Math.sin(elapsed * 0.9) * 0.14;
        cabeca.rotation.x = aim > 0 ? 0.22 * aim : Math.sin(elapsed * 1.4) * 0.05;
        // Bracos longos balancando; atacando (aim), levantam e rasgam.
        const balanco = Math.sin(elapsed * (walking ? 4.6 : 1.8)) * (walking ? 0.34 : 0.1);
        bracos[0].rotation.x = balanco - aim * 1.5;
        bracos[1].rotation.x = -balanco - aim * 1.5;
        bracos[0].rotation.z = 0.16 + aim * 0.35;
        bracos[1].rotation.z = -0.16 - aim * 0.35;
        maos[0].rotation.x = -0.25 - aim * 0.7 + Math.sin(elapsed * 3.1) * 0.08;
        maos[1].rotation.x = -0.25 - aim * 0.7 + Math.cos(elapsed * 3.1) * 0.08;
        // Pixels da dissolucao tremulando.
        for (let i = 0; i < pixels.length; i++) {
          const s = 0.8 + Math.abs(Math.sin(elapsed * 3.4 + i * 1.3)) * 0.55;
          pixels[i].scale.setScalar(s);
          pixels[i].rotation.y = elapsed * (0.8 + i * 0.12);
        }
        for (const p of particulas) {
          const a = elapsed * 0.9 + p.fase;
          p.mesh.position.set(Math.cos(a) * p.raio, p.altura + Math.sin(elapsed * 1.8 + p.fase * 2) * 0.16, Math.sin(a) * p.raio);
          p.mesh.rotation.set(elapsed + p.fase, elapsed * 1.3 + p.fase, 0);
          p.mesh.visible = !invisivel || p.fase % 2 < 1;
        }
        const pulso = 0.26 + Math.sin(elapsed * 3.2) * 0.07;
        if (!invisivel) {
          (brilhoChao.material as THREE.MeshBasicMaterial).opacity = pulso;
          (brilhoChao2.material as THREE.MeshBasicMaterial).opacity = pulso + 0.05;
        }
        if (barreira.visible) {
          barreira.rotation.y = elapsed * 1.6;
          barreiraFio.rotation.y = -elapsed * 2.2;
          const bp = 1 + Math.sin(elapsed * 6) * 0.035;
          barreira.scale.set(bp, 1.45 * bp, bp);
          barreiraFio.scale.set(bp, 1.45 * bp, bp);
        }
      },
    };
  }


  // CAPITÃO FANTASMA do Navio Pirata (pedido do Gilberto): pirata
  // translúcido ciano/esverdeado flutuando, chapéu pirata preto com
  // caveira branca, casaco escuro, espada brilhante na mão e rabo
  // de fantasma dissolvendo em vez de pernas.

  // MUMIA e FARAO SUPREMO (imagem do Gilberto 16/12): faixa bege
  // enrolada, ouro e azul egipcio, olho vermelho aceso. A mumia e
  // o guardiao da piramide; o Farao e a versao maior, com nemes
  // listrado, barba postica, cajado dourado e capa azul.
  if (kind === 'mumia' || kind === 'farao') {
    const farao = kind === 'farao';
    const faixa = new THREE.MeshStandardMaterial({ color: '#d9c49a', roughness: 0.95 });
    const faixaEscura = new THREE.MeshStandardMaterial({ color: '#b89a6b', roughness: 0.95 });
    const faixaClara = new THREE.MeshStandardMaterial({ color: '#efe0bd', roughness: 0.9 });
    const ouro = new THREE.MeshStandardMaterial({ color: '#f5b921', emissive: '#92600a', emissiveIntensity: 0.65, roughness: 0.3 });
    const azul = new THREE.MeshStandardMaterial({ color: '#1d4ed8', emissive: '#172554', emissiveIntensity: 0.5, roughness: 0.45 });
    const olho = new THREE.MeshStandardMaterial({ color: '#ff1744', emissive: '#ff1744', emissiveIntensity: 2.4, roughness: 0.2 });
    const roxo = new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#7e22ce', emissiveIntensity: 1.6, roughness: 0.3 });
    flashMaterials.push(faixa, faixaEscura, ouro);
    const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx;
      pai.add(m); return m;
    };
    const corpo = new THREE.Group(); group.add(corpo);
    if (farao) group.scale.setScalar(1.45);
    // Pernas enroladas em faixas alternadas + pes grandes.
    const pernas: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const perna = new THREE.Group(); perna.position.set(sx * 0.17, 0.92, 0); corpo.add(perna);
      for (let i = 0; i < 4; i++) {
        caixa(perna, 0.3, 0.24, 0.34, i % 2 ? faixaEscura : faixa, 0, -0.13 - i * 0.23, 0, sx * 0.04);
      }
      caixa(perna, 0.34, 0.16, 0.5, faixaClara, 0, -0.98, 0.08);
      caixa(perna, 0.36, 0.08, 0.52, ouro, 0, -1.08, 0.08);
      pernas.push(perna);
    }
    // Saia egipcia azul/ouro com ankh dourado na frente.
    caixa(corpo, 0.72, 0.5, 0.46, azul, 0, 1.08, 0);
    caixa(corpo, 0.76, 0.12, 0.5, ouro, 0, 1.32, 0);
    caixa(corpo, 0.34, 0.44, 0.06, azul, 0, 1.02, 0.25);
    caixa(corpo, 0.07, 0.3, 0.07, ouro, 0, 1.0, 0.29);
    caixa(corpo, 0.2, 0.06, 0.07, ouro, 0, 1.06, 0.29);
    caixa(corpo, 0.11, 0.13, 0.07, ouro, 0, 1.22, 0.29);
    // Tronco de faixas com colar largo ouro/azul.
    for (let i = 0; i < 3; i++) {
      caixa(corpo, 0.66 - i * 0.04, 0.26, 0.42, i % 2 ? faixaEscura : faixa, 0, 1.5 + i * 0.25, 0, i % 2 ? 0.05 : -0.05);
    }
    caixa(corpo, 0.86, 0.18, 0.52, ouro, 0, 2.2, 0);
    caixa(corpo, 0.78, 0.16, 0.48, azul, 0, 2.08, 0);
    caixa(corpo, 0.7, 0.14, 0.44, ouro, 0, 1.97, 0);
    for (let i = -2; i <= 2; i++) caixa(corpo, 0.12, 0.2, 0.05, i % 2 ? azul : ouro, i * 0.17, 1.86, 0.24);
    if (farao) {
      // Capa azul atras + cristal roxo da maldicao no peito.
      caixa(corpo, 0.8, 1.5, 0.08, azul, 0, 1.55, -0.3, 0, 0.08);
      caixa(corpo, 0.18, 0.24, 0.08, roxo, 0, 1.78, 0.26, Math.PI / 4);
    }
    // Cabeca enrolada, olhos vermelhos acesos, faixa ouro/azul.
    const cabeca = new THREE.Group(); cabeca.position.set(0, 2.58, 0); corpo.add(cabeca);
    caixa(cabeca, 0.52, 0.56, 0.5, faixa, 0, 0, 0);
    caixa(cabeca, 0.54, 0.14, 0.52, faixaEscura, 0, -0.18, 0);
    caixa(cabeca, 0.54, 0.12, 0.52, faixaClara, 0, 0.16, 0);
    for (const sx of [-1, 1]) {
      caixa(cabeca, 0.15, 0.1, 0.05, olho, sx * 0.13, 0.02, 0.26);
      caixa(cabeca, 0.17, 0.05, 0.05, azul, sx * 0.13, 0.13, 0.26);
    }
    caixa(cabeca, 0.2, 0.07, 0.05, faixaEscura, 0, -0.14, 0.26);
    if (farao) {
      // Nemes listrado ouro/azul caindo dos lados + cobra dourada.
      for (let i = 0; i < 5; i++) {
        caixa(cabeca, 0.6, 0.13, 0.58, i % 2 ? azul : ouro, 0, 0.34 + i * 0.02, -0.02 - i * 0.015);
      }
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          caixa(cabeca, 0.16, 0.22, 0.5, i % 2 ? ouro : azul, sx * (0.34 + i * 0.02), 0.12 - i * 0.24, -0.04);
        }
      }
      caixa(cabeca, 0.1, 0.22, 0.08, ouro, 0, 0.48, 0.24);
      caixa(cabeca, 0.16, 0.1, 0.08, ouro, 0, 0.62, 0.24);
      caixa(cabeca, 0.12, 0.34, 0.1, azul, 0, -0.44, 0.2);
      caixa(cabeca, 0.14, 0.1, 0.12, ouro, 0, -0.64, 0.2);
    } else {
      for (let i = -2; i <= 2; i++) caixa(cabeca, 0.12, 0.16, 0.54, i % 2 ? azul : ouro, i * 0.13, 0.32, 0);
      caixa(cabeca, 0.12, 0.3, 0.06, faixaClara, -0.3, -0.3, 0.1, 0.25);
      caixa(cabeca, 0.1, 0.24, 0.06, faixa, 0.31, -0.28, -0.06, -0.3);
    }
    // Bracos grossos enrolados, bracelete ouro/azul, mao grande.
    const bracos: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const braco = new THREE.Group(); braco.position.set(sx * 0.44, 2.14, 0); corpo.add(braco);
      caixa(braco, 0.3, 0.5, 0.34, faixa, sx * 0.06, -0.26, 0, sx * 0.1);
      caixa(braco, 0.32, 0.16, 0.36, ouro, sx * 0.1, -0.56, 0, sx * 0.1);
      caixa(braco, 0.28, 0.44, 0.32, faixaEscura, sx * 0.13, -0.86, 0.02, sx * 0.08);
      caixa(braco, 0.3, 0.14, 0.34, azul, sx * 0.16, -1.12, 0.03, sx * 0.08);
      const mao = new THREE.Group(); mao.position.set(sx * 0.18, -1.3, 0.06); braco.add(mao);
      caixa(mao, 0.36, 0.3, 0.18, faixaClara, 0, 0, 0);
      for (let d = 0; d < 4; d++) {
        caixa(mao, 0.07, 0.26, 0.07, faixa, -0.13 + d * 0.09, -0.26, 0.03, (-0.13 + d * 0.09) * 1.2, 0.3);
      }
      bracos.push(braco);
    }
    let cajado: THREE.Group | null = null;
    if (farao) {
      cajado = new THREE.Group(); cajado.position.set(0.72, 1.15, 0.18); corpo.add(cajado);
      caixa(cajado, 0.08, 2.3, 0.08, ouro, 0, 0.35, 0);
      caixa(cajado, 0.3, 0.34, 0.1, roxo, 0, 1.68, 0, Math.PI / 4);
      caixa(cajado, 0.36, 0.08, 0.1, ouro, 0, 1.42, 0);
      caixa(cajado, 0.08, 0.3, 0.08, azul, 0, -0.85, 0);
    }
    // Poeira roxa da maldicao flutuando + brilho no chao.
    const poeira: THREE.Mesh[] = [];
    for (let i = 0; i < (farao ? 16 : 9); i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08),
        new THREE.MeshBasicMaterial({ color: i % 3 ? '#a855f7' : '#facc15', transparent: true, opacity: 0.75 }));
      group.add(p); poeira.push(p);
    }
    const brilho = new THREE.Mesh(
      new THREE.CircleGeometry(farao ? 1.15 : 0.8, 24),
      new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.24, depthWrite: false }),
    );
    brilho.rotation.x = -Math.PI / 2; brilho.position.y = 0.03;
    group.add(brilho);
    return {
      group,
      kind,
      setBurning: () => {},
      animate: (elapsed, walking, hitFlash, aim = 0) => {
        faixa.emissive.setHex(hitFlash ? 0xef4444 : 0x000000);
        faixa.emissiveIntensity = hitFlash ? 0.55 : 0;
        olho.emissiveIntensity = 2.1 + Math.sin(elapsed * 5) * 0.7;
        const passo = Math.sin(elapsed * (walking ? 5.2 : 1.6));
        corpo.position.y = Math.abs(Math.sin(elapsed * (walking ? 5.2 : 1.6))) * (walking ? 0.07 : 0.02);
        corpo.rotation.z = passo * (walking ? 0.07 : 0.015);
        corpo.rotation.x = walking ? 0.12 : Math.sin(elapsed * 1.4) * 0.02;
        cabeca.rotation.y = Math.sin(elapsed * 0.9) * 0.14;
        cabeca.rotation.z = Math.sin(elapsed * 1.3) * 0.05;
        pernas[0].rotation.x = passo * (walking ? 0.55 : 0.03);
        pernas[1].rotation.x = -passo * (walking ? 0.55 : 0.03);
        // Bracos pra frente igual mumia, levantando no ataque (aim).
        bracos[0].rotation.x = -0.85 - aim * 1.1 + passo * (walking ? 0.18 : 0.04);
        bracos[1].rotation.x = -0.85 - aim * 1.35 - passo * (walking ? 0.18 : 0.04);
        if (cajado) cajado.rotation.x = -aim * 0.9 + Math.sin(elapsed * 2) * 0.06;
        poeira.forEach((p, i) => {
          const a = elapsed * 1.1 + i * 0.72;
          p.position.set(Math.cos(a) * 0.75, 0.35 + (i % 6) * 0.42 + Math.sin(elapsed * 2 + i) * 0.09, Math.sin(a) * 0.75);
          p.rotation.set(elapsed + i, elapsed * 1.3 + i, 0);
        });
        (brilho.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(elapsed * 3.2) * 0.07;
      },
    };
  }

  if (kind === 'capitao') {
    const fantasma = new THREE.MeshStandardMaterial({
      color: '#a5f3fc', transparent: true, opacity: 0.72,
      emissive: '#0891b2', emissiveIntensity: 0.55, roughness: 0.4, depthWrite: false,
    });
    const casaco = new THREE.MeshStandardMaterial({
      color: '#164e63', transparent: true, opacity: 0.82,
      emissive: '#0e7490', emissiveIntensity: 0.4, roughness: 0.7, depthWrite: false,
    });
    const preto = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const branco = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
    const ouro = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#a16207', emissiveIntensity: 0.7, roughness: 0.3 });
    const lamina = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 1.1, roughness: 0.25 });
    flashMaterials.push(fantasma, casaco);
    const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material, x: number, y: number, z: number, rz = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx;
      pai.add(m); return m;
    };
    const corpo = new THREE.Group(); group.add(corpo);
    // Rabo de fantasma dissolvendo.
    caixa(corpo, 0.5, 0.4, 0.34, casaco, 0, 0.95, 0);
    caixa(corpo, 0.4, 0.34, 0.28, fantasma, 0, 0.62, 0);
    caixa(corpo, 0.28, 0.3, 0.2, fantasma, 0, 0.34, 0);
    caixa(corpo, 0.16, 0.24, 0.13, fantasma, 0, 0.12, 0);
    // Casaco com fivela de ouro e faixa vermelha.
    caixa(corpo, 0.62, 0.72, 0.38, casaco, 0, 1.5, 0);
    caixa(corpo, 0.66, 0.16, 0.42, preto, 0, 1.22, 0);
    caixa(corpo, 0.18, 0.12, 0.05, ouro, 0, 1.22, 0.22);
    caixa(corpo, 0.64, 0.14, 0.4, new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.7 }), 0, 1.78, 0);
    // Cabeça fantasma, olhos ciano acesos, barba.
    const cabeca = new THREE.Group(); cabeca.position.set(0, 2.12, 0); corpo.add(cabeca);
    caixa(cabeca, 0.46, 0.48, 0.42, fantasma, 0, 0, 0);
    caixa(cabeca, 0.4, 0.22, 0.1, casaco, 0, -0.3, 0.18);
    for (const sx of [-1, 1]) {
      caixa(cabeca, 0.09, 0.09, 0.04, branco, sx * 0.11, 0.05, 0.22);
    }
    // Chapéu pirata: aba larga, copa e caveira branca na frente.
    caixa(cabeca, 0.86, 0.09, 0.72, preto, 0, 0.28, 0);
    caixa(cabeca, 0.52, 0.3, 0.48, preto, 0, 0.45, 0);
    caixa(cabeca, 0.2, 0.18, 0.05, branco, 0, 0.45, 0.26);
    caixa(cabeca, 0.05, 0.05, 0.055, preto, -0.05, 0.47, 0.27);
    caixa(cabeca, 0.05, 0.05, 0.055, preto, 0.05, 0.47, 0.27);
    // Braços: um com espada brilhante, outro com gancho de ouro.
    const bracos: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const braco = new THREE.Group(); braco.position.set(sx * 0.4, 1.78, 0); corpo.add(braco);
      caixa(braco, 0.19, 0.62, 0.21, casaco, sx * 0.05, -0.3, 0, sx * 0.12);
      caixa(braco, 0.17, 0.2, 0.19, fantasma, sx * 0.1, -0.68, 0);
      bracos.push(braco);
    }
    const espada = new THREE.Group(); espada.position.set(0.5, 1.02, 0.08); corpo.add(espada);
    caixa(espada, 0.07, 0.95, 0.03, lamina, 0, 0.55, 0);
    caixa(espada, 0.3, 0.07, 0.07, ouro, 0, 0.06, 0);
    caixa(espada, 0.07, 0.22, 0.07, preto, 0, -0.08, 0);
    caixa(corpo, 0.07, 0.3, 0.07, ouro, -0.52, 0.92, 0.08, 0.5);
    // Brilho ciano no chão + partículas de névoa.
    const brilho = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 24),
      new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.28, depthWrite: false }),
    );
    brilho.rotation.x = -Math.PI / 2; brilho.position.y = 0.03;
    group.add(brilho);
    const nevoa: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09),
        new THREE.MeshBasicMaterial({ color: '#a5f3fc', transparent: true, opacity: 0.65 }));
      group.add(p); nevoa.push(p);
    }
    return {
      group,
      kind,
      setBurning: () => {},
      animate: (elapsed, walking, hitFlash, aim = 0) => {
        fantasma.emissive.setHex(hitFlash ? 0xef4444 : 0x0891b2);
        casaco.emissive.setHex(hitFlash ? 0xef4444 : 0x0e7490);
        corpo.position.y = 0.22 + Math.sin(elapsed * 2.3) * 0.1;
        corpo.rotation.z = Math.sin(elapsed * 1.5) * 0.05;
        corpo.rotation.x = walking ? 0.14 : Math.sin(elapsed * 1.9) * 0.03;
        cabeca.rotation.y = Math.sin(elapsed * 0.8) * 0.16;
        const balanco = Math.sin(elapsed * (walking ? 4.4 : 1.7)) * (walking ? 0.32 : 0.09);
        bracos[0].rotation.x = balanco;
        bracos[1].rotation.x = -balanco - aim * 1.6;
        espada.rotation.x = -0.3 - aim * 1.9 + Math.sin(elapsed * 2.6) * 0.08;
        espada.position.y = 1.02 + Math.sin(elapsed * 2.3) * 0.1;
        nevoa.forEach((p, i) => {
          const a = elapsed * 0.9 + i * 0.63;
          p.position.set(Math.cos(a) * 0.62, 0.25 + (i % 5) * 0.38 + Math.sin(elapsed * 1.7 + i) * 0.1, Math.sin(a) * 0.62);
          p.rotation.set(elapsed + i, elapsed * 1.2 + i, 0);
        });
        (brilho.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(elapsed * 3) * 0.06;
      },
    };
  }

  if (kind === 'spider') {
    const bodyMat = new THREE.MeshLambertMaterial({ color: '#1e1b24'});
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.9, roughness: 0.3 });
    flashMaterials.push(bodyMat);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.42), bodyMat);
    head.position.set(0, 0.34, 0.34);
    const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.38), bodyMat);
    thorax.position.set(0, 0.34, 0);
    const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 0.68), bodyMat);
    abdomen.position.set(0, 0.42, -0.5);
    abdomen.castShadow = true;

    for (const ex of [-0.12, 0.12]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.04), eyeMat);
      eye.position.set(ex, 0.38, 0.55);
      const eyeSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), eyeMat);
      eyeSide.position.set(ex * 1.7, 0.35, 0.52);
      group.add(eye, eyeSide);
    }

    const legs: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const idx = i % 4;
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.22, 0.32, 0.22 - idx * 0.18);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.09), bodyMat);
      leg.position.set(side * 0.31, -0.1, 0);
      leg.rotation.z = side * -0.45;
      pivot.add(leg);
      legs.push(pivot);
      group.add(pivot);
    }

    // Presinhas brancas, marca vermelha no abdômen e brilho nos olhos.
    for (const fx of [-0.1, 0.1]) caixaBonita(group, [0.06, 0.16, 0.06], '#f8fafc', [fx, 0.18, 0.54], [0.3, 0, 0]);
    caixaBonita(group, [0.2, 0.05, 0.34], '#dc2626', [0, 0.66, -0.5]);
    caixaBonita(group, [0.34, 0.05, 0.12], '#991b1b', [0, 0.66, -0.5]);
    for (const ex of [-0.12, 0.12]) caixaBonita(group, [0.03, 0.03, 0.03], '#ffffff', [ex + 0.02, 0.41, 0.58]);

    group.add(head, thorax, abdomen);
    return {
      group,
      kind,
      animate: (elapsed, walking, hitFlash) => {
        bodyMat.emissive.setHex(hitFlash ? 0xef4444 : 0x000000);
        bodyMat.emissiveIntensity = hitFlash ? 0.65 : 0;
        for (let i = 0; i < legs.length; i++) {
          const phase = elapsed * (walking ? 16 : 4) + i * 1.1;
          legs[i].rotation.y = Math.sin(phase) * (walking ? 0.38 : 0.06);
        }
      },
      setBurning: () => {},
    };
  }

  // Boitatá e Rei Boitatá: a cobra-de-fogo da lenda brasileira —
  // serpente gigante de corpo preto comprido serpenteando, olhos de
  // fogo como dois faróis, língua bifurcada e chamas amarelas,
  // laranja e azuladas pelo corpo. Nada de humanoide/zumbi: sem
  // braços, sem pernas, sem tronco em pé. O Rei é a mesma serpente
  // (a escala maior vem do motor) com coroa dourada e fogo
  // vermelho/dourado mais forte. Modelo próprio, inspirado na lenda.
  if (kind === 'boss' || kind === 'finalboss') {
    const rei = kind === 'finalboss';
    const corpoMat = new THREE.MeshStandardMaterial({
      color: rei ? '#2b140e' : '#261b10',
      roughness: 0.62,
      emissive: rei ? '#450a0a' : '#1c0a00',
      emissiveIntensity: 0.85,
    });
    const barrigaMat = new THREE.MeshStandardMaterial({
      color: rei ? '#991b1b' : '#57534e',
      roughness: 0.8,
      emissive: rei ? '#991b1b' : '#292524',
      emissiveIntensity: 0.55,
    });
    const brasaMat = new THREE.MeshStandardMaterial({
      color: rei ? '#f59e0b' : '#fb923c',
      emissive: rei ? '#dc2626' : '#ea580c',
      emissiveIntensity: 1.6,
      roughness: 0.4,
    });
    const brasaAzulMat = new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#0284c7',
      emissiveIntensity: 1.5,
      roughness: 0.4,
    });
    flashMaterials.push(corpoMat, barrigaMat);

    // Corpo comprido em segmentos que vão afinando até a cauda.
    // A cabeça fica perto do centro (o motor mira/ataca pelo centro)
    // e o corpo ondula para trás, em -Z.
    interface Segmento { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; i: number }
    const segmentos: Segmento[] = [];
    const N_SEG = 13;
    for (let i = 0; i < N_SEG; i++) {
      const t = i / (N_SEG - 1);
      const raio = 0.3 * (1 - t * 0.72);
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(raio * 0.92, raio, 0.3, 8),
        corpoMat,
      );
      seg.rotation.x = Math.PI / 2;
      const baseZ = 0.1 - i * 0.235;
      const baseY = raio * 0.88;
      seg.position.set(0, baseY, baseZ);
      seg.castShadow = true;
      group.add(seg);
      segmentos.push({ mesh: seg, baseX: 0, baseY, baseZ, i });
      // Escama de brasa no topo, alternando fogo laranja e azulado
      // (o fogo-fátuo da lenda), mais forte no Rei.
      if (i % 2 === 0 && i < N_SEG - 1) {
        const brasa = new THREE.Mesh(
          new THREE.BoxGeometry(raio * 1.05, 0.06, 0.19),
          rei || i % 4 === 0 ? brasaMat : brasaAzulMat,
        );
        brasa.position.set(0, baseY + raio * 0.92, baseZ);
        group.add(brasa);
        segmentos.push({ mesh: brasa, baseX: 0, baseY: brasa.position.y, baseZ, i });
      }
      // Barriga mais clara embaixo dos segmentos grossos.
      if (i < 6) {
        const barriga = new THREE.Mesh(
          new THREE.BoxGeometry(raio * 1.15, 0.05, 0.24),
          barrigaMat,
        );
        barriga.position.set(0, Math.max(0.035, baseY - raio * 0.82), baseZ);
        group.add(barriga);
        segmentos.push({ mesh: barriga, baseX: 0, baseY: barriga.position.y, baseZ, i });
      }
    }

    // Pescoço erguido em curva, igual cobra pronta para dar o bote.
    const pescoco = new THREE.Group();
    group.add(pescoco);
    const curvaPescoco: Array<[number, number, number, number]> = [
      // [y, z, raio, inclinação]
      [0.34, 0.24, 0.27, -0.5],
      [0.58, 0.34, 0.25, -0.32],
      [0.82, 0.42, 0.23, -0.16],
      [1.04, 0.48, 0.21, -0.05],
    ];
    for (const [y, z, raio, inclinacao] of curvaPescoco) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.94, raio, 0.34, 8), corpoMat);
      seg.position.set(0, y, z);
      seg.rotation.x = inclinacao;
      seg.castShadow = true;
      pescoco.add(seg);
      const brasa = new THREE.Mesh(new THREE.BoxGeometry(raio * 0.8, 0.16, 0.045), brasaMat);
      brasa.position.set(0, y + 0.05, z - raio * 0.95);
      pescoco.add(brasa);
      // Placa de brasa na frente do pescoço, visível de frente.
      const placa = new THREE.Mesh(new THREE.BoxGeometry(raio * 0.95, 0.13, 0.04), brasaMat);
      placa.position.set(0, y - 0.04, z + raio * 0.92);
      pescoco.add(placa);
    }

    // Cabeça de serpente: focinho, mandíbula aberta, presas, olhos
    // de fogo como dois faróis e língua bifurcada.
    const cabeca = new THREE.Group();
    cabeca.position.set(0, 1.24, 0.55);
    group.add(cabeca);
    const cranio = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.58), corpoMat);
    cranio.castShadow = true;
    cabeca.add(cranio);
    const focinho = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.36), corpoMat);
    focinho.position.set(0, -0.05, 0.42);
    focinho.castShadow = true;
    cabeca.add(focinho);
    const mandibula = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.44), barrigaMat);
    mandibula.position.set(0, -0.2, 0.3);
    mandibula.rotation.x = 0.22;
    cabeca.add(mandibula);
    const bocaMat = new THREE.MeshStandardMaterial({
      color: '#7f1d1d', emissive: '#dc2626', emissiveIntensity: 0.9, roughness: 0.5,
    });
    const boca = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.4), bocaMat);
    boca.position.set(0, -0.145, 0.34);
    cabeca.add(boca);
    const presaMat = new THREE.MeshLambertMaterial({ color: '#fefce8'});
    for (const sx of [-1, 1]) {
      const presa = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.17, 6), presaMat);
      presa.position.set(sx * 0.11, -0.19, 0.52);
      presa.rotation.x = Math.PI;
      cabeca.add(presa);
      const presaBaixo = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 6), presaMat);
      presaBaixo.position.set(sx * 0.09, -0.13, 0.48);
      cabeca.add(presaBaixo);
    }
    // Olhos de fogo: núcleo amarelo brilhando + halo de chama.
    const olhoMat = new THREE.MeshStandardMaterial({
      color: '#fef08a', emissive: '#facc15', emissiveIntensity: 2.6, roughness: 0.2,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: rei ? '#f97316' : '#fb923c', transparent: true, opacity: 0.34, depthWrite: false,
    });
    for (const sx of [-1, 1]) {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), olhoMat);
      olho.position.set(sx * 0.16, 0.07, 0.3);
      cabeca.add(olho);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), haloMat);
      halo.position.copy(olho.position);
      cabeca.add(halo);
      // Sobrancelha de escama sobre o olho, ar de guardião bravo.
      caixaBonita(cabeca, [0.18, 0.05, 0.12], rei ? '#450a0a' : '#292524',
        [sx * 0.16, 0.19, 0.26], [0, 0, sx * -0.3]);
    }
    // Língua bifurcada vermelha, saindo e entrando no animate.
    const lingua = new THREE.Group();
    lingua.position.set(0, -0.12, 0.58);
    const linguaMat = new THREE.MeshStandardMaterial({
      color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.7, roughness: 0.45,
    });
    const linguaBase = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 0.24), linguaMat);
    linguaBase.position.z = 0.12;
    lingua.add(linguaBase);
    for (const sx of [-1, 1]) {
      const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.16), linguaMat);
      ponta.position.set(sx * 0.045, 0, 0.3);
      ponta.rotation.y = sx * 0.38;
      lingua.add(ponta);
    }
    cabeca.add(lingua);

    if (rei) {
      // Coroa dourada do Rei Boitatá, com gema vermelha na frente.
      const ouroMat = new THREE.MeshStandardMaterial({
        color: '#facc15', roughness: 0.22, metalness: 0.85,
        emissive: '#92400e', emissiveIntensity: 0.35,
      });
      const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.13, 8), ouroMat);
      faixa.position.set(0, 0.24, -0.02);
      cabeca.add(faixa);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const espinho = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 4), ouroMat);
        espinho.position.set(Math.sin(a) * 0.24, 0.4, Math.cos(a) * 0.24 - 0.02);
        cabeca.add(espinho);
      }
      caixaBonita(cabeca, [0.1, 0.1, 0.05], '#dc2626', [0, 0.24, 0.27]);
    }

    // Chamas pelo corpo: cones de fogo amarelo/laranja e azulado
    // tremulando no topo dos segmentos, no pescoço e na cauda.
    const chamaLaranja = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.82, depthWrite: false });
    const chamaAmarela = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.9, depthWrite: false });
    const chamaAzul = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.75, depthWrite: false });
    const chamas: Array<{ mesh: THREE.Mesh; baseY: number; i: number; fase: number }> = [];
    const porChama = (x: number, y: number, z: number, tamanho: number, i: number, fase: number) => {
      const mat = rei
        ? (fase % 2 === 0 ? chamaLaranja : chamaAmarela)
        : (fase % 3 === 2 ? chamaAzul : fase % 2 === 0 ? chamaLaranja : chamaAmarela);
      const chama = new THREE.Mesh(new THREE.ConeGeometry(0.14 * tamanho, 0.56 * tamanho, 6), mat);
      chama.position.set(x, y, z);
      group.add(chama);
      chamas.push({ mesh: chama, baseY: y, i, fase });
    };
    for (let i = 0; i < N_SEG; i += 2) {
      const t = i / (N_SEG - 1);
      const raio = 0.3 * (1 - t * 0.72);
      porChama(0, raio * 1.75 + 0.12, 0.1 - i * 0.235, (rei ? 1.25 : 1) * (1 - t * 0.45), i, i);
    }
    porChama(0, 1.02, 0.18, rei ? 1.3 : 1.05, -1, 1);
    porChama(0, 1.32, 0.3, rei ? 1.15 : 0.9, -1, 2);
    porChama(-0.26, 0.92, 0.24, rei ? 1.1 : 0.9, -1, 4);
    porChama(0.26, 0.92, 0.24, rei ? 1.1 : 0.9, -1, 5);
    porChama(0, 1.58, 0.38, rei ? 1.2 : 0.95, -1, 6);
    // Ponta da cauda pegando fogo, marca da cobra-de-fogo.
    porChama(0, 0.34, 0.1 - (N_SEG - 1) * 0.235 - 0.12, rei ? 1.5 : 1.2, N_SEG - 1, 3);

    // Partículas de fogo subindo ao redor do corpo (baratas: 16).
    const particulas: Array<{ mesh: THREE.Mesh; fase: number; raio: number; z: number }> = [];
    for (let i = 0; i < 16; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.045, 0.045),
        i % 4 === 3 && !rei ? chamaAzul : i % 2 === 0 ? chamaAmarela : chamaLaranja,
      );
      group.add(p);
      particulas.push({ mesh: p, fase: i * 0.618, raio: 0.34 + (i % 5) * 0.07, z: 0.3 - (i % 9) * 0.34 });
    }

    return {
      group,
      kind,
      // Ele já é fogo: setBurning não muda nada (boss imune a lava).
      setBurning: () => {},
      animate: (elapsed, walking, hitFlash) => {
        for (const m of flashMaterials) {
          if (hitFlash) {
            m.emissive.setHex(0xef4444);
            m.emissiveIntensity = 0.85;
          } else if (m === corpoMat) {
            m.emissive.set(rei ? '#450a0a' : '#1c0a00');
            m.emissiveIntensity = 0.85;
          } else {
            m.emissive.set(rei ? '#991b1b' : '#292524');
            m.emissiveIntensity = 0.55;
          }
        }
        // Serpenteando: onda andando pelo corpo, mais rápida e
        // larga perseguindo; parado, ondula devagar respirando.
        const velocidade = walking ? 7.5 : 2.4;
        const amplitude = walking ? 0.17 : 0.07;
        for (const s of segmentos) {
          const onda = Math.sin(elapsed * velocidade - s.i * 0.62);
          const forca = 0.25 + (s.i / (N_SEG - 1)) * 0.95;
          s.mesh.position.x = s.baseX + onda * amplitude * forca;
          s.mesh.rotation.y = Math.cos(elapsed * velocidade - s.i * 0.62) * amplitude * 1.5 * forca;
        }
        for (const c of chamas) {
          if (c.i >= 0) {
            const onda = Math.sin(elapsed * velocidade - c.i * 0.62);
            const forca = 0.25 + (c.i / (N_SEG - 1)) * 0.95;
            c.mesh.position.x = onda * amplitude * forca;
          }
          const tremor = 0.78 + Math.abs(Math.sin(elapsed * 11 + c.fase * 1.9)) * 0.55;
          c.mesh.scale.set(1, tremor, 1);
          c.mesh.rotation.z = Math.sin(elapsed * 6 + c.fase * 2.3) * 0.18;
        }
        // Cabeça balançando de um lado para o outro, mirando o alvo;
        // perseguindo, abaixa um pouco pronta para o bote.
        cabeca.position.x = Math.sin(elapsed * (walking ? 3.6 : 1.7)) * (walking ? 0.09 : 0.05);
        cabeca.position.y = 1.24 + Math.sin(elapsed * (walking ? 7.5 : 2.4)) * 0.035 - (walking ? 0.07 : 0);
        cabeca.rotation.y = Math.sin(elapsed * (walking ? 3.6 : 1.7)) * 0.16;
        cabeca.rotation.x = walking ? 0.14 + Math.sin(elapsed * 7.5) * 0.05 : Math.sin(elapsed * 1.9) * 0.04;
        pescoco.rotation.z = Math.sin(elapsed * (walking ? 3.6 : 1.7)) * 0.045;
        // Língua bifurcada sai e entra rapidinho, igual cobra.
        const cicloLingua = (elapsed * 0.55) % 1;
        const saiLingua = cicloLingua < 0.16 ? Math.sin((cicloLingua / 0.16) * Math.PI) : 0;
        lingua.scale.z = 0.15 + saiLingua * 0.95;
        lingua.visible = saiLingua > 0.03;
        // Fagulhas subindo e sumindo ao redor do corpo.
        for (const p of particulas) {
          const subida = (elapsed * 0.55 + p.fase) % 1;
          const angulo = p.fase * 6.28 + elapsed * 1.4;
          p.mesh.position.set(
            Math.cos(angulo) * p.raio,
            0.25 + subida * 1.25,
            p.z + Math.sin(angulo) * 0.14,
          );
          const escala = 1 - subida * 0.65;
          p.mesh.scale.setScalar(escala);
        }
      },
    };
  }

  const isSkeleton = kind === 'skeleton';
  // Guardião Dourado: cavaleiro de ouro da Dimensão do Tesouro.
  // (Boitatá/Rei Boitatá são serpentes e saem no ramo acima.)
  const isGoldBoss = kind === 'goldboss';
  const skinCol = isGoldBoss ? '#fbbf24' : isSkeleton ? '#f3ecd9' : '#3f7d3a';
  const shirtCol = isGoldBoss ? '#f59e0b' : isSkeleton ? '#23202b' : '#1e3a5f'; // esqueleto: fundo escuro p/ costelas destacarem
  const pantsCol = isGoldBoss ? '#b45309' : isSkeleton ? '#e7dec8' : '#312e81';

  const skinMat = new THREE.MeshLambertMaterial({ color: skinCol});
  const torsoMat = new THREE.MeshLambertMaterial({ color: shirtCol});
  const pantsMat = new THREE.MeshLambertMaterial({ color: pantsCol});
  const eyeMat = new THREE.MeshStandardMaterial({
    color: isGoldBoss ? '#22c55e' : isSkeleton ? '#0f172a' : '#ef4444',
    emissive: isGoldBoss ? '#16a34a' : isSkeleton ? '#000000' : '#991b1b',
    emissiveIntensity: isGoldBoss ? 1 : isSkeleton ? 0 : 0.6,
  });
  flashMaterials.push(skinMat, torsoMat, pantsMat);

  const limbW = isSkeleton ? 0.105 : 0.22; // osso fino de verdade
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.74, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(limbW, 0.74, limbW), pantsMat);
  lLegMesh.position.y = -0.37;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.74, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(limbW, 0.74, limbW), pantsMat);
  rLegMesh.position.y = -0.37;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(isSkeleton ? 0.36 : 0.52, 0.68, isSkeleton ? 0.17 : 0.28),
    torsoMat,
  );
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;

  const head = new THREE.Group();
  head.position.set(0, 1.44, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
  skull.position.y = 0.24;
  skull.castShadow = true;
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(isSkeleton ? 0.13 : 0.09, isSkeleton ? 0.15 : 0.07, 0.04), eyeMat);
  eyeL.position.set(-0.11, 0.26, 0.24);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(isSkeleton ? 0.13 : 0.09, isSkeleton ? 0.15 : 0.07, 0.04), eyeMat);
  eyeR.position.set(0.11, 0.26, 0.24);
  head.add(skull, eyeL, eyeR);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.36, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(limbW, 0.64, limbW), skinMat);
  lArmMesh.position.y = -0.28;
  leftArm.add(lArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.36, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(limbW, 0.64, limbW), skinMat);
  rArmMesh.position.y = -0.28;
  rightArm.add(rArmMesh);
  // Arco do esqueleto arqueiro, na mão esquerda. No espaço do braço,
  // -Y é "para frente" quando ele mira (braço levantado) e Z vira o
  // eixo vertical do arco; a curva do arco aponta para frente (-Y) e
  // a corda fica atrás (+Y), igual ao arco do Minecraft.
  let arcoGrupo: THREE.Group | null = null;
  let flechaEncaixada: THREE.Group | null = null;
  let cordaArco: THREE.Mesh | null = null;
  if (isSkeleton) {
    const madeiraArco = new THREE.MeshLambertMaterial({ color: '#9a6a3b'});
    const madeiraClara = new THREE.MeshLambertMaterial({ color: '#a97c50'});
    arcoGrupo = new THREE.Group();
    arcoGrupo.position.set(0, -0.6, 0.02);
    // Punho central + braços do arco curvando para frente nas pontas.
    const punho = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.22), madeiraClara);
    arcoGrupo.add(punho);
    for (const lado of [-1, 1]) {
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.07, 0.3), madeiraArco);
      seg1.position.set(0, -0.035, lado * 0.22);
      seg1.rotation.x = lado * 0.22;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.26), madeiraArco);
      seg2.position.set(0, -0.115, lado * 0.44);
      seg2.rotation.x = lado * 0.52;
      const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), madeiraClara);
      ponta.position.set(0, -0.19, lado * 0.55);
      arcoGrupo.add(seg1, seg2, ponta);
    }
    // Corda ligando as duas pontas (atrás da curva).
    cordaArco = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.014, 1.08),
      new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
    );
    cordaArco.position.set(0, -0.185, 0);
    arcoGrupo.add(cordaArco);
    // Flecha encaixada: haste, ponta de pedra e penas — só aparece
    // enquanto ele está puxando o arco para atirar.
    flechaEncaixada = new THREE.Group();
    const haste = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.72, 0.025),
      new THREE.MeshLambertMaterial({ color: '#d6c7a8'}),
    );
    haste.position.y = -0.3;
    const pontaFlecha = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.14, 4),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.4, metalness: 0.4 }),
    );
    pontaFlecha.rotation.x = Math.PI; // cone apontando para -Y (frente)
    pontaFlecha.position.y = -0.72;
    flechaEncaixada.add(haste, pontaFlecha);
    for (const px of [-0.045, 0.045]) {
      const pena = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.12, 0.015),
        new THREE.MeshLambertMaterial({ color: '#f8fafc'}),
      );
      pena.position.set(px, 0.02, 0);
      pena.rotation.y = px < 0 ? 0.5 : -0.5;
      flechaEncaixada.add(pena);
    }
    flechaEncaixada.position.set(0, -0.16, 0);
    flechaEncaixada.visible = false;
    arcoGrupo.add(flechaEncaixada);
    leftArm.add(arcoGrupo);
  }

  if (isGoldBoss) {
    // Coroa dourada com gema verde, capa verde do tesouro, espada
    // dourada na mão direita e escudo dourado na esquerda.
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.22, metalness: 0.85 });
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.13, 0.52), goldMat);
    crown.position.set(0, 0.52, 0);
    head.add(crown);
    for (const sx of [-0.18, 0, 0.18]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), goldMat);
      spike.position.set(sx, 0.68, 0);
      head.add(spike);
    }
    caixaBonita(head, [0.11, 0.11, 0.05], '#22c55e', [0, 0.52, 0.27]);
    caixaBonita(group, [0.58, 1.0, 0.06], '#15803d', [0, 0.92, -0.21], [0.12, 0, 0]); // capa
    caixaBonita(group, [0.56, 0.14, 0.32], '#facc15', [0, 0.78, 0]); // cinto
    caixaBonita(group, [0.14, 0.14, 0.05], '#22c55e', [0, 0.78, 0.17]); // gema do cinto
    caixaBonita(group, [0.3, 0.3, 0.05], '#fde047', [0, 1.16, 0.16]); // peitoral brilhando
    caixaBonita(group, [0.13, 0.13, 0.05], '#22c55e', [0, 1.16, 0.19]);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.03), goldMat);
    blade.position.set(0, -0.95, 0.1);
    blade.rotation.x = 0.25;
    rightArm.add(blade);
    caixaBonita(rightArm, [0.3, 0.07, 0.07], '#b45309', [0, -0.56, 0.05]); // guarda da espada
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.07), goldMat);
    shield.position.set(-0.18, -0.42, 0.16);
    leftArm.add(shield);
    caixaBonita(leftArm, [0.16, 0.16, 0.04], '#22c55e', [-0.18, -0.42, 0.21]);
  }


  // Detalhes para o mob ficar bem feito (sem perder o ar de perigo).
  if (isSkeleton) {
    // Esqueleto de verdade: crânio com olhos vazios e nariz, mandíbula
    // com dentes, coluna, costelas curvadas, bacia e ossinhos nas
    // juntas — bonitinho, mas assustador de noite.
    const osso = '#f3ecd9';
    const ossoSombra = '#cfc3a5';
    // Coluna vertebral aparecendo atrás e no meio das costelas.
    caixaBonita(group, [0.09, 0.62, 0.07], ossoSombra, [0, 1.1, -0.06]);
    for (let i = 0; i < 5; i++) caixaBonita(group, [0.13, 0.055, 0.09], osso, [0, 1.34 - i * 0.13, -0.06]);
    // Costelas: frente reta + laterais curvando para trás, 4 pares.
    for (let i = 0; i < 4; i++) {
      const y = 1.32 - i * 0.145;
      const largura = 0.42 - i * 0.025;
      caixaBonita(group, [largura, 0.055, 0.035], osso, [0, y, 0.105]);
      for (const sx of [-1, 1]) {
        caixaBonita(group, [0.16, 0.05, 0.035], osso, [sx * (largura / 2 + 0.045), y - 0.02, 0.045], [0, sx * 0.85, sx * -0.12]);
        caixaBonita(group, [0.035, 0.05, 0.16], ossoSombra, [sx * (largura / 2 + 0.085), y - 0.045, -0.045]);
      }
    }
    // Clavículas e bacia.
    caixaBonita(group, [0.5, 0.06, 0.06], osso, [0, 1.4, 0.05]);
    caixaBonita(group, [0.4, 0.11, 0.16], osso, [0, 0.76, 0]);
    caixaBonita(group, [0.3, 0.07, 0.05], ossoSombra, [0, 0.7, 0.07]);
    // Crânio: bochechas, nariz vazio, mandíbula com dentes, rachadura.
    for (const sx of [-1, 1]) caixaBonita(head, [0.09, 0.13, 0.04], ossoSombra, [sx * 0.17, 0.12, 0.23]);
    caixaBonita(head, [0.07, 0.11, 0.04], '#111827', [0, 0.14, 0.245]); // nariz vazio
    caixaBonita(head, [0.32, 0.09, 0.06], osso, [0, 0.015, 0.2]); // mandíbula
    for (let i = 0; i < 5; i++) caixaBonita(head, [0.038, 0.075, 0.03], '#ffffff', [-0.11 + i * 0.055, 0.085, 0.245]);
    caixaBonita(head, [0.035, 0.2, 0.03], '#a89a7c', [0.14, 0.4, 0.24], [0, 0, 0.4]); // rachadura
    caixaBonita(head, [0.16, 0.03, 0.03], '#a89a7c', [0.08, 0.47, 0.24], [0, 0, -0.5]);
    // Juntas: ombro, cotovelo, joelho e dedinhos das mãos e dos pés.
    for (const arm of [leftArm, rightArm]) {
      caixaBonita(arm, [0.15, 0.13, 0.15], osso, [0, -0.02, 0]);
      caixaBonita(arm, [0.13, 0.11, 0.13], ossoSombra, [0, -0.34, 0]);
      for (let f = 0; f < 3; f++) caixaBonita(arm, [0.03, 0.11, 0.03], osso, [-0.045 + f * 0.045, -0.66, 0.02]);
    }
    for (const leg of [leftLeg, rightLeg]) {
      caixaBonita(leg, [0.14, 0.12, 0.14], osso, [0, -0.37, 0.02]);
      for (let f = 0; f < 3; f++) caixaBonita(leg, [0.035, 0.045, 0.13], osso, [-0.05 + f * 0.05, -0.72, 0.08]);
    }
  } else if (isGoldBoss) {
    // Ombreiras douradas bem grandes, marca de cavaleiro lendário.
    caixaBonita(group, [0.34, 0.2, 0.36], '#facc15', [-0.4, 1.42, 0]);
    caixaBonita(group, [0.34, 0.2, 0.36], '#facc15', [0.4, 1.42, 0]);
  } else {
    // Zumbi: cabelo bagunçado, boca escura, camisa rasgada e sapatinho.
    caixaBonita(head, [0.5, 0.14, 0.5], '#1a2e05', [0, 0.5, -0.02]);
    caixaBonita(head, [0.2, 0.08, 0.04], '#14532d', [0, 0.08, 0.24]);
    caixaBonita(group, [0.2, 0.24, 0.03], skinCol, [0.12, 1.05, 0.15]);
    caixaBonita(group, [0.54, 0.1, 0.3], '#111827', [0, 0.76, 0]);
  }
  // Brilho nos olhos e sobrancelha de mau.
  for (const ex of [-0.11, 0.11]) {
    // Esqueleto: pontinho de luz dentro do olho vazio. Outros: brilho.
    caixaBonita(head, [0.03, 0.03, 0.03], isSkeleton ? '#a5f3fc' : '#ffffff', [ex + 0.02, 0.27, 0.27]);
    if (!isSkeleton) caixaBonita(head, [0.13, 0.04, 0.03], '#1c1917', [ex, 0.36, 0.25], [0, 0, ex < 0 ? -0.35 : 0.35]);
  }
  // Mangas da camisa nos braços e sapatos.
  for (const arm of isSkeleton ? [] : [leftArm, rightArm]) {
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(limbW + 0.04, 0.22, limbW + 0.04), torsoMat);
    sleeve.position.y = -0.1;
    arm.add(sleeve);
  }
  for (const leg of isSkeleton ? [] : [leftLeg, rightLeg]) {
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(limbW + 0.03, 0.1, limbW + 0.1),
      new THREE.MeshLambertMaterial({ color: isSkeleton ? '#cbd5e1' : '#292524'}),
    );
    shoe.position.set(0, -0.7, 0.03);
    leg.add(shoe);
  }

  group.add(leftLeg, rightLeg, torso, head, leftArm, rightArm);

  // Chamas: só aparecem quando o mob pega fogo ao sol
  const fire = new THREE.Group();
  fire.visible = false;
  const fireOuter = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.8, depthWrite: false });
  const fireInner = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.9, depthWrite: false });
  const flameGeo = new THREE.ConeGeometry(0.34, 1.05, 6); // vc329: chama grande, visivel de longe no sol
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const flame = new THREE.Mesh(flameGeo, i % 2 === 0 ? fireOuter : fireInner);
    flame.position.set(Math.cos(a) * 0.34, 0.75 + (i % 3) * 0.42, Math.sin(a) * 0.34);
    fire.add(flame);
    flames.push(flame);
  }
  group.add(fire);

  return {
    group,
    kind,
    setBurning: (on: boolean) => {
      fire.visible = on;
    },
    animate: (elapsed, walking, hitFlash, aim = 0) => {
      if (fire.visible) {
        flames.forEach((f, i) => {
          f.scale.y = 0.75 + Math.abs(Math.sin(elapsed * 13 + i * 1.7)) * 0.55;
        });
      }
      for (const m of flashMaterials) {
        m.emissive.setHex(hitFlash ? 0xef4444 : 0x000000);
        m.emissiveIntensity = hitFlash ? 0.65 : 0;
      }
      const swing = walking ? Math.sin(elapsed * 9) * 0.62 : 0;
      head.rotation.z = walking ? Math.sin(elapsed * 4.5) * 0.07 : Math.sin(elapsed * 1.6) * 0.03;
      head.rotation.x = walking ? 0.12 + Math.sin(elapsed * 9) * 0.04 : 0.05;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      if (isSkeleton) {
        // Esqueleto arqueiro: andando balança os braços com o arco na
        // mão; mirando (aim 0→1), levanta o arco com a esquerda,
        // puxa a corda com a direita e a flecha aparece encaixada.
        const a = Math.max(0, Math.min(1, aim));
        const suave = a * a * (3 - 2 * a);
        const balanco = walking ? Math.sin(elapsed * 9) * 0.5 : Math.sin(elapsed * 1.8) * 0.06;
        leftArm.rotation.x = balanco * (1 - suave) + -1.48 * suave;
        leftArm.rotation.z = 0.12 * suave;
        rightArm.rotation.x = -balanco * (1 - suave) + (-1.05 - 0.25 * suave) * suave;
        rightArm.rotation.z = -0.62 * suave; // mão direita puxando a corda
        head.rotation.x = head.rotation.x * (1 - suave) + 0.02 * suave;
        head.rotation.y = -0.18 * suave; // olhando ao longo da flecha
        if (flechaEncaixada) {
          flechaEncaixada.visible = a > 0.04;
          flechaEncaixada.position.y = -0.16 + 0.22 * suave; // puxa para trás
        }
        if (cordaArco) cordaArco.position.y = -0.185 + 0.2 * suave;
        if (arcoGrupo) arcoGrupo.rotation.x = (1 - suave) * 0.5; // arco descansando inclinado
      } else {
        head.rotation.y = 0;
        // Zumbi/boss: braços para frente, igual sempre foi.
        leftArm.rotation.x = -1.35 + Math.sin(elapsed * 4) * 0.12;
        rightArm.rotation.x = -1.35 - Math.sin(elapsed * 4) * 0.12;
        leftArm.rotation.z = 0;
        rightArm.rotation.z = 0;
      }
    },
  };
}

export interface ShipwreckRig {
  group: THREE.Group;
  chestLid: THREE.Group;
  beaconOrb: THREE.Mesh;
  markLooted: () => void;
}

export function createShipwreckModel(): ShipwreckRig {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshLambertMaterial({ color: '#5c381b'});
  const plankMat = new THREE.MeshLambertMaterial({ color: '#7c4d29'});
  const mossMat = new THREE.MeshLambertMaterial({ color: '#15803d'});
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.3, metalness: 0.75 });

  // Sunken tilted oak hull half-buried on the ocean floor
  const wreckBody = new THREE.Group();
  wreckBody.rotation.z = 0.22;
  wreckBody.rotation.x = -0.1;

  const keel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 7.2), hullMat);
  keel.position.set(0, 0.5, 0);
  const brokenRibs = [-2.4, -1.2, 0, 1.2, 2.4];
  for (const rz of brokenRibs) {
    for (const rx of [-1.48, 1.48]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.15, 0.32), plankMat);
      rib.position.set(rx, 1.45, rz);
      wreckBody.add(rib);
    }
  }

  // Broken leaning main mast & mossy seaweed patches
  const brokenMast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 4.4, 8), hullMat);
  brokenMast.position.set(0.2, 2.8, 0.4);
  brokenMast.rotation.z = -0.28;
  brokenMast.rotation.x = 0.14;
  const crossBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.9, 8), plankMat);
  crossBeam.rotation.z = Math.PI / 2 + 0.18;
  crossBeam.position.set(0.55, 3.8, 0.55);

  for (const [mx, mz] of [[-1.1, -1.8], [1.1, 1.4], [-0.8, 2.3]]) {
    const kelp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.75), mossMat);
    kelp.position.set(mx, 1.1, mz);
    wreckBody.add(kelp);
  }

  // Interactive Ornate Treasure Chest mounted on deck
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 1.22, -0.8);
  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.85), plankMat);
  chestBase.position.y = 0.31;
  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.12, 0.89), goldTrimMat);
  chestBand.position.y = 0.58;

  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.62, -0.4);
  const lidBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.85), hullMat);
  lidBox.position.set(0, 0.14, 0.4);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.12), goldTrimMat);
  lock.position.set(0, 0.04, 0.84);
  chestLid.add(lidBox, lock);

  // Tesouro aparecendo dentro do baú: montinho de ouro e joias, com a
  // tampa já entreaberta (bonitinho, parecendo aberto). Ao saquear,
  // markLooted abre a tampa de vez.
  const tesouro = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.62), goldTrimMat);
  tesouro.position.y = 0.66;
  const joiaVerde = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#065f46', emissiveIntensity: 0.7 }),
  );
  joiaVerde.position.set(-0.28, 0.8, 0.05);
  const joiaRosa = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.09, 0),
    new THREE.MeshStandardMaterial({ color: '#ec4899', emissive: '#831843', emissiveIntensity: 0.7 }),
  );
  joiaRosa.position.set(0.3, 0.79, -0.08);
  chestLid.rotation.x = -0.42;
  chestGroup.add(chestBase, chestBand, tesouro, joiaVerde, joiaRosa, chestLid);
  wreckBody.add(keel, brokenMast, crossBeam, chestGroup);
  group.add(wreckBody);

  // Subtle surface golden-aqua marker orb + bubble pillar so sailors can locate shipwrecks
  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: '#f59e0b',
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.78,
  });
  const beaconOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), beaconMat);
  beaconOrb.position.set(0, 6.2, -0.8);
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 6.2, 8),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.28, depthWrite: false }),
  );
  pillar.position.set(0, 3.2, -0.8);
  group.add(beaconOrb, pillar);

  return {
    group,
    chestLid,
    beaconOrb,
    markLooted: () => {
      chestLid.rotation.x = -0.78;
      beaconOrb.visible = false;
      pillar.visible = false;
    },
  };
}



// GUARDIAO CAIPIRA 3D (foto do Gilberto, qualidade/animacao no nivel
// do VULTROX, aparencia da foto): golem grande chunky de pedra e
// madeira escura com musgo verde espalhado, chapeu de palha largo com
// faixa vermelha, olhos amarelos brilhantes, lenco vermelho, escudo
// GRANDE de madeira com trigo dourado brilhando, braco de tronco com
// aneis dourados e punho brilhante, cinto de corda e pernas grossas
// com musgo. Texturas pintadas em canvas (pedra rachada, tabua,
// palha trancada, musgo), membros articulados, particulas douradas
// de polen e animacao completa: patrulhar, andar, respirar parado,
// olhar em volta e atacar com punho + escudo. Sem nome flutuante.
export interface GuardiaoCaipiraRig {
  group: THREE.Group;
  animate: (elapsed: number, walking: boolean, hitFlash: boolean, attack: number) => void;
}

const cacheTexturaGuardiao = new Map<string, THREE.CanvasTexture>();
function texturaGuardiao(chave: string, pintar: (c: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const pronta = cacheTexturaGuardiao.get(chave);
  if (pronta) return pronta;
  const s = 64;
  const canvas = document.createElement('canvas');
  canvas.width = s; canvas.height = s;
  const c = canvas.getContext('2d')!;
  pintar(c, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  cacheTexturaGuardiao.set(chave, tex);
  return tex;
}
// Aleatorio estavel (mesma textura em toda abertura do jogo).
function rngGuardiao(semente: number) {
  let n = semente;
  return () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
}

export function createGuardiaoCaipiraModel(): GuardiaoCaipiraRig {
  const group = new THREE.Group();

  const texPedra = texturaGuardiao('gc-pedra', (c, s) => {
    const r = rngGuardiao(12345);
    c.fillStyle = '#6f6357'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) {
      const tons = ['#7d7060', '#5d5347', '#86765f', '#65594a', '#756552'];
      c.fillStyle = tons[Math.floor(r() * tons.length)];
      c.fillRect(Math.floor(r() * 16) * 4, Math.floor(r() * 16) * 4, 4, 4);
    }
    // Rachaduras
    c.strokeStyle = '#3f372d'; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      let x = r() * s, y = r() * s * 0.4;
      c.beginPath(); c.moveTo(x, y);
      for (let p = 0; p < 5; p++) { x += (r() - 0.5) * 14; y += 6 + r() * 8; c.lineTo(x, y); }
      c.stroke();
    }
    // Musgo grudado na pedra
    for (let i = 0; i < 90; i++) {
      c.fillStyle = ['#4d7c0f', '#65a30d', '#3f6212', '#84cc16'][Math.floor(r() * 4)];
      c.fillRect(Math.floor(r() * 16) * 4, Math.floor(r() * 16) * 4, 4, 4);
    }
  });
  const texMadeira = texturaGuardiao('gc-madeira', (c, s) => {
    const r = rngGuardiao(777);
    c.fillStyle = '#7c4a21'; c.fillRect(0, 0, s, s);
    for (let tabua = 0; tabua < 4; tabua++) {
      const x = tabua * 16;
      c.fillStyle = ['#86551f', '#71431c', '#7f4e20', '#6b3d18'][tabua];
      c.fillRect(x, 0, 16, s);
      c.fillStyle = '#4a2c10'; c.fillRect(x, 0, 2, s);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = r() > 0.5 ? '#5b3418' : '#96682e';
        c.fillRect(x + 3 + Math.floor(r() * 11), Math.floor(r() * 16) * 4, 2, 4 + Math.floor(r() * 8));
      }
      // No da madeira
      c.fillStyle = '#4a2c10';
      c.beginPath(); c.arc(x + 8, 12 + tabua * 13, 3, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = ['#4d7c0f', '#65a30d'][Math.floor(r() * 2)];
      c.fillRect(Math.floor(r() * 16) * 4, Math.floor(r() * 16) * 4, 4, 4);
    }
  });
  const texPalha = texturaGuardiao('gc-palha', (c, s) => {
    const r = rngGuardiao(4242);
    c.fillStyle = '#d9b36a'; c.fillRect(0, 0, s, s);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 ? '#c9a254' : '#e6c47c';
      c.fillRect(x * 8, y * 8, 8, 8);
      c.fillStyle = '#a9833f';
      if ((x + y) % 2) c.fillRect(x * 8, y * 8 + 6, 8, 2); else c.fillRect(x * 8 + 6, y * 8, 2, 8);
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = r() > 0.5 ? '#b8934a' : '#f0d48e';
      c.fillRect(Math.floor(r() * 32) * 2, Math.floor(r() * 32) * 2, 2, 2);
    }
  });
  const texMusgo = texturaGuardiao('gc-musgo', (c, s) => {
    const r = rngGuardiao(99);
    c.fillStyle = '#4d7c0f'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      c.fillStyle = ['#65a30d', '#3f6212', '#84cc16', '#55850e', '#2f4d0a'][Math.floor(r() * 5)];
      c.fillRect(Math.floor(r() * 16) * 4, Math.floor(r() * 16) * 4, 4, 4);
    }
  });
  const texLenco = texturaGuardiao('gc-lenco', (c, s) => {
    const r = rngGuardiao(31337);
    c.fillStyle = '#b91c1c'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 200; i++) {
      c.fillStyle = ['#991b1b', '#dc2626', '#a51d1d'][Math.floor(r() * 3)];
      c.fillRect(Math.floor(r() * 16) * 4, Math.floor(r() * 16) * 4, 4, 4);
    }
    c.fillStyle = '#7f1d1d';
    for (let y = 0; y < 4; y++) c.fillRect(0, y * 16 + 14, s, 2);
  });

  const pedra = new THREE.MeshStandardMaterial({ map: texPedra, roughness: 0.95 });
  const pedraEscura = new THREE.MeshStandardMaterial({ map: texPedra, color: '#9a8d7d', roughness: 0.95 });
  const madeira = new THREE.MeshStandardMaterial({ map: texMadeira, roughness: 0.9 });
  const madeiraEscura = new THREE.MeshStandardMaterial({ map: texMadeira, color: '#b08a68', roughness: 0.9 });
  const musgo = new THREE.MeshStandardMaterial({ map: texMusgo, roughness: 1 });
  const palha = new THREE.MeshStandardMaterial({ map: texPalha, roughness: 0.9 });
  const vermelho = new THREE.MeshStandardMaterial({ map: texLenco, roughness: 0.85 });
  const corda = new THREE.MeshStandardMaterial({ color: '#c2a15c', roughness: 1 });
  const dourado = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#d97706', emissiveIntensity: 1.15, roughness: 0.3, metalness: 0.35 });
  const olho = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const olhoCentro = new THREE.MeshBasicMaterial({ color: '#fff7cc' });
  const flashMats = [pedra, pedraEscura, madeira, madeiraEscura, musgo];

  const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material,
    x: number, y: number, z: number, rz = 0, rx = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    pai.add(m); return m;
  };
  // Manchinhas de musgo grudadas (volume, nao so textura)
  const manchasMusgo = (pai: THREE.Object3D, lista: [number, number, number, number][]) => {
    for (const [x, y, z, t] of lista) caixa(pai, t, t * 0.7, 0.07, musgo, x, y, z);
  };

  const corpo = new THREE.Group(); group.add(corpo);

  // ---------- Pernas grossas articuladas (coxa, joelho, canela, pe) ----------
  const pernas: { quadril: THREE.Group; joelho: THREE.Group }[] = [];
  for (const sx of [-1, 1]) {
    const quadril = new THREE.Group(); quadril.position.set(sx * 0.36, 1.12, 0); corpo.add(quadril);
    caixa(quadril, 0.56, 0.62, 0.6, pedra, 0, -0.3, 0);
    caixa(quadril, 0.6, 0.2, 0.64, musgo, 0, -0.08, 0);
    manchasMusgo(quadril, [[sx * 0.16, -0.42, 0.31, 0.3], [-sx * 0.18, -0.2, 0.31, 0.22]]);
    const joelho = new THREE.Group(); joelho.position.set(0, -0.6, 0); quadril.add(joelho);
    caixa(joelho, 0.5, 0.52, 0.54, pedraEscura, 0, -0.24, 0);
    caixa(joelho, 0.54, 0.18, 0.58, musgo, 0, -0.4, 0);
    // Pe grande de pedra com dedos
    caixa(joelho, 0.58, 0.2, 0.78, pedra, 0, -0.52, 0.1);
    for (const dx of [-0.19, 0, 0.19]) caixa(joelho, 0.16, 0.15, 0.2, pedraEscura, dx, -0.54, 0.52);
    pernas.push({ quadril, joelho });
  }

  // ---------- Tronco largo em camadas ----------
  const tronco = new THREE.Group(); corpo.add(tronco);
  caixa(tronco, 1.24, 0.42, 0.78, madeiraEscura, 0, 1.24, 0);          // cintura madeira
  caixa(tronco, 1.32, 0.55, 0.84, pedra, 0, 1.66, 0);                   // barriga pedra
  caixa(tronco, 1.4, 0.5, 0.88, pedra, 0, 2.08, 0);                     // peito largo
  caixa(tronco, 0.62, 0.8, 0.06, musgo, -0.38, 1.92, 0.45);             // musgo no peito
  manchasMusgo(tronco, [[0.44, 1.6, 0.44, 0.34], [0.18, 2.24, 0.45, 0.26], [-0.55, 1.44, 0.4, 0.24]]);
  caixa(tronco, 0.5, 0.34, 0.08, madeira, 0.34, 2.02, 0.45);            // placa de madeira
  // Ombreiras de pedra com musgo
  for (const sx of [-1, 1]) {
    caixa(tronco, 0.52, 0.34, 0.66, pedraEscura, sx * 0.82, 2.3, 0);
    caixa(tronco, 0.56, 0.16, 0.7, musgo, sx * 0.82, 2.5, 0);
  }
  // Cinto de corda com no e pontas penduradas
  caixa(tronco, 1.34, 0.17, 0.88, corda, 0, 1.08, 0);
  caixa(tronco, 0.26, 0.26, 0.14, corda, 0.1, 1.06, 0.46);
  const pontaCordaE = new THREE.Group(); pontaCordaE.position.set(0.02, 1.0, 0.48); tronco.add(pontaCordaE);
  caixa(pontaCordaE, 0.11, 0.42, 0.08, corda, 0, -0.2, 0);
  const pontaCordaD = new THREE.Group(); pontaCordaD.position.set(0.2, 1.0, 0.48); tronco.add(pontaCordaD);
  caixa(pontaCordaD, 0.11, 0.34, 0.08, corda, 0, -0.16, 0);
  caixa(tronco, 0.24, 0.3, 0.1, dourado, -0.28, 1.05, 0.46);            // fivela dourada

  // ---------- Lenco vermelho com pontas balancando ----------
  caixa(tronco, 0.86, 0.3, 0.7, vermelho, 0, 2.42, 0);
  caixa(tronco, 0.7, 0.18, 0.6, vermelho, 0, 2.58, 0.02);
  const lencoFrente = new THREE.Group(); lencoFrente.position.set(0.14, 2.34, 0.42); tronco.add(lencoFrente);
  caixa(lencoFrente, 0.42, 0.62, 0.1, vermelho, 0, -0.3, 0, 0.14);
  caixa(lencoFrente, 0.3, 0.3, 0.1, vermelho, 0.05, -0.68, 0, 0.5);
  const lencoLado = new THREE.Group(); lencoLado.position.set(-0.3, 2.34, 0.4); tronco.add(lencoLado);
  caixa(lencoLado, 0.34, 0.48, 0.1, vermelho, 0, -0.22, 0, -0.3);
  const lencoCostas = new THREE.Group(); lencoCostas.position.set(0, 2.36, -0.4); tronco.add(lencoCostas);
  caixa(lencoCostas, 0.5, 0.7, 0.1, vermelho, 0, -0.34, 0, 0.08);

  // ---------- Cabeca escura, olhos acesos, chapeu de palha ----------
  const cabeca = new THREE.Group(); cabeca.position.set(0, 2.62, 0); corpo.add(cabeca);
  caixa(cabeca, 0.66, 0.6, 0.62, pedraEscura, 0, 0.26, 0);
  caixa(cabeca, 0.56, 0.22, 0.54, pedra, 0, -0.08, 0.03);               // queixo/mandibula
  caixa(cabeca, 0.7, 0.16, 0.66, pedra, 0, 0.52, 0);                    // sobrancelha de pedra
  manchasMusgo(cabeca, [[-0.24, 0.12, 0.32, 0.22], [0.26, 0.42, 0.32, 0.18]]);
  for (const sx of [-1, 1]) {
    caixa(cabeca, 0.17, 0.13, 0.05, olho, sx * 0.17, 0.3, 0.32);
    caixa(cabeca, 0.08, 0.06, 0.055, olhoCentro, sx * 0.17, 0.3, 0.325);
  }
  // Chapeu: aba larga em segmentos caindo nas pontas + copa + faixa
  const chapeu = new THREE.Group(); chapeu.position.set(0, 0.62, 0); cabeca.add(chapeu);
  caixa(chapeu, 0.95, 0.09, 0.95, palha, 0, 0, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const seg = caixa(chapeu, 0.62, 0.07, 0.5, palha, Math.cos(a) * 0.68, -0.05, Math.sin(a) * 0.68);
    seg.rotation.y = -a;
    seg.rotation.z = Math.cos(a) * 0.22;
    seg.rotation.x = -Math.sin(a) * 0.22;
  }
  caixa(chapeu, 0.74, 0.3, 0.74, palha, 0, 0.18, 0);
  caixa(chapeu, 0.62, 0.22, 0.62, palha, 0, 0.42, 0);
  caixa(chapeu, 0.78, 0.16, 0.78, vermelho, 0, 0.1, 0);                 // faixa vermelha
  caixa(chapeu, 0.2, 0.2, 0.08, vermelho, 0.42, 0.08, 0.2, 0.4);        // no da faixa

  // ---------- Braco esquerdo + ESCUDO GRANDE ----------
  const bracoE = new THREE.Group(); bracoE.position.set(-0.86, 2.24, 0); corpo.add(bracoE);
  caixa(bracoE, 0.46, 0.62, 0.5, pedra, 0, -0.3, 0);
  manchasMusgo(bracoE, [[-0.1, -0.22, 0.26, 0.26]]);
  const cotoveloE = new THREE.Group(); cotoveloE.position.set(0, -0.62, 0); bracoE.add(cotoveloE);
  caixa(cotoveloE, 0.42, 0.55, 0.46, madeiraEscura, 0, -0.26, 0.04);
  caixa(cotoveloE, 0.4, 0.34, 0.42, pedra, 0, -0.62, 0.08);             // mao segurando
  const escudo = new THREE.Group();
  escudo.position.set(-0.34, -0.42, 0.3); escudo.rotation.y = 0.3;
  cotoveloE.add(escudo);
  // Tabuas verticais afunilando pra baixo (forma da foto)
  const alturas = [1.62, 1.86, 1.98, 1.86, 1.62];
  for (let i = 0; i < 5; i++) {
    const x = -0.48 + i * 0.24;
    caixa(escudo, 0.25, alturas[i], 0.15, i % 2 ? madeiraEscura : madeira, x, (alturas[i] - 1.98) / 2, 0);
  }
  caixa(escudo, 1.28, 0.24, 0.2, madeiraEscura, 0, 0.95, 0);            // borda cima
  caixa(escudo, 1.28, 0.2, 0.2, madeiraEscura, 0, -0.82, 0);            // borda baixo
  caixa(escudo, 0.18, 1.9, 0.2, madeiraEscura, -0.62, 0.05, 0);
  caixa(escudo, 0.18, 1.9, 0.2, madeiraEscura, 0.62, 0.05, 0);
  caixa(escudo, 0.55, 0.55, 0.06, musgo, -0.36, 0.62, 0.1);
  caixa(escudo, 0.45, 0.5, 0.06, musgo, 0.4, -0.55, 0.1);
  manchasMusgo(escudo, [[0.3, 0.78, 0.11, 0.24], [-0.44, -0.4, 0.11, 0.26]]);
  // Trigo dourado grande brilhando no meio do escudo
  caixa(escudo, 0.13, 1.15, 0.07, dourado, 0, -0.08, 0.13);
  for (const [dx, dy, rz] of [[-0.2, 0.36, 0.72], [0.2, 0.36, -0.72], [-0.2, 0.06, 0.72], [0.2, 0.06, -0.72], [-0.18, -0.24, 0.72], [0.18, -0.24, -0.72]] as const) {
    caixa(escudo, 0.13, 0.42, 0.07, dourado, dx, dy, 0.13, rz);
  }
  caixa(escudo, 0.17, 0.32, 0.07, dourado, 0, 0.62, 0.13);
  caixa(escudo, 0.3, 0.12, 0.07, dourado, 0, -0.62, 0.13);
  const brilhoTrigo = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 20),
    new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.16, depthWrite: false }),
  );
  brilhoTrigo.position.set(0, 0.05, 0.17); escudo.add(brilhoTrigo);

  // ---------- Braco direito de tronco, aneis dourados, punho ----------
  const bracoD = new THREE.Group(); bracoD.position.set(0.86, 2.24, 0); corpo.add(bracoD);
  caixa(bracoD, 0.5, 0.66, 0.54, madeiraEscura, 0, -0.32, 0);
  caixa(bracoD, 0.54, 0.24, 0.58, musgo, 0, -0.14, 0);
  const cotoveloD = new THREE.Group(); cotoveloD.position.set(0, -0.66, 0); bracoD.add(cotoveloD);
  caixa(cotoveloD, 0.54, 0.72, 0.58, madeira, 0, -0.34, 0);
  manchasMusgo(cotoveloD, [[0.14, -0.2, 0.3, 0.28], [-0.16, -0.5, 0.3, 0.22]]);
  caixa(cotoveloD, 0.62, 0.15, 0.66, dourado, 0, -0.58, 0);             // anel dourado 1
  caixa(cotoveloD, 0.62, 0.15, 0.66, dourado, 0, -0.82, 0);             // anel dourado 2
  const punho = new THREE.Group(); punho.position.set(0, -0.95, 0); cotoveloD.add(punho);
  caixa(punho, 0.64, 0.56, 0.68, madeiraEscura, 0, -0.24, 0);
  for (const dx of [-0.22, -0.075, 0.075, 0.22]) {
    caixa(punho, 0.14, 0.3, 0.2, madeira, dx, -0.5, 0.18, 0, 0.5);      // dedos curvados
    caixa(punho, 0.13, 0.12, 0.08, dourado, dx, -0.34, 0.36);           // junta brilhante
  }
  caixa(punho, 0.18, 0.34, 0.2, madeira, -0.36, -0.34, 0.16, 0.5, 0.4); // polegar
  caixa(punho, 0.34, 0.2, 0.1, dourado, 0, -0.2, 0.36);                 // brilho do punho

  // Polen dourado e folhinhas flutuando em volta (vida, igual VULTROX)
  const particulas: { mesh: THREE.Mesh; fase: number; raio: number; altura: number }[] = [];
  const polenMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
  const folhaMat = new THREE.MeshBasicMaterial({ color: '#84cc16' });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), i % 3 === 0 ? folhaMat : polenMat);
    group.add(p);
    particulas.push({ mesh: p, fase: i * 0.79, raio: 0.85 + (i % 4) * 0.26, altura: 0.4 + (i % 6) * 0.48 });
  }
  // Brilho quente no chao em volta dos pes
  const brilhoChao = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.14, depthWrite: false }),
  );
  brilhoChao.rotation.x = -Math.PI / 2; brilhoChao.position.y = 0.03;
  group.add(brilhoChao);

  let faseAndar = 0;
  let ultimoElapsed = 0;
  return {
    group,
    animate: (elapsed, walking, hitFlash, attack) => {
      const dt = Math.min(0.1, Math.max(0, elapsed - ultimoElapsed));
      ultimoElapsed = elapsed;
      if (walking) faseAndar += dt * 6.4;
      const f = faseAndar;
      // Ataque: attack vai de 1 (comecou) ate 0; p = progresso 0..1
      const p = attack > 0 ? 1 - attack : 0;
      const golpe = attack > 0 ? Math.sin(p * Math.PI) : 0;
      const preparo = attack > 0 ? Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5) * (1 - p) : 0;

      // Pernas: balanco + joelho dobrando quando a perna vem pra frente
      const balanco = walking ? Math.sin(f) * 0.5 : Math.sin(elapsed * 1.5) * 0.03;
      pernas[0].quadril.rotation.x = balanco;
      pernas[1].quadril.rotation.x = -balanco;
      pernas[0].joelho.rotation.x = walking ? Math.max(0, -Math.cos(f)) * 0.65 : 0.04;
      pernas[1].joelho.rotation.x = walking ? Math.max(0, Math.cos(f)) * 0.65 : 0.04;

      // Corpo: sobe/desce andando, balanca de lado, respira parado,
      // gira o tronco no golpe
      corpo.position.y = walking ? Math.abs(Math.sin(f)) * 0.09 : Math.sin(elapsed * 1.7) * 0.025;
      corpo.rotation.z = walking ? Math.sin(f) * 0.055 : Math.sin(elapsed * 1.3) * 0.015;
      corpo.rotation.y = golpe * 0.38 - preparo * 0.2;
      corpo.rotation.x = walking ? 0.06 : 0;
      tronco.scale.set(1, 1 + Math.sin(elapsed * 1.7) * 0.012, 1);

      // Cabeca patrulhando (olha pros lados), abaixa no golpe;
      // chapeu balanca de leve
      cabeca.rotation.y = attack > 0 ? 0 : Math.sin(elapsed * 0.55) * 0.34;
      cabeca.rotation.x = golpe * 0.28 + (walking ? 0.05 : Math.sin(elapsed * 1.1) * 0.04);
      chapeu.rotation.z = Math.sin(elapsed * (walking ? 6.4 : 1.7)) * (walking ? 0.05 : 0.02);
      chapeu.rotation.x = walking ? Math.cos(f) * 0.04 : 0;

      // Lenco e pontas de corda balancando com o movimento
      const vento = walking ? 0.34 : 0.12;
      lencoFrente.rotation.x = Math.sin(elapsed * (walking ? 6.4 : 2.2)) * vento - golpe * 0.4;
      lencoLado.rotation.x = Math.cos(elapsed * (walking ? 6.4 : 2.2)) * vento;
      lencoCostas.rotation.x = -Math.sin(elapsed * (walking ? 6.4 : 2.2)) * vento - (walking ? 0.18 : 0);
      pontaCordaE.rotation.x = Math.sin(elapsed * (walking ? 6.4 : 2.6)) * vento;
      pontaCordaD.rotation.x = Math.cos(elapsed * (walking ? 6.4 : 2.6)) * vento;

      // Braco do escudo: firme andando, empurra pra frente no golpe
      bracoE.rotation.x = (walking ? -Math.sin(f) * 0.3 : Math.sin(elapsed * 1.5) * 0.05) - golpe * 0.85;
      bracoE.rotation.z = 0.14 + golpe * 0.1;
      cotoveloE.rotation.x = -0.35 - golpe * 0.5;
      escudo.rotation.x = golpe * 0.22;

      // Braco do punho: balanca andando; no ataque levanta bem alto
      // (preparo) e desce com tudo (golpe), cotovelo esticando
      bracoD.rotation.x = attack > 0
        ? preparo * 1.1 - golpe * 2.35
        : (walking ? Math.sin(f) * 0.42 : Math.sin(elapsed * 1.5) * 0.06);
      bracoD.rotation.z = -0.16 - golpe * 0.12;
      cotoveloD.rotation.x = attack > 0 ? -preparo * 0.9 + golpe * 0.25 : -0.18 + (walking ? Math.max(0, Math.sin(f)) * 0.3 : 0);
      punho.rotation.x = golpe * 0.4;

      // Olhos e trigo pulsando o brilho
      const pulso = 1.05 + Math.sin(elapsed * 3.4) * 0.3 + golpe * 0.9;
      dourado.emissiveIntensity = pulso;
      (brilhoTrigo.material as THREE.MeshBasicMaterial).opacity = 0.13 + Math.sin(elapsed * 3.4) * 0.05 + golpe * 0.22;
      (brilhoChao.material as THREE.MeshBasicMaterial).opacity = 0.12 + Math.sin(elapsed * 2.6) * 0.04 + golpe * 0.1;

      // Polen/folhas orbitando e subindo devagar
      for (const pt of particulas) {
        const a = elapsed * 0.7 + pt.fase;
        pt.mesh.position.set(
          Math.cos(a) * pt.raio,
          pt.altura + Math.sin(elapsed * 1.6 + pt.fase * 2) * 0.18,
          Math.sin(a) * pt.raio,
        );
        pt.mesh.rotation.set(elapsed + pt.fase, elapsed * 1.2 + pt.fase, 0);
      }

      for (const m of flashMats) {
        m.emissive.set(hitFlash ? '#7f1d1d' : '#000000');
        m.emissiveIntensity = hitFlash ? 0.9 : 0;
      }
    },
  };
}

// BAU GUARDIAO (imagem do Gilberto, 15/12): golem chunky 2,8 blocos
// de pedra escura + ouro + cristais brilhantes, olhos brilhantes,
// escudo grande com coroa no braco esquerdo, rachaduras de energia.
// Tipos: ouro (ciano), cristal (azul), lava (laranja), sombrio
// (roxo). Modo furia: energia e olhos ficam vermelhos (imagem).
export type BauGuardiaoTipo = 'ouro' | 'cristal' | 'lava' | 'sombrio';
export interface BauGuardiaoRig {
  group: THREE.Group;
  animate: (elapsed: number, walking: boolean, hitFlash: boolean, attack: number, furia: boolean) => void;
}
const BAU_GUARDIAO_CORES: Record<BauGuardiaoTipo, { metal: string; energia: string; pedra: string }> = {
  ouro: { metal: '#f59e0b', energia: '#22d3ee', pedra: '#4b5563' },
  cristal: { metal: '#38bdf8', energia: '#67e8f9', pedra: '#475569' },
  lava: { metal: '#ea580c', energia: '#f97316', pedra: '#3f3f46' },
  sombrio: { metal: '#9333ea', energia: '#c084fc', pedra: '#312e3f' },
};
export function createBauGuardiaoModel(tipo: BauGuardiaoTipo): BauGuardiaoRig {
  const cores = BAU_GUARDIAO_CORES[tipo];
  const group = new THREE.Group();
  const pedra = new THREE.MeshStandardMaterial({ color: cores.pedra, roughness: 0.95 });
  const pedraEscura = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: cores.metal, emissive: cores.metal, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.55 });
  const energia = new THREE.MeshBasicMaterial({ color: cores.energia });
  const olho = new THREE.MeshBasicMaterial({ color: cores.energia });
  const caixa = (pai: THREE.Object3D, sx: number, sy: number, sz: number, mat: THREE.Material,
    x: number, y: number, z: number, rz = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true;
    pai.add(m); return m;
  };
  const corpo = new THREE.Group(); group.add(corpo);
  // Pernas grossas curtas + pes grandes (total ~2,8 blocos)
  const pernas: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const quadril = new THREE.Group(); quadril.position.set(sx * 0.34, 0.95, 0); corpo.add(quadril);
    caixa(quadril, 0.58, 0.85, 0.62, pedra, 0, -0.42, 0);
    caixa(quadril, 0.62, 0.18, 0.66, metal, 0, -0.68, 0);
    caixa(quadril, 0.66, 0.22, 0.85, pedraEscura, 0, -0.86, 0.1);
    caixa(quadril, 0.1, 0.5, 0.05, energia, sx * 0.18, -0.4, 0.32);
    pernas.push(quadril);
  }
  // Tronco largo em camadas com rachaduras de energia
  caixa(corpo, 1.3, 0.4, 0.85, pedraEscura, 0, 1.12, 0);
  caixa(corpo, 1.45, 0.62, 0.92, pedra, 0, 1.58, 0);
  caixa(corpo, 1.55, 0.5, 0.98, pedra, 0, 2.05, 0);
  caixa(corpo, 1.58, 0.16, 1.0, metal, 0, 1.3, 0);
  caixa(corpo, 0.34, 0.34, 0.08, energia, 0, 1.95, 0.5, Math.PI / 4);
  caixa(corpo, 0.09, 0.7, 0.05, energia, -0.45, 1.7, 0.48, 0.35);
  caixa(corpo, 0.09, 0.6, 0.05, energia, 0.5, 1.62, 0.48, -0.3);
  caixa(corpo, 0.7, 0.09, 0.05, energia, 0.1, 1.42, 0.48, 0.15);
  // Ombreiras grandes de metal
  for (const sx of [-1, 1]) {
    caixa(corpo, 0.62, 0.42, 0.78, metal, sx * 0.92, 2.28, 0);
    caixa(corpo, 0.5, 0.2, 0.66, pedraEscura, sx * 0.92, 2.55, 0);
  }
  // Cabeca: elmo de pedra/metal, olhos brilhantes, coroa de metal
  const cabeca = new THREE.Group(); cabeca.position.set(0, 2.42, 0); corpo.add(cabeca);
  caixa(cabeca, 0.62, 0.52, 0.6, pedra, 0, 0.12, 0);
  caixa(cabeca, 0.68, 0.2, 0.66, metal, 0, 0.42, 0);
  for (const dx of [-0.22, 0, 0.22]) caixa(cabeca, 0.13, 0.2, 0.13, metal, dx, 0.6, 0);
  caixa(cabeca, 0.15, 0.09, 0.05, olho, -0.16, 0.16, 0.31);
  caixa(cabeca, 0.15, 0.09, 0.05, olho, 0.16, 0.16, 0.31);
  caixa(cabeca, 0.34, 0.08, 0.05, pedraEscura, 0, -0.06, 0.31);
  caixa(cabeca, 0.08, 0.3, 0.05, energia, 0, 0.28, 0.31);
  // Bracos enormes; esquerdo carrega o escudo com coroa (imagem)
  const bracos: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const ombro = new THREE.Group(); ombro.position.set(sx * 0.95, 2.18, 0); corpo.add(ombro);
    caixa(ombro, 0.55, 0.85, 0.6, pedra, sx * 0.08, -0.45, 0);
    caixa(ombro, 0.6, 0.2, 0.65, metal, sx * 0.08, -0.85, 0);
    caixa(ombro, 0.62, 0.55, 0.66, pedraEscura, sx * 0.1, -1.2, 0.02);
    caixa(ombro, 0.09, 0.65, 0.05, energia, sx * 0.08, -0.5, 0.32, sx * 0.25);
    if (sx < 0) {
      const escudo = new THREE.Group(); escudo.position.set(-0.48, -1.05, 0.18); ombro.add(escudo);
      caixa(escudo, 0.95, 1.25, 0.14, metal, 0, 0, 0);
      caixa(escudo, 0.78, 1.08, 0.16, pedraEscura, 0, 0, 0.01);
      // Coroa desenhada no escudo
      caixa(escudo, 0.5, 0.14, 0.05, metal, 0, -0.12, 0.11);
      for (const dx of [-0.2, 0, 0.2]) caixa(escudo, 0.13, 0.3, 0.05, metal, dx, 0.08, 0.11);
      caixa(escudo, 0.16, 0.16, 0.05, energia, 0, -0.38, 0.11, Math.PI / 4);
    }
    bracos.push(ombro);
  }
  // Cristais brotando das costas/ombros
  for (const [x, y, z, rz] of [[-0.5, 2.5, -0.4, 0.4], [0.45, 2.62, -0.42, -0.35], [0, 2.35, -0.52, 0.1]] as const) {
    caixa(corpo, 0.2, 0.55, 0.2, energia, x, y, z, rz);
  }
  let furiaAtual = false;
  return {
    group,
    animate(elapsed, walking, hitFlash, attack, furia) {
      if (furia !== furiaAtual) {
        furiaAtual = furia;
        energia.color.set(furia ? '#ef4444' : cores.energia);
        olho.color.set(furia ? '#fca5a5' : cores.energia);
        metal.emissiveIntensity = furia ? 0.9 : 0.35;
      }
      const passo = walking ? Math.sin(elapsed * (furia ? 7 : 4.6)) : 0;
      pernas[0].rotation.x = passo * 0.5;
      pernas[1].rotation.x = -passo * 0.5;
      bracos[0].rotation.x = -passo * 0.35 - attack * 1.5;
      bracos[1].rotation.x = passo * 0.35 - attack * 2.1;
      corpo.position.y = walking ? Math.abs(Math.sin(elapsed * (furia ? 7 : 4.6))) * 0.07 : Math.sin(elapsed * 1.6) * 0.025;
      corpo.rotation.z = passo * 0.045;
      cabeca.rotation.y = walking ? 0 : Math.sin(elapsed * 0.7) * 0.28;
      pedra.emissive.set(hitFlash ? '#ffffff' : '#000000');
      pedra.emissiveIntensity = hitFlash ? 0.85 : 0;
      const pulso = 1 + Math.sin(elapsed * (furia ? 9 : 3)) * 0.05;
      corpo.scale.set(pulso, 1, pulso);
    },
  };
}
