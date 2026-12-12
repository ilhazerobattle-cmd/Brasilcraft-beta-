import {
  TELHADO_PECA,
  infoTelhadoNovo,
  telhadoNovoId,
  type InfoTelhadoNovo,
} from './types.ts';

// =====================================================================
// Telhado novo estilo Hytale: logica das pecas e montagem inteligente.
// Um item por material; ao colocar, a forma (reta, canto externo,
// canto interno/vale, cumeeira, topo plano ou beiral) e detectada
// pelos vizinhos, igual a deteccao automatica de canto do Hytale.
// O Montador usa gerarTelhadoRetangulo para fechar a casa inteira
// num clique, com beiral de 1 bloco alem da parede.
// =====================================================================

export type EstiloTelhado = 'quatro' | 'duas' | 'camadas';
export const ESTILOS_TELHADO: { id: EstiloTelhado; nome: string }[] = [
  { id: 'quatro', nome: 'Quatro águas' },
  { id: 'duas', nome: 'Duas águas' },
  { id: 'camadas', nome: 'Camadas Hytale' },
];

export interface BlocoTelhado {
  x: number;
  y: number;
  z: number;
  bloco: number;
}

/** Vetores das direcoes 0 N, 1 S, 2 L, 3 O. */
export const DIR_TELHADO: [number, number][] = [
  [0, -1], [0, 1], [1, 0], [-1, 0],
];
const OPOSTA = [1, 0, 3, 2];
const ORDEM_GIRO = [0, 2, 1, 3]; // N -> L -> S -> O

export function girarDirecaoTelhado(direcao: number, giro: number): number {
  const idx = ORDEM_GIRO.indexOf(((direcao % 4) + 4) % 4);
  return ORDEM_GIRO[(idx + ((giro % 4) + 4) % 4) % 4];
}

/** Canto alto (0 NO, 1 NE, 2 SE, 3 SO) a partir dos lados de onde
 *  vem o telhado: vizinhos a oeste+norte => canto alto NO. */
function cantoAlto(dirA: number, dirB: number): number {
  const dirs = new Set([dirA, dirB]);
  const leste = dirs.has(2);
  const sul = dirs.has(1);
  return sul ? (leste ? 2 : 3) : (leste ? 1 : 0);
}

export interface InferirPecaOpcoes {
  material: number;
  inclinacao: number;
  /** Direcao para onde o jogador olha (lado alto padrao). */
  direcaoOlhar: number;
  /** Giro forcado com R/botao Girar (0..3). */
  giro: number;
  /** -1 = automatica; 0..5 = peca forcada pelo botao Peca. */
  pecaForcada: number;
  /** Vizinhos de telhado novo nas 4 direcoes (null = sem telhado). */
  vizinhos: (InfoTelhadoNovo | null)[];
  /** Tem bloco solido embaixo (parede) ou esta no beiral (ar embaixo). */
  emCimaDeParede: boolean;
}

