import * as THREE from 'three';
import { BLOCK_IDS, getItemInfo, ITEM_IDS, type ItemKind } from '../shared/types.ts';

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
    bolinha(ctx, 7.5, 8.5, 3.6, 4.6, accent);
    bolinha(ctx, 7.5, 8, 3.3, 4.3, main);
    bolinha(ctx, 6.3, 6.3, 1.2, 1.8, '#ffffff');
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
    for (const ox of [5, 7, 9]) {
      px(ctx, ox, 7, '#a16207', 1, 8);
      bolinha(ctx, ox + 0.5, 4.5, 1.6, 3, main);
      px(ctx, ox, 3, hi, 1, 4);
    }
    px(ctx, 4, 11, accent, 8, 2); // amarrado do feixe
    return true;
  }
  if (itemId === I.CENOURA) {
    px(ctx, 6, 1, accent, 1, 4);
    px(ctx, 8, 1, accent, 1, 4);
    px(ctx, 7, 0, '#22c55e', 2, 4);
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
    for (let i = 0; i < 10; i++) px(ctx, 3 + i, 12 - i, '#65a30d', 3, 3);
    for (const [ox, oy] of [[5, 10], [7, 8], [9, 6], [11, 4]] as [number, number][]) {
      bolinha(ctx, ox + 0.5, oy + 0.5, 1.5, 1.1, main);
      px(ctx, ox, oy, hi);
    }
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
    px(ctx, 8, 0, '#facc15', 1, 5); // canudinho
    px(ctx, 9, 0, '#facc15', 2, 1);
    return true;
  }

  // ---------- Poções: garrafinha com o líquido da cor dela ----------
  if (info.kind === 'potion') {
    px(ctx, 6, 1, '#a16207', 4, 2); // rolha
    px(ctx, 6, 3, '#bae6fd', 4, 3); // gargalo de vidro
    bolinha(ctx, 7.5, 10.5, 4.4, 4, '#bae6fd');
    bolinha(ctx, 7.5, 11, 3.8, 3.4, main); // líquido
    bolinha(ctx, 6, 9.5, 1.1, 1.6, '#ffffff'); // brilho do vidro
    px(ctx, 7, 8, hi);
    px(ctx, 9, 10, hi);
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
    for (let i = 0; i < 10; i++) {
      const w = i < 3 ? 2 + i : 5 - Math.floor((i - 3) / 2);
      px(ctx, 8 - Math.floor(w / 2) + Math.floor(i / 3), 2 + i, i % 2 ? main : hi, w, 1);
    }
    for (let i = 0; i < 12; i++) px(ctx, 7 + Math.floor(i / 4), 2 + i, accent);
    return true;
  }
  if (info.seedCropBlock) {
    // Saquinho de sementes com a cor da comida que nasce dele.
    px(ctx, 5, 3, '#a16207', 6, 2); // boca amarrada do saquinho
    px(ctx, 4, 5, '#d6a35c', 8, 9);
    px(ctx, 4, 5, '#b45309', 8, 1);
    bolinha(ctx, 7.5, 9.5, 2.6, 2.4, main); // desenho da comida no saquinho
    px(ctx, 7, 6, accent, 2, 2); // brotinho
    return true;
  }

  // ---------- Gemas, plantas das dimensões e chaves ----------
  const gemas: number[] = [I.DIAMOND, I.EMERALD, I.TOPAZ, I.AMETISTA, I.TURMALINA, I.AGUA_MARINHA, I.OPALA, I.CITRINO, I.QUARTZO_ROSA];
  if (gemas.includes(itemId)) {
    // Cristal lapidado da cor da gema, com brilho.
    px(ctx, 6, 2, hi, 4, 2);
    px(ctx, 4, 4, main, 8, 4);
    px(ctx, 5, 8, main, 6, 3);
    px(ctx, 6, 11, lo, 4, 2);
    px(ctx, 7, 13, lo, 2, 1);
    px(ctx, 5, 5, '#ffffff', 2, 3);
    px(ctx, 9, 4, accent, 2, 6);
    px(ctx, 2, 3, '#ffffff');
    px(ctx, 13, 6, '#ffffff');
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
    return true;
  }
  if (itemId === I.ESPADA_DOURADA_LENDARIA) {
    // Espada Dourada Lendária: lâmina de ouro com gema verde no punho.
    for (let i = 0; i < 10; i++) {
      px(ctx, 4 + i, 11 - i, lo, 2, 2);
      px(ctx, 5 + i, 11 - i, main, 1, 1);
    }
    px(ctx, 13, 1, '#fef9c3', 2, 2); // ponta brilhando
    px(ctx, 2, 10, accent, 4, 2); // guarda
    px(ctx, 4, 8, accent, 2, 4);
    px(ctx, 1, 13, '#5c381b', 3, 3); // cabo
    bolinha(ctx, 4.5, 11.5, 1.5, 1.5, '#22c55e'); // gema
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
    for (const ox of [4, 7, 10]) {
      px(ctx, ox, 4, '#65a30d', 2, 11);
      px(ctx, ox, 7, '#365314', 2, 1);
      px(ctx, ox, 11, '#365314', 2, 1);
    }
    px(ctx, 3, 1, '#84cc16', 3, 3); px(ctx, 10, 1, '#84cc16', 3, 3);
    return true;
  }
  if (itemId === I.ACUCAR || itemId === I.POLVORA || itemId === I.REDSTONE || itemId === I.ARGILA) {
    bolinha(ctx, 7.5, 10, 5.5, 4, lo);
    bolinha(ctx, 7.5, 9.5, 5, 3.6, main);
    bolinha(ctx, 6, 7.5, 2.4, 1.6, hi);
    for (const [ox, oy] of [[4, 11], [7, 12], [10, 11], [8, 9]] as [number, number][]) px(ctx, ox, oy, accent);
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
    for (let i = 0; i <= 8; i++) { px(ctx, 3 + i, 12 - i, '#cbd5e1', 2, 1); px(ctx, 3 + i, 3 + i, '#94a3b8', 2, 1); }
    bolinha(ctx, 3, 13, 2, 2, '#64748b'); bolinha(ctx, 3, 3, 2, 2, '#64748b');
    px(ctx, 7, 7, '#334155', 2, 2);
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
  if (itemId === I.QUARTZO) {
    px(ctx, 7, 1, '#ffffff', 3, 12);
    px(ctx, 4, 5, '#e2e8f0', 3, 8);
    px(ctx, 10, 7, '#cbd5e1', 3, 6);
    px(ctx, 8, 3, '#f8fafc', 1, 8);
    return true;
  }
  if (itemId === I.PLACA_MADEIRA) {
    px(ctx, 2, 3, '#8a5a2b', 12, 7);
    px(ctx, 3, 4, '#b07a3f', 10, 5);
    px(ctx, 5, 6, '#5c381b', 6, 1); px(ctx, 5, 8, '#5c381b', 4, 1);
    px(ctx, 7, 10, '#8a5a2b', 2, 5);
    return true;
  }
  if (itemId >= B.TELHADO_BARRO_N && itemId <= B.TELHADO_PALHA_O) {
    // Telha inclinada na mao: cunha com fileiras do material.
    for (let y = 3; y <= 13; y++) {
      const largura = Math.floor((y - 2) * 1.15);
      px(ctx, 2, y, y % 3 === 0 ? lo : main, Math.min(12, largura), 1);
    }
    px(ctx, 2, 13, lo, 12, 2);
    px(ctx, 12, 3, hi, 2, 3);
    return true;
  }
  if (itemId === B.TIJOLO_PEDRA || itemId === B.TABUA_ESCURA || itemId === B.TABUA_CLARA || itemId === B.BLOCO_QUARTZO) {
    px(ctx, 1, 2, lo, 14, 12);
    px(ctx, 2, 3, main, 12, 10);
    if (itemId === B.TIJOLO_PEDRA) {
      for (const oy of [6, 10]) px(ctx, 2, oy, lo, 12, 1);
      px(ctx, 7, 3, lo, 1, 3); px(ctx, 4, 7, lo, 1, 3); px(ctx, 10, 7, lo, 1, 3); px(ctx, 7, 11, lo, 1, 2);
    } else if (itemId === B.BLOCO_QUARTZO) {
      px(ctx, 2, 3, '#e2e8f0', 12, 2); px(ctx, 2, 11, '#e2e8f0', 12, 2);
      px(ctx, 7, 5, hi, 2, 6);
    } else {
      for (const oy of [6, 9, 12]) px(ctx, 2, oy, lo, 12, 1);
      px(ctx, 4, 4, hi, 5, 1); px(ctx, 8, 10, hi, 4, 1);
    }
    return true;
  }
  if (itemId === I.CRISTAL_BRASA_VIVA) {
    // Po de Brasa Viva: MONTINHO de po igual ao po do Minecraft
    // (pedido do Gilberto: o cacho de cristais parecia coroa).
    // Monte baixo e arredondado verde-azulado com graozinhos e
    // pontinhos de brasa amarela, sem nenhuma ponta.
    bolinha(ctx, 7.5, 12.5, 6.8, 3.2, '#083f3a'); // sombra da base
    bolinha(ctx, 7.5, 11.8, 6.2, 3.6, '#0f766e'); // corpo do monte
    bolinha(ctx, 7.5, 10.6, 4.8, 3.2, '#14b8a6');
    bolinha(ctx, 7.5, 9.2, 3.2, 2.4, '#2dd4bf'); // topo arredondado
    bolinha(ctx, 6.4, 8.6, 1.8, 1.2, '#5eead4'); // luz no topo
    // Graozinhos de po espalhados no monte e em volta
    for (const [ox, oy, cor] of [
      [3, 12, '#5eead4'], [5, 10, '#99f6e4'], [8, 9, '#ccfbf1'], [11, 11, '#5eead4'],
      [12, 13, '#2dd4bf'], [2, 14, '#14b8a6'], [13, 14, '#0f766e'], [6, 13, '#5eead4'],
      [9, 12, '#99f6e4'], [4, 14, '#2dd4bf'], [10, 14, '#5eead4'],
    ] as [number, number, string][]) px(ctx, ox, oy, cor);
    // Pontinhos de brasa amarela no meio do po
    for (const [ox, oy] of [[6, 11], [9, 10], [7, 13], [11, 12], [5, 12]] as [number, number][]) {
      px(ctx, ox, oy, '#facc15');
    }
    px(ctx, 8, 8, '#fef08a');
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
    px(ctx, 6, 1, '#0f766e', 4, 14);
    px(ctx, 1, 6, '#0f766e', 14, 4);
    for (const [ox, oy] of [[7,2],[7,6],[7,11],[2,7],[11,7]] as [number,number][]) {
      px(ctx, ox, oy, '#2dd4bf', 2, 2);
    }
    px(ctx, 7, 7, '#facc15', 2, 2);
    return true;
  }
  if (itemId === B.PISTAO_N || itemId === B.PISTAO_GRUDENTO_N || itemId === B.BRASA_VIVA_ORE) {
    if (itemId === B.BRASA_VIVA_ORE) {
      px(ctx, 1, 2, '#4a453f', 14, 12);
      px(ctx, 2, 3, '#6a6357', 12, 10);
      px(ctx, 3, 4, '#7c766c', 3, 1); px(ctx, 10, 12, '#7c766c', 3, 1);
      for (const [ox, oy] of [[4,5],[10,4],[7,10],[12,11]] as [number,number][]) {
        // Losango de cristal: pontas, meio claro e nucleo de brasa.
        px(ctx, ox + 1, oy, '#14b8a6');
        px(ctx, ox, oy + 1, '#14b8a6', 3, 1);
        px(ctx, ox + 1, oy + 1, '#facc15');
        px(ctx, ox + 1, oy + 2, '#5eead4');
      }
      return true;
    }
    // Pistao de frente: caixa de pedra, cinta de ferro, frente do material.
    px(ctx, 1, 2, '#4b4f55', 14, 12);
    px(ctx, 2, 3, '#7a7f85', 12, 10);
    px(ctx, 2, 3, '#8a5a2b', 12, 2);
    px(ctx, 4, 6, lo, 8, 6);
    px(ctx, 5, 7, main, 6, 4);
    px(ctx, 7, 8, '#2dd4bf', 2, 2);
    return true;
  }
  if (itemId === I.ARCO) {
    // Arco: madeira curvada com corda e flecha encaixada.
    const arco: [number, number][] = [[6,1],[4,2],[3,4],[2,6],[2,9],[3,11],[4,13],[6,14]];
    for (const [x,y] of arco) { px(ctx,x,y,'#8b5a2b',2,2); px(ctx,x,y,'#b07a45',1,1); }
    for (let y=2;y<=13;y++) px(ctx,7,y,'#f8fafc');
    for (let x=1;x<=13;x++) px(ctx,x,7,'#d6c7a8');
    px(ctx,13,6,'#94a3b8',2,3); // ponta
    px(ctx,1,5,'#f8fafc',2,2); px(ctx,1,9,'#f8fafc',2,2); // penas
    return true;
  }
  if (itemId === I.FLECHA) {
    // Flecha diagonal: ponta de pedra, haste e penas brancas.
    for (let i=0;i<=11;i++) px(ctx,2+i,13-i,'#a97c50',2,1);
    px(ctx,12,1,'#94a3b8',3,3); px(ctx,13,2,'#e2e8f0');
    px(ctx,1,11,'#f8fafc',3,2); px(ctx,2,13,'#e2e8f0',2,3);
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
    px(ctx, 5, 4, '#fde68a'); px(ctx, 10, 4, '#fde68a'); // tachinhas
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
    px(ctx, 11, 3, '#f8fafc'); // brilho
    return true;
  }
  if (itemId === I.CENOURA_NO_PALITO) {
    // Cenoura pendurada no fio, na ponta do palito.
    for (let i = 0; i <= 9; i++) px(ctx, 2 + i, 14 - i, '#8b5a2b', 2, 1); // palito
    for (let i = 0; i <= 4; i++) px(ctx, 12, 5 + i, '#e2e8f0'); // fio
    px(ctx, 10, 1, '#16a34a', 2, 3); px(ctx, 13, 1, '#22c55e', 2, 3); // folhas
    px(ctx, 10, 4, '#f97316', 5, 3); // cenoura
    px(ctx, 11, 7, '#ea580c', 3, 3);
    px(ctx, 12, 10, '#c2410c', 1, 3); // pontinha
    px(ctx, 11, 5, '#fdba74', 2, 1);
    return true;
  }
  if (itemId === I.PICARETA_LENDARIA_MINA) {
    // Picareta lendária: cabeça de cristal ciano brilhando, cabo escuro com ouro.
    for (let i = 0; i <= 10; i++) { px(ctx, 3 + i, 15 - i, '#451a03'); px(ctx, 4 + i, 15 - i, '#78350f'); }
    const cabeca: [number, number][] = [[1,4],[2,2],[4,1],[7,1],[10,1],[13,2],[14,4],[12,3],[9,2],[6,2],[3,3]];
    for (const [x, y] of cabeca) { px(ctx, x, y, '#0891b2', 2, 2); px(ctx, x, y, '#a5f3fc', 1, 1); }
    px(ctx, 7, 3, '#facc15', 2, 2); // gema dourada no meio
    px(ctx, 2, 6, '#67e8f9'); px(ctx, 13, 6, '#67e8f9'); // faíscas
    return true;
  }
  if (itemId === I.ESPADA_LENDARIA_TROVAO) {
    // Espada lendária do trovão: lâmina dourada com raio azul.
    for (let i = 0; i <= 9; i++) { px(ctx, 5 + i, 10 - i, '#facc15', 2, 2); px(ctx, 6 + i, 10 - i, '#fef08a', 1, 1); }
    px(ctx, 13, 0, '#fef9c3', 2, 2); // ponta
    for (let i = 0; i <= 6; i += 2) px(ctx, 7 + i, 8 - i, '#38bdf8'); // raio na lâmina
    px(ctx, 3, 11, '#38bdf8', 5, 2); // guarda azul
    px(ctx, 2, 13, '#451a03', 3, 3); // cabo
    px(ctx, 1, 14, '#facc15', 2, 2); // pomo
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
    px(ctx, 0, 5, '#fde68a', 2, 2); px(ctx, 14, 5, '#fde68a', 2, 2); // asinhas
    return true;
  }
  if (itemId === I.ENXADA) {
    // Enxada: cabo comprido e lâmina virada para baixo.
    for (let i = 0; i <= 10; i++) {
      px(ctx, 2 + i, 15 - i, '#8b5a2b');
      px(ctx, 2 + i, 14 - i, '#5c381b');
    }
    px(ctx, 9, 2, hi, 5, 2);
    px(ctx, 12, 4, main, 2, 4);
    px(ctx, 10, 4, lo, 2, 2);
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
    // Bloco comum (grama, terra, pedra, tábua, minério...): cubinho com
    // a cor dele, topo mais claro e pintinhas próprias de cada um.
    px(ctx, 1, 1, shadeColor(lo, 0.55), 14, 14); // contorno escuro
    px(ctx, 2, 2, hi, 12, 4);
    px(ctx, 2, 6, main, 12, 8);
    px(ctx, 2, 12, lo, 12, 2);
    px(ctx, 2, 2, shadeColor(hi, 1.18), 12, 1); // brilho do topo
    let seed = itemId * 37 + 11;
    for (let i = 0; i < 14; i++) {
      seed = (seed * 73 + 41) % 997;
      const ox = 3 + (seed % 10);
      const oy = 3 + (Math.floor(seed / 10) % 10);
      px(ctx, ox, oy, i % 2 ? accent : lo);
    }
    return true;
  }
  return false;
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

  if (kind === 'pickaxe') {
    // Diagonal wooden handle
    for (let i = 2; i <= 11; i++) {
      px(ctx, i, 15 - i, wood);
      px(ctx, i, 14 - i, woodDark);
    }
    // Curved 16x16 pickaxe head
    px(ctx, 5, 2, hi, 6, 1);
    px(ctx, 4, 3, main, 8, 2);
    px(ctx, 10, 4, hi, 2, 2);
    px(ctx, 11, 5, main, 2, 4);
    px(ctx, 12, 7, lo, 1, 3);
    px(ctx, 3, 4, lo, 2, 2);
    px(ctx, 10, 3, accent, 2, 1);
  } else if (itemId === ITEM_IDS.MOTOSSERRA) {
    // Motosserra: motor laranja, cabo preto e sabre comprido prateado
    // com dentinhos da corrente.
    px(ctx, 1, 8, '#1f2937', 5, 5);
    px(ctx, 2, 6, main, 5, 7);
    px(ctx, 3, 5, hi, 3, 2);
    px(ctx, 3, 9, accent, 3, 3);
    px(ctx, 4, 10, '#facc15', 1, 1);
    px(ctx, 7, 7, '#cbd5e1', 8, 3);
    px(ctx, 7, 7, '#f1f5f9', 8, 1);
    for (let i = 7; i <= 14; i += 2) px(ctx, i, 10, '#64748b');
    px(ctx, 14, 8, '#94a3b8', 1, 1);
  } else if (kind === 'axe') {
    for (let i = 2; i <= 12; i++) {
      px(ctx, i, 15 - i, wood);
      px(ctx, i, 14 - i, woodDark);
    }
    px(ctx, 7, 2, hi, 4, 2);
    px(ctx, 9, 3, main, 4, 5);
    px(ctx, 12, 4, hi, 2, 4);
    px(ctx, 10, 8, lo, 2, 2);
    px(ctx, 8, 4, accent, 1, 2);
  } else if (kind === 'shovel') {
    for (let i = 2; i <= 10; i++) {
      px(ctx, i, 15 - i, wood);
    }
    px(ctx, 9, 2, hi, 4, 4);
    px(ctx, 10, 3, main, 3, 3);
    px(ctx, 11, 2, accent, 2, 1);
    px(ctx, 8, 5, lo, 2, 2);
  } else if (kind === 'bucket') {
    // Alça do balde
    px(ctx, 4, 2, lo, 1, 3);
    px(ctx, 11, 2, lo, 1, 3);
    px(ctx, 5, 1, lo, 6, 1);
    // Boca: vazio mostra o fundo escuro; cheio mostra água/lava (accent)
    px(ctx, 3, 5, accent, 10, 2);
    // Corpo de ferro afunilando para baixo
    px(ctx, 3, 7, hi, 10, 1);
    px(ctx, 4, 8, main, 8, 4);
    px(ctx, 5, 12, lo, 6, 2);
    px(ctx, 5, 8, hi, 2, 4);
  } else if (kind === 'sword') {
    // Handle + Crossguard + Diagonal Blade
    px(ctx, 2, 13, woodDark, 2, 2);
    px(ctx, 3, 12, wood, 2, 2);
    px(ctx, 3, 9, accent, 2, 2);
    px(ctx, 5, 11, accent, 2, 2);
    px(ctx, 4, 10, lo, 2, 2);
    for (let i = 5; i <= 12; i++) {
      px(ctx, i, 15 - i, main, 2, 2);
      px(ctx, i + 1, 14 - i, hi, 1, 1);
    }
    px(ctx, 13, 1, hi, 2, 2);
  } else if (kind === 'shield') {
    // Heraldic Kite / Heater Shield with rim and emblem
    px(ctx, 3, 1, accent, 10, 1);
    px(ctx, 2, 2, accent, 12, 9);
    px(ctx, 3, 11, accent, 10, 2);
    px(ctx, 5, 13, accent, 6, 2);
    px(ctx, 7, 15, accent, 2, 1);

    px(ctx, 4, 2, main, 8, 9);
    px(ctx, 5, 11, main, 6, 2);
    px(ctx, 6, 13, main, 4, 1);

    // Highlight & central diamond boss
    px(ctx, 4, 2, hi, 3, 4);
    px(ctx, 6, 5, accent, 4, 4);
    px(ctx, 7, 6, '#facc15', 2, 2);
  } else if (kind === 'armor') {
    if (info.armorSlot === 'helmet') {
      px(ctx, 4, 2, hi, 8, 2);
      px(ctx, 3, 4, main, 10, 7);
      px(ctx, 2, 7, lo, 2, 5);
      px(ctx, 12, 7, lo, 2, 5);
      // Visor opening + brow trim
      px(ctx, 5, 7, '#0f172a', 6, 4);
      px(ctx, 7, 5, accent, 2, 3);
      px(ctx, 4, 3, accent, 8, 1);
    } else if (info.armorSlot === 'chestplate') {
      // Pauldrons + Chestplate torso
      px(ctx, 2, 2, hi, 4, 4);
      px(ctx, 10, 2, hi, 4, 4);
      px(ctx, 4, 3, main, 8, 10);
      px(ctx, 5, 2, '#0f172a', 6, 2); // collar gap
      px(ctx, 2, 6, lo, 2, 4);
      px(ctx, 12, 6, lo, 2, 4);
      // Chest emblem & belt trim
      px(ctx, 6, 6, accent, 4, 3);
      px(ctx, 4, 11, accent, 8, 2);
    } else if (info.armorSlot === 'leggings') {
      // Leg plates with a belt band
      px(ctx, 3, 3, accent, 10, 3);
      px(ctx, 3, 6, main, 4, 9);
      px(ctx, 9, 6, main, 4, 9);
      px(ctx, 2, 6, lo, 1, 9);
      px(ctx, 13, 6, lo, 1, 9);
    } else {
      // Paired armored boots
      px(ctx, 3, 5, main, 4, 7);
      px(ctx, 9, 5, main, 4, 7);
      px(ctx, 2, 10, lo, 5, 3);
      px(ctx, 9, 10, lo, 5, 3);
      px(ctx, 3, 5, accent, 4, 2);
      px(ctx, 9, 5, accent, 4, 2);
      px(ctx, 3, 7, hi, 2, 2);
      px(ctx, 9, 7, hi, 2, 2);
    }
  } else if (itemId === ITEM_IDS.GOLD_COIN) {
    px(ctx, 5, 2, lo, 6, 12);
    px(ctx, 3, 4, lo, 10, 8);
    px(ctx, 4, 3, main, 8, 10);
    px(ctx, 5, 4, hi, 5, 3);
    px(ctx, 7, 5, accent, 2, 6);
    px(ctx, 6, 6, '#fef9c3', 1, 4);
  } else if (kind === 'food') {
    if (itemId === ITEM_IDS.RAW_FISH || itemId === ITEM_IDS.COOKED_FISH) {
      // Fish tail & body
      px(ctx, 2, 6, accent, 2, 4);
      px(ctx, 4, 5, main, 7, 6);
      px(ctx, 11, 6, main, 3, 4);
      px(ctx, 6, 4, hi, 4, 2);
      px(ctx, 5, 7, lo, 5, 2);
      px(ctx, 12, 7, '#0f172a', 1, 1);
      if (itemId === ITEM_IDS.COOKED_FISH) {
        px(ctx, 6, 6, '#78350f', 1, 4);
        px(ctx, 9, 6, '#78350f', 1, 4);
      }
    } else if (itemId === ITEM_IDS.RAW_MEAT || itemId === ITEM_IDS.COOKED_MEAT) {
      // Steak / Churrasco cut
      px(ctx, 3, 5, lo, 10, 7);
      px(ctx, 4, 4, main, 8, 7);
      px(ctx, 5, 5, hi, 5, 3);
      px(ctx, 9, 7, '#f8fafc', 3, 2); // bone/marbling
      if (itemId === ITEM_IDS.COOKED_MEAT) {
        px(ctx, 5, 6, accent, 4, 1);
        px(ctx, 5, 8, accent, 5, 1);
      }
    } else if (itemId === ITEM_IDS.PAO_DE_QUEIJO) {
      // Golden baked bun
      px(ctx, 4, 5, lo, 8, 7);
      px(ctx, 3, 7, main, 10, 5);
      px(ctx, 5, 4, hi, 6, 5);
      px(ctx, 6, 5, '#fef3c7', 3, 2);
    } else {
      // Coco Verde with straw
      px(ctx, 4, 5, lo, 8, 8);
      px(ctx, 3, 6, main, 10, 6);
      px(ctx, 5, 4, hi, 6, 3);
      px(ctx, 7, 4, '#f8fafc', 2, 2);
      px(ctx, 8, 1, '#facc15', 1, 4);
      px(ctx, 9, 1, '#facc15', 2, 1);
    }
  } else if (itemId === BLOCK_IDS.FURNACE) {
    px(ctx, 2, 2, '#64748b', 12, 12);
    px(ctx, 2, 2, '#94a3b8', 12, 2);
    px(ctx, 4, 4, '#0f172a', 8, 3);
    px(ctx, 4, 9, '#1e1b18', 8, 4);
    px(ctx, 5, 10, '#f97316', 6, 3);
    px(ctx, 6, 11, '#facc15', 4, 2);
  } else if (itemId === ITEM_IDS.STICK) {
    for (let i = 3; i <= 12; i++) {
      px(ctx, i, 15 - i, wood, 2, 2);
    }
  } else if (itemId === ITEM_IDS.COAL) {
    px(ctx, 4, 4, '#18181b', 8, 8);
    px(ctx, 5, 3, '#3f3f46', 6, 7);
    px(ctx, 6, 5, '#52525b', 2, 2);
  } else if (itemId === ITEM_IDS.IRON_INGOT || itemId === ITEM_IDS.GOLD_INGOT) {
    px(ctx, 3, 6, lo, 10, 6);
    px(ctx, 4, 5, main, 8, 5);
    px(ctx, 5, 5, hi, 6, 2);
  } else if (itemId === ITEM_IDS.DIAMOND || itemId === ITEM_IDS.EMERALD) {
    px(ctx, 5, 2, accent, 6, 12);
    px(ctx, 3, 4, main, 10, 8);
    px(ctx, 5, 4, hi, 5, 5);
    px(ctx, 6, 5, '#ffffff', 2, 2);
  } else if (itemId === ITEM_IDS.BONE) {
    px(ctx, 3, 10, accent, 3, 3);
    px(ctx, 10, 3, accent, 3, 3);
    for (let i = 4; i <= 11; i++) {
      px(ctx, i, 15 - i, main, 2, 2);
    }
  } else if (itemId === ITEM_IDS.STRING) {
    px(ctx, 5, 3, main, 6, 1);
    px(ctx, 4, 5, hi, 8, 1);
    px(ctx, 5, 7, main, 6, 2);
    px(ctx, 4, 10, accent, 8, 2);
  } else {
    // 3D isometric-style block tile preview
    px(ctx, 2, 2, hi, 12, 12);
    px(ctx, 2, 6, main, 12, 8);
    px(ctx, 2, 11, accent, 12, 3);
    px(ctx, 3, 3, shadeColor(hi, 1.1), 4, 2);
  }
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
  iconDataUrlCache.set(itemId, url);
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
  textureCache.set(itemId, tex);
  return tex;
}

