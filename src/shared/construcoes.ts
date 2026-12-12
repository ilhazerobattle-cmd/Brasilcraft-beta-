import {
  BLOCK_IDS,
  CROP_BY_BLOCK,
  ITEM_IDS,
  direcaoTelhado,
  ehTelhado,
  telhadoBase,
  telhadoNaDirecao,
} from './types.ts';

// =====================================================================
// Livro de Construção + Livro de Farms (pedido do Gilberto)
// Todo mundo escolhe uma estrutura, vê a prévia fantasma no terreno,
// confere os materiais e constrói gastando os itens de verdade
// (no Criativo é grátis). As plantas são geradas por código para a
// lista de materiais bater exatamente com os blocos colocados.
// =====================================================================

export type LivroEstrutura = 'construcao' | 'farms';

export interface BlocoPlanta {
  x: number;
  y: number;
  z: number;
  bloco: number;
  /** Registro de plantação (broto de comida/muda) ao construir. */
  plantacao?: number;
}

export interface MaterialPlanta {
  itemId: number;
  quantidade: number;
}

export interface EstruturaPlanta {
  id: string;
  livro: LivroEstrutura;
  nome: string;
  emoji: string;
  descricao: string;
  largura: number;
  profundidade: number;
  altura: number;
  blocos: BlocoPlanta[];
  materiais: MaterialPlanta[];
  /** Prévia de cima (uma linha por fileira), para o livro. */
  previa: string[];
}

class Planta {
  private mapa = new Map<string, BlocoPlanta>();

  set(x: number, y: number, z: number, bloco: number, plantacao?: number) {
    this.mapa.set(`${x},${y},${z}`, { x, y, z, bloco, plantacao });
  }

  caixa(
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    bloco: number,
  ) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) this.set(x, y, z, bloco);
      }
    }
  }

  /** Paredes de um retângulo, com cantos de outro bloco se quiser. */
  paredes(
    largura: number, profundidade: number,
    y0: number, y1: number,
    parede: number, canto?: number,
  ) {
    for (let y = y0; y <= y1; y++) {
      for (let x = 0; x < largura; x++) {
        this.set(x, y, 0, parede);
        this.set(x, y, profundidade - 1, parede);
      }
      for (let z = 0; z < profundidade; z++) {
        this.set(0, y, z, parede);
        this.set(largura - 1, y, z, parede);
      }
      if (canto !== undefined) {
        this.set(0, y, 0, canto);
        this.set(largura - 1, y, 0, canto);
        this.set(0, y, profundidade - 1, canto);
        this.set(largura - 1, y, profundidade - 1, canto);
      }
    }
  }

  /** Limpa o miolo (ar) para a construção nascer habitável. */
  limparMiolo(largura: number, profundidade: number, y0: number, y1: number) {
    this.caixa(1, y0, 1, largura - 2, y1, profundidade - 2, BLOCK_IDS.AIR);
  }

  porta(x: number, y: number, z = 0) {
    this.set(x, y, z, BLOCK_IDS.PORTA);
    this.set(x, y + 1, z, BLOCK_IDS.PORTA_CIMA);
  }

  janela(x: number, y: number, z: number) {
    this.set(x, y, z, BLOCK_IDS.GLASS);
  }

  /**
   * Telhado de duas águas com beiral. A cumeeira corre na profundidade
   * (z); cada cunha sobe em direção ao centro. As pontas (oitões) são
   * fechadas com o bloco de parede para a chuva não entrar.
   */
  telhadoDuasAguas(
    largura: number, profundidade: number, yBase: number,
    telhadoBaseId: number, parede: number, cumeeira: number,
  ) {
    const centro = (largura - 1) / 2;
    for (let z = -1; z <= profundidade; z++) {
      for (let x = -1; x <= largura; x++) {
        const distCentro = Math.abs(x - centro);
        const camada = Math.max(0, Math.floor(centro - distCentro + 0.5));
        const y = yBase + camada;
        if (distCentro < 0.51) {
          this.set(x, y, z, cumeeira);
        } else {
          // Lado esquerdo sobe para leste; lado direito sobe para oeste.
          const direcao = x < centro ? 2 : 3;
          this.set(x, y, z, telhadoNaDirecao(telhadoBaseId, direcao));
        }
      }
    }
    // Oitões: triângulo de parede nas duas pontas, embaixo do telhado.
    for (const z of [0, profundidade - 1]) {
      for (let x = 0; x < largura; x++) {
        const distCentro = Math.abs(x - centro);
        const camada = Math.max(0, Math.floor(centro - distCentro + 0.5));
        for (let y = yBase; y < yBase + camada; y++) {
          this.set(x, y, z, parede);
        }
      }
    }
  }

  /** Telhado de uma água só (cabana/celeiro): sobe para o fundo. */
  telhadoUmaAgua(
    largura: number, profundidade: number, yBase: number,
    telhadoBaseId: number, parede: number,
  ) {
    for (let z = -1; z <= profundidade; z++) {
      const camada = Math.max(0, Math.floor((z + 1) / 2));
      for (let x = -1; x <= largura; x++) {
        this.set(x, yBase + camada, z, telhadoNaDirecao(telhadoBaseId, 1));
      }
    }
    for (const x of [0, largura - 1]) {
      for (let z = 0; z < profundidade; z++) {
        const camada = Math.max(0, Math.floor((z + 1) / 2));
        for (let y = yBase; y < yBase + camada; y++) this.set(x, y, z, parede);
      }
    }
  }

  cercaRetangulo(largura: number, profundidade: number, y: number, portaoX: number) {
    for (let x = 0; x < largura; x++) {
      this.set(x, y, 0, BLOCK_IDS.CERCA);
      this.set(x, y, profundidade - 1, BLOCK_IDS.CERCA);
    }
    for (let z = 0; z < profundidade; z++) {
      this.set(0, y, z, BLOCK_IDS.CERCA);
      this.set(largura - 1, y, z, BLOCK_IDS.CERCA);
    }
    this.set(portaoX, y, 0, BLOCK_IDS.PORTAO);
  }

  lista(): BlocoPlanta[] {
    return [...this.mapa.values()].sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);
  }
}

