// ============================================================================
// Brasilcraft — Sistema do Dono (src/engine/dono.ts)
// ----------------------------------------------------------------------------
// O QUE ESTE ARQUIVO FAZ
//   • Define quem é o dono do jogo (IIBERTOX, ou o primeiro jogador da sala
//     quando o IIBERTOX não está presente).
//   • Banimento de jogadores (lista salva no navegador, em localStorage).
//   • "Arrumar o mundo": plano de reparo da Vila Brasilis e da praça.
//   • Mover as casas da Vila Brasilis para outro lugar do mapa.
//
// ONDE O MOTOR / O App.tsx CHAMA (ligado desde a correção do painel)
//   • Na entrada do jogador:  `podeEntrar(nome)` — o App.tsx barra a
//     entrada com "Você foi banido deste mundo" quando é false.
//   • No Painel do Dono (botão "Arrumar o mundo"): `consertarMundo(acoes)`
//     com as ações do motor (limparMobsPerto, restaurarPracaEVila,
//     recarregarChunksAoRedor — métodos públicos do worldEngine.ts).
//   • No Painel do Dono (botão "Mover casa"): `moverCasa(id, novoX, novoZ,
//     motor)` com lerBloco/colocarBloco/aplicarEmLote do motor.
//   • Para saber se mostra o Painel do Dono:
//     `isDono(playerName, hud.players.map(p => p.name))` — o App.tsx
//     calcula isto a cada render e só mostra o botão 👑 Dono para o dono.
//
// O QUE JÁ EXISTIA NO JOGO (verificado no repositório main, 2026-12-11)
//   • lobby-server.ts já reserva o nick do dono: `OWNER_NICK = 'IIBERTOX'`
//     (só é travado com a chave OWNER_KEY, variável de ambiente do servidor).
//   • NÃO existia nenhum sistema de banimento, nenhum painel de dono e
//     nenhuma loja (busca por "dono", "banir", "loja" e "shop" não achou
//     nada além do OWNER_NICK). Tudo aqui é novo.
//
// AVISO IMPORTANTE — BANIMENTO LOCAL
//   A lista de banidos fica no localStorage DESTE navegador/dispositivo.
//   Ela barra o jogador banido neste dispositivo. Num servidor online, o
//   banimento de verdade precisa ser feito também no lobby-server.ts /
//   server.ts (ainda não feito) — senão o jogador banido entra por outro
//   dispositivo. O mesmo vale para a loja: os pedidos ficam no localStorage.
// ============================================================================

/** Nome do dono do jogo. Igual ao OWNER_NICK de lobby-server.ts. */
export const DONO_NAME = 'IIBERTOX';

/** Chave do localStorage onde fica a lista de banidos. */
export const BANIDOS_STORAGE_KEY = 'brasilcraft_banidos';

/** Chave do localStorage onde ficam as casas movidas pelo dono. */
export const CASAS_MOVIDAS_STORAGE_KEY = 'brasilcraft_casas_movidas';

// ---------------------------------------------------------------------------
// Quem é o dono?
// ---------------------------------------------------------------------------

/** Compara dois nomes de jogador ignorando maiúsculas/minúsculas e espaços. */
export function normalizarNome(nome: string): string {
  return (nome || '').trim().toLowerCase();
}

/**
 * Diz se `playerName` é o dono do jogo.
 *
 * Regra (a mesma do combinado com o Gilberto):
 *   1. Se o IIBERTOX está na sala, só ele é o dono.
 *   2. Se o IIBERTOX NÃO está na sala, o dono é o primeiro jogador da sala
 *      (o primeiro nome da lista `jogadoresOnline`, na ordem em que o
 *      servidor mandou — normalmente quem criou/entrou primeiro).
 *   3. Sem lista de jogadores (jogo offline / sozinho), só o IIBERTOX é dono.
 *
 * @param playerName - nome do jogador que está a ver o jogo (App.tsx: `playerName`).
 * @param jogadoresOnline - nomes dos jogadores na sala, na ordem do servidor
 *   (App.tsx: `hud.players.map(p => p.name)`). Pode ser vazio no offline.
 */
export function isDono(playerName: string, jogadoresOnline: string[] = []): boolean {
  const nome = normalizarNome(playerName);
  if (!nome) return false;

  // O próprio IIBERTOX é SEMPRE o dono, mesmo que a lista de jogadores
  // esteja desatualizada. No lobby, o motor já roda atrás da tela e manda
  // hud.players com o nome inicial dele ("Brasuca10") antes de o jogador
  // entrar no mundo — sem esta linha, a regra "primeiro da sala" barrava
  // o dono de verdade e o campo da chave Pix não aparecia para ele.
  if (nome === normalizarNome(DONO_NAME)) return true;

  const online = jogadoresOnline.map(normalizarNome).filter(Boolean);

  // O dono está na sala: só ele manda.
  if (online.includes(normalizarNome(DONO_NAME))) {
    return nome === normalizarNome(DONO_NAME);
  }

  // O dono não está na sala: o primeiro jogador da sala vira o dono.
  if (online.length > 0) {
    return nome === online[0];
  }

  // Sem ninguém online (offline): só o próprio IIBERTOX é dono.
  return nome === normalizarNome(DONO_NAME);
}