/** Decide a peca que entra na celula miradas. */
export function inferirPecaTelhado(op: InferirPecaOpcoes): number {
  const { material, inclinacao, giro } = op;
  const olhar = girarDirecaoTelhado(op.direcaoOlhar, giro);

  if (op.pecaForcada >= 0) {
    const peca = op.pecaForcada;
    if (peca === TELHADO_PECA.CANTO_EXTERNO || peca === TELHADO_PECA.CANTO_INTERNO) {
      // Olhando para N o canto alto comeca NO e o giro anda o canto.
      const base = [0, 2, 1, 3][op.direcaoOlhar]; // N->NO, S->SE, L->NE, O->SO
      return telhadoNovoId(material, peca, inclinacao, (base + giro) % 4);
    }
    if (peca === TELHADO_PECA.CUMEEIRA) {
      // Cumeeira atravessada na frente de quem sobe a agua.
      const eixo = (op.direcaoOlhar === 0 || op.direcaoOlhar === 1) ? 1 : 0;
      return telhadoNovoId(material, peca, inclinacao, (eixo + giro) % 2);
    }
    if (peca === TELHADO_PECA.TOPO_PLANO) {
      return telhadoNovoId(material, peca, inclinacao, 0);
    }
    return telhadoNovoId(material, peca, inclinacao, olhar);
  }

  const viz = op.vizinhos;
  const comTelhado = [0, 1, 2, 3].filter((d) => viz[d] !== null);

  // Cumeeira: aguas dos dois lados subindo para esta celula.
  for (const [a, b, eixo] of [[0, 1, 1], [2, 3, 0]] as [number, number, number][]) {
    const va = viz[a];
    const vb = viz[b];
    if (va && vb &&
        va.peca !== TELHADO_PECA.CUMEEIRA && vb.peca !== TELHADO_PECA.CUMEEIRA &&
        va.direcao === OPOSTA[a] && vb.direcao === OPOSTA[b]) {
      return telhadoNovoId(material, TELHADO_PECA.CUMEEIRA, inclinacao, (eixo + giro) % 2);
    }
  }

  // Cantos: dois vizinhos perpendiculares.
  for (let i = 0; i < comTelhado.length; i++) {
    for (let j = i + 1; j < comTelhado.length; j++) {
      const a = comTelhado[i];
      const b = comTelhado[j];
      if (OPOSTA[a] === b) continue;
      const va = viz[a]!;
      const vb = viz[b]!;
      const canto = (cantoAlto(a, b) + giro) % 4;
      // Canto externo (quatro aguas): cada agua vizinha sobe na
      // direcao do outro vizinho, formando a quina convexa.
      if (va.direcao === b && vb.direcao === a) {
        return telhadoNovoId(material, TELHADO_PECA.CANTO_EXTERNO, inclinacao, canto);
      }
      // Canto interno (vale): as aguas descem para a diagonal.
      if (va.direcao === a && vb.direcao === b) {
        return telhadoNovoId(material, TELHADO_PECA.CANTO_INTERNO, inclinacao, canto);
      }
      // Misturado (um lado ja e canto): mantem canto externo, que
      // fecha a quina sem buraco; o jogador pode forcar com o botao.
      if (va.peca === TELHADO_PECA.CANTO_EXTERNO || vb.peca === TELHADO_PECA.CANTO_EXTERNO) {
        return telhadoNovoId(material, TELHADO_PECA.CANTO_EXTERNO, inclinacao, canto);
      }
      if (va.peca === TELHADO_PECA.CANTO_INTERNO || vb.peca === TELHADO_PECA.CANTO_INTERNO) {
        return telhadoNovoId(material, TELHADO_PECA.CANTO_INTERNO, inclinacao, canto);
      }
    }
  }

  // Topo plano: cercado de telhado por 3+ lados (fecha o miolo).
  if (comTelhado.length >= 3) {
    return telhadoNovoId(material, TELHADO_PECA.TOPO_PLANO, inclinacao, 0);
  }

  // Beiral: primeira fileira (nada de telhado do lado baixo) em cima
  // da parede ou pendurado alem dela. Fileira de cima vira reta.
  const ladoBaixo = OPOSTA[olhar];
  if (!viz[ladoBaixo] && (op.emCimaDeParede || comTelhado.length > 0)) {
    return telhadoNovoId(material, TELHADO_PECA.BEIRAL, inclinacao, olhar);
  }
  if (!viz[ladoBaixo] && comTelhado.length === 0) {
    return telhadoNovoId(material, TELHADO_PECA.BEIRAL, inclinacao, olhar);
  }
  return telhadoNovoId(material, TELHADO_PECA.RETA, inclinacao, olhar);
}

