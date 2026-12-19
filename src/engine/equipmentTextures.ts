import * as THREE from 'three';
import { BLOCK_IDS, ehArco, getItemInfo, ITEM_IDS, type ItemKind } from '../shared/types.ts';
import { ATLAS_GRID_TILES, ATLAS_TILE_PX, getAtlasCanvas, getBlockFaceTile } from './textures.ts';

/**
 * Procedural 16x16 pixel-art item & equipment textures inspired by open-source
 * Minecraft voxel texture atlases (16x16 sprites + 3D armor plates & shields).
 */
const iconDataUrlCache = new Map<number, string>();
const textureCache = new Map<number, THREE.CanvasTexture>();
const armorTexCache = new Map<string, THREE.CanvasTexture>();

function shadeColor(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// Contorno escuro de 1px em volta da silhueta ja desenhada: e o que faz
// o icone "ler" de longe no celular (pedido do Gilberto: nada fininho).
// So pinta pixel transparente vizinho de pixel opaco, entao nao come
// o desenho — ele cresce 1px para fora.
function contorno(ctx: CanvasRenderingContext2D, color: string) {
  const img = ctx.getImageData(0, 0, 16, 16);
  const d = img.data;
  const opaco = (x: number, y: number) =>
    x >= 0 && x < 16 && y >= 0 && y < 16 && d[(y * 16 + x) * 4 + 3] > 40;
  ctx.fillStyle = color;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (opaco(x, y)) continue;
      if (opaco(x - 1, y) || opaco(x + 1, y) || opaco(x, y - 1) || opaco(x, y + 1)) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

// Pincel quadrado grosso (3px = cabo/lamina encorpados, nunca risquinho).
function pincel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, tamanho = 3) {
  const m = Math.floor(tamanho / 2);
  px(ctx, x - m, y - m, color, tamanho, tamanho);
}

// Linha grossa de (x0,y0) ate (x1,y1) com o pincel acima.
function linhaGorda(
  ctx: CanvasRenderingContext2D,
  x0: number, y0: number, x1: number, y1: number,
  color: string, tamanho = 3,
) {
  const passos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= passos; i++) {
    pincel(ctx, Math.round(x0 + ((x1 - x0) * i) / passos), Math.round(y0 + ((y1 - y0) * i) / passos), color, tamanho);
  }
}

// Cabo de ferramenta encorpado: 3px de madeira escura + luz de 2px por
// cima (o contorno escuro entra depois, em volta de tudo).
function caboGrosso(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  linhaGorda(ctx, x0, y0, x1, y1, '#5c381b', 3);
  linhaGorda(ctx, x0, y0 - 1, x1, y1 - 1, '#a97c50', 2);
}

// =====================================================================
// Textura PRÓPRIA de cada item (pedido do Gilberto): toda comida e todo
// item tem o desenho dele — nada de cubinho genérico nem textura trocada
// (antes, por exemplo, quase toda comida caía no desenho do coco verde).
// Vale para o ícone do inventário E para o item na mão do personagem,
// que usa esta mesma textura. Devolve true se desenhou.
// =====================================================================

function bolinha(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string) {
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) px(ctx, x, y, color);
    }
  }
}

// Montinho piramidal pixelado (formato da imagem do po do Minecraft
// que o Gilberto mandou): pico estreito no topo descendo em degraus
// ate a base larga, luz de um lado, sombra escura do outro e embaixo.
// Vale para o po/drop de TODOS os minerios, cada um na sua cor.
const MAPA_MONTINHO = [
  '................',
  '................',
  '................',
  '.......hl.......',
  '......hlms......',
  '.....hmlmms.....',
  '....hmlhymss....',
  '...hlmsllmssd...',
  '..hsmlyhmmssdd..',
  '..lmsmmmysmsdd..',
  '..lmlymmmsdsdd..',
  '...lmmmlmsmsd...',
  '....ssdsdddd....',
  '......dddd......',
  '................',
  '................',
];

function desenharMontinho(ctx: CanvasRenderingContext2D, cores: Record<string, string>) {
  MAPA_MONTINHO.forEach((linha, oy) => {
    [...linha].forEach((c, ox) => { if (cores[c]) px(ctx, ox, oy, cores[c]); });
  });
}

function coresMontinho(main: string, accent: string): Record<string, string> {
  return {
    d: shadeColor(main, 0.32),
    s: shadeColor(main, 0.55),
    m: main,
    l: shadeColor(main, 1.25),
    h: shadeColor(main, 1.55),
    y: accent,
  };
}