export function createArmorPlateTexture(mainColor: string, accentColor: string, kind: 'helmet' | 'chest' | 'boots'): THREE.CanvasTexture {
  const key = `${kind}:${mainColor}:${accentColor}`;
  const cached = armorTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;
  const hi = shadeColor(mainColor, 1.2);
  const lo = shadeColor(mainColor, 0.7);

  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, 32, 32);

  // Rivets & plate seams (Minecraft armor layer style)
  ctx.fillStyle = lo;
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 30, 32, 2);
  ctx.fillRect(0, 0, 2, 32);
  ctx.fillRect(30, 0, 2, 32);

  ctx.fillStyle = hi;
  ctx.fillRect(3, 3, 26, 2);
  ctx.fillRect(3, 3, 2, 26);

  if (kind === 'chest') {
    // Breastplate chevron & belt
    ctx.fillStyle = accentColor;
    ctx.fillRect(10, 8, 12, 6);
    ctx.fillRect(0, 22, 32, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 22, 6, 4);
  } else if (kind === 'helmet') {
    ctx.fillStyle = accentColor;
    ctx.fillRect(13, 2, 6, 18);
    ctx.fillRect(2, 22, 28, 3);
  } else {
    ctx.fillStyle = accentColor;
    ctx.fillRect(2, 4, 28, 5);
    ctx.fillStyle = lo;
    ctx.fillRect(2, 24, 28, 6);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  armorTexCache.set(key, tex);
  return tex;
}
