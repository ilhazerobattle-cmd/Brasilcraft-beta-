// Occlusion Culling (pedido do Gilberto, 23/12): nao desenhar a
// secao de chunk que esta escondida atras do terreno (morro,
// montanha, parede da caverna, chao da superficie sobre a caverna).
// O frustum culling que ja existia so tira o que esta FORA da tela;
// o que esta na tela mas tapado pelo terreno continuava desenhando
// triangulo e draw call pagos a toa no Adreno 610 do Moto G9.
//
// Como funciona (leve e conservador, visual identico):
// - Para cada chunk guarda a altura do bloco opaco mais alto de
//   cada coluna (16x16), calculada uma vez e guardada em cache.
//   Folha, vidro e agua NAO tampam: so bloco solido opaco conta.
// - Para uma secao longe, lanca raios da camera ate pontos do topo
//   dela (centro + cantos). Se TODOS os raios cruzam terreno mais
//   alto que a linha de visao (com margem), a secao esta tapada e
//   nao desenha. Se um raio passa, desenha igualzinho.
// - Sem dado de altura no caminho = raio inconclusivo = desenha.
//   Nunca esconde o que pode estar visivel.
// - Camera debaixo de teto (caverna) desliga a oclusao: dentro da
//   caverna a coluna nao e solida ate o topo e o teste mentiria.

import { BLOCK_DEFS, ehFolhaArvore } from '../shared/types.ts';
import { CHUNK_SIZE, WORLD_HEIGHT, WORLD_Y_MIN } from './noise.ts';

/** Bloco que tampa a visao de verdade (solido e opaco). */
export function ehOclusor(id: number): boolean {
  if (id === 0) return false;
  const def = BLOCK_DEFS[id];
  if (!def || !def.solid || def.transparent || def.liquid) return false;
  if (ehFolhaArvore(id)) return false;
  return true;
}

/**
 * Altura do oclusor mais alto de cada coluna do chunk (16x16).
 * Valor = Y do topo do bloco (y+1); coluna sem oclusor = WORLD_Y_MIN.
 */
export function alturasOclusaoDoChunk(data: Uint16Array): Int16Array {
  const alturas = new Int16Array(CHUNK_SIZE * CHUNK_SIZE);
  for (let lz = 0; lz < CHUNK_SIZE; lz++) {
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      let topo = WORLD_Y_MIN;
      for (let y = WORLD_HEIGHT - 1; y >= WORLD_Y_MIN; y--) {
        const id = data[((y - WORLD_Y_MIN) * CHUNK_SIZE + lz) * CHUNK_SIZE + lx];
        if (ehOclusor(id)) { topo = y + 1; break; }
      }
      alturas[lz * CHUNK_SIZE + lx] = topo;
    }
  }
  return alturas;
}

export type AlturaNaColuna = (wx: number, wz: number) => number | null;

/**
 * O raio da camera ate o ponto esta tapado pelo terreno?
 * Amostra a altura das colunas no caminho; so diz "tapado" se
 * alguma coluna sobe acima da linha de visao com margem.
 * Coluna sem dado no caminho => false (desenha, seguro).
 */
export function raioTapado(
  camX: number, camY: number, camZ: number,
  alvoX: number, alvoY: number, alvoZ: number,
  alturaNaColuna: AlturaNaColuna,
  chunkAlvoCx: number, chunkAlvoCz: number,
): boolean {
  const dx = alvoX - camX;
  const dy = alvoY - camY;
  const dz = alvoZ - camZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 24) return false; // perto nunca esconde
  const passos = Math.min(28, Math.max(8, Math.floor(dist / 3)));
  for (let i = 1; i < passos; i++) {
    const t = i / passos;
    const distAmostra = dist * t;
    if (distAmostra < 8) continue; // parede colada na camera nao conta
    if (dist - distAmostra < 10) break; // terreno do proprio chunk alvo nao conta
    const wx = Math.floor(camX + dx * t);
    const wz = Math.floor(camZ + dz * t);
    if (Math.floor(wx / CHUNK_SIZE) === chunkAlvoCx && Math.floor(wz / CHUNK_SIZE) === chunkAlvoCz) continue;
    const altura = alturaNaColuna(wx, wz);
    if (altura === null) return false; // sem dado: desenha
    const losY = camY + dy * t;
    if (altura > losY + 1.2) return true;
  }
  return false;
}

/**
 * A caixa (secao de chunk) esta toda tapada atras do terreno?
 * Testa o topo (centro + 4 cantos recolhidos) e o centro da caixa:
 * so esconde se TODOS os pontos estiverem tapados.
 */
export function caixaTapada(
  camX: number, camY: number, camZ: number,
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  alturaNaColuna: AlturaNaColuna,
  chunkAlvoCx: number, chunkAlvoCz: number,
): boolean {
  const cxm = (x0 + x1) / 2;
  const czm = (z0 + z1) / 2;
  const recuo = 1.5;
  const pontos: [number, number, number][] = [
    [cxm, y1, czm],
    [x0 + recuo, y1, z0 + recuo],
    [x1 - recuo, y1, z0 + recuo],
    [x0 + recuo, y1, z1 - recuo],
    [x1 - recuo, y1, z1 - recuo],
    [cxm, (y0 + y1) / 2, czm],
  ];
  for (const [px, py, pz] of pontos) {
    if (!raioTapado(camX, camY, camZ, px, py, pz, alturaNaColuna, chunkAlvoCx, chunkAlvoCz)) {
      return false;
    }
  }
  return true;
}