export interface GerarTelhadoOpcoes {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Primeira camada do telhado (topo das paredes). */
  baseY: number;
  material: number;
  estilo: EstiloTelhado;
  /** Inclinacao principal: 0 suave, 1 45 graus, 2 ingreme. */
  inclinacao: number;
  /** Eixo da cumeeira nas duas aguas: 0 norte-sul, 1 leste-oeste. */
  eixoCumeeira?: number;
  /** Camadas Hytale tambem nas duas aguas (beiral suave + 45 + ingreme). */
  camadas?: boolean;
}

function inclinacaoDaCamada(
  camada: number, op: GerarTelhadoOpcoes, topo: boolean,
): number {
  if (op.estilo === 'camadas' || op.camadas) {
    if (topo) return 2;
    if (camada === 0) return 0;
    if (camada === 1) return 1;
    return 2;
  }
  return op.inclinacao;
}

function yDaCamada(camada: number, op: GerarTelhadoOpcoes): number {
  if (op.estilo === 'camadas' || op.camadas) return op.baseY + camada;
  if (op.inclinacao === 0) return op.baseY + Math.floor(camada / 2);
  return op.baseY + camada;
}

/**
 * Telhado inteiro de uma casa retangular, com beiral de 1 bloco.
 * Quatro aguas/camadas: quinas com canto externo e cumeeira/topo
 * plano no meio. Duas aguas: aguas retas e cumeeira no eixo.
 */
export function gerarTelhadoRetangulo(op: GerarTelhadoOpcoes): BlocoTelhado[] {
  const ex0 = op.minX - 1;
  const ex1 = op.maxX + 1;
  const ez0 = op.minZ - 1;
  const ez1 = op.maxZ + 1;
  const largura = ex1 - ex0 + 1;
  const profundidade = ez1 - ez0 + 1;
  const blocos: BlocoTelhado[] = [];
  const por = (x: number, y: number, z: number, peca: number, inc: number, dir: number) => {
    blocos.push({ x, y, z, bloco: telhadoNovoId(op.material, peca, inc, dir) });
  };

  if (op.estilo === 'duas') {
    const eixoNS = (op.eixoCumeeira ?? (profundidade >= largura ? 0 : 1)) === 0;
    const atravessa = eixoNS ? largura : profundidade;
    const camadaMax = Math.floor((atravessa - 1) / 2);
    for (let z = ez0; z <= ez1; z++) {
      for (let x = ex0; x <= ex1; x++) {
        const dist = eixoNS
          ? Math.min(x - ex0, ex1 - x)
          : Math.min(z - ez0, ez1 - z);
        const camada = Math.min(dist, camadaMax);
        const y = yDaCamada(camada, op);
        const topo = dist >= camadaMax;
        const inc = inclinacaoDaCamada(camada, op, topo);
        if (topo && atravessa % 2 === 1) {
          por(x, y, z, TELHADO_PECA.CUMEEIRA, inc, eixoNS ? 0 : 1);
        } else if (topo && (op.camadas)) {
          por(x, y, z, TELHADO_PECA.TOPO_PLANO, inc, 0);
        } else {
          // Lado baixo e o beiral; o resto sobe para o centro.
          const metadeBaixa = eixoNS ? x - ex0 <= ex1 - x : z - ez0 <= ez1 - z;
          const dir = eixoNS ? (metadeBaixa ? 2 : 3) : (metadeBaixa ? 1 : 0);
          por(x, y, z, camada === 0 ? TELHADO_PECA.BEIRAL : TELHADO_PECA.RETA, inc, dir);
        }
      }
    }
    return blocos;
  }

  // Quatro aguas (e camadas): cada camada encolhe 1 bloco por lado.
  const camadaMax = Math.floor((Math.min(largura, profundidade) - 1) / 2);
  for (let z = ez0; z <= ez1; z++) {
    for (let x = ex0; x <= ex1; x++) {
      const dx = Math.min(x - ex0, ex1 - x);
      const dz = Math.min(z - ez0, ez1 - z);
      const camada = Math.min(dx, dz, camadaMax);
      const y = yDaCamada(camada, op);
      const topo = Math.min(dx, dz) >= camadaMax;
      const inc = inclinacaoDaCamada(camada, op, topo);
      if (topo) {
        const restoL = largura - camadaMax * 2;
        const restoP = profundidade - camadaMax * 2;
        if (restoL <= 2 && restoP <= 2) {
          por(x, y, z, TELHADO_PECA.TOPO_PLANO, inc, 0);
        } else if (restoL === 1) {
          por(x, y, z, TELHADO_PECA.CUMEEIRA, inc, 0);
        } else if (restoP === 1) {
          por(x, y, z, TELHADO_PECA.CUMEEIRA, inc, 1);
        } else if (op.estilo === 'camadas') {
          por(x, y, z, TELHADO_PECA.TOPO_PLANO, inc, 0);
        } else if (restoL === 2) {
          por(x, y, z, TELHADO_PECA.RETA, inc, x === ex0 + camadaMax ? 2 : 3);
        } else {
          por(x, y, z, TELHADO_PECA.RETA, inc, z === ez0 + camadaMax ? 1 : 0);
        }
        continue;
      }
      const naQuinaX = x === ex0 + camada || x === ex1 - camada;
      const naQuinaZ = z === ez0 + camada || z === ez1 - camada;
      if (dx === camada && dz === camada && naQuinaX && naQuinaZ) {
        const canto = cantoAlto(x === ex0 + camada ? 2 : 3, z === ez0 + camada ? 1 : 0);
        por(x, y, z, TELHADO_PECA.CANTO_EXTERNO, inc, canto);
      } else if (dx < dz) {
        const dir = x - ex0 <= ex1 - x ? 2 : 3;
        por(x, y, z, camada === 0 ? TELHADO_PECA.BEIRAL : TELHADO_PECA.RETA, inc, dir);
      } else {
        const dir = z - ez0 <= ez1 - z ? 1 : 0;
        por(x, y, z, camada === 0 ? TELHADO_PECA.BEIRAL : TELHADO_PECA.RETA, inc, dir);
      }
    }
  }
  return blocos;
}