function materiaisDaPlanta(blocos: BlocoPlanta[]): MaterialPlanta[] {
  const conta = new Map<number, number>();
  const soma = (itemId: number, qtd = 1) => {
    if (itemId > 0 && qtd > 0) conta.set(itemId, (conta.get(itemId) || 0) + qtd);
  };
  for (const b of blocos) {
    if (b.bloco === BLOCK_IDS.AIR) continue;
    if (ehTelhado(b.bloco)) { soma(telhadoBase(b.bloco)); continue; }
    if (b.bloco === BLOCK_IDS.PORTA_CIMA || b.bloco === BLOCK_IDS.BED_CABECEIRA) continue;
    if (b.bloco === BLOCK_IDS.WATER) { soma(ITEM_IDS.WATER_BUCKET); continue; }
    if (b.bloco === BLOCK_IDS.TERRA_ARADA) { soma(BLOCK_IDS.DIRT); continue; }
    if (b.bloco === BLOCK_IDS.BROTO) {
      // Broto de comida cobra a semente; muda de árvore cobra a muda.
      if (b.plantacao !== undefined && b.plantacao < 0) soma(-b.plantacao);
      else if (b.plantacao !== undefined) soma(CROP_BY_BLOCK[b.plantacao]?.seedId || 0);
      continue;
    }
    const crop = CROP_BY_BLOCK[b.bloco];
    if (crop) { soma(crop.seedId); continue; }
    soma(b.bloco);
  }
  return [...conta.entries()]
    .map(([itemId, quantidade]) => ({ itemId, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade || a.itemId - b.itemId);
}

function previaDeCima(blocos: BlocoPlanta[]): string[] {
  // Planta baixa: so o andar terreo (parede, porta, moveis, cerca,
  // plantacao), senao o telhado tampa tudo e nao da para ver a casa.
  const terreo = blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR && b.y <= 1);
  const solidos = terreo.length > 0 ? terreo : blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR);
  if (solidos.length === 0) return [];
  const minX = Math.min(...solidos.map((b) => b.x));
  const maxX = Math.max(...solidos.map((b) => b.x));
  const minZ = Math.min(...solidos.map((b) => b.z));
  const maxZ = Math.max(...solidos.map((b) => b.z));
  const simbolo = (id: number): string => {
    if (ehTelhado(id)) return '^';
    if (id === BLOCK_IDS.PORTA || id === BLOCK_IDS.PORTAO) return 'D';
    if (id === BLOCK_IDS.GLASS) return 'o';
    if (id === BLOCK_IDS.WATER) return '~';
    if (id === BLOCK_IDS.CERCA) return '+';
    if (id === BLOCK_IDS.TERRA_ARADA) return '=';
    if (CROP_BY_BLOCK[id] || id === BLOCK_IDS.BROTO) return '*';
    if (id === BLOCK_IDS.LEAVES_GREEN || id === BLOCK_IDS.LEAVES_IPE_YELLOW) return '%';
    if (id === BLOCK_IDS.LANTERN) return '!';
    return '#';
  };
  const linhas: string[] = [];
  for (let z = minZ; z <= maxZ; z++) {
    let linha = '';
    for (let x = minX; x <= maxX; x++) {
      const aqui = solidos.filter((b) => b.x === x && b.z === z);
      if (aqui.length === 0) { linha += '.'; continue; }
      const topo = aqui.reduce((a, b) => (b.y > a.y ? b : a));
      linha += simbolo(topo.bloco);
    }
    linhas.push(linha);
  }
  return linhas;
}

