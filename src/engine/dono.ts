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
// ONDE O MOTOR / O App.tsx DEVE CHAMAR (integração pendente — ver fim do arquivo)
//   • Na entrada do jogador:  `podeEntrar(nome)` — se for false, barrar a
//     entrada com a mensagem "Você foi banido deste mundo".
//   • No painel do dono (botão "Arrumar o mundo"): `consertarMundo(acoes)`.
//   • No painel do dono (botão "Mover casa"): `moverCasa(id, novoX, novoZ, motor)`.
//   • Para saber se mostra o painel do dono:
//     `isDono(playerName, hud.players.map(p => p.name))`.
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
 * COMO LIGAR NO MOTOR (App.tsx, no painel do dono, botão "Arrumar o mundo"):
 *   const plano = consertarMundo({
 *     jogadorX: hud.x, jogadorZ: hud.z,
 *     limparMobsPerto: (raio) => engineRef.current?.limparMobsPerto(raio) ?? 0,
 *     restaurarPracaEVila: () => engineRef.current?.restaurarPracaEVila() ?? 0,
 *     recarregarChunks: (x, z) => engineRef.current?.recarregarChunksAoRedor(x, z),
 *   });
 *   // Mostrar plano.resumo num aviso (toast) do jogo.
 * Os métodos `limparMobsPerto`, `restaurarPracaEVila` e
 * `recarregarChunksAoRedor` AINDA NÃO EXISTEM no worldEngine.ts — precisam
 * ser criados lá; sem eles o plano é só a lista do que será consertado.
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
 * A base das 3 fica em y = 19 (BASE_GROUND_Y + 1), piso de madeira em y = 18,
 * paredes com 4 de altura e telhado de telha colonial em 3 camadas.
 *
 * SOBRE AS "3 CASAS NOVAS DA ATUALIZAÇÃO": no main atual só existem estas
 * 3 chamadas de stampHouse dentro da Vila. As outras 3 chamadas de
 * stampHouse do jogo ficam FORA da vila (Sertão -120,12; Amazônia 4,-96;
 * Serra -8,126) e não são casas da Vila Brasilis. Se a atualização trouxe
 * 3 casas novas para a vila e elas ainda não estão no main, basta acrescentar
 * as coordenadas delas nesta lista — o resto do código já funciona.
 */
export const CASAS_DA_VILA: CasaMovivel[] = [
  { id: 'casa-tijolo-1', nome: 'Casa de Tijolo 1', x: -16, z: 12, largura: 6, profundidade: 5, blocoParede: BLOCO_TIJOLO_BAIANO },
  { id: 'casa-madeira-1', nome: 'Casa de Madeira', x: -7, z: 12, largura: 6, profundidade: 5, blocoParede: BLOCO_MADEIRA_LEI },
  { id: 'casa-tijolo-2', nome: 'Casa de Tijolo 2', x: 6, z: -12, largura: 6, profundidade: 6, blocoParede: BLOCO_TIJOLO_BAIANO },
];

/** Lista as casas da Vila Brasilis (cópia, para o painel do dono mostrar). */
export function listarCasasDaVila(): CasaMovivel[] {
  return CASAS_DA_VILA.map((c) => ({ ...c }));
}

/** Procura uma casa da vila pelo id. */
export function buscarCasa(id: string): CasaMovivel | null {
  return CASAS_DA_VILA.find((c) => c.id === id) ?? null;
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
}

/**
 * Desenha uma casa (mesma forma do stampHouse de noise.ts) numa lista de
 * blocos: piso de madeira em y=18, paredes com 4 de altura (porta no meio
 * da parede de trás, janelas de vidro), interior vazio e telhado de telha
 * em 3 camadas. Usado para calcular o plano e para executar a mudança.
 */
function blocosDaCasa(casa: CasaMovivel, x0: number, z0: number): BlocoPlano[] {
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
 *   });
 * Os métodos `lerBloco`/`colocarBloco` do motor AINDA NÃO ESTÃO expostos
 * para o App.tsx — o worldEngine.ts já tem `setBlock` interno; é preciso
 * expor dois métodos públicos com estes nomes (ou adaptar os callbacks).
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
  if (para.x < -22 || para.x + casa.largura - 1 > 20 || para.z < -20 || para.z + casa.profundidade - 1 > 20) {
    return {
      ok: false,
      erro: 'O destino fica fora da área plana da Vila Brasilis (x -22 a 20, z -20 a 20).',
      casa, de, para, apagar: [], desenhar: [],
      resumo: 'Destino fora da vila.',
    };
  }

  // 2. Destino encostando em outra casa?
  for (const outra of CASAS_DA_VILA) {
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
  if (motor) {
    for (const b of apagar) motor.colocarBloco(b.x, b.y, b.z, BLOCO_AR);
    for (const b of desenhar) motor.colocarBloco(b.x, b.y, b.z, b.bloco);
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