/** Telhado de uma agua so (cabana/galinheiro), subindo para `direcao`. */
export function gerarTelhadoUmaAgua(op: {
  minX: number; maxX: number; minZ: number; maxZ: number;
  baseY: number; material: number; direcao: number;
}): BlocoTelhado[] {
  const ex0 = op.minX - 1;
  const ex1 = op.maxX + 1;
  const ez0 = op.minZ - 1;
  const ez1 = op.maxZ + 1;
  const blocos: BlocoTelhado[] = [];
  for (let z = ez0; z <= ez1; z++) {
    for (let x = ex0; x <= ex1; x++) {
      const camada = op.direcao === 1 ? z - ez0
        : op.direcao === 0 ? ez1 - z
        : op.direcao === 2 ? x - ex0
        : ex1 - x;
      const y = op.baseY + Math.floor(camada / 2);
      const inc = camada === 0 ? 0 : camada < 3 ? 1 : 2;
      const peca = camada === 0 ? TELHADO_PECA.BEIRAL : TELHADO_PECA.RETA;
      blocos.push({
        x, y, z,
        bloco: telhadoNovoId(op.material, peca, inc, op.direcao),
      });
    }
  }
  return blocos;
}

/** Info dos vizinhos de telhado para a deteccao automatica. */
export function vizinhosTelhado(
  lerBloco: (x: number, y: number, z: number) => number,
  x: number, y: number, z: number,
): (InfoTelhadoNovo | null)[] {
  return DIR_TELHADO.map(([dx, dz]) => {
    // Vizinho na mesma altura ou um degrau acima/abaixo conta: e
    // assim que as fileiras do telhado se encontram.
    for (const dy of [0, 1, -1]) {
      const info = infoTelhadoNovo(lerBloco(x + dx, y + dy, z + dz));
      if (info) return info;
    }
    return null;
  });
}
