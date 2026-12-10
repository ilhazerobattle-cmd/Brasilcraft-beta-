import type { BiomeInfo } from './biomeBanner';

/**
 * Biomas do BrasilCraft: nome que aparece na tela ao entrar em cada um.
 *
 * Os limites (minX, maxX, minZ, maxZ) de cada bioma ainda precisam ser
 * preenchidos com as coordenadas reais do mapa. Quando tiver o zip do
 * projeto, eu faço isso junto com a ligação no jogo.
 */
export const BIOMAS: Record<string, BiomeInfo> = {
  caatinga: {
    id: 'caatinga',
    name: 'Caatinga',
    subtitle: 'Sertão do Ceará',
    color: '#d97706',
  },
  cerrado: {
    id: 'cerrado',
    name: 'Cerrado',
    subtitle: 'Savana brasileira',
    color: '#ca8a04',
  },
  'mata-atlantica': {
    id: 'mata-atlantica',
    name: 'Mata Atlântica',
    subtitle: 'Floresta costeira',
    color: '#15803d',
  },
  pampa: {
    id: 'pampa',
    name: 'Pampa',
    subtitle: 'Campos do Sul',
    color: '#65a30d',
  },
  pantanal: {
    id: 'pantanal',
    name: 'Pantanal',
    subtitle: 'Planície alagada',
    color: '#0d9488',
  },
  amazonia: {
    id: 'amazonia',
    name: 'Amazônia',
    subtitle: 'Floresta tropical',
    color: '#166534',
  },
};