/** Atalho: devolve o nome do dono atual da sala (ou o IIBERTOX se só ele). */
export function nomeDoDono(jogadoresOnline: string[] = []): string {
  const online = jogadoresOnline.filter(Boolean);
  if (online.some((n) => normalizarNome(n) === normalizarNome(DONO_NAME))) {
    return DONO_NAME;
  }
  return online.length > 0 ? online[0] : DONO_NAME;
}

// ---------------------------------------------------------------------------
// Banimento (localStorage)
// ---------------------------------------------------------------------------

export interface JogadorBanido {
  /** Nome como foi digitado na hora do banimento. */
  nome: string;
  motivo: string;
  /** Nome de quem baniu (o dono). */
  banidoPor: string;
  /** Data/hora do banimento (milissegundos). */
  banidoEm: number;
}

function lerBanidos(): JogadorBanido[] {
  try {
    const raw = localStorage.getItem(BANIDOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as JogadorBanido[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarBanidos(lista: JogadorBanido[]): void {
  try {
    localStorage.setItem(BANIDOS_STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // Sem espaço no navegador: o banimento só vale nesta sessão.
  }
}

/**
 * Bane um jogador. A partir daí `podeEntrar(nome)` devolve false.
 * Não deixa banir o próprio dono. Se o jogador já estava banido, só
 * atualiza o motivo.
 */
export function banirJogador(
  nome: string,
  motivo: string,
  banidoPor: string = DONO_NAME,
): JogadorBanido | null {
  const alvo = (nome || '').trim();
  if (!alvo) return null;
  if (normalizarNome(alvo) === normalizarNome(DONO_NAME)) return null;

  const lista = lerBanidos().filter((b) => normalizarNome(b.nome) !== normalizarNome(alvo));
  const registro: JogadorBanido = {
    nome: alvo,
    motivo: (motivo || 'Sem motivo informado').trim(),
    banidoPor: (banidoPor || DONO_NAME).trim(),
    banidoEm: Date.now(),
  };
  lista.push(registro);
  salvarBanidos(lista);
  return registro;
}

/** Tira o jogador da lista de banidos. Devolve true se ele estava banido. */
export function desbanirJogador(nome: string): boolean {
  const lista = lerBanidos();
  const novaLista = lista.filter((b) => normalizarNome(b.nome) !== normalizarNome(nome));
  if (novaLista.length === lista.length) return false;
  salvarBanidos(novaLista);
  return true;
}

/** Diz se o jogador está banido (comparação sem diferenciar maiúsculas). */
export function estaBanido(nome: string): boolean {
  return lerBanidos().some((b) => normalizarNome(b.nome) === normalizarNome(nome));
}

/** Lista todos os banidos, do mais recente para o mais antigo. */
export function listarBanidos(): JogadorBanido[] {
  return lerBanidos().sort((a, b) => b.banidoEm - a.banidoEm);
}

/**
 * Diz se o jogador pode entrar/jogar. É false quando ele está banido.
 * O App.tsx deve chamar isto antes de entrar no mundo e mostrar
 * "Você foi banido deste mundo" quando for false.
 */
export function podeEntrar(nome: string): boolean {
  return !estaBanido(nome);
}

// ---------------------------------------------------------------------------
// Arrumar o mundo
// ---------------------------------------------------------------------------

export interface PassoReparo {
  id: string;
  titulo: string;
  descricao: string;
  /** true quando o motor executou este passo; false quando ficou só no plano. */
  feito: boolean;
}

export interface PlanoReparo {
  geradoEm: number;
  passos: PassoReparo[];
  resumo: string;
}

/**
 * Lista o que o botão "Arrumar o mundo" vai consertar. É a lista que o
 * painel do dono mostra antes de confirmar.
 */
export function reparosDoMundo(): string[] {
  return [
    'Limpar os mobs da noite que estão perto do jogador (raio de 40 blocos).',
    'Restaurar os blocos quebrados da Praça central da Vila Brasilis (x -5 a 5, z -5 a 5).',
    'Restaurar as paredes, portas, janelas, pisos e telhados das casas da vila.',
    'Recolocar o totem da praça e os lampiões dos cantos (x/z ±5).',
    'Recarregar os chunks ao redor do jogador (a vila volta a aparecer inteira).',
  ];
}

/**
 * Ações que o MOTOR do jogo oferece para executar o reparo. Cada uma é
 * opcional: sem elas, `consertarMundo()` só devolve o plano (passos com
 * `feito: false`) e nada muda no mundo — o motor ainda precisa ligar cada
 * ação. Não foi inventada nenhuma API do motor: estes são callbacks que o
 * App.tsx / worldEngine.ts devem passar.
 */
export interface AcoesReparo {
  /** Remove os mobs perto do jogador. Devolve quantos mobs foram removidos. */
  limparMobsPerto?: (raio: number) => number;
  /** Restaura praça + casas da vila. Devolve quantos blocos foram restaurados. */
  restaurarPracaEVila?: () => number;
  /** Recarrega os chunks ao redor da posição do jogador. */
  recarregarChunks?: (jogadorX: number, jogadorZ: number) => void;
  /** Posição atual do jogador (para recarregar os chunks certos). */
  jogadorX?: number;
  jogadorZ?: number;
}

/**
 * Monta o plano de reparo do mundo e, se o motor passou as ações, executa.
 *
 * COMO ESTÁ LIGADO (App.tsx, no Painel do Dono, botão "Arrumar o mundo"):
 *   const plano = consertarMundo({
 *     jogadorX: hud.x, jogadorZ: hud.z,
 *     limparMobsPerto: (raio) => engineRef.current?.limparMobsPerto(raio) ?? 0,
 *     restaurarPracaEVila: () => engineRef.current?.restaurarPracaEVila() ?? 0,
 *     recarregarChunks: (x, z) => engineRef.current?.recarregarChunksAoRedor(x, z),
 *   });
 *   // O resumo aparece no painel e num aviso (toast) do jogo.
 * Os três métodos são públicos no worldEngine.ts desde a correção do painel.
 */
export function consertarMundo(acoes: AcoesReparo = {}): PlanoReparo {
  const raioMobs = 40;
  const mobsRemovidos = acoes.limparMobsPerto ? acoes.limparMobsPerto(raioMobs) : 0;
  const blocosRestaurados = acoes.restaurarPracaEVila ? acoes.restaurarPracaEVila() : 0;

  let chunksRecarregados = false;
  if (acoes.recarregarChunks && typeof acoes.jogadorX === 'number' && typeof acoes.jogadorZ === 'number') {
    acoes.recarregarChunks(acoes.jogadorX, acoes.jogadorZ);
    chunksRecarregados = true;
  }

  const passos: PassoReparo[] = [
    {
      id: 'limpar-mobs',
      titulo: 'Limpar mobs da noite',
      descricao: `Mobs num raio de ${raioMobs} blocos do jogador: ${mobsRemovidos} removidos.`,
      feito: Boolean(acoes.limparMobsPerto),
    },
    {
      id: 'restaurar-praca-vila',
      titulo: 'Restaurar praça e casas da vila',
      descricao: `Blocos quebrados da praça e das casas: ${blocosRestaurados} restaurados.`,
      feito: Boolean(acoes.restaurarPracaEVila),
    },
    {
      id: 'recarregar-chunks',
      titulo: 'Recarregar chunks ao redor do jogador',
      descricao: chunksRecarregados
        ? 'Chunks ao redor do jogador recarregados.'
        : 'Recarregar os chunks ao redor do jogador (a vila volta a aparecer inteira).',
      feito: chunksRecarregados,
    },
  ];

  const feitos = passos.filter((p) => p.feito).length;
  return {
    geradoEm: Date.now(),
    passos,
    resumo:
      feitos === passos.length
        ? `Mundo arrumado! ${mobsRemovidos} mobs removidos, ${blocosRestaurados} blocos restaurados e chunks recarregados.`
        : `Plano pronto (${feitos}/${passos.length} passos executados). O motor ainda precisa ligar as ações que faltam — ver o comentário de consertarMundo().`,
  };
}

// ---------------------------------------------------------------------------
// Mover as casas da Vila Brasilis
// ---------------------------------------------------------------------------

/**
 * Ids dos blocos usados nas casas (iguais a BLOCK_IDS em src/shared/types.ts).
 * Não foi criada nenhuma tabela nova de blocos: são os ids que já existem.
 */
export const BLOCO_AR = 0;
export const BLOCO_TELHA_COLONIAL = 11; // CLAY_TILE — telhado
export const BLOCO_TIJOLO_BAIANO = 12; // BRICK_BAIANO — parede
export const BLOCO_MADEIRA_LEI = 15; // WOOD_PLANKS — parede e piso
export const BLOCO_VIDRO = 16; // GLASS — janelas
export const BLOCO_LAMPiao = 18; // LANTERN — lampião do teto
export const BLOCO_FORNALHA = 26; // FURNACE
export const BLOCO_CAMA = 35; // BED
export const BLOCO_BAU = 36; // CHEST
export const BLOCO_CHURRASQUEIRA = 37; // GRILL

/** Altura do chão da vila (BASE_GROUND_Y em src/engine/noise.ts). */
export const CHAO_DA_VILA_Y = 18;
/** Altura da base das casas (BASE_GROUND_Y + 1, como no stampHouse). */
export const BASE_CASA_Y = 19;
/** Altura das paredes da casa (h = 4 no stampHouse). */
export const ALTURA_PAREDE_CASA = 4;
/** Camadas do telhado (3 camadas de telha, como no stampHouse). */
export const CAMADAS_TELHADO = 3;

export interface CasaMovivel {
  id: string;
  nome: string;
  /** Canto inicial da casa no eixo X (hx do stampHouse). */
  x: number;
  /** Canto inicial da casa no eixo Z (hz do stampHouse). */
  z: number;
  /** Largura em blocos (w do stampHouse). */
  largura: number;
  /** Profundidade em blocos (d do stampHouse). */
  profundidade: number;
  /** Bloco da parede (id de BLOCK_IDS em src/shared/types.ts). */
  blocoParede: number;
}

/**
 * As casas da Vila Brasilis — coordenadas VERIFICADAS em src/engine/noise.ts
 * (função stampHouse, chamadas "Casinhas Brasileiras in Vila"):
 *   1. (-16, 12) 6x5 Tijolo Baiano
 *   2. (-7, 12)  6x5 Madeira de Lei
 *   3. (6, -12)  6x6 Tijolo Baiano
 *   4. (-16, -20) 6x5 Madeira de Lei (casa nova)
 *   5. (14, 12)  6x5 Tijolo Baiano (casa nova)
 *   6. (22, -12) 6x6 Madeira de Lei (casa nova)
 * A base das 6 fica em y = 19 (BASE_GROUND_Y + 1), piso de madeira em y = 18,
 * paredes com 4 de altura e telhado de telha colonial em 3 camadas.
 * As outras 3 chamadas de stampHouse do jogo ficam FORA da vila
 * (Sertão -120,12; Amazônia 4,-96; Serra -8,126) e não são casas da vila.
 */
export const CASAS_DA_VILA: CasaMovivel[] = [
  { id: 'casa-tijolo-1', nome: 'Casa de Tijolo 1', x: -16, z: 12, largura: 6, profundidade: 5, blocoParede: BLOCO_TIJOLO_BAIANO },
  { id: 'casa-madeira-1', nome: 'Casa de Madeira', x: -7, z: 12, largura: 6, profundidade: 5, blocoParede: BLOCO_MADEIRA_LEI },
  { id: 'casa-tijolo-2', nome: 'Casa de Tijolo 2', x: 6, z: -12, largura: 6, profundidade: 6, blocoParede: BLOCO_TIJOLO_BAIANO },
  { id: 'casa-madeira-2', nome: 'Casa de Madeira 2', x: -16, z: -20, largura: 6, profundidade: 5, blocoParede: BLOCO_MADEIRA_LEI },
  { id: 'casa-tijolo-3', nome: 'Casa de Tijolo 3', x: 14, z: 12, largura: 6, profundidade: 5, blocoParede: BLOCO_TIJOLO_BAIANO },
  { id: 'casa-madeira-3', nome: 'Casa de Madeira 3', x: 22, z: -12, largura: 6, profundidade: 6, blocoParede: BLOCO_MADEIRA_LEI },
];

/** Posições atuais das casas (com as mudanças que o dono já fez aplicadas). */
function casasAtuais(): CasaMovivel[] {
  const movidas = casasMovidasSalvas();
  return CASAS_DA_VILA.map((c) => {
    const nova = movidas[c.id];
    return nova ? { ...c, x: nova.x, z: nova.z } : { ...c };
  });
}

/** Lista as casas da Vila Brasilis (cópia, para o painel do dono mostrar). */
export function listarCasasDaVila(): CasaMovivel[] {
  return casasAtuais();
}

/** Procura uma casa da vila pelo id (já com a posição atual, se foi movida). */
export function buscarCasa(id: string): CasaMovivel | null {
  return casasAtuais().find((c) => c.id === id) ?? null;
}

export interface BlocoPlano {
  x: number;
  y: number;
  z: number;
  /** Id do bloco (BLOCK_IDS). 0 = ar (apagar o bloco). */
  bloco: number;
}

export interface PlanoMudancaCasa {
  ok: boolean;
  /** Mensagem de erro quando ok é false. */
  erro?: string;
  casa: CasaMovivel;
  de: { x: number; z: number };
  para: { x: number; z: number };
  /** Blocos a apagar na posição antiga (todos viram ar). */
  apagar: BlocoPlano[];
  /** Blocos a desenhar na posição nova (mesma casa, mesma forma). */
  desenhar: BlocoPlano[];
  resumo: string;
}

/**
 * Callbacks que o MOTOR oferece para mover a casa de verdade. Sem eles, a
 * função só calcula e devolve o plano (apagar + desenhar). Não foi inventada
 * nenhuma API do motor: são dois callbacks simples que o App.tsx /
 * worldEngine.ts devem passar.
 */
export interface MotorDeBlocos {
  /** Lê o bloco que está numa posição (devolve o id, 0 = ar). */
  lerBloco: (x: number, y: number, z: number) => number;
  /** Coloca um bloco numa posição (0 = ar, apaga o bloco). */
  colocarBloco: (x: number, y: number, z: number, bloco: number) => void;
  /** Opcional: aplica vários blocos de uma vez (bem mais rápido que
   *  colocar um por um — o motor reconstrói cada chunk uma só vez). */
  aplicarEmLote?: (blocos: BlocoPlano[]) => void;
}

/**
 * Desenha uma casa (mesma forma do stampHouse de noise.ts) numa lista de
 * blocos: piso de madeira em y=18, paredes com 4 de altura (porta no meio
 * da parede de trás, janelas de vidro), interior vazio e telhado de telha
 * em 3 camadas, mais a mobília (cama, fornalha, baú, churrasqueira e
 * lampião) igual à do stampHouse. Os blocos da mobília vêm por último na
 * lista, por cima do ar do interior, para valerem na hora de desenhar.
 * Exportada para o worldEngine.ts restaurar as casas no "Arrumar o mundo".
 */
export function blocosDaCasa(casa: CasaMovivel, x0: number, z0: number): BlocoPlano[] {
  const blocos: BlocoPlano[] = [];
  const { largura: w, profundidade: d, blocoParede } = casa;
  const baseY = BASE_CASA_Y;

  // Piso de madeira (y = 18).
  for (let dx = 0; dx < w; dx++) {
    for (let dz = 0; dz < d; dz++) {
      blocos.push({ x: x0 + dx, y: CHAO_DA_VILA_Y, z: z0 + dz, bloco: BLOCO_MADEIRA_LEI });
    }
  }

  // Paredes (y = 19 a 22): borda com parede, interior vazio, porta e janelas.
  for (let y = 0; y < ALTURA_PAREDE_CASA; y++) {
    for (let dx = 0; dx < w; dx++) {
      for (let dz = 0; dz < d; dz++) {
        const isEdge = dx === 0 || dx === w - 1 || dz === 0 || dz === d - 1;
        const px = x0 + dx;
        const pz = z0 + dz;
        const py = baseY + y;
        if (!isEdge) {
          blocos.push({ x: px, y: py, z: pz, bloco: BLOCO_AR });
          continue;
        }
        // Porta: meio da parede de trás (dz = d-1), altura 2.
        if (dz === d - 1 && dx === Math.floor(w / 2) && (y === 0 || y === 1)) {
          blocos.push({ x: px, y: py, z: pz, bloco: BLOCO_AR });
          continue;
        }
        // Janelas de vidro: y = 1, nas laterais.
        if (y === 1 && (dx === 1 || dx === w - 2) && (dz === 0 || dz === d - 1)) {
          blocos.push({ x: px, y: py, z: pz, bloco: BLOCO_VIDRO });
          continue;
        }
        blocos.push({ x: px, y: py, z: pz, bloco: blocoParede });
      }
    }
  }

  // Telhado de telha colonial em 3 camadas, diminuindo (y = 23 a 25).
  for (let layer = 0; layer < CAMADAS_TELHADO; layer++) {
    for (let dx = -1 + layer; dx <= w - layer; dx++) {
      for (let dz = -1 + layer; dz <= d - layer; dz++) {
        blocos.push({
          x: x0 + dx,
          y: baseY + ALTURA_PAREDE_CASA + layer,
          z: z0 + dz,
          bloco: BLOCO_TELHA_COLONIAL,
        });
      }
    }
  }

  // Mobília do interior (igual ao stampHouse de noise.ts): cama encostada
  // na parede do fundo, fornalha num canto, baú no canto oposto,
  // churrasqueira do lado de fora junto à porta e lampião no teto.
  // Vêm por último para valerem por cima do ar do interior.
  const portaX = x0 + Math.floor(w / 2);
  blocos.push({ x: portaX, y: baseY + ALTURA_PAREDE_CASA - 1, z: z0 + Math.floor(d / 2), bloco: BLOCO_LAMPiao });
  // A cama NÃO é mais um bloco aqui: é o modelo 3D do Gilberto
  // (bedModel.ts), colocado pelo motor em cima do piso. O bloco BED
  // sólido fazia o jogador tremer dentro da casa, então fica ar.
  blocos.push({ x: x0 + 1, y: baseY, z: z0 + 1, bloco: BLOCO_AR });
  blocos.push({ x: x0 + w - 2, y: baseY, z: z0 + 1, bloco: BLOCO_FORNALHA });
  blocos.push({ x: x0 + 1, y: baseY, z: z0 + d - 2, bloco: BLOCO_BAU });
  blocos.push({ x: portaX + 1, y: baseY, z: z0 + d, bloco: BLOCO_CHURRASQUEIRA });

  return blocos;
}

/**
 * Move uma casa da Vila Brasilis para (novoX, novoZ).
 *
 * COMO USAR (só o plano, sem mexer no mundo):
 *   const plano = moverCasa('casa-madeira-1', 10, 10);
 *   // plano.apagar  -> blocos que viram ar na posição antiga
 *   // plano.desenhar -> blocos que formam a casa na posição nova
 *
 * COMO USAR (executando no mundo, com o motor):
 *   const plano = moverCasa('casa-madeira-1', 10, 10, {
 *     lerBloco: (x, y, z) => engineRef.current?.lerBloco(x, y, z) ?? 0,
 *     colocarBloco: (x, y, z, b) => engineRef.current?.colocarBloco(x, y, z, b),
 *     aplicarEmLote: (blocos) => engineRef.current?.aplicarBlocosEmLote(blocos),
 *   });
 * Os métodos `lerBloco`/`colocarBloco`/`aplicarBlocosEmLote` são públicos
 * no worldEngine.ts desde a correção do painel do dono.
 *
 * Regras: o destino precisa ficar dentro da área plana da vila
 * (x -22 a 20, z -20 a 20) e não pode encostar em outra casa. Se o destino
 * for inválido, devolve `{ ok: false, erro }` e não move nada.
 */
export function moverCasa(
  idOuCasa: string | CasaMovivel,
  novoX: number,
  novoZ: number,
  motor?: MotorDeBlocos,
): PlanoMudancaCasa {
  const casa = typeof idOuCasa === 'string' ? buscarCasa(idOuCasa) : idOuCasa;
  if (!casa) {
    return {
      ok: false,
      erro: 'Casa não encontrada na Vila Brasilis.',
      casa: { id: '', nome: '', x: 0, z: 0, largura: 0, profundidade: 0, blocoParede: 0 },
      de: { x: 0, z: 0 },
      para: { x: novoX, z: novoZ },
      apagar: [],
      desenhar: [],
      resumo: 'Casa não encontrada.',
    };
  }

  const de = { x: casa.x, z: casa.z };
  const para = { x: Math.round(novoX), z: Math.round(novoZ) };

  // 1. Destino dentro da área plana da vila?
  if (para.x < -24 || para.x + casa.largura - 1 > 28 || para.z < -22 || para.z + casa.profundidade - 1 > 22) {
    return {
      ok: false,
      erro: 'O destino fica fora da área plana da Vila Brasilis (x -24 a 28, z -22 a 22).',
      casa, de, para, apagar: [], desenhar: [],
      resumo: 'Destino fora da vila.',
    };
  }

  // 2. Destino encostando em outra casa?
  for (const outra of casasAtuais()) {
    if (outra.id === casa.id) continue;
    const sobrepoe =
      para.x < outra.x + outra.largura &&
      para.x + casa.largura > outra.x &&
      para.z < outra.z + outra.profundidade &&
      para.z + casa.profundidade > outra.z;
    if (sobrepoe) {
      return {
        ok: false,
        erro: `O destino encosta na "${outra.nome}" — escolha um lugar livre.`,
        casa, de, para, apagar: [], desenhar: [],
        resumo: 'Destino ocupado por outra casa.',
      };
    }
  }

  // 3. Plano: apagar a casa antiga (tudo vira ar) e desenhar a nova.
  const topoY = BASE_CASA_Y + ALTURA_PAREDE_CASA + CAMADAS_TELHADO - 1; // y = 25
  const apagar: BlocoPlano[] = [];
  for (let y = CHAO_DA_VILA_Y; y <= topoY; y++) {
    for (let dx = -1; dx <= casa.largura; dx++) {
      for (let dz = -1; dz <= casa.profundidade; dz++) {
        apagar.push({ x: casa.x + dx, y, z: casa.z + dz, bloco: BLOCO_AR });
      }
    }
  }
  const desenhar = blocosDaCasa(casa, para.x, para.z);

  // 4. Se o motor foi passado, executa de verdade: apaga e redesenha.
  // Com aplicarEmLote o motor reconstrói cada chunk uma só vez.
  if (motor) {
    if (motor.aplicarEmLote) {
      motor.aplicarEmLote([...apagar, ...desenhar]);
    } else {
      for (const b of apagar) motor.colocarBloco(b.x, b.y, b.z, BLOCO_AR);
      for (const b of desenhar) motor.colocarBloco(b.x, b.y, b.z, b.bloco);
    }
    // Guarda a nova posição para o próximo carregamento do mundo.
    try {
      const movidas = JSON.parse(
        localStorage.getItem(CASAS_MOVIDAS_STORAGE_KEY) || '{}',
      ) as Record<string, { x: number; z: number }>;
      movidas[casa.id] = { x: para.x, z: para.z };
      localStorage.setItem(CASAS_MOVIDAS_STORAGE_KEY, JSON.stringify(movidas));
    } catch {
      // Sem localStorage, a casa volta ao lugar original ao recarregar.
    }
  }

  return {
    ok: true,
    casa,
    de,
    para,
    apagar,
    desenhar,
    resumo: motor
      ? `"${casa.nome}" movida de (${de.x}, ${de.z}) para (${para.x}, ${para.z}).`
      : `Plano pronto: "${casa.nome}" de (${de.x}, ${de.z}) para (${para.x}, ${para.z}) — ${apagar.length} blocos a apagar, ${desenhar.length} a desenhar. Passe o motor (colocarBloco/lerBloco) para executar.`,
  };
}

/** Lê as posições das casas que o dono já moveu (para reaplicar ao carregar). */
export function casasMovidasSalvas(): Record<string, { x: number; z: number }> {
  try {
    const raw = localStorage.getItem(CASAS_MOVIDAS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, { x: number; z: number }>) : {};
  } catch {
    return {};
  }
}

// ===========================================================================
// MOVER CLICANDO (novo jeito do Gilberto — sem digitar coordenada nenhuma)
// ---------------------------------------------------------------------------
// O jeito antigo (Painel do Dono: escolher a casa numa lista e digitar
// X/Z) NÃO existe mais na tela: foi trocado por este. Agora o dono toca
// na casa (ou na cama) dentro do mundo e empurra ela com as setinhas,
// 1 bloco por toque, como um bloco de construção. O `moverCasa` antigo
// continua aqui por baixo (o motor precisa dele), mas nenhum botão da
// tela chama ele com número digitado.
// ===========================================================================

/** Quantos blocos a casa/cama anda a cada toque na setinha. */
export const PASSO_MOVER_BLOCO = 1;

/**
 * Empurra a casa N blocos para um lado (dx/dz em blocos, ex.: dx=-1 é
 * 1 bloco para trás no X). É só um atalho de `moverCasa` com a posição
 * atual + o passo — o dono nunca vê número nenhum.
 */
export function moverCasaPasso(
  id: string,
  dx: number,
  dz: number,
  motor?: MotorDeBlocos,
): PlanoMudancaCasa {
  const casa = buscarCasa(id);
  if (!casa) {
    return {
      ok: false,
      erro: 'Casa não encontrada na Vila Brasilis.',
      casa: { id: '', nome: '', x: 0, z: 0, largura: 0, profundidade: 0, blocoParede: 0 },
      de: { x: 0, z: 0 },
      para: { x: dx, z: dz },
      apagar: [],
      desenhar: [],
      resumo: 'Casa não encontrada.',
    };
  }
  return moverCasa(id, casa.x + dx, casa.z + dz, motor);
}

// ---------------------------------------------------------------------------
// Mover a cama sozinha (clicando na cama, sem digitar coordenada)
// ---------------------------------------------------------------------------

/** Chave do localStorage onde ficam as camas que o dono empurrou. */
export const CAMAS_DESLOCADAS_STORAGE_KEY = 'brasilcraft_camas_deslocadas';

export interface DeslocamentoCama {
  dx: number;
  dz: number;
}

function lerDeslocamentosCama(): Record<string, DeslocamentoCama> {
  try {
    const raw = localStorage.getItem(CAMAS_DESLOCADAS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DeslocamentoCama>) : {};
  } catch {
    return {};
  }
}

function salvarDeslocamentosCama(mapa: Record<string, DeslocamentoCama>): void {
  try {
    localStorage.setItem(CAMAS_DESLOCADAS_STORAGE_KEY, JSON.stringify(mapa));
  } catch {
    // Sem localStorage, a cama volta ao lugar ao recarregar.
  }
}

/** Quanto a cama desta casa já foi empurrada (0,0 = no lugar padrão). */
export function deslocamentoCama(casaId: string): DeslocamentoCama {
  return lerDeslocamentosCama()[casaId] ?? { dx: 0, dz: 0 };
}

/**
 * Posição atual do centro da cama 3D desta casa (a cama acompanha a casa
 * quando a casa move, e soma o empurrão próprio dela). O motor
 * (worldEngine.ts, posicionarCamasDasCasas) usa isto para desenhar a cama.
 */
export function posicaoCama(casa: CasaMovivel): { x: number; z: number } {
  const atual = buscarCasa(casa.id) ?? casa;
  const d = deslocamentoCama(casa.id);
  return { x: atual.x + 1.5 + d.dx, z: atual.z + 2 + d.dz };
}

/** Volta a cama desta casa para o lugar padrão (encostada na parede). */
export function limparDeslocamentoCama(casaId: string): void {
  const mapa = lerDeslocamentosCama();
  delete mapa[casaId];
  salvarDeslocamentosCama(mapa);
}

/** Volta TODAS as camas para o lugar padrão (usado no "Arrumar o mundo"). */
export function limparDeslocamentosCama(): void {
  salvarDeslocamentosCama({});
}

/** Define o empurrão da cama diretamente (usado para desfazer: voltar ao lugar de antes). */
export function definirDeslocamentoCama(casaId: string, dx: number, dz: number): void {
  const mapa = lerDeslocamentosCama();
  if (dx === 0 && dz === 0) delete mapa[casaId];
  else mapa[casaId] = { dx, dz };
  salvarDeslocamentosCama(mapa);
}

export interface ResultadoMoverCama {
  ok: boolean;
  erro?: string;
  casa: CasaMovivel;
  /** Centro novo da cama (para o motor redesenhar / marcar spawn). */
  posicao: { x: number; z: number };
  deslocamento: DeslocamentoCama;
}

/**
 * Empurra a cama desta casa N blocos para um lado, SÓ dentro da casa.
 * A cama tem 1 bloco de largura x 2 de comprimento e não pode sair do
 * quarto nem encostar na parede de fora: dx vai de 0 até largura-3 e
 * dz de 0 até profundidade-4 (a cama começa em (x+1, z+1) da casa).
 * A cor da cama não muda — continua a cor da casa.
 */
export function moverCamaPasso(casaId: string, dx: number, dz: number): ResultadoMoverCama {
  const casa = buscarCasa(casaId);
  const vazia: ResultadoMoverCama = {
    ok: false,
    casa: casa ?? { id: casaId, nome: '', x: 0, z: 0, largura: 0, profundidade: 0, blocoParede: 0 },
    posicao: { x: 0, z: 0 },
    deslocamento: { dx: 0, dz: 0 },
  };
  if (!casa) return { ...vazia, erro: 'Casa não encontrada na Vila Brasilis.' };

  const atual = deslocamentoCama(casaId);
  const novo = { dx: atual.dx + dx, dz: atual.dz + dz };
  const maxDx = casa.largura - 3;
  const maxDz = casa.profundidade - 4;
  if (novo.dx < 0 || novo.dx > maxDx || novo.dz < 0 || novo.dz > maxDz) {
    return {
      ...vazia,
      erro: 'A cama não cabe mais para esse lado — ela já está encostada na parede.',
      deslocamento: atual,
      posicao: posicaoCama(casa),
    };
  }
  const mapa = lerDeslocamentosCama();
  mapa[casaId] = novo;
  salvarDeslocamentosCama(mapa);
  return { ok: true, casa, posicao: posicaoCama(casa), deslocamento: novo };
}

// ---------------------------------------------------------------------------
// Marcar o spawn na cama (clicou na cama = spawn marcado, automático)
// ---------------------------------------------------------------------------
// Regra do Gilberto: quando o jogador clica na cama, o spawn dele já
// fica marcado naquela cama na hora — sem botão separado, sem menu extra.
// Quando ele morrer, ele renasce na cama, não no spawn (-70,-70) da
// Amazônia. O dono pode tirar a marca de qualquer jogador no Painel
// do Dono ("Spawns marcados nas camas").
//
// AVISO: fica no localStorage DESTE aparelho, como os bans — num
// servidor online, o spawn de verdade precisa ir para o servidor.
/** Chave do localStorage onde ficam os spawns marcados nas camas. */
export const SPAWN_CAMA_STORAGE_KEY = 'brasilcraft_spawn_cama';

export interface SpawnNaCama {
  /** Nome do jogador como ele digitou. */
  jogador: string;
  /** Casa cuja cama marcou o spawn. */
  casaId: string;
  nomeCasa: string;
  /** Centro da cama (onde o jogador renasce). */
  x: number;
  z: number;
  /** Altura onde acorda (cama colocada pelo jogador; nas casas é a da vila). */
  y?: number;
  marcadoEm: number;
}

function lerSpawnsNaCama(): Record<string, SpawnNaCama> {
  try {
    const raw = localStorage.getItem(SPAWN_CAMA_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SpawnNaCama>) : {};
  } catch {
    return {};
  }
}

function salvarSpawnsNaCama(mapa: Record<string, SpawnNaCama>): void {
  try {
    localStorage.setItem(SPAWN_CAMA_STORAGE_KEY, JSON.stringify(mapa));
  } catch {
    // Sem localStorage, a marca só vale nesta sessão.
  }
}

/**
 * Marca o spawn deste jogador na cama desta casa. É o que o jogo chama
 * quando o jogador clica na cama (sem botão, sem menu). Devolve o
 * registro marcado (ou null se a casa não existe).
 */
export function marcarSpawnNaCama(jogador: string, casaId: string): SpawnNaCama | null {
  const casa = buscarCasa(casaId);
  if (!casa) return null;
  const pos = posicaoCama(casa);
  const mapa = lerSpawnsNaCama();
  const registro: SpawnNaCama = {
    jogador: (jogador || '').trim() || 'Brasuca10',
    casaId,
    nomeCasa: casa.nome,
    x: pos.x,
    z: pos.z,
    marcadoEm: Date.now(),
  };
  mapa[normalizarNome(registro.jogador)] = registro;
  salvarSpawnsNaCama(mapa);
  return registro;
}

/** Spawn marcado na cama deste jogador (null = nasce na Amazônia). */
/**
 * Marca o spawn na cama INTEIRA que o jogador colocou no mundo (1x2,
 * fora das casas da vila). Clicou nela = spawn marcado, igual às
 * camas das casas. O casaId guarda a posição para desmarcar se ele
 * quebrar essa cama.
 */
export function marcarSpawnNaCamaColocada(
  jogador: string,
  centroX: number,
  centroZ: number,
  y: number,
  chave: string,
): SpawnNaCama {
  const registro: SpawnNaCama = {
    jogador: (jogador || '').trim() || 'Brasuca10',
    casaId: `cama-colocada:${chave}`,
    nomeCasa: 'sua cama',
    x: centroX,
    z: centroZ,
    y,
    marcadoEm: Date.now(),
  };
  const mapa = lerSpawnsNaCama();
  mapa[normalizarNome(registro.jogador)] = registro;
  salvarSpawnsNaCama(mapa);
  return registro;
}

export function lerSpawnNaCama(jogador: string): SpawnNaCama | null {
  return lerSpawnsNaCama()[normalizarNome(jogador)] ?? null;
}

/** Tira a marca do spawn na cama deste jogador (ele volta a nascer na Amazônia). */
export function desmarcarSpawnNaCama(jogador: string): boolean {
  const mapa = lerSpawnsNaCama();
  const chave = normalizarNome(jogador);
  if (!mapa[chave]) return false;
  delete mapa[chave];
  salvarSpawnsNaCama(mapa);
  return true;
}

/** Todos os spawns marcados nas camas (o Painel do Dono mostra esta lista). */
export function listarSpawnsNasCamas(): SpawnNaCama[] {
  return Object.values(lerSpawnsNaCama()).sort((a, b) => b.marcadoEm - a.marcadoEm);
}

/**
 * O dono tira a marca do spawn na cama de outro jogador.
 * Devolve true se havia uma marca para tirar.
 */
export function limparSpawnNaCamaDe(jogadorAlvo: string): boolean {
  return desmarcarSpawnNaCama(jogadorAlvo);
}