function desenharItemProprio(
  ctx: CanvasRenderingContext2D,
  itemId: number,
  main: string,
  hi: string,
  lo: string,
  accent: string,
): boolean {
  const I = ITEM_IDS;
  const B = BLOCK_IDS;
  const info = getItemInfo(itemId);
  if (!info) return false;

  // ---------- Discos colecionaveis da vitrola ----------
  // Disco preto encorpado com sulcos, rotulo colorido de cada ritmo
  // (a cor principal do item) e furinho no meio.
  if (itemId >= I.DISCO_FORRO_VILA && itemId <= I.DISCO_BOSSA_PRAIA) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d > 7.3) continue;
        if (d < 1.1) { px(ctx, x, y, '#f8fafc'); continue; }
        if (d < 3.1) { px(ctx, x, y, d < 2.2 ? hi : main); continue; }
        const sulco = Math.floor(d * 2) % 2 === 0;
        px(ctx, x, y, sulco ? '#1c1917' : '#33302c');
      }
    }
    // Brilho diagonal no vinil.
    for (const [x, y] of [[4, 3], [5, 3], [3, 4], [4, 4], [3, 5]] as const) px(ctx, x, y, '#78716c');
    px(ctx, 7, 4, '#ffffff', 2, 1); // letrinha do rotulo
    contorno(ctx, '#0c0a09');
    return true;
  }

  // ---------- Comidas brasileiras novas (estilo das imagens) ----------
  if (itemId === I.ESPETINHO) {
    linhaGorda(ctx, 2, 13, 13, 2, '#a97c50', 2);
    bolinha(ctx, 5, 10, 2.6, 2.6, '#7c2d12');
    bolinha(ctx, 8, 7, 2.8, 2.8, '#b45309');
    bolinha(ctx, 11, 4, 2.6, 2.6, '#92400e');
    px(ctx, 4, 9, '#451a03', 3, 1); px(ctx, 7, 6, '#451a03', 3, 1);
    return true;
  }
  if (itemId === I.FEIJOADA) {
    bolinha(ctx, 7.5, 9.5, 6, 4.5, '#1c1917');
    bolinha(ctx, 7.5, 7.5, 5.6, 2.6, '#44403c');
    bolinha(ctx, 7.5, 7.5, 4.8, 2, '#292524');
    for (const [x,y] of [[5,7],[8,6],[10,8],[6,9],[9,9]] as const) bolinha(ctx,x,y,1.3,1,'#7c2d12');
    px(ctx, 3, 12, '#f8fafc', 10, 1);
    return true;
  }
  if (itemId === I.HAMBURGUER) {
    bolinha(ctx, 7.5, 5.5, 5.5, 3, '#d97706');
    bolinha(ctx, 7.5, 5, 5, 2.6, '#f59e0b');
    for (const [x,y] of [[5,4],[8,3],[10,5]] as const) px(ctx,x,y,'#fef3c7',2,1);
    px(ctx, 2, 8, '#65a30d', 12, 2);
    px(ctx, 2, 10, '#7c2d12', 12, 2);
    bolinha(ctx, 7.5, 13, 5.5, 2.2, '#d97706');
    return true;
  }
  if (itemId === I.PIZZA) {
    for (let y = 3; y <= 13; y++) { const w = Math.round((y - 2) * 0.62); px(ctx, 8 - w, y, '#f59e0b', w * 2, 1); }
    px(ctx, 2, 3, '#b45309', 12, 2);
    for (const [x,y] of [[6,6],[9,8],[7,11]] as const) bolinha(ctx,x,y,1.6,1.6,'#dc2626');
    px(ctx, 5, 9, '#65a30d', 2, 1); px(ctx, 10, 5, '#65a30d', 2, 1);
    return true;
  }
  if (itemId === I.PASTEL) {
    bolinha(ctx, 7.5, 8.5, 6, 4.6, '#b45309');
    bolinha(ctx, 7.5, 8, 5.6, 4.2, '#fbbf24');
    bolinha(ctx, 6, 6.5, 3, 2, '#fde68a');
    for (let x = 3; x <= 12; x += 2) px(ctx, x, 12, '#b45309', 1, 1);
    return true;
  }
  if (itemId === I.COXINHA) {
    bolinha(ctx, 7.5, 10, 4.6, 4.2, '#b45309');
    bolinha(ctx, 7.5, 9.5, 4.2, 3.8, '#f59e0b');
    bolinha(ctx, 7.5, 5.5, 2.2, 2.6, '#f59e0b');
    bolinha(ctx, 6, 8, 1.8, 1.4, '#fde68a');
    px(ctx, 7, 2, '#fef3c7', 2, 2);
    return true;
  }
  if (itemId === I.ACAI) {
    bolinha(ctx, 7.5, 10, 5.6, 4.4, '#7c3aed');
    bolinha(ctx, 7.5, 8, 5.4, 2.8, '#6d28d9');
    bolinha(ctx, 7.5, 7.5, 4.6, 2.2, '#3b0764');
    bolinha(ctx, 6, 6.5, 1.5, 1.3, '#dc2626');
    px(ctx, 9, 5, '#fde047', 3, 2);
    px(ctx, 3, 13, '#4c1d95', 10, 1);
    return true;
  }
  if (itemId === I.GUARANA) {
    px(ctx, 5, 3, '#15803d', 6, 11);
    px(ctx, 5, 3, '#d1d5db', 6, 2);
    px(ctx, 5, 7, '#f8fafc', 6, 4);
    bolinha(ctx, 7, 9, 1.5, 1.5, '#dc2626');
    bolinha(ctx, 9.5, 9.5, 1.3, 1.3, '#b91c1c');
    px(ctx, 6, 4, '#bbf7d0', 1, 9);
    return true;
  }
  if (itemId === I.SUCO_LARANJA) {
    px(ctx, 4, 4, '#e0f2fe', 8, 10);
    px(ctx, 5, 6, '#fb923c', 6, 7);
    px(ctx, 5, 6, '#fdba74', 6, 2);
    linhaGorda(ctx, 10, 6, 13, 1, '#dc2626', 2);
    bolinha(ctx, 12.5, 3.5, 1.8, 1.8, '#f97316');
    return true;
  }
  if (itemId === I.BRIGADEIRO) {
    bolinha(ctx, 7.5, 9, 4.8, 4.4, '#292524');
    bolinha(ctx, 7.5, 8.5, 4.4, 4, '#451a03');
    for (const [x,y,c] of [[5,6,'#facc15'],[8,5,'#f472b6'],[10,8,'#38bdf8'],[6,10,'#4ade80'],[9,11,'#facc15']] as const) px(ctx,x,y,c,2,1);
    px(ctx, 3, 13, '#f472b6', 10, 2);
    return true;
  }
  if (itemId === I.QUEIJO) {
    for (let y = 4; y <= 12; y++) { const w = Math.round((y - 3) * 0.66); px(ctx, 8 - w, y, '#fde047', w * 2, 1); }
    px(ctx, 2, 12, '#ca8a04', 12, 2);
    for (const [x,y] of [[6,8],[9,10],[8,6]] as const) bolinha(ctx,x,y,1.4,1.4,'#eab308');
    return true;
  }
  if (itemId === I.SORVETE) {
    bolinha(ctx, 6, 5.5, 3.4, 3.2, '#f9a8d4');
    bolinha(ctx, 10, 5.5, 3.2, 3, '#92400e');
    bolinha(ctx, 5, 4.5, 1.4, 1.2, '#fbcfe8');
    for (let y = 8; y <= 14; y++) { const w = Math.max(1, 5 - (y - 8)); px(ctx, 8 - w, y, '#d97706', w * 2, 1); }
    px(ctx, 5, 10, '#b45309', 6, 1); px(ctx, 6, 12, '#b45309', 4, 1);
    return true;
  }
  if (itemId === I.BANANA) {
    for (let i = 0; i <= 8; i++) { const x = 3 + i; const y = 4 + Math.round(Math.sin(i / 8 * Math.PI) * 5); px(ctx, x, y, '#fde047', 3, 3); }
    for (let i = 0; i <= 8; i++) { const x = 3 + i; const y = 3 + Math.round(Math.sin(i / 8 * Math.PI) * 5); px(ctx, x, y, '#fef08a', 2, 1); }
    px(ctx, 11, 3, '#65a30d', 2, 3);
    return true;
  }
  // ---------- Comidas da farm e da plantação ----------
  if (itemId === I.BIFE_CRU || itemId === I.BIFE_ASSADO || itemId === I.CARNEIRO_CRU || itemId === I.CARNEIRO_ASSADO) {
    // Bife/carneiro: corte de carne com osso no meio; assado ganha listras da grelha.
    bolinha(ctx, 7.5, 8, 5.5, 4.5, lo);
    bolinha(ctx, 7.5, 7.5, 5, 4, main);
    bolinha(ctx, 6, 6, 2.5, 1.8, hi);
    bolinha(ctx, 9.5, 8.5, 1.6, 1.3, '#f8fafc'); // ossinho
    if (itemId === I.BIFE_ASSADO || itemId === I.CARNEIRO_ASSADO) {
      px(ctx, 4, 6, accent, 7, 1);
      px(ctx, 4, 9, accent, 7, 1);
    }
    return true;
  }
  if (itemId === I.PORCO_CRU || itemId === I.PORCO_ASSADO) {
    // Costelinha de porco: carne rosada com os ossinhos da costela.
    bolinha(ctx, 7.5, 8.5, 5.5, 4, lo);
    bolinha(ctx, 7.5, 8, 5, 3.6, main);
    for (const ox of [4, 6, 8, 10]) px(ctx, ox, 5, '#f8fafc', 1, 4);
    if (itemId === I.PORCO_ASSADO) px(ctx, 4, 10, accent, 8, 1);
    return true;
  }
  if (itemId === I.FRANGO_CRU || itemId === I.FRANGO_ASSADO) {
    // Coxa de frango com o ossinho aparecendo.
    bolinha(ctx, 6.5, 6.5, 4.2, 3.8, lo);
    bolinha(ctx, 6.5, 6, 3.8, 3.4, main);
    bolinha(ctx, 5.5, 5, 2, 1.5, hi);
    for (let i = 0; i < 4; i++) px(ctx, 9 + i, 9 + i, '#f8fafc', 2, 2);
    bolinha(ctx, 13.5, 13.5, 1.4, 1.4, '#f8fafc');
    if (itemId === I.FRANGO_ASSADO) px(ctx, 4, 7, accent, 5, 1);
    return true;
  }
  if (itemId === I.OVO) {
    bolinha(ctx, 7.5, 8.5, 4.4, 5.6, accent);
    bolinha(ctx, 7.5, 8, 4, 5.2, main);
    bolinha(ctx, 6, 5.8, 1.6, 2.4, '#ffffff');
    px(ctx, 9, 11, accent, 2, 2); // pintinha da casca
    contorno(ctx, shadeColor(accent, 0.6));
    return true;
  }
  if (itemId === I.LEITE) {
    // Garrafa de leite: vidro, leite branco e tampinha.
    px(ctx, 6, 1, '#dc2626', 4, 2);
    px(ctx, 6, 3, '#bae6fd', 4, 2);
    px(ctx, 5, 5, '#bae6fd', 6, 9);
    px(ctx, 6, 6, '#ffffff', 4, 7);
    px(ctx, 6, 6, '#e0f2fe', 1, 7);
    return true;
  }
  if (itemId === I.PAO) {
    bolinha(ctx, 7.5, 9, 5.8, 3.6, lo);
    bolinha(ctx, 7.5, 8.3, 5.4, 3.3, main);
    for (const ox of [5, 8, 11]) px(ctx, ox, 6, accent, 1, 3); // cortes do pão
    return true;
  }
  if (itemId === I.BATATA || itemId === I.BATATA_ASSADA) {
    bolinha(ctx, 7.5, 8.5, 4.6, 3.8, lo);
    bolinha(ctx, 7.5, 8, 4.2, 3.5, main);
    for (const [ox, oy] of [[5, 7], [9, 6], [7, 10], [10, 9]] as [number, number][]) px(ctx, ox, oy, accent);
    if (itemId === I.BATATA_ASSADA) {
      px(ctx, 4, 7, '#fef3c7', 8, 2); // miolo aberto da batata assada
      px(ctx, 6, 6, '#facc15', 3, 1); // manteiga derretendo
    }
    return true;
  }
  if (itemId === I.MILHO) {
    // Espiga de milho amarelinha com palha verde.
    px(ctx, 6, 2, accent, 4, 9);
    px(ctx, 6, 2, main, 4, 9);
    for (let y = 3; y <= 10; y += 2) px(ctx, 6, y, accent, 4, 1);
    px(ctx, 7, 2, hi, 1, 9);
    px(ctx, 4, 9, '#65a30d', 3, 5);
    px(ctx, 9, 9, '#4d7c0f', 3, 5);
    px(ctx, 7, 12, '#65a30d', 2, 3);
    return true;
  }
  if (itemId === I.MANDIOCA) {
    // Raiz de mandioca comprida, casca marrom e miolo claro na ponta.
    for (let i = 0; i < 10; i++) px(ctx, 3 + i, 11 - i, i < 2 ? '#f8fafc' : '#8a5a2b', 3, 3);
    for (let i = 2; i < 9; i++) px(ctx, 4 + i, 10 - i, '#a97c50', 1, 1);
    px(ctx, 12, 1, '#65a30d', 3, 2); // folhinha
    return true;
  }
  if (itemId === I.TRIGO) {
    // Feixe de trigo dourado.
    for (const ox of [4, 7, 10]) {
      px(ctx, ox, 7, '#a16207', 2, 8);
      bolinha(ctx, ox + 0.5, 4.5, 1.9, 3.2, main);
      px(ctx, ox, 3, hi, 2, 4);
    }
    px(ctx, 4, 11, accent, 8, 2); // amarrado do feixe
    return true;
  }
  if (itemId === I.CENOURA) {
    px(ctx, 4, 1, accent, 2, 4);
    px(ctx, 10, 1, accent, 2, 4);
    px(ctx, 7, 0, '#22c55e', 3, 5);
    for (let y = 0; y < 9; y++) {
      const w = Math.max(1, 6 - Math.floor(y * 0.7));
      px(ctx, 8 - Math.floor(w / 2), 5 + y, y % 3 === 2 ? lo : main, w, 1);
    }
    return true;
  }
  if (itemId === I.ABOBORA) {
    bolinha(ctx, 7.5, 9, 5.8, 4.6, lo);
    bolinha(ctx, 7.5, 8.6, 5.4, 4.3, main);
    for (const ox of [4, 7, 10]) px(ctx, ox, 5, accent, 1, 8); // gomos
    px(ctx, 7, 2, '#365314', 2, 3); // cabinho
    return true;
  }
  if (itemId === I.MELANCIA) {
    // Fatia de melancia: casca verde, polpa vermelha e sementinhas.
    bolinha(ctx, 7.5, 8.5, 6, 5, '#15803d');
    bolinha(ctx, 7.5, 8.5, 5.2, 4.2, '#f8fafc');
    bolinha(ctx, 7.5, 8.5, 4.6, 3.7, accent);
    for (const [ox, oy] of [[5, 7], [8, 6], [10, 8], [6, 10], [9, 11]] as [number, number][]) px(ctx, ox, oy, '#1c1917');
    return true;
  }
  if (itemId === I.FEIJAO) {
    // Vagem aberta com os grãozinhos de feijão.
    for (let i = 0; i < 10; i++) px(ctx, 2 + i, 12 - i, '#4d7c0f', 4, 4); // vagem grossa
    for (let i = 0; i < 10; i++) px(ctx, 3 + i, 11 - i, '#65a30d', 3, 3);
    for (const [ox, oy] of [[4, 10], [6, 8], [8, 6], [10, 4]] as [number, number][]) {
      bolinha(ctx, ox + 0.5, oy + 0.5, 1.9, 1.5, main); // graozinhos cheios
      px(ctx, ox, oy, hi, 2, 2);
    }
    contorno(ctx, '#365314');
    return true;
  }
  if (itemId === I.ARROZ) {
    // Tigelinha de arroz branquinho soltinho.
    bolinha(ctx, 7.5, 6.5, 4.6, 2.4, '#ffffff');
    for (const [ox, oy] of [[5, 5], [8, 4], [10, 6], [6, 7], [9, 7]] as [number, number][]) px(ctx, ox, oy, accent);
    px(ctx, 3, 8, '#2563eb', 10, 2);
    px(ctx, 4, 10, '#1d4ed8', 8, 3);
    px(ctx, 6, 13, '#1e3a8a', 4, 1);
    return true;
  }
  if (itemId === I.TOMATE) {
    bolinha(ctx, 7.5, 9, 5, 4.4, lo);
    bolinha(ctx, 7.5, 8.6, 4.7, 4.1, main);
    bolinha(ctx, 5.8, 6.8, 1.6, 1.3, hi);
    px(ctx, 4, 4, accent, 8, 2); // folhinha do tomate
    px(ctx, 7, 2, '#365314', 2, 3);
    return true;
  }
  if (itemId === I.COCO_VERDE) {
    bolinha(ctx, 7.5, 9.5, 5, 4.6, lo);
    bolinha(ctx, 7.5, 9, 4.7, 4.3, main);
    bolinha(ctx, 5.8, 7.3, 1.7, 1.4, hi);
    px(ctx, 6, 4, '#f8fafc', 3, 2); // buraquinho do canudo
    px(ctx, 8, 0, '#facc15', 2, 5); // canudinho grosso
    px(ctx, 9, 0, '#facc15', 3, 2);
    return true;
  }

  // ---------- Poções: garrafinha com o líquido da cor dela ----------
  if (info.kind === 'potion') {
    // Frasco cheio e brilhante: rolha grossa, gargalo largo, barriga
    // grande de vidro com o liquido da cor dela e bolhas subindo.
    px(ctx, 5, 0, '#a16207', 6, 3); // rolha
    px(ctx, 5, 0, '#d6a35c', 6, 1);
    px(ctx, 5, 3, '#bae6fd', 6, 3); // gargalo de vidro
    bolinha(ctx, 7.5, 10.5, 5.2, 4.8, '#bae6fd');
    bolinha(ctx, 7.5, 11, 4.5, 4.1, main); // líquido
    bolinha(ctx, 7.5, 12, 4.5, 3.2, lo); // sombra do fundo
    bolinha(ctx, 7.5, 10.8, 4.2, 3.4, main);
    px(ctx, 5, 8, '#ffffff', 2, 4); // brilho do vidro
    px(ctx, 8, 9, hi, 2, 2); // bolhas
    px(ctx, 10, 11, hi, 2, 2);
    px(ctx, 6, 12, hi, 2, 2);
    contorno(ctx, shadeColor(main, 0.4));
    return true;
  }

  // ---------- Materiais da farm ----------
  if (
    itemId === I.LA_BRANCA || itemId === I.LA_PRETA || itemId === I.LA_MARROM ||
    itemId === I.LA_CINZA || itemId === I.LA_ROSA || itemId === I.LA_DOURADA
  ) {
    // Novelo de lã fofinho da cor da ovelha (a dourada brilha).
    bolinha(ctx, 7.5, 8.5, 5.4, 4.8, lo);
    bolinha(ctx, 5.5, 6.5, 3.2, 2.8, main);
    bolinha(ctx, 9.8, 6.8, 3, 2.6, main);
    bolinha(ctx, 7.5, 10, 3.8, 3, main);
    bolinha(ctx, 6.3, 6, 1.4, 1.1, hi);
    if (itemId === I.LA_DOURADA) {
      px(ctx, 3, 3, '#fef08a');
      px(ctx, 12, 4, '#fef08a');
      px(ctx, 11, 12, '#fef08a');
    }
    return true;
  }
  if (itemId === I.COURO) {
    // Pedaço de couro com o formato da pele.
    px(ctx, 5, 3, main, 6, 3);
    px(ctx, 3, 5, main, 10, 6);
    px(ctx, 5, 11, main, 6, 3);
    px(ctx, 4, 6, hi, 3, 4);
    px(ctx, 10, 8, accent, 2, 3);
    return true;
  }
  if (itemId === I.PENA) {
    // Peninha branca com o cabinho no meio.
    for (let i = 0; i < 11; i++) {
      const w = i < 3 ? 4 + i : 7 - Math.floor((i - 3) / 2);
      px(ctx, 8 - Math.floor(w / 2) + Math.floor(i / 3), 1 + i, i % 2 ? main : hi, w, 1);
    }
    linhaGorda(ctx, 7, 2, 10, 14, accent, 2); // cabinho da pena
    contorno(ctx, shadeColor(accent, 0.55));
    return true;
  }
  if (info.seedCropBlock) {
    // Saquinho de sementes com a cor da comida que nasce dele.
    px(ctx, 5, 3, '#a16207', 6, 2); // boca amarrada do saquinho
    px(ctx, 4, 5, '#d6a35c', 8, 9);
    px(ctx, 4, 5, '#b45309', 8, 1);
    bolinha(ctx, 7.5, 10, 3, 2.8, main); // desenho da comida no saquinho
    px(ctx, 7, 6, accent, 2, 2); // brotinho
    px(ctx, 5, 12, accent, 2, 2); // sementinhas aparecendo
    px(ctx, 10, 12, accent, 2, 2);
    contorno(ctx, '#5c381b');
    return true;
  }

  // ---------- Gemas, plantas das dimensões e chaves ----------
  const gemas: number[] = [I.DIAMOND, I.EMERALD, I.TOPAZ, I.AMETISTA, I.TURMALINA, I.AGUA_MARINHA, I.OPALA, I.CITRINO, I.QUARTZO_ROSA, I.QUARTZO];
  if (gemas.includes(itemId)) {
    // Drop da gema em montinho piramidal pixelado, na cor dela.
    desenharMontinho(ctx, coresMontinho(main, accent));
    return true;
  }
  if (itemId === I.ERVA_DOURADA || itemId === I.FLOR_SOMBRIA) {
    // Florzinha com caule e folhas, da cor da dimensão dela.
    px(ctx, 7, 8, '#365314', 2, 7);
    px(ctx, 4, 11, '#4d7c0f', 3, 2);
    px(ctx, 9, 12, '#4d7c0f', 3, 2);
    for (const [ox, oy] of [[7, 2], [4, 4], [10, 4], [5, 7], [9, 7]] as [number, number][]) {
      bolinha(ctx, ox + 0.5, oy + 0.5, 1.8, 1.8, main);
    }
    bolinha(ctx, 7.5, 5, 1.7, 1.7, accent);
    return true;
  }
  if (itemId === I.COGUMELO_DOURADO_ITEM || itemId === I.COGUMELO_SOMBRIO_ITEM) {
    bolinha(ctx, 7.5, 6.5, 5.4, 3.6, lo);
    bolinha(ctx, 7.5, 6, 5, 3.3, main);
    for (const [ox, oy] of [[5, 5], [9, 4], [7, 7]] as [number, number][]) px(ctx, ox, oy, '#f8fafc', 2, 1);
    px(ctx, 6, 9, '#f8fafc', 4, 5); // cabinho
    px(ctx, 6, 13, accent, 4, 1);
    return true;
  }
  if (itemId === I.CHAVE_SOMBRIA || itemId === I.CHAVE_DO_BRASIL) {
    // Chave dourada/sombria: argola, haste e dentinhos.
    bolinha(ctx, 5, 5, 3.2, 3.2, main);
    ctx.clearRect(4, 4, 3, 3); // buraco da argola da chave
    for (let i = 0; i < 7; i++) px(ctx, 7 + i, 7 + i, main, 2, 2);
    px(ctx, 12, 11, accent, 3, 2);
    px(ctx, 11, 13, accent, 2, 2);
    px(ctx, 3, 3, hi, 2, 1);
    contorno(ctx, shadeColor(main, 0.4));
    return true;
  }
  if (itemId === I.CORACAO_DOURADO) {
    // Coração Dourado: coração de ouro brilhando com gema verde no meio.
    bolinha(ctx, 5, 6, 3.2, 3.2, lo);
    bolinha(ctx, 11, 6, 3.2, 3.2, lo);
    bolinha(ctx, 5, 5.5, 2.8, 2.8, main);
    bolinha(ctx, 11, 5.5, 2.8, 2.8, main);
    for (let i = 0; i < 6; i++) px(ctx, 3 + i, 8 + i, main, 10 - i * 2, 1);
    px(ctx, 4, 4, '#fef9c3', 2, 2); // brilho
    bolinha(ctx, 8, 8, 1.6, 1.6, '#22c55e'); // gema do tesouro
    px(ctx, 7, 7, '#bbf7d0');
    contorno(ctx, '#713f12');
    return true;
  }
  if (itemId === I.ESPADA_DOURADA_LENDARIA) {
    // Espada Dourada Lendária: lâmina de ouro com gema verde no punho.
    linhaGorda(ctx, 6, 9, 13, 2, lo, 4); // lamina larga de ouro
    linhaGorda(ctx, 5, 8, 12, 1, main, 3);
    linhaGorda(ctx, 5, 8, 12, 1, '#fef9c3', 2); // fio brilhando
    px(ctx, 13, 0, '#fef9c3', 3, 3); // ponta brilhando
    linhaGorda(ctx, 3, 8, 8, 13, accent, 3); // guarda grossa
    linhaGorda(ctx, 2, 14, 5, 11, '#5c381b', 3); // cabo
    bolinha(ctx, 5.5, 10.5, 1.9, 1.9, '#22c55e'); // gema
    px(ctx, 5, 9, '#bbf7d0', 2, 2);
    contorno(ctx, '#713f12');
    return true;
  }
  if (itemId === I.PEITORAL_DOURADO_LENDARIO) {
    // Peitoral Dourado Lendário: placa de ouro com gema verde no peito.
    px(ctx, 3, 3, lo, 10, 11);
    px(ctx, 4, 4, main, 8, 9);
    px(ctx, 2, 3, main, 3, 4); // ombreiras
    px(ctx, 11, 3, main, 3, 4);
    px(ctx, 6, 3, '#fef9c3', 4, 2); // gola brilhando
    bolinha(ctx, 8, 8, 2.2, 2.2, '#22c55e'); // gema do tesouro
    px(ctx, 7, 7, '#bbf7d0');
    px(ctx, 4, 12, accent, 8, 1); // cinto
    return true;
  }
  if (itemId === I.COROA_DO_BRASIL || itemId === I.COROA_DOURADA) {
    // Coroa dourada com as cores do Brasil.
    px(ctx, 3, 6, main, 2, 5);
    px(ctx, 7, 4, main, 2, 7);
    px(ctx, 11, 6, main, 2, 5);
    px(ctx, 3, 10, main, 10, 3);
    px(ctx, 3, 12, lo, 10, 1);
    px(ctx, 4, 5, '#facc15');
    px(ctx, 7, 3, '#22c55e');
    px(ctx, 11, 5, '#2563eb');
    px(ctx, 7, 10, '#22c55e', 2, 2);
    contorno(ctx, '#713f12');
    return true;
  }

  // Livros encantados coloridos por tipo (design da imagem do
  // Gilberto): capa escura com cantos dourados, aura/brilho da cor
  // do encantamento e simbolo desenhado na capa.
  const LIVROS_ENCANTADOS: Record<number, { cor: string; escura: string; simbolo: string }> = {
    [I.LIVRO_DANO]: { cor: '#ef4444', escura: '#450a0a', simbolo: 'espada' },
    [I.LIVRO_PROTECAO]: { cor: '#38bdf8', escura: '#082f49', simbolo: 'escudo' },
    [I.LIVRO_VELOCIDADE]: { cor: '#4ade80', escura: '#052e16', simbolo: 'botas' },
    [I.LIVRO_DURABILIDADE]: { cor: '#22d3ee', escura: '#083344', simbolo: 'diamante' },
    [I.LIVRO_EFICIENCIA]: { cor: '#facc15', escura: '#422006', simbolo: 'picareta' },
    [I.LIVRO_FORTUNA]: { cor: '#22c55e', escura: '#052e16', simbolo: 'trevo' },
    [I.LIVRO_TOQUE_SUAVE]: { cor: '#f9a8d4', escura: '#500724', simbolo: 'luva' },
    [I.LIVRO_CHAMA]: { cor: '#fb923c', escura: '#431407', simbolo: 'fogo' },
    [I.LIVRO_INFINIDADE]: { cor: '#c084fc', escura: '#3b0764', simbolo: 'olho' },
    [I.LIVRO_PODER]: { cor: '#60a5fa', escura: '#172554', simbolo: 'arco' },
    [I.LIVRO_REPULSAO]: { cor: '#a5f3fc', escura: '#164e63', simbolo: 'vento' },
    [I.LIVRO_ASPECTO_FLAMEJANTE]: { cor: '#f97316', escura: '#431407', simbolo: 'fogo' },
    [I.LIVRO_SAQUE]: { cor: '#fbbf24', escura: '#451a03', simbolo: 'saco' },
    [I.LIVRO_RESPIRACAO]: { cor: '#7dd3fc', escura: '#0c2d48', simbolo: 'bolhas' },
    [I.LIVRO_AGILIDADE_AQUATICA]: { cor: '#2dd4bf', escura: '#042f2e', simbolo: 'peixe' },
    [I.LIVRO_PASSOS_GELADOS]: { cor: '#bae6fd', escura: '#082f49', simbolo: 'gelo' },
    [I.LIVRO_ESPINHOS]: { cor: '#a3e635', escura: '#1a2e05', simbolo: 'espinho' },
    [I.LIVRO_REMENDO]: { cor: '#34d399', escura: '#022c22', simbolo: 'coracao' },
    [I.LIVRO_QUEDA_SUAVE]: { cor: '#e7e5e4', escura: '#292524', simbolo: 'pena' },
    [I.LIVRO_PROTECAO_FOGO]: { cor: '#f87171', escura: '#450a0a', simbolo: 'escudo' },
    [I.LIVRO_PROTECAO_PROJETEIS]: { cor: '#93c5fd', escura: '#172554', simbolo: 'escudo' },
    [I.LIVRO_IMPACTO]: { cor: '#fde047', escura: '#422006', simbolo: 'explosao' },
    [I.LIVRO_JULGAMENTO]: { cor: '#d8b4fe', escura: '#3b0764', simbolo: 'caveira' },
    [I.LIVRO_RUINA_ARTROPODES]: { cor: '#84cc16', escura: '#1a2e05', simbolo: 'aranha' },
  };
  const livroEnc = LIVROS_ENCANTADOS[itemId];
  if (livroEnc) {
    const { cor, escura, simbolo } = livroEnc;
    // Aura colorida em volta do livro
    bolinha(ctx, 7.5, 7.5, 7.6, 7.6, shadeColor(cor, 0.45));
    bolinha(ctx, 7.5, 7.5, 6.6, 6.6, shadeColor(cor, 0.7));
    // Capa escura + paginas + lombada
    px(ctx, 3, 2, '#fef3c7', 10, 12);
    px(ctx, 2, 1, escura, 11, 13);
    px(ctx, 2, 1, shadeColor(escura, 0.6), 2, 13);
    px(ctx, 12, 2, '#fef3c7', 1, 11);
    // Cantos dourados
    for (const [cx, cy] of [[2, 1], [11, 1], [2, 12], [11, 12]] as [number, number][]) {
      px(ctx, cx, cy, '#f59e0b', 2, 2);
    }
    px(ctx, 4, 2, cor, 8, 1); // filete da cor no topo
    // Simbolo do encantamento no meio da capa
    const S = cor;
    if (simbolo === 'espada') {
      for (let i = 0; i < 6; i++) px(ctx, 5 + i, 9 - i, S, 2, 2);
      px(ctx, 5, 10, '#f59e0b', 3, 1); px(ctx, 5, 11, '#92400e', 1, 2);
    } else if (simbolo === 'escudo') {
      px(ctx, 5, 4, S, 6, 5); px(ctx, 6, 9, S, 4, 2); px(ctx, 7, 11, S, 2, 1);
      px(ctx, 7, 5, '#ffffff', 2, 4);
    } else if (simbolo === 'botas') {
      px(ctx, 5, 4, S, 2, 6); px(ctx, 5, 9, S, 4, 2);
      px(ctx, 10, 4, S, 2, 6); px(ctx, 10, 9, S, 3, 2);
    } else if (simbolo === 'diamante') {
      px(ctx, 5, 5, S, 6, 2); px(ctx, 6, 7, S, 4, 2); px(ctx, 7, 9, S, 2, 3);
      px(ctx, 6, 5, '#ffffff', 2, 1);
    } else if (simbolo === 'picareta') {
      px(ctx, 4, 4, S, 8, 2); px(ctx, 4, 6, S, 2, 2); px(ctx, 10, 6, S, 2, 2);
      px(ctx, 7, 6, '#b45309', 2, 6);
    } else if (simbolo === 'trevo') {
      bolinha(ctx, 6, 6, 2, 2, S); bolinha(ctx, 10, 6, 2, 2, S);
      bolinha(ctx, 6, 10, 2, 2, S); bolinha(ctx, 10, 10, 2, 2, S);
      px(ctx, 7, 9, '#166534', 1, 4);
    } else if (simbolo === 'luva') {
      px(ctx, 6, 5, S, 5, 6); px(ctx, 5, 7, S, 2, 3); px(ctx, 6, 11, '#f59e0b', 5, 1);
    } else if (simbolo === 'fogo') {
      bolinha(ctx, 8, 9, 3.4, 4, '#ea580c');
      bolinha(ctx, 8, 9.5, 2.4, 3.2, S);
      bolinha(ctx, 8, 10.5, 1.3, 1.8, '#fef08a');
      px(ctx, 7, 3, S, 2, 3);
    } else if (simbolo === 'olho') {
      bolinha(ctx, 8, 8, 4.4, 2.8, '#ffffff');
      bolinha(ctx, 8, 8, 2.2, 2.2, S);
      bolinha(ctx, 8, 8, 1, 1, '#1e1033');
    } else if (simbolo === 'arco') {
      for (let i = 0; i < 7; i++) { px(ctx, 5 + Math.round(Math.sin(i / 6 * Math.PI) * 2), 4 + i, S, 1, 1); }
      px(ctx, 5, 4, '#f8fafc', 1, 8);
      px(ctx, 6, 7, '#f59e0b', 6, 1); px(ctx, 11, 6, S, 2, 3);
    } else if (simbolo === 'vento') {
      px(ctx, 4, 6, S, 7, 1); px(ctx, 6, 8, S, 6, 1); px(ctx, 4, 10, S, 5, 1);
      px(ctx, 11, 5, S, 1, 2); px(ctx, 9, 9, S, 1, 2);
    } else if (simbolo === 'saco') {
      bolinha(ctx, 8, 9.5, 3.6, 3.4, S);
      px(ctx, 7, 4, '#f59e0b', 2, 2); px(ctx, 6, 6, '#92400e', 4, 1);
      px(ctx, 7, 9, '#fffbeb', 2, 2);
    } else if (simbolo === 'bolhas') {
      bolinha(ctx, 6, 9, 2.4, 2.4, S); bolinha(ctx, 10.5, 6, 1.8, 1.8, S);
      bolinha(ctx, 9, 11, 1.4, 1.4, S); px(ctx, 5, 8, '#ffffff');
    } else if (simbolo === 'peixe') {
      bolinha(ctx, 7.5, 8, 4, 2.4, S);
      px(ctx, 11, 6, S, 2, 2); px(ctx, 11, 9, S, 2, 2);
      px(ctx, 5, 7, '#082f49', 1, 1);
    } else if (simbolo === 'gelo') {
      px(ctx, 7, 3, S, 2, 10); px(ctx, 4, 7, S, 8, 2);
      px(ctx, 5, 4, S, 1, 1); px(ctx, 11, 4, S, 1, 1);
      px(ctx, 5, 11, S, 1, 1); px(ctx, 11, 11, S, 1, 1);
    } else if (simbolo === 'espinho') {
      for (const [ox, oy] of [[5, 10], [7, 7], [9, 4]] as [number, number][]) {
        px(ctx, ox, oy, S, 2, 2); px(ctx, ox + 1, oy - 2, S, 1, 2);
      }
      px(ctx, 4, 12, '#365314', 8, 1);
    } else if (simbolo === 'coracao') {
      bolinha(ctx, 6, 7, 2.2, 2.2, S); bolinha(ctx, 10, 7, 2.2, 2.2, S);
      px(ctx, 5, 8, S, 6, 2); px(ctx, 6, 10, S, 4, 1); px(ctx, 7, 11, S, 2, 1);
    } else if (simbolo === 'pena') {
      for (let i = 0; i < 7; i++) px(ctx, 6 + Math.round(i / 2), 11 - i, S, 3, 1);
      px(ctx, 6, 11, '#f59e0b', 1, 2);
    } else if (simbolo === 'explosao') {
      bolinha(ctx, 8, 8, 3.4, 3.4, '#ea580c');
      bolinha(ctx, 8, 8, 2.2, 2.2, S);
      for (const [ox, oy] of [[8, 2], [8, 13], [2, 8], [13, 8], [4, 4], [12, 4], [4, 12], [12, 12]] as [number, number][]) px(ctx, ox, oy, S, 1, 1);
    } else if (simbolo === 'caveira') {
      px(ctx, 5, 4, '#f8fafc', 6, 6); px(ctx, 6, 10, '#f8fafc', 4, 2);
      px(ctx, 6, 7, escura, 2, 2); px(ctx, 9, 7, escura, 2, 2);
      px(ctx, 7, 11, escura, 1, 1); px(ctx, 9, 11, escura, 1, 1);
      px(ctx, 5, 3, S, 6, 1);
    } else if (simbolo === 'aranha') {
      bolinha(ctx, 8, 8.5, 2.6, 2.4, '#1c1917');
      px(ctx, 7, 7, '#ef4444'); px(ctx, 9, 7, '#ef4444');
      for (const oy of [5, 7, 9, 11]) { px(ctx, 3, oy, S, 3, 1); px(ctx, 11, oy, S, 3, 1); }
    }
    // Brilhinhos da aura
    px(ctx, 1, 3, cor); px(ctx, 14, 5, cor); px(ctx, 13, 13, cor); px(ctx, 2, 12, cor);
    return true;
  }
  if (itemId === I.LIVRO_PORTAIS) {
    // Guia dos Portais: capa marrom de couro, páginas claras do lado,
    // portal verde/dourado e portal roxo desenhados na capa.
    px(ctx, 3, 2, '#fef3c7', 10, 12); // páginas
    px(ctx, 2, 1, main, 11, 13); // capa
    px(ctx, 2, 1, lo, 2, 13); // lombada
    px(ctx, 2, 1, accent, 11, 1);
    px(ctx, 2, 13, accent, 11, 1);
    px(ctx, 12, 2, '#fef3c7', 1, 11); // borda das páginas
    // Portal do Tesouro (verde com dourado) na capa
    px(ctx, 5, 4, '#15803d', 3, 6);
    px(ctx, 6, 5, '#22c55e', 1, 4);
    px(ctx, 5, 4, '#facc15', 3, 1);
    // Portal Sombrio (roxo com vermelho) na capa
    px(ctx, 9, 4, '#3b0764', 3, 6);
    px(ctx, 10, 5, '#7e22ce', 1, 4);
    px(ctx, 9, 4, '#f87171', 3, 1);
    px(ctx, 5, 11, accent, 7, 1); // faixa dourada do título
    return true;
  }
  if (itemId === I.LIVRO_CONSTRUCAO || itemId === I.LIVRO_FARMS || itemId === I.LIVRO_COMUM) {
    // Livros novos: capa propria com desenho na frente.
    px(ctx, 3, 2, '#fef3c7', 10, 12);
    px(ctx, 2, 1, main, 11, 13);
    px(ctx, 2, 1, lo, 2, 13);
    px(ctx, 12, 2, '#fef3c7', 1, 11);
    if (itemId === I.LIVRO_CONSTRUCAO) {
      // Casinha com telhado inclinado na capa.
      px(ctx, 6, 3, '#b45309', 4, 2);
      px(ctx, 5, 5, '#d97706', 6, 2);
      px(ctx, 5, 7, '#fef3c7', 6, 5);
      px(ctx, 7, 9, '#92400e', 2, 3);
      px(ctx, 5, 8, '#38bdf8'); px(ctx, 10, 8, '#38bdf8');
    } else if (itemId === I.LIVRO_FARMS) {
      // Plantinha e cerca na capa.
      px(ctx, 7, 4, '#65a30d', 2, 6);
      px(ctx, 5, 4, '#84cc16', 2, 2); px(ctx, 9, 4, '#84cc16', 2, 2);
      px(ctx, 7, 3, '#facc15', 2, 2);
      px(ctx, 4, 11, '#b07a3f', 8, 1);
      px(ctx, 4, 10, '#8a5a2b', 1, 3); px(ctx, 11, 10, '#8a5a2b', 1, 3);
    } else {
      px(ctx, 5, 5, accent, 6, 1);
      px(ctx, 5, 8, '#fef3c7', 6, 1);
      px(ctx, 5, 10, '#fef3c7', 4, 1);
    }
    px(ctx, 4, 13, accent, 8, 1);
    return true;
  }
  if (itemId === I.PAPEL) {
    px(ctx, 4, 1, '#f8fafc', 8, 14);
    px(ctx, 4, 1, '#cbd5e1', 8, 1);
    for (const oy of [4, 7, 10]) px(ctx, 6, oy, '#94a3b8', 5, 1);
    px(ctx, 10, 12, '#e2e8f0', 2, 3);
    return true;
  }
  if (itemId === I.CANA_ACUCAR) {
    // Igual à cana do mundo: talos verde-claro com nós marcados e
    // folhas compridas no topo, igual Minecraft.
    for (const ox of [3, 7, 11]) {
      px(ctx, ox, 4, '#82c74c', 2, 11);
      px(ctx, ox, 4, '#558f31', 1, 11);
      px(ctx, ox + 1, 4, '#a8dc72', 1, 11);
      px(ctx, ox, 7, '#4e8f2e', 2, 1);
      px(ctx, ox, 11, '#4e8f2e', 2, 1);
      px(ctx, ox, 8, '#c4e88f', 2, 1);
      px(ctx, ox, 12, '#c4e88f', 2, 1);
    }
    px(ctx, 1, 2, '#5da83a', 3, 2); px(ctx, 12, 2, '#5da83a', 3, 2);
    px(ctx, 6, 1, '#478c2b', 1, 3); px(ctx, 9, 1, '#478c2b', 1, 3);
    return true;
  }
  if (itemId === I.ACUCAR) {
    // Acucar no montinho piramidal aprovado, branquinho com sombra.
    desenharMontinho(ctx, coresMontinho(main, accent));
    contorno(ctx, '#94a3b8');
    return true;
  }
  if (itemId === I.ARGILA) {
    // Bolotas de argila cinzenta empilhadas.
    bolinha(ctx, 5, 11, 3.6, 3.2, lo);
    bolinha(ctx, 11, 11, 3.6, 3.2, lo);
    bolinha(ctx, 8, 7.5, 4, 3.6, lo);
    bolinha(ctx, 5, 10.5, 3.2, 2.8, main);
    bolinha(ctx, 11, 10.5, 3.2, 2.8, main);
    bolinha(ctx, 8, 7, 3.6, 3.2, main);
    bolinha(ctx, 6.5, 5.8, 1.6, 1.2, hi);
    px(ctx, 10, 12, accent, 2, 2);
    contorno(ctx, shadeColor(main, 0.45));
    return true;
  }
  if (itemId === I.TIJOLO_ITEM) {
    px(ctx, 2, 5, '#7c2d12', 12, 7);
    px(ctx, 3, 6, '#b45309', 10, 5);
    px(ctx, 3, 6, '#d97706', 10, 1);
    px(ctx, 4, 9, '#92400e', 3, 1); px(ctx, 9, 8, '#92400e', 3, 1);
    return true;
  }
  if (itemId === I.TESOURA) {
    linhaGorda(ctx, 4, 11, 13, 2, '#cbd5e1', 3); // lamina de cima
    linhaGorda(ctx, 4, 4, 13, 13, '#94a3b8', 3); // lamina de baixo
    px(ctx, 12, 1, '#f1f5f9', 3, 3); px(ctx, 12, 12, '#cbd5e1', 3, 3); // pontas
    bolinha(ctx, 3, 13, 2.6, 2.6, '#64748b'); bolinha(ctx, 3, 3, 2.6, 2.6, '#64748b'); // argolas
    ctx.clearRect(2, 12, 2, 2); ctx.clearRect(2, 2, 2, 2);
    px(ctx, 7, 7, '#334155', 3, 3); // parafuso do meio
    contorno(ctx, '#334155');
    return true;
  }
  if (itemId === I.ISQUEIRO) {
    px(ctx, 5, 6, '#94a3b8', 6, 9);
    px(ctx, 5, 6, '#cbd5e1', 6, 2);
    px(ctx, 6, 3, '#64748b', 4, 3);
    px(ctx, 7, 1, '#f97316', 2, 3); px(ctx, 7, 2, '#facc15', 1, 2);
    px(ctx, 7, 10, '#334155', 2, 3);
    return true;
  }
  if (itemId === I.BUSSOLA || itemId === I.RELOGIO) {
    bolinha(ctx, 7.5, 8, 6, 6, lo);
    bolinha(ctx, 7.5, 8, 5.2, 5.2, itemId === I.BUSSOLA ? '#f8fafc' : '#fef9c3');
    if (itemId === I.BUSSOLA) {
      px(ctx, 7, 3, '#dc2626', 2, 5); px(ctx, 7, 8, '#334155', 2, 5);
      px(ctx, 3, 7, '#94a3b8', 2, 2); px(ctx, 11, 7, '#94a3b8', 2, 2);
    } else {
      px(ctx, 7, 4, '#92400e', 2, 4); px(ctx, 8, 7, '#92400e', 4, 2);
      px(ctx, 7, 2, '#b45309', 2, 2);
    }
    px(ctx, 7, 7, '#facc15', 2, 2);
    return true;
  }
  if (itemId === I.MAPA_ITEM) {
    px(ctx, 1, 3, '#fef3c7', 14, 10);
    px(ctx, 1, 3, '#d6a35c', 14, 1); px(ctx, 1, 12, '#d6a35c', 14, 1);
    px(ctx, 5, 3, '#e7c98a', 1, 10); px(ctx, 10, 3, '#e7c98a', 1, 10);
    px(ctx, 2, 8, '#38bdf8', 5, 2); px(ctx, 9, 5, '#65a30d', 4, 3);
    px(ctx, 11, 9, '#dc2626', 2, 2);
    return true;
  }
  if (itemId === I.MACA || itemId === I.MACA_DOURADA) {
    bolinha(ctx, 7.5, 9, 5, 4.6, lo);
    bolinha(ctx, 7.5, 8.5, 4.6, 4.2, main);
    bolinha(ctx, 5.8, 6.5, 1.6, 2, hi);
    px(ctx, 7, 2, '#78350f', 2, 3);
    px(ctx, 9, 2, '#65a30d', 4, 2);
    if (itemId === I.MACA_DOURADA) { px(ctx, 4, 5, '#fef08a'); px(ctx, 11, 10, '#fef08a'); }
    return true;
  }
  if (itemId === I.BOLO) {
    px(ctx, 2, 8, '#f8fafc', 12, 6);
    px(ctx, 2, 8, '#dc2626', 12, 2);
    px(ctx, 2, 12, '#d6a35c', 12, 2);
    for (const ox of [4, 7, 10]) { px(ctx, ox, 5, '#dc2626', 2, 2); px(ctx, ox, 7, '#65a30d', 1, 1); }
    return true;
  }
  if (itemId === I.BISCOITO) {
    bolinha(ctx, 7.5, 8, 6, 5, lo);
    bolinha(ctx, 7.5, 7.5, 5.5, 4.6, main);
    for (const [ox, oy] of [[5, 6], [9, 5], [7, 9], [11, 8], [4, 10]] as [number, number][]) px(ctx, ox, oy, accent, 2, 2);
    return true;
  }
  if (itemId === I.TORTA_ABOBORA) {
    bolinha(ctx, 7.5, 9, 6.2, 4.2, '#b45309');
    bolinha(ctx, 7.5, 8.5, 5.8, 3.8, '#ea580c');
    bolinha(ctx, 7.5, 7.8, 3.4, 2, '#f97316');
    px(ctx, 7, 6, '#f8fafc', 2, 2);
    return true;
  }
  if (itemId === I.ENSOPADO_COGUMELO) {
    px(ctx, 2, 8, '#92400e', 12, 5);
    px(ctx, 3, 13, '#78350f', 10, 2);
    bolinha(ctx, 7.5, 8, 5.8, 2.2, '#b45309');
    px(ctx, 5, 6, '#dc2626', 3, 2); px(ctx, 9, 6, '#facc15', 3, 2);
    px(ctx, 6, 3, '#e2e8f0', 1, 3); px(ctx, 10, 3, '#e2e8f0', 1, 3);
    return true;
  }
  if (itemId === I.FRASCO_VIDRO) {
    px(ctx, 6, 1, '#bae6fd', 4, 3);
    px(ctx, 5, 4, '#bae6fd', 6, 10);
    px(ctx, 6, 5, '#e0f2fe', 2, 8);
    px(ctx, 5, 13, '#38bdf8', 6, 1);
    return true;
  }
  if (itemId === I.OLHO_ARANHA) {
    bolinha(ctx, 7.5, 8, 5.4, 5, '#7c2d12');
    bolinha(ctx, 7.5, 8, 4.6, 4.2, '#991b1b');
    bolinha(ctx, 7.5, 8, 2.2, 2.2, '#ef4444');
    px(ctx, 6, 6, '#fecaca', 2, 2);
    return true;
  }
  if (itemId === I.PLACA_MADEIRA) {
    px(ctx, 2, 3, '#8a5a2b', 12, 7);
    px(ctx, 3, 4, '#b07a3f', 10, 5);
    px(ctx, 5, 6, '#5c381b', 6, 2); px(ctx, 5, 8, '#5c381b', 4, 1);
    px(ctx, 6, 10, '#8a5a2b', 3, 5);
    contorno(ctx, '#3a2110');
    return true;
  }
  if (itemId === I.TELHADO_BARRO_ITEM || itemId === I.TELHADO_MADEIRA_ITEM ||
      itemId === I.TELHADO_PEDRA_ITEM || itemId === I.TELHADO_PALHA_ITEM) {
    // Telhado novo estilo Hytale: duas aguas grossas com cumeeira
    // redonda e faixa de beiral embaixo, fileiras de telha marcadas.
    for (let y = 3; y <= 11; y++) {
      const margem = Math.max(0, 7 - (y - 2));
      const cor = y % 3 === 0 ? lo : main;
      px(ctx, margem, y, cor, 16 - margem * 2, 1);
      px(ctx, margem, y, hi, 2, 1);
      px(ctx, 14 - margem, y, lo, 2, 1);
    }
    px(ctx, 6, 1, hi, 4, 3); // cumeeira grossa
    px(ctx, 7, 1, '#ffffff', 1, 2);
    px(ctx, 0, 12, accent, 16, 3); // faixa do beiral
    px(ctx, 0, 12, hi, 16, 1);
    for (const ox of [2, 6, 10, 14]) px(ctx, ox, 13, lo, 1, 2);
    contorno(ctx, shadeColor(accent, 0.55));
    return true;
  }
  if (itemId === I.MONTADOR_TELHADO) {
    // Montador: telhadinho dourado com martelo por cima.
    for (let y = 8; y <= 12; y++) {
      const margem = Math.max(0, 6 - (y - 7));
      px(ctx, margem, y, y % 2 ? '#b45309' : '#d97706', 16 - margem * 2, 1);
    }
    px(ctx, 6, 6, '#f59e0b', 4, 3);
    px(ctx, 0, 13, '#78350f', 16, 2);
    linhaGorda(ctx, 4, 12, 10, 4, '#8a5a2b', 3); // cabo do martelo
    px(ctx, 8, 1, '#64748b', 7, 4); // cabeca do martelo
    px(ctx, 8, 1, '#cbd5e1', 7, 1);
    px(ctx, 13, 2, '#334155', 2, 3);
    contorno(ctx, '#451a03');
    return true;
  }
  if (itemId === I.CRISTAL_BRASA_VIVA) {
    // Po de Brasa Viva: montinho piramidal VERDE NEON brilhante.
    desenharMontinho(ctx, {
      d: '#052e16', s: '#15803d', m: '#22c55e', l: '#39ff14', h: '#d2ffb3', y: '#eaffb0',
    });
    return true;
  }
  if (itemId === I.COAL) {
    // Carvao em montinho piramidal de cinzas escuras com brilho.
    desenharMontinho(ctx, {
      d: '#09090b', s: '#27272a', m: '#3f3f46', l: '#52525b', h: '#a1a1aa', y: '#71717a',
    });
    return true;
  }
  if (itemId === I.IRON_INGOT || itemId === I.GOLD_INGOT || itemId === I.REDSTONE || itemId === I.POLVORA) {
    // Barra de ferro/ouro e pos (redstone/polvora) no mesmo montinho,
    // cada um na sua cor.
    desenharMontinho(ctx, coresMontinho(main, accent));
    return true;
  }
  if (itemId === B.PLACA_PRESSAO_MADEIRA || itemId === B.PLACA_PRESSAO_PEDRA) {
    // Placa de pressao igual a do Minecraft, vista de cima:
    // madeira em tabuas horizontais / pedra cinza lisa.
    px(ctx, 1, 4, lo, 14, 9);
    px(ctx, 2, 5, main, 12, 7);
    px(ctx, 2, 5, hi, 12, 1);
    if (itemId === B.PLACA_PRESSAO_MADEIRA) {
      px(ctx, 2, 7, lo, 12, 1); px(ctx, 2, 10, lo, 12, 1);
      px(ctx, 5, 6, hi, 4, 1); px(ctx, 9, 9, hi, 3, 1);
    } else {
      px(ctx, 4, 7, hi, 2, 1); px(ctx, 10, 9, lo, 2, 1); px(ctx, 6, 10, hi, 2, 1);
    }
    px(ctx, 2, 12, lo, 12, 1);
    return true;
  }
  if (itemId === B.FIO_BRASA_VIVA) {
    // Fio de Brasa Viva: trilha de cristalzinhos em cruz.
    px(ctx, 6, 1, '#22c55e', 4, 14);
    px(ctx, 1, 6, '#22c55e', 14, 4);
    for (const [ox, oy] of [[7,2],[7,6],[7,11],[2,7],[11,7]] as [number,number][]) {
      px(ctx, ox, oy, '#39ff14', 2, 2);
    }
    px(ctx, 7, 7, '#eaffb0', 2, 2);
    return true;
  }
  if (itemId === B.PISTAO_N || itemId === B.PISTAO_GRUDENTO_N || itemId === B.BRASA_VIVA_ORE) {
    if (itemId === B.BRASA_VIVA_ORE) {
      px(ctx, 1, 2, '#4a453f', 14, 12);
      px(ctx, 2, 3, '#6a6357', 12, 10);
      px(ctx, 3, 4, '#7c766c', 3, 1); px(ctx, 10, 12, '#7c766c', 3, 1);
      for (const [ox, oy] of [[4,5],[10,4],[7,10],[12,11]] as [number,number][]) {
        // Losango de cristal: pontas, meio claro e nucleo de brasa.
        px(ctx, ox + 1, oy, '#39ff14');
        px(ctx, ox, oy + 1, '#39ff14', 3, 1);
        px(ctx, ox + 1, oy + 1, '#eaffb0');
        px(ctx, ox + 1, oy + 2, '#8aff5a');
      }
      return true;
    }
    // Pistao de frente: caixa de pedra, cinta de ferro, frente do material.
    px(ctx, 1, 2, '#4b4f55', 14, 12);
    px(ctx, 2, 3, '#7a7f85', 12, 10);
    px(ctx, 2, 3, '#8a5a2b', 12, 2);
    px(ctx, 4, 6, lo, 8, 6);
    px(ctx, 5, 7, main, 6, 4);
    px(ctx, 7, 8, '#39ff14', 2, 2);
    return true;
  }
  if (ehArco(itemId)) {
    // Arco: madeira curvada com corda e flecha encaixada.
    const arco: [number, number][] = [[7,1],[5,2],[3,4],[2,6],[2,9],[3,11],[5,13],[7,14]];
    for (const [x,y] of arco) pincel(ctx, x, y, itemId === I.ARCO ? '#8b5a2b' : main, 3);
    for (const [x,y] of arco) px(ctx, x - 1, y - 1, itemId === I.ARCO ? '#c98f4e' : hi, 2, 2);
    px(ctx, 7, 1, '#f8fafc', 2, 14); // corda grossa
    px(ctx, 1, 7, '#d6c7a8', 13, 2); // flecha encaixada
    px(ctx, 13, 6, '#94a3b8', 3, 4); // ponta
    px(ctx, 0, 4, '#f8fafc', 3, 3); px(ctx, 0, 9, '#f8fafc', 3, 3); // penas
    contorno(ctx, '#3a2110');
    return true;
  }
  if (itemId === I.FLECHA) {
    // Flecha diagonal: ponta de pedra, haste e penas brancas.
    linhaGorda(ctx, 3, 12, 12, 3, '#a97c50', 3); // haste grossa
    linhaGorda(ctx, 3, 11, 12, 2, '#c98f4e', 2);
    px(ctx, 11, 0, '#94a3b8', 4, 4); px(ctx, 13, 1, '#e2e8f0', 2, 2); // ponta de pedra
    px(ctx, 0, 10, '#f8fafc', 4, 3); px(ctx, 1, 13, '#e2e8f0', 3, 3); // penas
    contorno(ctx, '#3a2110');
    return true;
  }
  if (itemId === I.SELA_COURO) {
    // Sela de couro: assento marrom, aba lateral, estribo de ferro e fivela dourada.
    px(ctx, 4, 3, '#78350f', 8, 2); // topo do assento
    px(ctx, 3, 5, '#92400e', 10, 3); // assento de couro
    px(ctx, 4, 5, '#b45309', 8, 1); // brilho do couro
    px(ctx, 3, 8, '#7c2d12', 3, 5); // aba lateral
    px(ctx, 10, 8, '#7c2d12', 3, 5);
    px(ctx, 6, 8, '#451a03', 4, 2); // barrigueira
    px(ctx, 7, 10, '#facc15', 2, 2); // fivela dourada
    px(ctx, 4, 13, '#94a3b8', 2, 2); // estribo de ferro
    px(ctx, 10, 13, '#94a3b8', 2, 2);
    px(ctx, 5, 4, '#fde68a', 2, 2); px(ctx, 10, 4, '#fde68a', 2, 2); // tachinhas
    contorno(ctx, '#451a03');
    return true;
  }
  if (itemId === I.COLEIRA) {
    // Coleira vermelha em anel, com plaquinha dourada embaixo.
    for (let y = 2; y <= 11; y++) for (let x = 2; x <= 13; x++) {
      const d = Math.hypot(x - 7.5, y - 6.5);
      if (d >= 3.4 && d <= 5.2) px(ctx, x, y, y < 6 ? '#ef4444' : '#b91c1c');
    }
    px(ctx, 6, 11, '#facc15', 4, 4); // plaquinha
    px(ctx, 7, 12, '#b45309', 2, 2);
    px(ctx, 11, 3, '#f8fafc', 2, 2); // brilho
    contorno(ctx, '#7f1d1d');
    return true;
  }
  if (itemId === I.CENOURA_NO_PALITO) {
    // Cenoura pendurada no fio, na ponta do palito.
    linhaGorda(ctx, 2, 14, 11, 5, '#8b5a2b', 3); // palito grosso
    px(ctx, 11, 4, '#e2e8f0', 2, 6); // fio grosso
    px(ctx, 10, 1, '#16a34a', 2, 3); px(ctx, 13, 1, '#22c55e', 2, 3); // folhas
    px(ctx, 10, 4, '#f97316', 5, 3); // cenoura
    px(ctx, 11, 7, '#ea580c', 3, 3);
    px(ctx, 12, 10, '#c2410c', 1, 3); // pontinha
    px(ctx, 11, 5, '#fdba74', 2, 1);
    return true;
  }
  if (itemId === I.PICARETA_LENDARIA_MINA) {
    // Picareta lendária: cabeça de cristal ciano brilhando, cabo escuro com ouro.
    caboGrosso(ctx, 3, 14, 8, 6);
    const cabeca: [number, number][] = [[2,7],[2,5],[4,3],[6,2],[9,2],[12,3],[13,5],[13,7]];
    for (const [x, y] of cabeca) pincel(ctx, x, y, '#0891b2', 3);
    for (const [x, y] of [[4,2],[6,1],[9,1],[12,2]] as [number, number][]) pincel(ctx, x, y, '#a5f3fc', 2);
    px(ctx, 7, 2, '#facc15', 3, 3); // gema dourada no meio
    px(ctx, 1, 9, '#67e8f9', 2, 2); px(ctx, 13, 9, '#67e8f9', 2, 2); // faíscas
    contorno(ctx, '#083344');
    return true;
  }
  if (itemId === I.ESPADA_LENDARIA_TROVAO) {
    // Espada lendária do trovão: lâmina dourada com raio azul.
    linhaGorda(ctx, 6, 9, 13, 2, '#eab308', 4); // lamina larga dourada
    linhaGorda(ctx, 5, 8, 12, 1, '#facc15', 3);
    linhaGorda(ctx, 5, 8, 12, 1, '#fef08a', 2);
    px(ctx, 13, 0, '#fef9c3', 3, 3); // ponta
    for (let i = 0; i <= 6; i += 2) px(ctx, 7 + i, 8 - i, '#38bdf8', 2, 2); // raio na lâmina
    linhaGorda(ctx, 3, 8, 8, 13, '#38bdf8', 3); // guarda azul grossa
    linhaGorda(ctx, 2, 14, 5, 11, '#451a03', 3); // cabo
    bolinha(ctx, 2, 14, 1.9, 1.9, '#facc15'); // pomo
    contorno(ctx, '#713f12');
    return true;
  }
  if (itemId === I.BOTAS_LENDARIAS_VENTO) {
    // Botas lendárias do vento: cristal claro, asa dourada e sola dourada.
    for (const ox of [2, 9]) {
      px(ctx, ox, 3, '#a5f3fc', 4, 8); // cano
      px(ctx, ox, 3, '#ecfeff', 4, 2);
      px(ctx, ox, 10, '#67e8f9', 6, 3); // pé
      px(ctx, ox, 13, '#facc15', 6, 2); // sola dourada
      px(ctx, ox + 1, 6, '#facc15', 2, 2); // fivela
    }
    px(ctx, 0, 4, '#fde68a', 2, 3); px(ctx, 14, 4, '#fde68a', 2, 3); // asinhas
    contorno(ctx, '#155e75');
    return true;
  }
  if (itemId === I.ENXADA) {
    // Enxada: cabo comprido e lâmina virada para baixo.
    caboGrosso(ctx, 3, 14, 10, 6);
    px(ctx, 8, 1, hi, 6, 3); // topo da lamina
    px(ctx, 11, 3, main, 3, 6); // lamina virada para baixo, grossa
    px(ctx, 9, 3, lo, 3, 3);
    px(ctx, 12, 8, accent, 2, 2);
    contorno(ctx, '#3a2110');
    return true;
  }

  if (itemId === I.MUDA_PAU_BRASIL || itemId === I.MUDA_COQUEIRO) {
    // Muda encorpada: vasinho de terra, tronco grosso e copa cheia.
    // Pau-brasil = tronco vermelho + copa redonda com florzinhas;
    // coqueiro = tronco curvo + folhas compridas e coquinhos.
    px(ctx, 4, 12, '#8d482b', 8, 3); // terra do vasinho
    px(ctx, 3, 11, '#6b3418', 10, 2);
    if (itemId === I.MUDA_PAU_BRASIL) {
      px(ctx, 7, 7, '#7c2d12', 3, 5); // tronco vermelho grosso
      bolinha(ctx, 7.5, 5, 5.4, 4.4, lo);
      bolinha(ctx, 5, 4, 3.2, 2.8, main);
      bolinha(ctx, 10, 4, 3.2, 2.8, main);
      bolinha(ctx, 7.5, 6.5, 3.6, 2.8, main);
      bolinha(ctx, 5.5, 3.2, 1.6, 1.2, hi);
      px(ctx, 4, 6, '#facc15', 2, 2); // florzinhas
      px(ctx, 10, 7, '#facc15', 2, 2);
      px(ctx, 8, 3, '#fde047', 2, 2);
    } else {
      linhaGorda(ctx, 7, 12, 9, 6, accent, 3); // tronco curvo
      for (const [x, y] of [[9,5],[6,3],[3,3],[12,3],[14,5],[2,6]] as [number, number][]) {
        linhaGorda(ctx, 9, 5, x, y, main, 3); // folhas compridas grossas
      }
      bolinha(ctx, 7.5, 6.5, 1.9, 1.9, '#65a30d'); // coquinhos
      bolinha(ctx, 10.5, 6.5, 1.9, 1.9, '#4d7c0f');
      px(ctx, 3, 2, hi, 3, 2);
    }
    contorno(ctx, '#365314');
    return true;
  }
  if (itemId === I.FARINHA_OSSO) {
    // Farinha de osso no montinho piramidal aprovado, branquinha,
    // com contorno cinza para nao sumir no inventario claro.
    desenharMontinho(ctx, coresMontinho(main, accent));
    contorno(ctx, '#94a3b8');
    return true;
  }
  if (itemId === I.ARMOR_SET_DIAMOND) {
    // Conjunto completo de diamante: elmo + peitoral + botas num icone so
    // (antes caia no desenho de botas por nao ter armorSlot).
    px(ctx, 5, 1, hi, 6, 2); // elmo
    px(ctx, 4, 3, main, 8, 3);
    px(ctx, 6, 4, '#0f172a', 4, 2); // visor
    px(ctx, 2, 7, hi, 4, 3); // ombreiras
    px(ctx, 10, 7, hi, 4, 3);
    px(ctx, 4, 7, main, 8, 5); // peitoral
    px(ctx, 7, 8, accent, 2, 3); // emblema
    px(ctx, 4, 12, main, 3, 3); // botas
    px(ctx, 9, 12, main, 3, 3);
    px(ctx, 3, 14, lo, 5, 2);
    px(ctx, 8, 14, lo, 5, 2);
    px(ctx, 12, 2, '#ffffff', 2, 2); // brilho do diamante
    contorno(ctx, shadeColor(main, 0.4));
    return true;
  }

  // ---------- Blocos especiais na mão ----------
  if (itemId === B.CHEST) {
    // Baú fechado: tampa, tábuas, cintas de ferro e fechadura dourada.
    px(ctx, 1, 3, '#3d2712', 14, 11);
    px(ctx, 2, 4, '#b57f42', 12, 9);
    px(ctx, 2, 4, '#d29a55', 12, 2); // tampa clara
    px(ctx, 2, 7, '#3d2712', 12, 1); // linha da tampa
    px(ctx, 2, 10, '#6e451f', 12, 1); // junta das tábuas
    px(ctx, 2, 4, '#57534e', 1, 9); // cinta esquerda
    px(ctx, 13, 4, '#57534e', 1, 9); // cinta direita
    px(ctx, 7, 6, '#eab308', 2, 4); // fechadura dourada
    px(ctx, 7, 7, '#451a03', 1, 2); // buraquinho da chave
    return true;
  }
  if (itemId === B.MESA_CONSTRUCAO) {
    // Mesa de Construcao (design da imagem): planta azul no tampo,
    // rolo de planta, lampioes e placa com coroa dourada na frente.
    px(ctx, 0, 3, '#f59e0b', 2, 3); px(ctx, 14, 3, '#f59e0b', 2, 3); // lampioes
    px(ctx, 0, 2, '#292524', 2, 1); px(ctx, 14, 2, '#292524', 2, 1);
    px(ctx, 1, 5, '#4a2c12', 14, 2); // tampo
    px(ctx, 3, 3, '#2563eb', 10, 3); // planta azul aberta
    px(ctx, 5, 4, '#eff6ff', 6, 1); px(ctx, 7, 3, '#eff6ff', 2, 1); // casinha na planta
    px(ctx, 2, 2, '#3b82f6', 3, 3); px(ctx, 3, 3, '#dbeafe', 1, 1); // rolo de planta
    px(ctx, 2, 7, '#a8743a', 12, 5); // corpo de madeira
    px(ctx, 4, 8, '#5c381b', 8, 4); // placa
    px(ctx, 6, 8, '#facc15', 1, 1); px(ctx, 8, 8, '#facc15', 1, 1); px(ctx, 10, 8, '#facc15', 1, 1);
    px(ctx, 6, 9, '#facc15', 5, 1); // coroa
    px(ctx, 5, 10, '#fbbf24', 7, 1); // nome dourado
    px(ctx, 2, 12, '#6b4423', 2, 4); px(ctx, 12, 12, '#6b4423', 2, 4); // pernas
    px(ctx, 4, 14, '#5c381b', 8, 1);
    return true;
  }
  if (itemId === B.MESA_ENCANTAMENTO) {
    // Mesa de Encantamento (design da imagem): pedra roxa escura,
    // filete dourado, gema roxa na frente e livro aberto brilhando.
    bolinha(ctx, 7.5, 5, 7, 4.6, '#4c1d95'); // aura roxa
    px(ctx, 1, 10, '#2e1065', 14, 5); // base de pedra roxa
    px(ctx, 1, 10, '#f59e0b', 14, 1); // filete dourado
    px(ctx, 2, 11, '#31215c', 12, 3);
    px(ctx, 7, 11, '#a855f7', 2, 3); px(ctx, 6, 12, '#7c3aed', 4, 1); // gema
    px(ctx, 7, 12, '#e9d5ff', 1, 1);
    px(ctx, 3, 14, '#1e1033', 2, 2); px(ctx, 11, 14, '#1e1033', 2, 2);
    // Livro aberto flutuando
    px(ctx, 2, 5, '#92400e', 12, 4); // capa dourada
    px(ctx, 3, 4, '#fef3c7', 4, 4); px(ctx, 9, 4, '#fef3c7', 4, 4); // paginas
    px(ctx, 7, 4, '#b45309', 2, 5); // lombada
    px(ctx, 4, 5, '#7c3aed', 2, 1); px(ctx, 10, 6, '#a855f7', 2, 1); // runas
    px(ctx, 4, 1, '#e9d5ff'); px(ctx, 11, 2, '#e9d5ff'); px(ctx, 8, 0, '#fde68a');
    px(ctx, 1, 7, '#c084fc'); px(ctx, 14, 6, '#c084fc');
    return true;
  }
  if (itemId === B.FURNACE) {
    // Fornalha de pedra com boca de fogo acesa.
    px(ctx, 1, 1, '#3f454d', 14, 14);
    px(ctx, 2, 2, '#767e88', 12, 12);
    px(ctx, 2, 5, '#3f454d', 12, 1); px(ctx, 2, 10, '#3f454d', 12, 1);
    px(ctx, 5, 5, '#111318', 6, 7); // boca
    px(ctx, 5, 9, '#ea580c', 6, 3); // brasa
    px(ctx, 6, 10, '#facc15', 4, 2);
    px(ctx, 7, 10, '#fef08a', 2, 1);
    px(ctx, 6, 5, '#1c1f24', 1, 7); px(ctx, 9, 5, '#1c1f24', 1, 7); // grade
    return true;
  }
  if (itemId === B.BED) {
    px(ctx, 2, 3, '#8a5a2b', 3, 10); // cabeceira
    px(ctx, 5, 6, '#f8fafc', 4, 4); // travesseiro
    px(ctx, 5, 8, '#dc2626', 9, 5); // coberta vermelha
    px(ctx, 5, 12, '#8a5a2b', 9, 2); // estrado
    return true;
  }
  if (itemId === B.GRILL) {
    px(ctx, 2, 5, '#334155', 12, 6);
    for (const ox of [3, 6, 9, 12]) px(ctx, ox, 5, '#94a3b8', 1, 6);
    px(ctx, 4, 7, '#f97316', 8, 2); // brasa
    px(ctx, 3, 11, '#1e293b', 2, 4);
    px(ctx, 11, 11, '#1e293b', 2, 4);
    return true;
  }
  if (itemId === B.CERCA || itemId === B.PORTAO || itemId === B.PORTAO_ABERTO) {
    for (const ox of [3, 11]) px(ctx, ox, 2, '#8a5a2b', 2, 13);
    px(ctx, 2, 5, '#a97c50', 12, 2);
    px(ctx, 2, 10, '#a97c50', 12, 2);
    if (itemId !== B.CERCA) px(ctx, 7, 2, '#5d3413', 2, 13);
    return true;
  }
  if (itemId === B.TOCHA || itemId === B.TOCHA_PAREDE_N || itemId === B.TOCHA_PAREDE_S || itemId === B.TOCHA_PAREDE_L || itemId === B.TOCHA_PAREDE_O) {
    // Tocha igual Minecraft, encorpada: cabo grosso diagonal, cabeca
    // de carvao e chama amarela/laranja grande com contorno.
    caboGrosso(ctx, 4, 14, 9, 7);
    px(ctx, 7, 5, '#292524', 5, 4); // cabeca de carvao
    px(ctx, 8, 6, '#57534e', 3, 2);
    // Chama mais viva e maior (19/12): halo, laranja forte,
    // amarelo e nucleo quase branco.
    px(ctx, 6, 1, 'rgba(255,122,0,0.45)', 8, 6);
    px(ctx, 9, 0, '#ff7a00', 2, 3); // ponta da chama
    px(ctx, 7, 1, '#ff7a00', 6, 5);
    px(ctx, 8, 1, '#ffb020', 4, 5);
    px(ctx, 9, 2, '#ffe14d', 2, 4);
    px(ctx, 9, 3, '#fff8c9', 2, 2); // nucleo quente
    px(ctx, 7, 6, '#ea580c', 6, 1); // brasa na base da chama
    contorno(ctx, '#1c0a00');
    return true;
  }
  if (itemId === ITEM_IDS.BOLA_GELO) {
    // Bola de gelo arremessavel: esfera clara com brilho e rachaduras azuis.
    px(ctx, 5, 2, '#bae6fd', 6, 2);
    px(ctx, 3, 4, '#e0f2fe', 10, 8);
    px(ctx, 5, 12, '#bae6fd', 6, 2);
    px(ctx, 5, 4, '#ffffff', 3, 3); // brilho
    px(ctx, 8, 7, '#38bdf8', 1, 4); // rachadura
    px(ctx, 9, 9, '#38bdf8', 3, 1);
    px(ctx, 6, 10, '#7dd3fc', 1, 3);
    contorno(ctx, '#0369a1');
    return true;
  }
  if (itemId === ITEM_IDS.ESSENCIA_VULTROX) {
    // Fragmento Sombrio: cristal roxo brilhante do VULTROX.
    px(ctx, 7, 1, '#e9d5ff', 2, 3);
    px(ctx, 5, 4, '#a855f7', 6, 5);
    px(ctx, 6, 5, '#c084fc', 4, 4);
    px(ctx, 7, 6, '#f5d0fe', 2, 3);
    px(ctx, 6, 9, '#7e22ce', 4, 3);
    px(ctx, 7, 12, '#581c87', 2, 3);
    px(ctx, 3, 6, '#c084fc', 1, 1); px(ctx, 12, 5, '#c084fc', 1, 1);
    px(ctx, 4, 11, '#a855f7', 1, 1); px(ctx, 11, 12, '#a855f7', 1, 1);
    contorno(ctx, '#2e1065');
    return true;
  }
  if (itemId === ITEM_IDS.TOTEM_IMORTALIDADE) {
    // Totem da Imortalidade (foto do Gilberto 17/12): dourado com
    // coracao e gemas roxas, bracinhos abertos.
    px(ctx, 5, 1, '#facc15', 6, 3);
    px(ctx, 4, 4, '#eab308', 8, 5);
    px(ctx, 5, 5, '#a855f7', 2, 2); px(ctx, 9, 5, '#a855f7', 2, 2);
    px(ctx, 7, 7, '#78350f', 2, 1);
    px(ctx, 2, 7, '#eab308', 3, 3); px(ctx, 11, 7, '#eab308', 3, 3);
    px(ctx, 6, 9, '#facc15', 4, 5);
    px(ctx, 7, 10, '#a855f7', 2, 2);
    px(ctx, 5, 14, '#7e22ce', 6, 1);
    contorno(ctx, '#422006');
    return true;
  }
  if (itemId === B.LANTERN) {
    px(ctx, 6, 1, '#334155', 4, 2);
    px(ctx, 4, 3, '#facc15', 8, 10);
    px(ctx, 5, 4, '#fef08a', 6, 8);
    px(ctx, 7, 6, '#f97316', 2, 4);
    px(ctx, 4, 13, '#334155', 8, 2);
    return true;
  }
  if (itemId === B.GLASS) {
    px(ctx, 2, 2, '#bae6fd', 12, 12);
    px(ctx, 3, 3, '#e0f2fe', 10, 10);
    for (let i = 0; i < 6; i++) px(ctx, 4 + i, 10 - i, '#ffffff', 2, 1);
    px(ctx, 2, 2, '#7dd3fc', 12, 1);
    px(ctx, 2, 13, '#7dd3fc', 12, 1);
    return true;
  }
  if (itemId === B.TOMBSTONE) {
    px(ctx, 4, 3, '#9ca3af', 8, 10);
    px(ctx, 5, 2, '#9ca3af', 6, 2);
    px(ctx, 7, 5, '#4b5563', 2, 5);
    px(ctx, 6, 6, '#4b5563', 4, 1);
    px(ctx, 3, 13, '#6b7280', 10, 2);
    return true;
  }
  if (itemId === B.PORTAL_TO_TESOURO || itemId === B.PORTAL_TO_SOMBRIA || itemId === B.PORTAL_TO_OVERWORLD) {
    px(ctx, 3, 1, '#334155', 10, 14);
    px(ctx, 5, 3, main, 6, 10);
    px(ctx, 6, 4, hi, 2, 8);
    px(ctx, 9, 5, accent, 1, 6);
    return true;
  }
  if (itemId === B.ALTAR_TESOURO || itemId === B.ALTAR_FINAL) {
    px(ctx, 3, 9, '#78716c', 10, 5);
    px(ctx, 5, 6, '#a8a29e', 6, 3);
    bolinha(ctx, 7.5, 4, 2.4, 2.4, main); // gema brilhando no altar
    px(ctx, 7, 3, '#ffffff');
    return true;
  }
  if (
    itemId === B.PLANTA_DOURADA || itemId === B.PLANTA_SOMBRIA ||
    itemId === B.COGUMELO_DOURADO || itemId === B.COGUMELO_SOMBRIO ||
    itemId === B.BROTO || (itemId >= B.CROP_MILHO && itemId <= B.CROP_TOMATE)
  ) {
    // Plantinha no chão: caule, folhas e a cor da comida/planta no topo.
    px(ctx, 7, 8, '#365314', 2, 7);
    px(ctx, 4, 10, '#4d7c0f', 3, 2);
    px(ctx, 9, 11, '#4d7c0f', 3, 2);
    bolinha(ctx, 7.5, 5.5, 3.6, 3.2, main);
    bolinha(ctx, 6.3, 4.3, 1.4, 1.2, hi);
    px(ctx, 3, 14, '#8d482b', 10, 2);
    return true;
  }
  if (itemId === B.PORTA) {
    // Porta de madeira: tabuas verticais, janelinha e macaneta.
    px(ctx, 3, 0, '#5c381b', 10, 16);
    for (let t = 0; t < 3; t++) px(ctx, 4 + t * 3, 1, t % 2 ? '#8b5a2b' : '#96682f', 2, 14);
    px(ctx, 5, 2, '#bfe3f2', 6, 4);
    px(ctx, 7, 2, '#5c381b', 2, 4);
    px(ctx, 5, 3, '#5c381b', 6, 1);
    px(ctx, 10, 8, '#facc15', 2, 2); // macaneta dourada
    return true;
  }
  if (itemId === B.PEDRA_QUEBRADA) {
    // Pedra quebrada (cobblestone) com a propria textura pixelada:
    // pedrinhas arredondadas de varios tons com argamassa escura,
    // igual ao bloco colocado e ao item na mao.
    px(ctx, 1, 1, '#3f4349', 14, 14);
    const pedras: [number, number, number, string][] = [
      [4, 4, 3, '#8a9097'], [9.5, 3.5, 2.8, '#767c84'], [13, 5, 2.6, '#959ca3'],
      [3.5, 9, 2.8, '#6e747c'], [8, 8.5, 3.2, '#848b93'], [12.5, 10, 2.9, '#7a8089'],
      [5, 13.5, 2.9, '#8a9097'], [10.5, 13.5, 3, '#767c84'],
    ];
    for (const [cx, cy, r, cor] of pedras) {
      bolinha(ctx, cx, cy, r, r * 0.88, '#565b62');
      bolinha(ctx, cx, cy - 0.4, r * 0.88, r * 0.76, cor);
      px(ctx, Math.round(cx - 1), Math.round(cy - r * 0.55), '#a7adb4', 2, 1);
    }
    return true;
  }
  if (info.kind === 'block') {
    // Bloco comum = a textura DE VERDADE do bloco, recortada do atlas do
    // mundo (grama, terra, pedra, tabua, minerio, trilho, teia...), bem
    // grande no icone, com contorno escuro e brilho no topo. Fundo escuro
    // arredondado atras para tile com transparencia (trilho/teia/vidro)
    // nao sumir no inventario.
    const atlas = getAtlasCanvas();
    if (atlas) {
      px(ctx, 1, 0, '#292524', 14, 16); // fundo escuro arredondado
      px(ctx, 0, 1, '#292524', 16, 14);
      const tile = getBlockFaceTile(itemId, 'side');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        atlas,
        (tile % ATLAS_GRID_TILES) * ATLAS_TILE_PX,
        Math.floor(tile / ATLAS_GRID_TILES) * ATLAS_TILE_PX,
        ATLAS_TILE_PX,
        ATLAS_TILE_PX,
        1,
        1,
        14,
        14,
      );
      // Contorno escuro + luz em cima/esquerda + sombra embaixo/direita.
      px(ctx, 1, 0, 'rgba(0,0,0,0.55)', 14, 1);
      px(ctx, 1, 15, 'rgba(0,0,0,0.55)', 14, 1);
      px(ctx, 0, 1, 'rgba(0,0,0,0.55)', 1, 14);
      px(ctx, 15, 1, 'rgba(0,0,0,0.55)', 1, 14);
      px(ctx, 1, 1, 'rgba(255,255,255,0.28)', 14, 1); // brilho do topo
      px(ctx, 1, 2, 'rgba(255,255,255,0.14)', 1, 12);
      px(ctx, 1, 14, 'rgba(0,0,0,0.22)', 14, 1);
      px(ctx, 14, 2, 'rgba(0,0,0,0.18)', 1, 12);
      return true;
    }
    // Atlas ainda nao criado (ex.: previa no lobby): cubinho generico
    // encorpado de reserva. Quem chama NAO guarda isto no cache (ver
    // aguardandoAtlas), entao o icone certo nasce quando o atlas existir.
    px(ctx, 1, 1, shadeColor(lo, 0.5), 14, 14); // contorno escuro
    px(ctx, 2, 2, hi, 12, 4);
    px(ctx, 2, 6, main, 12, 8);
    px(ctx, 2, 12, lo, 12, 2);
    px(ctx, 2, 2, shadeColor(hi, 1.18), 12, 1); // brilho do topo
    px(ctx, 2, 3, shadeColor(hi, 1.1), 2, 10); // luz da esquerda
    let seed = itemId * 37 + 11;
    for (let i = 0; i < 10; i++) {
      seed = (seed * 73 + 41) % 997;
      const ox = 3 + (seed % 10);
      const oy = 3 + (Math.floor(seed / 10) % 10);
      px(ctx, ox, oy, i % 2 ? accent : lo, 2, 2); // pintinhas gordas
    }
    return true;
  }
  return false;
}