function finalizar(
  id: string,
  livro: LivroEstrutura,
  nome: string,
  emoji: string,
  descricao: string,
  planta: Planta,
): EstruturaPlanta {
  const blocos = planta.lista();
  const solidos = blocos.filter((b) => b.bloco !== BLOCK_IDS.AIR);
  const xs = solidos.map((b) => b.x);
  const ys = solidos.map((b) => b.y);
  const zs = solidos.map((b) => b.z);
  return {
    id, livro, nome, emoji, descricao, blocos,
    largura: Math.max(...xs) - Math.min(...xs) + 1,
    profundidade: Math.max(...zs) - Math.min(...zs) + 1,
    altura: Math.max(...ys) - Math.min(...ys) + 1,
    materiais: materiaisDaPlanta(blocos),
    previa: previaDeCima(blocos),
  };
}

/** Casa retangular pronta: piso, paredes, porta, janelas, móveis e teto. */
function casaBase(opcoes: {
  largura: number;
  profundidade: number;
  alturaParede: number;
  piso: number;
  parede: number;
  canto: number;
  telhado: number;
  cumeeira: number;
  umaAgua?: boolean;
  doisAndares?: boolean;
}): Planta {
  const { largura: L, profundidade: P, alturaParede: A } = opcoes;
  const p = new Planta();
  // Fundação só no contorno (o piso tampa o meio) e piso.
  for (let x = -1; x <= L; x++) {
    p.set(x, -1, -1, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(x, -1, P, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  for (let z = -1; z <= P; z++) {
    p.set(-1, -1, z, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(L, -1, z, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  p.caixa(0, 0, 0, L - 1, 0, P - 1, opcoes.piso);
  p.paredes(L, P, 1, A, opcoes.parede, opcoes.canto);
  p.limparMiolo(L, P, 1, A + 4);
  const portaX = Math.floor(L / 2);
  p.porta(portaX, 1, 0);
  // Janelas na frente, costas e lados.
  for (const x of [1, L - 2]) {
    if (x !== portaX) p.janela(x, 2, 0);
    p.janela(x, 2, P - 1);
  }
  for (const z of [1, P - 2]) {
    p.janela(0, 2, z);
    p.janela(L - 1, 2, z);
  }
  if (opcoes.doisAndares) {
    // Laje do segundo andar com buraco da escada + paredes de cima.
    p.caixa(0, A + 1, 0, L - 1, A + 1, P - 1, opcoes.piso);
    for (let i = 0; i < 4; i++) {
      p.set(1 + i, A + 1, P - 2, BLOCK_IDS.AIR);
      p.set(1 + i, 1 + i, P - 2, opcoes.canto);
    }
    p.paredes(L, P, A + 2, A + 5, opcoes.parede, opcoes.canto);
    p.limparMiolo(L, P, A + 2, A + 5);
    for (const x of [1, L - 2]) {
      p.janela(x, A + 3, 0);
      p.janela(x, A + 3, P - 1);
    }
  }
  const yTeto = opcoes.doisAndares ? A + 6 : A + 1;
  if (opcoes.umaAgua) {
    p.telhadoUmaAgua(L, P, yTeto, opcoes.telhado, opcoes.parede);
  } else {
    p.telhadoDuasAguas(L, P, yTeto, opcoes.telhado, opcoes.parede, opcoes.cumeeira);
  }
  // Móveis básicos: cama inteira, baú, mesa, fornalha e lampião.
  p.set(1, 1, P - 2, BLOCK_IDS.BED);
  p.set(1, 1, P - 3, BLOCK_IDS.BED_CABECEIRA);
  p.set(L - 2, 1, P - 2, BLOCK_IDS.CHEST);
  p.set(L - 2, 1, 1, BLOCK_IDS.MESA_CONSTRUCAO);
  p.set(1, 1, 1, BLOCK_IDS.FURNACE);
  p.set(portaX, A, Math.floor(P / 2), BLOCK_IDS.LANTERN);
  return p;
}

function casaSimples(): EstruturaPlanta {
  const p = casaBase({
    largura: 7, profundidade: 7, alturaParede: 4,
    piso: BLOCK_IDS.WOOD_PLANKS, parede: BLOCK_IDS.WOOD_PLANKS,
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: BLOCK_IDS.TELHADO_BARRO_N,
    cumeeira: BLOCK_IDS.CLAY_TILE,
  });
  return finalizar('casa-simples', 'construcao', 'Casa Simples', '🏠',
    'Casa de madeira com telhado de barro, cama, baú, mesa e fornalha. Boa para começar.', p);
}

function cabana(): EstruturaPlanta {
  const p = casaBase({
    largura: 5, profundidade: 6, alturaParede: 4,
    piso: BLOCK_IDS.TABUA_CLARA, parede: BLOCK_IDS.TABUA_CLARA,
    canto: BLOCK_IDS.LOG_PALM, telhado: BLOCK_IDS.TELHADO_PALHA_N,
    cumeeira: BLOCK_IDS.LEAVES_GREEN, umaAgua: true,
  });
  return finalizar('cabana-palha', 'construcao', 'Cabana de Palha', '🛖',
    'Cabana pequena e barata, com teto inclinado de palha de uma água só.', p);
}

function casaPedra(): EstruturaPlanta {
  const p = casaBase({
    largura: 9, profundidade: 8, alturaParede: 5,
    piso: BLOCK_IDS.TIJOLO_PEDRA, parede: BLOCK_IDS.PEDRA_QUEBRADA,
    canto: BLOCK_IDS.TIJOLO_PEDRA, telhado: BLOCK_IDS.TELHADO_PEDRA_N,
    cumeeira: BLOCK_IDS.TIJOLO_PEDRA,
  });
  return finalizar('casa-pedra', 'construcao', 'Casa de Pedra', '🪨',
    'Casa forte de pedra com telhado de pedra e bastante espaço dentro.', p);
}

function casaMedieval(): EstruturaPlanta {
  const p = casaBase({
    largura: 9, profundidade: 9, alturaParede: 5,
    piso: BLOCK_IDS.TABUA_ESCURA, parede: BLOCK_IDS.BRICK_BAIANO,
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: BLOCK_IDS.TELHADO_MADEIRA_N,
    cumeeira: BLOCK_IDS.TABUA_ESCURA, doisAndares: true,
  });
  // Detalhe medieval: vigas aparentes e lampiões na fachada.
  for (let y = 1; y <= 10; y++) {
    p.set(2, y, 0, BLOCK_IDS.LOG_PAU_BRASIL);
    p.set(6, y, 0, BLOCK_IDS.LOG_PAU_BRASIL);
  }
  p.set(3, 5, -1, BLOCK_IDS.LANTERN);
  p.set(5, 5, -1, BLOCK_IDS.LANTERN);
  return finalizar('casa-medieval', 'construcao', 'Casa Medieval', '🏰',
    'Casa medieval de dois andares, tijolo e viga de madeira, telhado inclinado e escada.', p);
}

function torreMedieval(): EstruturaPlanta {
  const p = new Planta();
  const L = 7;
  for (let i = -1; i <= L; i++) {
    p.set(i, -1, -1, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(i, -1, L, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(-1, -1, i, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(L, -1, i, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  p.caixa(0, 0, 0, L - 1, 0, L - 1, BLOCK_IDS.TIJOLO_PEDRA);
  p.paredes(L, L, 1, 10, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.PEDRA_QUEBRADA);
  p.limparMiolo(L, L, 1, 12);
  p.porta(3, 1, 0);
  for (const y of [3, 6, 9]) {
    p.janela(1, y, 0); p.janela(5, y, 0);
    p.janela(0, y, 3); p.janela(L - 1, y, 3);
  }
  // Escada em caracol encostada nas paredes + lajes parciais.
  for (let i = 0; i < 9; i++) {
    const lado = i % 4;
    const x = lado === 0 ? 1 + (i % 5) : lado === 2 ? 5 - (i % 5) : lado === 1 ? 5 : 1;
    const z = lado === 1 ? 1 + (i % 5) : lado === 3 ? 5 - (i % 5) : lado === 0 ? 1 : 5;
    p.set(x, 1 + i, z, BLOCK_IDS.TIJOLO_PEDRA);
  }
  // Ameias no topo e telhado pontudo de pedra.
  for (let x = -1; x <= L; x++) {
    p.set(x, 11, -1, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(x, 11, L, BLOCK_IDS.TIJOLO_PEDRA);
  }
  for (let z = -1; z <= L; z++) {
    p.set(-1, 11, z, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(L, 11, z, BLOCK_IDS.TIJOLO_PEDRA);
  }
  p.telhadoDuasAguas(L, L, 12, BLOCK_IDS.TELHADO_PEDRA_N, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.TIJOLO_PEDRA);
  p.set(1, 1, 5, BLOCK_IDS.BED);
  p.set(1, 1, 4, BLOCK_IDS.BED_CABECEIRA);
  p.set(5, 1, 5, BLOCK_IDS.CHEST);
  p.set(3, 10, 3, BLOCK_IDS.LANTERN);
  return finalizar('torre-medieval', 'construcao', 'Torre Medieval', '🗼',
    'Torre alta de tijolos de pedra, com ameias, escada por dentro e telhado pontudo.', p);
}

function castelo(): EstruturaPlanta {
  const p = new Planta();
  const L = 13;
  const P = 11;
  for (let x = -1; x <= L; x++) {
    p.set(x, -1, -1, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(x, -1, P, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  for (let z = -1; z <= P; z++) {
    p.set(-1, -1, z, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(L, -1, z, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  p.caixa(0, 0, 0, L - 1, 0, P - 1, BLOCK_IDS.TIJOLO_PEDRA);
  p.paredes(L, P, 1, 6, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.PEDRA_QUEBRADA);
  p.limparMiolo(L, P, 1, 9);
  p.porta(6, 1, 0);
  p.set(5, 3, 0, BLOCK_IDS.LANTERN);
  p.set(7, 3, 0, BLOCK_IDS.LANTERN);
  for (const x of [2, 4, 8, 10]) {
    p.janela(x, 3, 0);
    p.janela(x, 5, 0);
    p.janela(x, 3, P - 1);
  }
  // Quatro torrezinhas nos cantos, mais altas que a muralha.
  for (const [cx, cz] of [[0, 0], [L - 3, 0], [0, P - 3], [L - 3, P - 3]] as [number, number][]) {
    p.caixa(cx, 1, cz, cx + 2, 9, cz + 2, BLOCK_IDS.PEDRA_QUEBRADA);
    p.caixa(cx + 1, 2, cz + 1, cx + 1, 8, cz + 1, BLOCK_IDS.AIR);
    p.set(cx + 1, 10, cz + 1, BLOCK_IDS.LANTERN);
    p.set(cx, 10, cz, telhadoNaDirecao(BLOCK_IDS.TELHADO_PEDRA_N, 2));
    p.set(cx + 2, 10, cz, telhadoNaDirecao(BLOCK_IDS.TELHADO_PEDRA_N, 3));
    p.set(cx, 10, cz + 2, telhadoNaDirecao(BLOCK_IDS.TELHADO_PEDRA_N, 2));
    p.set(cx + 2, 10, cz + 2, telhadoNaDirecao(BLOCK_IDS.TELHADO_PEDRA_N, 3));
    p.set(cx + 1, 10, cz, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(cx + 1, 10, cz + 2, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(cx + 1, 11, cz + 1, BLOCK_IDS.TIJOLO_PEDRA);
  }
  // Salão com teto de duas águas no meio.
  p.telhadoDuasAguas(L, P, 7, BLOCK_IDS.TELHADO_BARRO_N, BLOCK_IDS.TIJOLO_PEDRA, BLOCK_IDS.CLAY_TILE);
  p.set(2, 1, P - 3, BLOCK_IDS.BED);
  p.set(2, 1, P - 4, BLOCK_IDS.BED_CABECEIRA);
  p.set(L - 3, 1, P - 3, BLOCK_IDS.CHEST);
  p.set(L - 3, 1, 2, BLOCK_IDS.MESA_ENCANTAMENTO);
  p.set(2, 1, 2, BLOCK_IDS.FURNACE);
  p.set(6, 6, 5, BLOCK_IDS.LANTERN);
  return finalizar('castelo', 'construcao', 'Castelo', '🏯',
    'Castelo com quatro torres nos cantos, salão grande e telhado de barro. É a construção mais cara do livro.', p);
}

function casaArvore(): EstruturaPlanta {
  const p = new Planta();
  const L = 7;
  // Tronco central e pilares.
  p.caixa(3, -1, 3, 3, 7, 3, BLOCK_IDS.LOG_PAU_BRASIL);
  for (const [x, z] of [[0, 0], [6, 0], [0, 6], [6, 6]] as [number, number][]) {
    p.caixa(x, -1, z, x, 4, z, BLOCK_IDS.LOG_PAU_BRASIL);
  }
  // Plataforma e casinha em cima.
  p.caixa(0, 5, 0, L - 1, 5, L - 1, BLOCK_IDS.TABUA_CLARA);
  p.paredes(L, L, 6, 9, BLOCK_IDS.TABUA_CLARA, BLOCK_IDS.LOG_PAU_BRASIL);
  p.limparMiolo(L, L, 6, 12);
  p.porta(3, 6, 0);
  p.janela(1, 7, 0); p.janela(5, 7, 0);
  p.janela(0, 7, 3); p.janela(L - 1, 7, 3);
  p.telhadoDuasAguas(L, L, 10, BLOCK_IDS.TELHADO_PALHA_N, BLOCK_IDS.TABUA_CLARA, BLOCK_IDS.LEAVES_GREEN);
  // Copa decorativa e escada de troncos até a plataforma.
  for (const [x, z] of [[-1, 3], [7, 3], [3, -1], [3, 7]] as [number, number][]) {
    p.set(x, 8, z, BLOCK_IDS.LEAVES_GREEN);
    p.set(x, 9, z, BLOCK_IDS.LEAVES_IPE_YELLOW);
  }
  for (let i = 0; i < 5; i++) p.set(3, i, -1 - Math.floor(i / 2), BLOCK_IDS.LOG_PAU_BRASIL);
  p.set(1, 6, 5, BLOCK_IDS.BED);
  p.set(1, 6, 4, BLOCK_IDS.BED_CABECEIRA);
  p.set(5, 6, 5, BLOCK_IDS.CHEST);
  p.set(3, 9, 3, BLOCK_IDS.LANTERN);
  return finalizar('casa-arvore', 'construcao', 'Casa na Árvore', '🌳',
    'Casinha em cima da plataforma de madeira, com teto de palha e copa de folhas em volta.', p);
}

function celeiro(): EstruturaPlanta {
  const p = casaBase({
    largura: 11, profundidade: 9, alturaParede: 5,
    piso: BLOCK_IDS.DIRT, parede: BLOCK_IDS.TABUA_ESCURA,
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: BLOCK_IDS.TELHADO_MADEIRA_N,
    cumeeira: BLOCK_IDS.TABUA_ESCURA,
  });
  // Portão grande do celeiro e feno (folhas) dentro.
  p.set(4, 1, 0, BLOCK_IDS.PORTAO);
  p.set(4, 2, 0, BLOCK_IDS.AIR);
  p.set(6, 1, 0, BLOCK_IDS.PORTAO);
  p.set(6, 2, 0, BLOCK_IDS.AIR);
  p.caixa(8, 1, 6, 9, 2, 7, BLOCK_IDS.LEAVES_IPE_YELLOW);
  p.caixa(1, 1, 6, 2, 1, 7, BLOCK_IDS.CERCA);
  return finalizar('celeiro', 'construcao', 'Celeiro', '🚜',
    'Celeiro grande de madeira escura, com portão largo, feno e cercadinho dentro.', p);
}

function farmPlantacao(): EstruturaPlanta {
  const p = new Planta();
  const L = 11;
  const P = 9;
  const cultivos = [
    BLOCK_IDS.CROP_TRIGO, BLOCK_IDS.CROP_CENOURA, BLOCK_IDS.CROP_MILHO,
    BLOCK_IDS.CROP_TOMATE, BLOCK_IDS.CROP_BATATA, BLOCK_IDS.CROP_FEIJAO,
  ];
  for (let z = 1; z < P - 1; z++) {
    for (let x = 1; x < L - 1; x++) {
      if (x === 5) {
        p.set(x, 0, z, BLOCK_IDS.WATER);
      } else {
        p.set(x, 0, z, BLOCK_IDS.TERRA_ARADA);
        const crop = cultivos[(x + z) % cultivos.length];
        p.set(x, 1, z, crop);
        if (crop === BLOCK_IDS.CROP_MILHO) p.set(x, 2, z, BLOCK_IDS.CROP_MILHO);
      }
    }
  }
  p.cercaRetangulo(L, P, 0, 5);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(L - 2, 1, P - 2, BLOCK_IDS.LANTERN);
  p.set(1, 0, P - 2, BLOCK_IDS.CHEST);
  return finalizar('farm-plantacao', 'farms', 'Farm de Plantação', '🌾',
    'Plantação cercada com canal de água no meio e seis comidas plantadas, prontas para colher e replantar.', p);
}

function farmAnimais(): EstruturaPlanta {
  const p = new Planta();
  const L = 13;
  const P = 11;
  p.cercaRetangulo(L, P, 0, 6);
  // Divisória no meio com outro portão: dois pastos.
  for (let z = 1; z < P - 1; z++) p.set(6, 0, z, BLOCK_IDS.CERCA);
  p.set(6, 0, 5, BLOCK_IDS.PORTAO);
  // Cocho de água, feno, sombra com teto de palha e baú.
  p.caixa(2, 0, 2, 4, 0, 3, BLOCK_IDS.WATER);
  p.caixa(8, 0, 2, 10, 1, 3, BLOCK_IDS.LEAVES_IPE_YELLOW);
  for (const [x, z] of [[1, 7], [5, 7], [1, 9], [5, 9]] as [number, number][]) {
    p.caixa(x, 0, z, x, 2, z, BLOCK_IDS.LOG_PAU_BRASIL);
  }
  for (let x = 0; x <= 6; x++) {
    for (let z = 6; z <= 10; z++) {
      p.set(x, 3, z, telhadoNaDirecao(BLOCK_IDS.TELHADO_PALHA_N, z < 8 ? 1 : 0));
    }
  }
  p.set(11, 0, 9, BLOCK_IDS.CHEST);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(11, 1, 1, BLOCK_IDS.LANTERN);
  return finalizar('farm-animais', 'farms', 'Farm de Animais', '🐄',
    'Dois pastos cercados com portões, cocho de água, feno e sombra de palha. Traz os animais e alimenta eles aqui dentro.', p);
}

function farmCana(): EstruturaPlanta {
  const p = new Planta();
  const L = 11;
  const P = 9;
  for (let z = 1; z < P - 1; z++) {
    for (let x = 1; x < L - 1; x++) {
      if (x % 3 === 2) {
        p.set(x, 0, z, BLOCK_IDS.WATER);
      } else {
        p.set(x, 0, z, BLOCK_IDS.TERRA_ARADA);
        p.set(x, 1, z, BLOCK_IDS.CROP_MILHO);
        p.set(x, 2, z, BLOCK_IDS.CROP_MILHO);
      }
    }
  }
  p.cercaRetangulo(L, P, 0, 5);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(L - 2, 1, P - 2, BLOCK_IDS.LANTERN);
  return finalizar('farm-cana', 'farms', 'Farm de Cana e Milho', '🎋',
    'Fileiras altas com canais de água entre elas, igual plantação de cana. Colhe o milho e replanta com as sementes.', p);
}

function farmArvores(): EstruturaPlanta {
  const p = new Planta();
  const L = 13;
  const P = 13;
  p.cercaRetangulo(L, P, 0, 6);
  let i = 0;
  for (const z of [2, 5, 8, 11]) {
    for (const x of [2, 5, 8, 11]) {
      const coqueiro = i % 3 === 2;
      p.set(x, 0, z, BLOCK_IDS.BROTO, coqueiro ? -ITEM_IDS.MUDA_COQUEIRO : -ITEM_IDS.MUDA_PAU_BRASIL);
      i++;
    }
  }
  p.caixa(6, 0, 1, 6, 0, P - 2, BLOCK_IDS.CALCADA);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(11, 1, 11, BLOCK_IDS.LANTERN);
  p.set(1, 0, 11, BLOCK_IDS.CHEST);
  return finalizar('farm-arvores', 'farms', 'Farm de Árvores', '🌴',
    'Pomar cercado com 16 mudas de Pau-Brasil e coqueiro plantadas. Elas crescem sozinhas; farinha de osso acelera.', p);
}

function farmGalinheiro(): EstruturaPlanta {
  const p = new Planta();
  const L = 9;
  const P = 9;
  p.cercaRetangulo(L, P, 0, 4);
  // Galinheiro com teto de palha num canto.
  p.paredes(5, 5, 0, 3, BLOCK_IDS.TABUA_CLARA, BLOCK_IDS.LOG_PALM);
  // Move o galinheiro para o canto de trás (a planta nasce na origem).
  // Como paredes() desenha na origem, o teto acompanha o mesmo canto.
  p.limparMiolo(5, 5, 0, 3);
  p.set(2, 0, 0, BLOCK_IDS.PORTAO);
  p.set(2, 1, 0, BLOCK_IDS.AIR);
  p.telhadoUmaAgua(5, 5, 4, BLOCK_IDS.TELHADO_PALHA_N, BLOCK_IDS.TABUA_CLARA);
  p.caixa(6, 0, 6, 7, 0, 7, BLOCK_IDS.WATER);
  p.caixa(6, 0, 2, 7, 1, 3, BLOCK_IDS.LEAVES_IPE_YELLOW);
  p.set(7, 1, 7, BLOCK_IDS.LANTERN);
  p.set(1, 0, 7, BLOCK_IDS.CHEST);
  return finalizar('farm-galinheiro', 'farms', 'Galinheiro', '🐔',
    'Galinheiro com casinha de teto de palha, quintal cercado, água e feno para as galinhas e patos.', p);
}

function farmAboboraMelancia(): EstruturaPlanta {
  const p = new Planta();
  const L = 11;
  const P = 9;
  for (let z = 1; z < P - 1; z++) {
    for (let x = 1; x < L - 1; x++) {
      if (z === 4) {
        p.set(x, 0, z, BLOCK_IDS.WATER);
      } else {
        p.set(x, 0, z, BLOCK_IDS.TERRA_ARADA);
        p.set(x, 1, z, (x + z) % 2 === 0 ? BLOCK_IDS.CROP_ABOBORA : BLOCK_IDS.CROP_MELANCIA);
      }
    }
  }
  p.cercaRetangulo(L, P, 0, 5);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(L - 2, 1, P - 2, BLOCK_IDS.LANTERN);
  return finalizar('farm-abobora-melancia', 'farms', 'Farm de Abóbora e Melancia', '🎃',
    'Plantação cercada de abóbora e melancia com canal de água no meio.', p);
}

export const ESTRUTURAS: EstruturaPlanta[] = [
  casaSimples(),
  cabana(),
  casaPedra(),
  casaMedieval(),
  torreMedieval(),
  castelo(),
  casaArvore(),
  celeiro(),
  farmPlantacao(),
  farmAnimais(),
  farmCana(),
  farmArvores(),
  farmGalinheiro(),
  farmAboboraMelancia(),
];

export function estruturasDoLivro(livro: LivroEstrutura): EstruturaPlanta[] {
  return ESTRUTURAS.filter((e) => e.livro === livro);
}

/**
 * Gira a planta para a frente do jogador e posiciona no mundo.
 * rotacao: 0 = frente para -z, 1 = +x, 2 = +z, 3 = -x.
 * A porta (z=0 na planta) fica virada para o jogador.
 */
export function transformarPlanta(
  estrutura: EstruturaPlanta,
  origemX: number,
  origemY: number,
  origemZ: number,
  rotacao: number,
): BlocoPlanta[] {
  const girar = (x: number, z: number): [number, number] => {
    switch (((rotacao % 4) + 4) % 4) {
      case 1: return [-z, x];
      case 2: return [-x, -z];
      case 3: return [z, -x];
      default: return [x, z];
    }
  };
  const girarDirecao = (direcao: number): number => {
    // Planta: frente -z (0). Girando a planta, a direção gira junto.
    const ordem = [0, 2, 1, 3]; // N -> L -> S -> O no sentido da rotação
    const idx = ordem.indexOf(direcao);
    return ordem[(idx + ((rotacao % 4) + 4) % 4) % 4];
  };
  return estrutura.blocos.map((b) => {
    const [rx, rz] = girar(b.x, b.z);
    return {
      x: origemX + rx,
      y: origemY + b.y,
      z: origemZ + rz,
      bloco: ehTelhado(b.bloco)
        ? telhadoNaDirecao(b.bloco, girarDirecao(direcaoTelhado(b.bloco)))
        : b.bloco,
      plantacao: b.plantacao,
    };
  });
}
