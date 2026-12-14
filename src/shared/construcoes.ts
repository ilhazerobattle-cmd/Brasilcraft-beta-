import {
  BLOCK_IDS,
  CROP_BY_BLOCK,
  ITEM_IDS,
  ehFunil,
  ehTelhadoNovo,
  ehTocha,
  infoPistao,
  placaPressaoBase,
  girarTelhadoNovo,
  infoTelhadoNovo,
  itemTelhadoPorMaterial,
} from './types.ts';
import {
  gerarTelhadoRetangulo,
  gerarTelhadoUmaAgua,
} from './telhadoHytale.ts';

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
   * Telhado novo estilo Hytale de duas águas, em camadas (beiral
   * suave, 45° no meio, íngreme em cima e cumeeira grossa), com
   * beiral de 1 bloco. material: 0 barro, 1 madeira, 2 pedra,
   * 3 palha. Os oitões são fechados com o bloco de parede.
   */
  telhadoDuasAguas(
    largura: number, profundidade: number, yBase: number,
    material: number, parede: number,
  ) {
    for (const b of gerarTelhadoRetangulo({
      minX: 0, maxX: largura - 1, minZ: 0, maxZ: profundidade - 1,
      baseY: yBase, material, estilo: 'duas', inclinacao: 1,
      eixoCumeeira: 0, camadas: true,
    })) {
      this.set(b.x, b.y, b.z, b.bloco);
    }
    // Oitões: triângulo de parede nas duas pontas, embaixo do telhado.
    const camadaMax = Math.floor(largura / 2);
    for (const z of [0, profundidade - 1]) {
      for (let x = 0; x < largura; x++) {
        const camada = Math.min(x + 1, largura - x, camadaMax);
        for (let y = yBase; y < yBase + camada; y++) {
          this.set(x, y, z, parede);
        }
      }
    }
  }

  /** Telhado novo de quatro águas em camadas (torre/castelo). */
  telhadoQuatroAguas(
    largura: number, profundidade: number, yBase: number,
    material: number,
  ) {
    for (const b of gerarTelhadoRetangulo({
      minX: 0, maxX: largura - 1, minZ: 0, maxZ: profundidade - 1,
      baseY: yBase, material, estilo: 'quatro', inclinacao: 1, camadas: true,
    })) {
      this.set(b.x, b.y, b.z, b.bloco);
    }
  }

  /** Telhado novo de uma água só (cabana/galinheiro): sobe para o fundo. */
  telhadoUmaAgua(
    largura: number, profundidade: number, yBase: number,
    material: number, parede: number,
  ) {
    for (const b of gerarTelhadoUmaAgua({
      minX: 0, maxX: largura - 1, minZ: 0, maxZ: profundidade - 1,
      baseY: yBase, material, direcao: 1,
    })) {
      this.set(b.x, b.y, b.z, b.bloco);
    }
    for (const x of [0, largura - 1]) {
      for (let z = 0; z < profundidade; z++) {
        const camada = Math.floor((z + 1) / 2);
        for (let y = yBase; y < yBase + camada; y++) this.set(x, y, z, parede);
      }
    }
    // Parede do fundo fechada ate embaixo da parte alta do telhado
    // (sem isso fica um vao aberto e o telhado parece flutuando).
    const alturaFundo = Math.ceil(0.96 + profundidade / 2);
    for (let x = 0; x < largura; x++) {
      for (let y = yBase; y < yBase + alturaFundo; y++) {
        this.set(x, y, profundidade - 1, parede);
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

export function materiaisDosBlocosPlanta(blocos: BlocoPlanta[]): MaterialPlanta[] {
  const conta = new Map<number, number>();
  const soma = (itemId: number, qtd = 1) => {
    if (itemId > 0 && qtd > 0) conta.set(itemId, (conta.get(itemId) || 0) + qtd);
  };
  const porPosicao = new Map(blocos.map((b) => [`${b.x},${b.y},${b.z}`, b.bloco]));
  let aguas = 0;
  for (const b of blocos) {
    if (b.bloco === BLOCK_IDS.AIR) continue;
    if (ehTelhadoNovo(b.bloco)) { soma(itemTelhadoPorMaterial(infoTelhadoNovo(b.bloco)!.material)); continue; }
    if (b.bloco === BLOCK_IDS.PORTA_CIMA || b.bloco === BLOCK_IDS.BED_CABECEIRA) continue;
    if (b.bloco === BLOCK_IDS.LAVA) {
      // Balde de lava e reutilizavel: cobra 1, nao um por celula.
      if (!conta.has(ITEM_IDS.LAVA_BUCKET)) soma(ITEM_IDS.LAVA_BUCKET);
      continue;
    }
    if (b.bloco === BLOCK_IDS.WATER) {
      // Balde é reutilizável (volta vazio): cobra no máximo 4, não
      // um balde cheio por célula de água ao mesmo tempo.
      aguas++;
      if (aguas <= 4) soma(ITEM_IDS.WATER_BUCKET);
      continue;
    }
    if (b.bloco === BLOCK_IDS.TERRA_ARADA) { soma(BLOCK_IDS.DIRT); continue; }
    if (b.bloco === BLOCK_IDS.BROTO) {
      // Broto de comida cobra a semente; muda de árvore cobra a muda.
      if (b.plantacao !== undefined && b.plantacao < 0) soma(-b.plantacao);
      else if (b.plantacao !== undefined) soma(CROP_BY_BLOCK[b.plantacao]?.seedId || 0);
      continue;
    }
    if (b.bloco === BLOCK_IDS.CANA_ACUCAR_BLOCO) {
      // Uma cana por coluna (só a base cobra; o resto cresce).
      if (porPosicao.get(`${b.x},${b.y - 1},${b.z}`) !== BLOCK_IDS.CANA_ACUCAR_BLOCO) {
        soma(ITEM_IDS.CANA_ACUCAR);
      }
      continue;
    }
    const crop = CROP_BY_BLOCK[b.bloco];
    if (crop) {
      // Milho de 2 blocos cobra 1 semente (só a base).
      if (porPosicao.get(`${b.x},${b.y - 1},${b.z}`) !== b.bloco) soma(crop.seedId);
      continue;
    }
    // Variantes viram o item base: pistao virado, fio ligado,
    // placa pisada, porta/portao aberto, tocha de parede, funil.
    const infoP = infoPistao(b.bloco);
    if (infoP) { soma(infoP.base); continue; }
    if (b.bloco === BLOCK_IDS.FIO_BRASA_VIVA_LIGADO) { soma(BLOCK_IDS.FIO_BRASA_VIVA); continue; }
    if (ehTocha(b.bloco)) { soma(BLOCK_IDS.TOCHA); continue; }
    if (ehFunil(b.bloco)) { soma(BLOCK_IDS.FUNIL); continue; }
    if (b.bloco === BLOCK_IDS.PORTA_ABERTA) { soma(BLOCK_IDS.PORTA); continue; }
    if (b.bloco === BLOCK_IDS.PORTAO_ABERTO) { soma(BLOCK_IDS.PORTAO); continue; }
    soma(placaPressaoBase(b.bloco));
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
    if (ehTelhadoNovo(id)) return '^';
    if (id === BLOCK_IDS.PORTA || id === BLOCK_IDS.PORTAO) return 'D';
    if (id === BLOCK_IDS.GLASS) return 'o';
    if (id === BLOCK_IDS.WATER) return '~';
    if (id === BLOCK_IDS.LAVA) return 'L';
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
    materiais: materiaisDosBlocosPlanta(blocos),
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
  /** Material do telhado novo: 0 barro, 1 madeira, 2 pedra, 3 palha. */
  telhado: number;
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
    // 5 degraus de +1 até a laje (com 4, o último salto era de 2
    // blocos e não dava pra subir nem pulando).
    for (let i = 0; i < 5; i++) {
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
    p.telhadoDuasAguas(L, P, yTeto, opcoes.telhado, opcoes.parede);
  }
  // Móveis básicos: cama inteira, baú, mesa, fornalha e lampião.
  // Com escada, a cama sai da base dela (senão tampa o 1º degrau).
  const camaZ = opcoes.doisAndares ? 3 : P - 2;
  p.set(1, 1, camaZ, BLOCK_IDS.BED);
  p.set(1, 1, camaZ - 1, BLOCK_IDS.BED_CABECEIRA);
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
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: 0,
  });
  return finalizar('casa-simples', 'construcao', 'Casa Simples', '🏠',
    'Casa de madeira com telhado de barro, cama, baú, mesa e fornalha. Boa para começar.', p);
}

function cabana(): EstruturaPlanta {
  const p = casaBase({
    largura: 5, profundidade: 6, alturaParede: 4,
    piso: BLOCK_IDS.TABUA_CLARA, parede: BLOCK_IDS.TABUA_CLARA,
    canto: BLOCK_IDS.LOG_PALM, telhado: 3, umaAgua: true,
  });
  return finalizar('cabana-palha', 'construcao', 'Cabana de Palha', '🛖',
    'Cabana pequena e barata, com teto inclinado de palha de uma água só.', p);
}

function casaPedra(): EstruturaPlanta {
  const p = casaBase({
    largura: 9, profundidade: 8, alturaParede: 5,
    piso: BLOCK_IDS.TIJOLO_PEDRA, parede: BLOCK_IDS.PEDRA_QUEBRADA,
    canto: BLOCK_IDS.TIJOLO_PEDRA, telhado: 2,
  });
  return finalizar('casa-pedra', 'construcao', 'Casa de Pedra', '🪨',
    'Casa forte de pedra com telhado de pedra e bastante espaço dentro.', p);
}

function casaMedieval(): EstruturaPlanta {
  const p = casaBase({
    largura: 9, profundidade: 9, alturaParede: 5,
    piso: BLOCK_IDS.TABUA_ESCURA, parede: BLOCK_IDS.BRICK_BAIANO,
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: 1, doisAndares: true,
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
  // Escada encostada nas paredes: degraus vizinhos de +1 em +1
  // (a fórmula antiga espalhava os blocos e não dava pra subir).
  const degraus: [number, number][] = [
    [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [3, 5], [4, 5],
  ];
  degraus.forEach(([x, z], i) => p.set(x, 1 + i, z, BLOCK_IDS.TIJOLO_PEDRA));
  // Ameias no topo e telhado pontudo de pedra.
  for (let x = -1; x <= L; x++) {
    p.set(x, 11, -1, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(x, 11, L, BLOCK_IDS.TIJOLO_PEDRA);
  }
  for (let z = -1; z <= L; z++) {
    p.set(-1, 11, z, BLOCK_IDS.TIJOLO_PEDRA);
    p.set(L, 11, z, BLOCK_IDS.TIJOLO_PEDRA);
  }
  p.telhadoQuatroAguas(L, L, 12, 2);
  p.set(5, 1, 1, BLOCK_IDS.BED);
  p.set(5, 1, 2, BLOCK_IDS.BED_CABECEIRA);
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
    // Telhadinho novo de quatro águas em cada torrezinha.
    for (const b of gerarTelhadoRetangulo({
      minX: cx, maxX: cx + 2, minZ: cz, maxZ: cz + 2,
      baseY: 10, material: 2, estilo: 'quatro', inclinacao: 1, camadas: true,
    })) {
      if (b.x === cx + 1 && b.z === cz + 1 && b.y === 10) continue;
      p.set(b.x, b.y, b.z, b.bloco);
    }
  }
  // Salão com teto de duas águas no meio.
  p.telhadoDuasAguas(L, P, 7, 0, BLOCK_IDS.TIJOLO_PEDRA);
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
  p.telhadoDuasAguas(L, L, 10, 3, BLOCK_IDS.TABUA_CLARA);
  // Copa decorativa e escada de troncos até a plataforma.
  for (const [x, z] of [[-1, 3], [7, 3], [3, -1], [3, 7]] as [number, number][]) {
    p.set(x, 8, z, BLOCK_IDS.LEAVES_GREEN);
    p.set(x, 9, z, BLOCK_IDS.LEAVES_IPE_YELLOW);
  }
  // Escada reta de +1 em +1 até a plataforma (a antiga empilhava
  // 2 no mesmo lugar e terminava longe da porta).
  for (let i = 0; i < 5; i++) p.set(3, i, -5 + i, BLOCK_IDS.LOG_PAU_BRASIL);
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
    canto: BLOCK_IDS.LOG_PAU_BRASIL, telhado: 1,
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
  for (const b of gerarTelhadoRetangulo({
    minX: 0, maxX: 6, minZ: 6, maxZ: 10,
    baseY: 3, material: 3, estilo: 'duas', inclinacao: 1, eixoCumeeira: 1,
  })) {
    p.set(b.x, b.y, b.z, b.bloco);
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
        // Cana de verdade (antes plantava milho com nome de cana):
        // terra do lado do canal, cana crescida de 3 de altura.
        p.set(x, 0, z, BLOCK_IDS.DIRT);
        p.set(x, 1, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
        p.set(x, 2, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
        p.set(x, 3, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
      }
    }
  }
  p.cercaRetangulo(L, P, 0, 5);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(L - 2, 1, P - 2, BLOCK_IDS.LANTERN);
  return finalizar('farm-cana', 'farms', 'Farm de Cana e Milho', '🎋',
    'Fileiras de cana-de-açúcar com canais de água entre elas. Colhe os blocos de cima e deixa o toco, que ele rebrota sozinho.', p);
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
  p.telhadoUmaAgua(5, 5, 4, 3, BLOCK_IDS.TABUA_CLARA);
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

function farmCanaAutomatica(): EstruturaPlanta {
  const p = new Planta();
  const L = 13;
  const P = 9;
  // Farm automatica de cana com pistao (brasileira e util: cana
  // vira acucar/papel e rebrota sozinha). Dois canais de agua,
  // quatro fileiras de cana e pistoes atras de cada fileira na
  // altura do segundo gomo: pisou na placa da entrada, a energia
  // da Brasa Viva anda pelo fio verde neon, os pistoes empurram e
  // quebram a cana de cima (o toco fica e rebrota), e a cana cai
  // no canal para recolher. Construcao MANUAL guiada pela planta
  // fantasma, bloco por bloco, igual ao Livro de Construcao.
  p.cercaRetangulo(L, P, 0, 6);
  const fileiras: { canaX: number; pistaoX: number; direcao: number }[] = [
    { canaX: 2, pistaoX: 1, direcao: 2 },   // empurra +x, pro canal x=3
    { canaX: 4, pistaoX: 5, direcao: 3 },   // empurra -x, pro canal x=3
    { canaX: 8, pistaoX: 7, direcao: 2 },   // empurra +x, pro canal x=9
    { canaX: 10, pistaoX: 11, direcao: 3 }, // empurra -x, pro canal x=9
  ];
  for (let z = 1; z <= 7; z++) {
    p.set(3, 0, z, BLOCK_IDS.WATER);
    p.set(9, 0, z, BLOCK_IDS.WATER);
    p.set(6, 0, z, BLOCK_IDS.WOOD_PLANKS); // corredor do meio
    for (const f of fileiras) {
      p.set(f.canaX, 0, z, BLOCK_IDS.DIRT);
      if (z >= 2 && z <= 6) {
        p.set(f.canaX, 1, z, BLOCK_IDS.CANA_ACUCAR_BLOCO);
        p.set(f.pistaoX, 0, z, BLOCK_IDS.WOOD_PLANKS);
        p.set(f.pistaoX, 1, z, BLOCK_IDS.WOOD_PLANKS);
        p.set(f.pistaoX, 2, z, BLOCK_IDS.PISTAO_N + f.direcao);
        p.set(f.pistaoX, 3, z, BLOCK_IDS.FIO_BRASA_VIVA);
      }
    }
  }
  // Placa na entrada + fio subindo ate a linha de cima.
  p.set(6, 1, 1, BLOCK_IDS.PLACA_PRESSAO_MADEIRA);
  p.set(6, 1, 2, BLOCK_IDS.FIO_BRASA_VIVA);
  p.set(6, 1, 3, BLOCK_IDS.WOOD_PLANKS);
  p.set(6, 2, 3, BLOCK_IDS.FIO_BRASA_VIVA);
  p.set(6, 1, 4, BLOCK_IDS.WOOD_PLANKS);
  p.set(6, 2, 4, BLOCK_IDS.WOOD_PLANKS);
  p.set(6, 3, 4, BLOCK_IDS.FIO_BRASA_VIVA);
  for (let z = 5; z <= 7; z++) {
    p.set(6, 2, z, BLOCK_IDS.WOOD_PLANKS);
    p.set(6, 3, z, BLOCK_IDS.FIO_BRASA_VIVA);
  }
  // Viga do fundo ligando o fio dos pistoes de fora.
  for (let x = 1; x <= 11; x++) {
    p.set(x, 2, 7, BLOCK_IDS.WOOD_PLANKS);
    p.set(x, 3, 7, BLOCK_IDS.FIO_BRASA_VIVA);
  }
  p.set(6, 1, 7, BLOCK_IDS.CHEST);
  p.set(1, 1, 1, BLOCK_IDS.LANTERN);
  p.set(11, 1, 1, BLOCK_IDS.LANTERN);
  return finalizar('farm-cana-automatica', 'farms', 'Farm Automática de Cana com Pistão', '🎋',
    'Cana dos dois lados do canal com pistões atrás: pisa na placa da entrada e os pistões quebram a cana crescida, que cai no canal. O toco fica e rebrota sozinho.', p);
}

function farmPedra(): EstruturaPlanta {
  const p = new Planta();
  const L = 7;
  const P = 5;
  // FARM DE PEDRA (pedido do Gilberto): agua de um lado, lava do
  // outro, pedra no meio. Quebrou a pedra do meio, a agua escorre
  // e encosta na lava de novo e nasce OUTRA pedra, infinita, sem
  // gastar as fontes. A pedra do meio ja vem na planta: monta tudo,
  // poe a agua, poe a lava por ultimo e quebra a pedra do meio
  // pra farm comecar a gerar.
  p.caixa(0, 0, 0, L - 1, 0, P - 1, BLOCK_IDS.PEDRA_QUEBRADA);
  // Muretinha em volta segurando agua e lava dentro do canal.
  for (let x = 0; x < L; x++) {
    p.set(x, 1, 0, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(x, 1, P - 1, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  for (let z = 1; z < P - 1; z++) {
    p.set(0, 1, z, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(L - 1, 1, z, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  // Laterais do canal (fileiras de cima e de baixo do meio).
  for (let x = 1; x < L - 1; x++) {
    p.set(x, 1, 1, BLOCK_IDS.PEDRA_QUEBRADA);
    p.set(x, 1, 3, BLOCK_IDS.PEDRA_QUEBRADA);
  }
  // Canal do meio: agua | escorre | PEDRA | lava.
  p.set(1, 1, 2, BLOCK_IDS.WATER);
  p.set(3, 1, 2, BLOCK_IDS.STONE);
  p.set(4, 1, 2, BLOCK_IDS.LAVA);
  p.set(5, 1, 2, BLOCK_IDS.PEDRA_QUEBRADA);
  // Bau pra guardar a pedra e lampioes nos cantos.
  p.set(1, 2, 0, BLOCK_IDS.CHEST);
  p.set(0, 2, 0, BLOCK_IDS.LANTERN);
  p.set(L - 1, 2, P - 1, BLOCK_IDS.LANTERN);
  return finalizar('farm-pedra', 'farms', 'Farm de Pedra', '🪨',
    'Água de um lado, lava do outro e pedra no meio: quebrou a pedra do meio, a água encosta na lava e nasce outra, infinita! Monta seguindo a planta, põe a água, a lava por último e quebra a pedra do meio pra começar.', p);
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
  farmCanaAutomatica(),
  farmPedra(),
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
  // Peca do telhado novo gira junto com a planta.
  return estrutura.blocos.map((b) => {
    const [rx, rz] = girar(b.x, b.z);
    return {
      x: origemX + rx,
      y: origemY + b.y,
      z: origemZ + rz,
      bloco: ehTelhadoNovo(b.bloco)
        ? girarTelhadoNovo(b.bloco, rotacao)
        : b.bloco,
      plantacao: b.plantacao,
    };
  });
}