// Brilho pixel dos conjuntos novos (referencia 19/12): faisca branca +
// gema do accent, desenho proprio no estilo brilhante da imagem.
function brilhoConjunto(ctx: CanvasRenderingContext2D, itemId: number, accent: string) {
  if (itemId < 692) return;
  px(ctx, 12, 1, '#ffffff', 2, 2); px(ctx, 13, 0, '#ffffff', 1, 1); px(ctx, 11, 2, '#ffffff', 1, 1);
  px(ctx, 2, 12, '#ffffff', 1, 1);
  px(ctx, 7, 7, accent, 2, 2);
}

function drawEquipmentPixels(ctx: CanvasRenderingContext2D, itemId: number) {
  const info = getItemInfo(itemId);
  if (!info) return;

  const main = info.previewColor;
  const hi = shadeColor(main, 1.25);
  const lo = shadeColor(main, 0.68);
  const accent = info.accentColor;
  const wood = '#8b5a2b';
  const woodDark = '#5c381b';

  const kind: ItemKind = info.kind;

  // Textura própria de cada comida/item (ver desenharItemProprio).
  if (desenharItemProprio(ctx, itemId, main, hi, lo, accent)) return;

  const cont = shadeColor(main, 0.4); // contorno escuro da silhueta
  const contMadeira = '#2b1a0e';

  if (kind === 'pickaxe') {
    // Picareta encorpada: cabo de 3px, cabeca arqueada grossa com as
    // pontas descendo, luz no topo e cubo de accent no meio.
    caboGrosso(ctx, 3, 14, 8, 6);
    const arco: [number, number][] = [[2,7],[2,5],[4,3],[6,2],[9,2],[12,3],[13,5],[13,7]];
    for (const [x, y] of arco) pincel(ctx, x, y, main, 3);
    for (const [x, y] of [[4,2],[6,1],[9,1],[12,2]] as [number, number][]) pincel(ctx, x, y, hi, 2);
    pincel(ctx, 2, 7, lo, 2);
    pincel(ctx, 13, 7, lo, 2); // pontas na sombra
    px(ctx, 7, 2, accent, 3, 3); // cubo do meio
    px(ctx, 8, 3, hi, 1, 1);
    brilhoConjunto(ctx, itemId, accent);
    contorno(ctx, contMadeira);
  } else if (itemId === ITEM_IDS.MOTOSSERRA) {
    // Motosserra encorpada: motor grande, sabre grosso com corrente.
    px(ctx, 0, 7, '#1f2937', 6, 7); // cabo preto
    px(ctx, 1, 5, lo, 6, 9); // motor
    px(ctx, 2, 6, main, 5, 7);
    px(ctx, 2, 5, hi, 5, 2);
    px(ctx, 3, 9, accent, 3, 3);
    px(ctx, 4, 10, '#facc15', 2, 2);
    px(ctx, 7, 6, '#94a3b8', 8, 5); // sabre grosso
    px(ctx, 7, 7, '#e2e8f0', 8, 3);
    px(ctx, 7, 7, '#f8fafc', 8, 1);
    for (let i = 7; i <= 13; i += 2) px(ctx, i, 11, '#475569', 2, 2); // dentes da corrente
    px(ctx, 14, 7, '#cbd5e1', 2, 3);
    contorno(ctx, '#1c1917');
  } else if (kind === 'axe') {
    // Machado encorpado: cabo de 3px e lamina larga com fio claro.
    caboGrosso(ctx, 3, 14, 9, 6);
    px(ctx, 8, 1, hi, 5, 3); // topo da lamina
    px(ctx, 8, 3, main, 7, 5); // corpo da lamina
    px(ctx, 13, 2, hi, 2, 7); // fio cortante claro
    px(ctx, 8, 7, lo, 5, 2); // sombra de baixo
    px(ctx, 9, 4, accent, 2, 3); // detalhe do olho do machado
    brilhoConjunto(ctx, itemId, accent);
    contorno(ctx, contMadeira);
  } else if (kind === 'shovel') {
    // Pa encorpada: cabo de 3px e concha grande com luz e sombra.
    caboGrosso(ctx, 3, 14, 8, 8);
    bolinha(ctx, 11, 4.5, 3.9, 4.3, lo);
    bolinha(ctx, 11, 4, 3.5, 3.9, main);
    px(ctx, 9, 2, hi, 2, 5); // luz da esquerda
    px(ctx, 12, 1, accent, 3, 2); // pontinha
    px(ctx, 12, 6, lo, 2, 3); // sombra da direita
    brilhoConjunto(ctx, itemId, accent);
    contorno(ctx, contMadeira);
  } else if (kind === 'bucket') {
    // Balde encorpado: alca grossa, boca larga com o liquido (accent:
    // agua azul / lava laranja / vazio escuro) e corpo com faixas.
    linhaGorda(ctx, 4, 6, 4, 3, lo, 2); // alca grossa continua
    linhaGorda(ctx, 4, 3, 7, 1, lo, 2);
    linhaGorda(ctx, 7, 1, 10, 1, lo, 2);
    linhaGorda(ctx, 10, 1, 12, 3, lo, 2);
    linhaGorda(ctx, 12, 3, 12, 6, lo, 2);
    px(ctx, 2, 5, lo, 12, 3); // aro da boca
    px(ctx, 3, 5, accent, 10, 2); // liquido / fundo
    px(ctx, 4, 5, shadeColor(accent, 1.35), 4, 1); // brilho do liquido
    px(ctx, 3, 8, main, 10, 3); // corpo afunilando
    px(ctx, 4, 11, main, 8, 2);
    px(ctx, 5, 13, lo, 6, 2); // fundo
    px(ctx, 3, 10, hi, 10, 1); // faixa de luz
    px(ctx, 5, 8, hi, 2, 5); // brilho vertical
    px(ctx, 11, 8, lo, 2, 4); // sombra da direita
    contorno(ctx, shadeColor(lo, 0.55));
  } else if (kind === 'sword') {
    // Espada encorpada: lamina larga em diagonal (nada de diagonalzinha
    // de blocos 2x2), fio claro, guarda grossa e cabo com pomo.
    linhaGorda(ctx, 6, 9, 13, 2, lo, 4); // sombra da lamina
    linhaGorda(ctx, 5, 8, 12, 1, main, 3); // corpo da lamina
    linhaGorda(ctx, 5, 8, 12, 1, hi, 2); // fio brilhando
    px(ctx, 13, 0, hi, 3, 3); // ponta
    linhaGorda(ctx, 3, 8, 8, 13, accent, 3); // guarda grossa
    linhaGorda(ctx, 2, 14, 5, 11, woodDark, 3); // cabo
    linhaGorda(ctx, 2, 13, 5, 10, wood, 2);
    bolinha(ctx, 2, 14, 1.9, 1.9, accent); // pomo
    if (itemId === ITEM_IDS.ESPADA_OPALA || itemId === ITEM_IDS.ESPADA_LENDARIA_BRASIL) {
      // Gema na guarda: opala rosa / verde do Brasil.
      bolinha(ctx, 5.5, 10.5, 1.9, 1.9, itemId === ITEM_IDS.ESPADA_OPALA ? '#f9a8d4' : '#22c55e');
      px(ctx, 5, 9, '#ffffff', 2, 2);
      px(ctx, 12, 5, '#ffffff', 2, 2); // faisca na lamina
    }
    brilhoConjunto(ctx, itemId, accent);
    contorno(ctx, contMadeira);
  } else if (kind === 'shield') {
    // Escudo cheio: borda grossa de accent, campo com luz/sombra,
    // faixa central, umbo dourado e rebites nos cantos.
    px(ctx, 2, 1, accent, 12, 10);
    px(ctx, 3, 11, accent, 10, 2);
    px(ctx, 5, 13, accent, 6, 2);
    px(ctx, 7, 15, accent, 2, 1);
    px(ctx, 4, 3, main, 8, 8);
    px(ctx, 5, 11, main, 6, 1);
    px(ctx, 4, 3, hi, 3, 8); // luz da esquerda
    px(ctx, 10, 3, lo, 2, 8); // sombra da direita
    px(ctx, 7, 3, accent, 2, 9); // faixa central
    bolinha(ctx, 7.5, 7, 2.7, 2.7, accent); // umbo
    px(ctx, 7, 6, '#facc15', 2, 2);
    for (const [x, y] of [[3,2],[11,2],[3,9],[11,9]] as [number, number][]) {
      px(ctx, x, y, shadeColor(accent, 0.55), 2, 2); // rebites
    }
    if (itemId === ITEM_IDS.ESCUDO_BRASIL) {
      px(ctx, 7, 4, '#facc15', 2, 2); px(ctx, 5, 6, '#facc15', 6, 2); px(ctx, 7, 8, '#facc15', 2, 2);
      bolinha(ctx, 7.5, 7, 1.7, 1.7, '#2563eb');
    }
    if (itemId === ITEM_IDS.ESCUDO_ROXO_REAL) {
      px(ctx, 5, 6, '#facc15', 6, 3); px(ctx, 5, 4, '#facc15', 1, 2); px(ctx, 7, 3, '#facc15', 2, 3); px(ctx, 10, 4, '#facc15', 1, 2);
      px(ctx, 7, 7, '#dc2626', 2, 2);
    }
    contorno(ctx, shadeColor(accent, 0.45));
  } else if (kind === 'armor') {
    if (info.armorSlot === 'helmet') {
      // Elmo cheio: cupula, protecao de bochecha, visor e crista.
      px(ctx, 5, 1, hi, 6, 2);
      px(ctx, 3, 3, main, 10, 6);
      px(ctx, 3, 3, hi, 3, 6); // luz da esquerda
      px(ctx, 11, 3, lo, 2, 6); // sombra da direita
      px(ctx, 2, 7, lo, 3, 6); // bochechas
      px(ctx, 11, 7, lo, 3, 6);
      px(ctx, 5, 7, '#0f172a', 6, 4); // visor
      px(ctx, 7, 2, accent, 2, 5); // crista / faixa
      px(ctx, 3, 12, accent, 10, 2); // borda de baixo
      if (itemId === ITEM_IDS.HELMET_EXPLORER) {
        // Explorador: aba larga de chapeu + oculos azuis no visor.
        px(ctx, 1, 6, lo, 14, 2); // aba
        px(ctx, 1, 6, hi, 14, 1);
        px(ctx, 4, 8, accent, 3, 3); // lente esquerda
        px(ctx, 9, 8, accent, 3, 3); // lente direita
        px(ctx, 5, 8, '#bae6fd', 1, 1);
        px(ctx, 10, 8, '#bae6fd', 1, 1);
        px(ctx, 7, 9, '#0f172a', 2, 1); // ponte dos oculos
      }
      if (main === '#38bdf8' || itemId === ITEM_IDS.DIAMOND_HELMET) {
        px(ctx, 12, 2, '#ffffff', 2, 2); // brilho do diamante
      }
    } else if (info.armorSlot === 'chestplate') {
      // Peitoral cheio: ombreiras grandes, placas do peito, emblema,
      // cinto com fivela e rebites.
      px(ctx, 1, 2, hi, 5, 5); // ombreiras
      px(ctx, 10, 2, hi, 5, 5);
      px(ctx, 1, 6, lo, 3, 4);
      px(ctx, 12, 6, lo, 3, 4);
      px(ctx, 4, 3, main, 8, 10);
      px(ctx, 4, 3, hi, 3, 10); // luz da esquerda
      px(ctx, 10, 3, lo, 2, 10); // sombra da direita
      px(ctx, 5, 2, '#0f172a', 6, 2); // gola
      px(ctx, 4, 8, lo, 8, 1); // junta das placas
      px(ctx, 7, 5, accent, 2, 2); // emblema em losango
      px(ctx, 6, 6, accent, 4, 2);
      px(ctx, 7, 8, accent, 2, 1);
      px(ctx, 4, 11, accent, 8, 2); // cinto
      px(ctx, 7, 11, '#facc15', 2, 2); // fivela
      for (const [x, y] of [[2,3],[12,3]] as [number, number][]) px(ctx, x, y, lo, 2, 2);
      if (itemId === ITEM_IDS.PEITORAL_LENDARIO_BRASIL) {
        // Losango amarelo + circulo azul do Brasil no peito.
        px(ctx, 7, 4, '#facc15', 2, 2);
        px(ctx, 5, 6, '#facc15', 6, 2);
        px(ctx, 7, 8, '#facc15', 2, 2);
        bolinha(ctx, 7.5, 7, 1.7, 1.7, '#2563eb');
      }
      if (itemId === ITEM_IDS.DIAMOND_CHESTPLATE) px(ctx, 12, 3, '#ffffff', 2, 2);
    } else if (info.armorSlot === 'leggings') {
      // Calca cheia: cinturao, pernas grossas, joelheiras e sombra.
      px(ctx, 3, 2, accent, 10, 3); // cinturao
      px(ctx, 7, 2, '#facc15', 2, 3); // fivela
      px(ctx, 3, 5, main, 4, 10);
      px(ctx, 9, 5, main, 4, 10);
      px(ctx, 3, 5, hi, 2, 10); // luz
      px(ctx, 11, 5, lo, 2, 10); // sombra
      px(ctx, 3, 9, accent, 4, 3); // joelheiras
      px(ctx, 9, 9, accent, 4, 3);
      px(ctx, 3, 14, lo, 4, 1);
      px(ctx, 9, 14, lo, 4, 1);
    } else {
      // Botas cheias em par: cano, pe comprido, sola escura e fivela.
      for (const ox of [2, 9]) {
        px(ctx, ox, 3, main, 4, 8); // cano
        px(ctx, ox, 3, hi, 2, 8); // luz
        px(ctx, ox + 3, 3, lo, 1, 8); // sombra
        px(ctx, ox, 3, accent, 4, 2); // faixa do cano
        px(ctx, ox, 10, main, 6, 3); // pe
        px(ctx, ox + 4, 10, hi, 2, 2); // biqueira
        px(ctx, ox, 13, '#292524', 6, 2); // sola grossa
        px(ctx, ox + 1, 6, '#facc15', 2, 2); // fivela
      }
      if (itemId === ITEM_IDS.BOOTS_TURBO) {
        // Turbo: asinhas douradas atras + raio amarelo no cano.
        px(ctx, 0, 5, '#fde68a', 2, 3);
        px(ctx, 14, 5, '#fde68a', 2, 3);
        px(ctx, 4, 6, '#facc15', 2, 2);
        px(ctx, 3, 8, '#facc15', 2, 2);
        px(ctx, 11, 6, '#facc15', 2, 2);
        px(ctx, 10, 8, '#facc15', 2, 2);
      }
      if (itemId === ITEM_IDS.DIAMOND_BOOTS) px(ctx, 12, 4, '#ffffff', 2, 2);
    }
    brilhoConjunto(ctx, itemId, accent);
    contorno(ctx, cont);
  } else if (itemId === ITEM_IDS.GOLD_COIN) {
    // Moeda de ouro redondinha e cheia, com anel e estrela no meio.
    bolinha(ctx, 7.5, 7.5, 6.4, 6.4, lo);
    bolinha(ctx, 7.5, 7.5, 5.7, 5.7, main);
    bolinha(ctx, 5.5, 5, 2.6, 2, hi);
    bolinha(ctx, 7.5, 7.5, 3.6, 3.6, accent);
    bolinha(ctx, 7.5, 7.5, 3, 3, main);
    px(ctx, 7, 5, accent, 2, 6); // estrela / cifra
    px(ctx, 5, 7, accent, 6, 2);
    px(ctx, 7, 7, '#fef9c3', 2, 2);
    contorno(ctx, shadeColor(main, 0.45));
  } else if (kind === 'food') {
    if (itemId === ITEM_IDS.RAW_FISH || itemId === ITEM_IDS.COOKED_FISH) {
      // Peixe cheio: rabo em leque, corpo redondo, barbatana e olho.
      px(ctx, 0, 4, accent, 3, 3); // rabo
      px(ctx, 0, 9, accent, 3, 3);
      px(ctx, 2, 6, accent, 3, 4);
      bolinha(ctx, 9, 8, 5.4, 4, lo);
      bolinha(ctx, 9, 7.6, 5.1, 3.7, main);
      bolinha(ctx, 8, 5.8, 3, 1.6, hi); // luz do lombo
      px(ctx, 6, 10, accent, 5, 2); // barriga / barbatana
      px(ctx, 12, 6, '#0f172a', 2, 2); // olho
      px(ctx, 10, 9, lo, 2, 2); // guelra
      if (itemId === ITEM_IDS.COOKED_FISH) {
        px(ctx, 6, 5, '#78350f', 2, 6); // marcas da grelha
        px(ctx, 9, 5, '#78350f', 2, 6);
      }
      contorno(ctx, shadeColor(main, 0.45));
    } else if (itemId === ITEM_IDS.RAW_MEAT || itemId === ITEM_IDS.COOKED_MEAT) {
      // Corte de carne cheio com ossinho e gordura.
      bolinha(ctx, 7.5, 8.5, 6, 4.8, lo);
      bolinha(ctx, 7.5, 8, 5.6, 4.4, main);
      bolinha(ctx, 5.8, 6.3, 2.8, 1.9, hi);
      bolinha(ctx, 10, 9, 1.8, 1.5, '#f8fafc'); // ossinho
      px(ctx, 4, 10, accent, 4, 2); // gordura
      if (itemId === ITEM_IDS.COOKED_MEAT) {
        px(ctx, 4, 6, accent, 8, 2); // listras da grelha
        px(ctx, 4, 10, accent, 8, 2);
      }
      contorno(ctx, shadeColor(main, 0.45));
    } else if (itemId === ITEM_IDS.PAO_DE_QUEIJO) {
      // Pao de queijo: tres bolinhas douradas juntinhas, rachadinhas.
      bolinha(ctx, 5, 10, 3.8, 3.4, lo);
      bolinha(ctx, 11, 10, 3.8, 3.4, lo);
      bolinha(ctx, 8, 6.5, 4.2, 3.8, lo);
      bolinha(ctx, 5, 9.6, 3.4, 3, main);
      bolinha(ctx, 11, 9.6, 3.4, 3, main);
      bolinha(ctx, 8, 6.1, 3.8, 3.4, main);
      bolinha(ctx, 6.8, 5, 1.8, 1.3, hi);
      px(ctx, 7, 7, accent, 3, 2); // rachadinha do queijo
      px(ctx, 4, 10, accent, 2, 2);
      px(ctx, 11, 10, accent, 2, 2);
      contorno(ctx, shadeColor(main, 0.5));
    } else {
      // Comida sem desenho proprio (reserva): bolota cheia da cor dela.
      bolinha(ctx, 7.5, 8.5, 5.6, 5, lo);
      bolinha(ctx, 7.5, 8, 5.2, 4.6, main);
      bolinha(ctx, 5.8, 6.3, 2, 1.6, hi);
      px(ctx, 7, 2, '#365314', 2, 3); // cabinho
      px(ctx, 9, 2, '#65a30d', 4, 2); // folha
      contorno(ctx, shadeColor(main, 0.45));
    }
  } else if (itemId === ITEM_IDS.STICK) {
    // Graveto grosso com no e folhinha (nada de risquinho).
    linhaGorda(ctx, 3, 13, 12, 4, woodDark, 3);
    linhaGorda(ctx, 3, 12, 12, 3, wood, 2);
    px(ctx, 7, 8, '#5c381b', 2, 2); // no do graveto
    px(ctx, 11, 1, '#65a30d', 4, 3); // folha na ponta
    px(ctx, 12, 2, '#84cc16', 2, 1);
    contorno(ctx, contMadeira);
  } else if (itemId === ITEM_IDS.COAL || itemId === ITEM_IDS.IRON_INGOT || itemId === ITEM_IDS.GOLD_INGOT || itemId === ITEM_IDS.DIAMOND || itemId === ITEM_IDS.EMERALD) {
    desenharMontinho(ctx, coresMontinho(main, accent));
  } else if (itemId === ITEM_IDS.BONE) {
    // Osso grosso com as pontas redondas dos dois lados.
    linhaGorda(ctx, 4, 11, 11, 4, accent, 4);
    linhaGorda(ctx, 4, 11, 11, 4, main, 3);
    bolinha(ctx, 3, 11, 2.4, 2.4, main);
    bolinha(ctx, 5, 13, 2.4, 2.4, main);
    bolinha(ctx, 11, 3, 2.4, 2.4, main);
    bolinha(ctx, 13, 5, 2.4, 2.4, main);
    px(ctx, 6, 8, '#ffffff', 3, 2); // brilho
    contorno(ctx, '#94a3b8');
  } else if (itemId === ITEM_IDS.STRING) {
    // Novelo de fio cheio, enrolado, com a pontinha solta grossa.
    bolinha(ctx, 7.5, 8, 5.6, 5, accent);
    bolinha(ctx, 7.5, 7.6, 5.2, 4.6, main);
    const volta = shadeColor(accent, 0.72); // voltas com contraste
    px(ctx, 3, 5, volta, 10, 2);
    px(ctx, 2, 8, volta, 12, 2);
    px(ctx, 3, 11, volta, 10, 2);
    px(ctx, 5, 3, volta, 2, 10);
    px(ctx, 10, 3, volta, 2, 10);
    bolinha(ctx, 5.5, 5.5, 1.8, 1.4, '#ffffff');
    linhaGorda(ctx, 12, 12, 14, 14, accent, 2); // pontinha solta
    contorno(ctx, shadeColor(accent, 0.6));
  } else {
    // Reserva generica encorpada (item futuro sem desenho): cubo com
    // bevel, luz em cima/esquerda, sombra embaixo/direita e contorno.
    px(ctx, 2, 2, hi, 12, 12);
    px(ctx, 2, 6, main, 12, 8);
    px(ctx, 2, 11, accent, 12, 3);
    px(ctx, 3, 3, shadeColor(hi, 1.15), 5, 2);
    px(ctx, 2, 2, shadeColor(hi, 1.15), 2, 12);
    px(ctx, 12, 2, lo, 2, 12);
    contorno(ctx, cont);
  }
}

