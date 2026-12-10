/**
 * Banner de nome de bioma para o BrasilCraft.
 *
 * Ao entrar em um bioma, mostra o nome dele na tela por alguns segundos
 * (ex.: "CAATINGA — Sertão do Ceará") e some sozinho.
 *
 * Não depende de nenhuma biblioteca. Basta:
 *   1. Criar um lookup que diz em qual bioma está um ponto (x, z).
 *   2. Chamar banner.update(player.x, player.z) todo frame (ou a cada ~100 ms).
 */

export interface BiomeInfo {
  /** Identificador único, ex.: "caatinga" */
  id: string;
  /** Nome exibido, ex.: "Caatinga" */
  name: string;
  /** Linha menor opcional, ex.: "Sertão do Ceará" */
  subtitle?: string;
  /** Cor do nome, ex.: "#f59e0b". Padrão: branco */
  color?: string;
}

export type BiomeLookup = (x: number, z: number) => BiomeInfo | null;

export interface BiomeBannerOptions {
  /** Diz qual bioma está em (x, z), ou null se estiver fora de todos. */
  getBiome: BiomeLookup;
  /** Quanto tempo o banner fica visível, em ms. Padrão: 3000 */
  displayMs?: number;
  /** Duração do fade in/out, em ms. Padrão: 600 */
  fadeMs?: number;
  /**
   * Tempo que o jogador precisa ficar no novo bioma antes do anúncio,
   * em ms. Evita piscar quando o jogador anda na borda. Padrão: 400
   */
  confirmMs?: number;
  /** Elemento onde o banner é montado. Padrão: document.body */
  parent?: HTMLElement;
}

const STYLE_ID = 'biome-banner-style';

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .biome-banner {
      position: fixed;
      top: 18%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      pointer-events: none;
      z-index: 50;
      font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      color: #fff;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
      white-space: nowrap;
      opacity: 0;
      transition: opacity var(--biome-fade, 600ms) ease;
    }
    .biome-banner.visible { opacity: 1; }
    .biome-banner__name {
      font-size: clamp(22px, 4vw, 42px);
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .biome-banner__sub {
      margin-top: 4px;
      font-size: clamp(12px, 2vw, 17px);
      opacity: 0.85;
    }
  `;
  document.head.appendChild(style);
}

export class BiomeBanner {
  private readonly getBiome: BiomeLookup;
  private readonly displayMs: number;
  private readonly confirmMs: number;
  private readonly el: HTMLDivElement;
  private readonly nameEl: HTMLDivElement;
  private readonly subEl: HTMLDivElement;

  /** Bioma já anunciado (ou em que o jogador já estava). null = fora de biomas. */
  private currentId: string | null = null;
  /** Bioma que o jogador acabou de entrar, aguardando confirmação. */
  private pendingId: string | null = null;
  private pendingBiome: BiomeInfo | null = null;
  private pendingSince = 0;
  private hideTimer: number | undefined;

  constructor(opts: BiomeBannerOptions) {
    this.getBiome = opts.getBiome;
    this.displayMs = opts.displayMs ?? 3000;
    this.confirmMs = opts.confirmMs ?? 400;
    const fadeMs = opts.fadeMs ?? 600;

    injectStyles();

    this.el = document.createElement('div');
    this.el.className = 'biome-banner';
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'polite');
    this.el.style.setProperty('--biome-fade', `${fadeMs}ms`);

    this.nameEl = document.createElement('div');
    this.nameEl.className = 'biome-banner__name';
    this.subEl = document.createElement('div');
    this.subEl.className = 'biome-banner__sub';

    this.el.append(this.nameEl, this.subEl);
    (opts.parent ?? document.body).appendChild(this.el);
  }

  /** Chamar a cada frame (ou a cada ~100 ms) com a posição do jogador. */
  update(x: number, z: number, now: number = performance.now()): void {
    const biome = this.getBiome(x, z);
    const id = biome ? biome.id : null;

    // Continua no mesmo bioma: nada a fazer.
    if (id === this.currentId) {
      this.pendingId = null;
      this.pendingBiome = null;
      return;
    }

    // Acabou de entrar em um bioma diferente: começa a contar.
    if (id !== this.pendingId) {
      this.pendingId = id;
      this.pendingBiome = biome;
      this.pendingSince = now;
      return;
    }

    // Ainda no mesmo bioma candidato, mas não pelo tempo suficiente.
    if (now - this.pendingSince < this.confirmMs) return;

    // Confirmado: troca de bioma.
    this.currentId = id;
    const confirmed = this.pendingBiome;
    this.pendingId = null;
    this.pendingBiome = null;

    if (confirmed) this.show(confirmed);
  }

  /** Mostra o nome de um bioma agora, sem esperar a troca. */
  show(biome: BiomeInfo): void {
    this.nameEl.textContent = biome.name;
    this.nameEl.style.color = biome.color ?? '#fff';
    this.subEl.textContent = biome.subtitle ?? '';
    this.subEl.style.display = biome.subtitle ? '' : 'none';

    this.el.classList.add('visible');
    window.clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(() => {
      this.el.classList.remove('visible');
    }, this.displayMs);
  }

  /** Remove o banner da tela. */
  dispose(): void {
    window.clearTimeout(this.hideTimer);
    this.el.remove();
  }
}

// ---------------------------------------------------------------------------
// Helper: lookup por retângulos (funciona para qualquer mapa com coordenadas)
// ---------------------------------------------------------------------------

export interface BiomeRegion extends BiomeInfo {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Cria um lookup a partir de retângulos. Se dois biomas se sobrepuserem,
 * vence o primeiro da lista, então coloque os biomas menores antes.
 */
export function rectBiomeLookup(regions: BiomeRegion[]): BiomeLookup {
  return (x, z) => {
    for (const r of regions) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) return r;
    }
    return null;
  };
}

/*
 * Exemplo de uso:
 *
 *   const biomes = rectBiomeLookup([
 *     { id: 'caatinga', name: 'Caatinga', subtitle: 'Sertão do Ceará',
 *       color: '#d97706', minX: -120, maxX: -60, minZ: 0, maxZ: 40 },
 *     { id: 'amazonia', name: 'Amazônia', subtitle: 'Mata de Igapó',
 *       color: '#16a34a', minX: -10, maxX: 20, minZ: -120, maxZ: -60 },
 *     // ... os demais biomas, com os limites reais do seu mapa
 *   ]);
 *
 *   const banner = new BiomeBanner({ getBiome: biomes });
 *
 *   // no loop do jogo:
 *   banner.update(player.position.x, player.position.z);
 */