// Bloco cujo icone de verdade vem do atlas: enquanto o atlas nao existe
// (previa no lobby), o desenho e so o cubinho de reserva e NAO pode
// ficar preso no cache — senao o icone certo nunca nasce.
function aguardandoAtlas(itemId: number): boolean {
  const info = getItemInfo(itemId);
  return !!info && info.kind === 'block' && !getAtlasCanvas();
}

export function getEquipmentIconUrl(itemId: number): string {
  if (!itemId) return '';
  const cached = iconDataUrlCache.get(itemId);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  drawEquipmentPixels(ctx, itemId);
  const url = c.toDataURL();
  if (!aguardandoAtlas(itemId)) iconDataUrlCache.set(itemId, url);
  return url;
}

export function getEquipmentCanvasTexture(itemId: number): THREE.CanvasTexture {
  const existing = textureCache.get(itemId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d')!;
  drawEquipmentPixels(ctx, itemId);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  if (!aguardandoAtlas(itemId)) textureCache.set(itemId, tex);
  return tex;
}

export function createArmorPlateTexture(mainColor: string, accentColor: string, kind: 'helmet' | 'chest' | 'boots'): THREE.CanvasTexture {
  const estiloBrasil = mainColor === '#22c55e';
  const estiloLava = accentColor === '#92400e' && (mainColor === '#facc15' || mainColor === '#fde047');
  const key = `${kind}:${mainColor}:${accentColor}`;
  const cached = armorTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;
  const hi = shadeColor(mainColor, 1.2);
  const lo = shadeColor(mainColor, 0.7);

  const escuro = shadeColor(mainColor, 0.45);
  const claro = shadeColor(mainColor, 1.45);

  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, 32, 32);

  // Placa encorpada com bevel: borda escura grossa, luz em cima e na
  // esquerda, sombra embaixo e na direita, painel interno levantado.
  ctx.fillStyle = escuro;
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillRect(0, 29, 32, 3);
  ctx.fillRect(0, 0, 3, 32);
  ctx.fillRect(29, 0, 3, 32);
  ctx.fillStyle = claro;
  ctx.fillRect(3, 3, 26, 3);
  ctx.fillRect(3, 3, 3, 26);
  ctx.fillStyle = lo;
  ctx.fillRect(3, 26, 26, 3);
  ctx.fillRect(26, 3, 3, 26);
  ctx.fillStyle = shadeColor(mainColor, 1.08);
  ctx.fillRect(6, 6, 20, 20); // painel interno
  ctx.fillStyle = lo;
  ctx.fillRect(6, 24, 20, 2); // junta da placa
  ctx.fillRect(15, 6, 2, 20); // junta do meio

  // Rebites grandes nos quatro cantos, com brilho.
  for (const [rx, ry] of [[4, 4], [24, 4], [4, 24], [24, 24]] as [number, number][]) {
    ctx.fillStyle = escuro;
    ctx.fillRect(rx, ry, 4, 4);
    ctx.fillStyle = claro;
    ctx.fillRect(rx, ry, 2, 2);
  }

  if (estiloLava) {
    // Lendaria de lava igual a imagem: crosta preta com rachaduras
    // laranja/amarelas brilhando por cima da placa dourada.
    ctx.fillStyle = '#1c1917';
    for (const [x, y, w, h] of [[2,2,10,8],[18,4,11,7],[5,18,12,9],[20,20,10,9],[12,10,8,6]] as const) ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ea580c';
    for (const [x, y, w, h] of [[4,6,8,2],[20,8,9,2],[7,22,10,2],[22,24,8,2],[14,13,6,2],[10,2,2,10],[26,14,2,10]] as const) ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fde047';
    for (const [x, y] of [[6,6],[23,8],[10,22],[25,24],[16,13]] as const) ctx.fillRect(x, y, 3, 2);
  }
  if (estiloBrasil) {
    // Brasil igual a imagem: verde com losango amarelo e circulo azul.
    ctx.fillStyle = '#facc15';
    for (const [x, y, w, h] of [[6,4,4,4],[22,4,4,4],[6,24,4,4],[22,24,4,4]] as const) ctx.fillRect(x, y, w, h);
    if (kind === 'chest') {
      ctx.fillRect(13, 6, 6, 4); ctx.fillRect(8, 10, 16, 7); ctx.fillRect(13, 17, 6, 4);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.arc(16, 13.5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(14, 11, 2, 2); ctx.fillRect(18, 15, 2, 2);
    }
  }
  if (kind === 'chest') {
    // Emblema cheio em losango + cinto com fivela grande.
    ctx.fillStyle = accentColor;
    ctx.fillRect(13, 7, 6, 3);
    ctx.fillRect(10, 10, 12, 5);
    ctx.fillRect(13, 15, 6, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 11, 4, 3);
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 22, 32, 5); // cinto
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 22, 8, 5); // fivela
    ctx.fillStyle = escuro;
    ctx.fillRect(15, 24, 2, 2);
  } else if (kind === 'helmet') {
    // Crista larga no meio + faixa da testa com gema.
    ctx.fillStyle = accentColor;
    ctx.fillRect(12, 0, 8, 20);
    ctx.fillStyle = shadeColor(accentColor, 1.35);
    ctx.fillRect(12, 0, 3, 20);
    ctx.fillStyle = accentColor;
    ctx.fillRect(2, 21, 28, 5); // faixa da testa
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 22, 4, 3); // gema
  } else {
    // Botas: faixa larga no cano + sola grossa escura.
    ctx.fillStyle = accentColor;
    ctx.fillRect(2, 4, 28, 7);
    ctx.fillStyle = shadeColor(accentColor, 1.35);
    ctx.fillRect(2, 4, 28, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 5, 4, 5); // fivela
    ctx.fillStyle = escuro;
    ctx.fillRect(2, 23, 28, 7); // sola
    ctx.fillStyle = lo;
    ctx.fillRect(2, 23, 28, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  armorTexCache.set(key, tex);
  return tex;
}
