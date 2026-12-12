import type { SkinConfig } from '../shared/types.ts';

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  homeX: number;
  homeZ: number;
  patrolRadius: number;
  skin: SkinConfig;
  dialogues: string[];
}

export const BRAZILIAN_NPCS: NpcProfile[] = [
  {
    id: 'npc-ze',
    name: 'Seu Zé da Praça',
    role: 'Morador da Vila',
    homeX: -2,
    homeZ: 2,
    patrolRadius: 5,
    skin: {
      presetName: 'Seu Zé',
      skinTone: '#c68652',
      hairColor: '#e2e8f0',
      hatStyle: 'palha',
      shirtStyle: 'branca',
      pantsColor: '#5c4028',
    },
    dialogues: [
      'Bem-vindo à Vila Brasilis! Quebre troncos de árvore e use o Crafting (Tab) para fazer sua Picareta de Madeira.',
      'Tem um Fusca amarelo estacionado ali na avenida — aperte E perto dele para dirigir!',
      'Colete os 5 Troféus dos Biomas marcados no mapa para vencer o desafio!',
    ],
  },
  {
    id: 'npc-bibliotecario',
    name: 'Aldeão Bibliotecário',
    role: 'Troca de Livros Encantados',
    homeX: 3,
    homeZ: -5,
    patrolRadius: 2.5,
    skin: {
      presetName: 'Bibliotecário',
      skinTone: '#b07a4f',
      hairColor: '#3f2a1a',
      hatStyle: 'none',
      shirtStyle: 'branca',
      pantsColor: '#4a2f1d',
    },
    dialogues: [
      'Troco livros encantados por moedas de ouro! Aperte E em mim para ver as trocas.',
      'Todos os livros do Minecraft: Afiação, Proteção, Eficiência, Fortuna, Remendo e mais — funde na Mesa de Encantamento ou na Mesa de Fusão!',
    ],
  },
  {
    id: 'npc-ferreiro',
    name: 'Aldeão Ferreiro',
    role: 'Troca de Itens e Livros',
    homeX: -4,
    homeZ: -6,
    patrolRadius: 2.5,
    skin: {
      presetName: 'Ferreiro',
      skinTone: '#8d5a3b',
      hairColor: '#1c1917',
      hatStyle: 'none',
      shirtStyle: 'branca',
      pantsColor: '#292524',
    },
    dialogues: [
      'Troco escudo, picareta e livro encantado! Aperte E em mim para ver as trocas.',
      'Livro de Afiação, Eficiência, Fortuna e Remendo — funde na mesa!',
    ],
  },
  {
    id: 'npc-pelezinho',
    name: 'Camisa 10',
    role: 'Craque do Campinho',
    homeX: -11,
    homeZ: -9,
    patrolRadius: 4.5,
    skin: {
      presetName: 'Craque',
      skinTone: '#7d4d31',
      hairColor: '#111111',
      hatStyle: 'none',
      shirtStyle: 'selecao',
      pantsColor: '#1d4ed8',
    },
    dialogues: [
      'Bora bater uma pelada! Chute a bola no campinho e domine a vila!',
      'Um dos Troféus do Brasil está bem aqui no centro do campinho!',
    ],
  },
  {
    id: 'npc-baiano',
    name: 'Mestre Bimba',
    role: 'Artesão da Vila',
    homeX: 5,
    homeZ: -2,
    patrolRadius: 3,
    skin: {
      presetName: 'Artesão',
      skinTone: '#9c623b',
      hairColor: '#18181b',
      hatStyle: 'none',
      shirtStyle: 'branca',
      pantsColor: '#f8fafc',
    },
    dialogues: [
      'Use F no teclado para trocar itens entre a mão direita e a mão esquerda!',
      'Você pode fabricar picaretas, espadas, escudos e equipamentos no menu Crafting (Tab).',
    ],
  },
  {
    id: 'npc-piloto',
    name: 'Comandante Santos',
    role: 'Piloto da Pista',
    homeX: 18,
    homeZ: -24,
    patrolRadius: 4,
    skin: {
      presetName: 'Piloto',
      skinTone: '#e8b68c',
      hairColor: '#29211d',
      hatStyle: 'piloto',
      shirtStyle: 'aviador',
      pantsColor: '#334155',
    },
    dialogues: [
      'O Teco-Teco e o Caça Tucano estão prontos na pista! Aperte E para embarcar.',
      'Para decolar: segure W até ganhar velocidade e aperte Espaço para subir!',
    ],
  },
  {
    id: 'npc-caicara',
    name: 'Mariana da Praia',
    role: 'Surfista & Lancha',
    homeX: 54,
    homeZ: 7,
    patrolRadius: 6,
    skin: {
      presetName: 'Praieira',
      skinTone: '#d99e6c',
      hairColor: '#3b281c',
      hatStyle: 'palha',
      shirtStyle: 'floral',
      pantsColor: '#f8fafc',
    },
    dialogues: [
      'A Lancha Copacabana está atracada no Pier! Navegue até a Ilha do Farol para pegar a Pérola.',
      'Você pode minerar pedra usando uma Picareta de Madeira fabricada no Crafting.',
    ],
  },
  {
    id: 'npc-lampiao',
    name: 'Vaqueiro Bento',
    role: 'Guardião da Chapada',
    homeX: -112,
    homeZ: 14,
    patrolRadius: 6,
    skin: {
      presetName: 'Vaqueiro',
      skinTone: '#b07246',
      hairColor: '#1b1512',
      hatStyle: 'cangaceiro',
      shirtStyle: 'explorador',
      pantsColor: '#5c4028',
    },
    dialogues: [
      'Você chegou à Chapada do Sertão! O Sol da Chapada brilha bem aqui na praça.',
      'Tem um Buggy das Dunas estacionado ali perto do oásis para acelerar no Sertão!',
    ],
  },
  {
    id: 'npc-amazonia',
    name: 'Iara Amazônica',
    role: 'Exploradora da Mata',
    homeX: 2,
    homeZ: -91,
    patrolRadius: 5,
    skin: {
      presetName: 'Amazônia',
      skinTone: '#c28354',
      hairColor: '#1c1917',
      hatStyle: 'bone',
      shirtStyle: 'explorador',
      pantsColor: '#365314',
    },
    dialogues: [
      'Atravesse a Ponte do Rio Amazonas para encontrar a Esmeralda Amazônica e nosso porto de lanchas!',
      'Segure um Lampião na mão esquerda para iluminar o caminho durante a noite!',
    ],
  },
  {
    id: 'npc-serra',
    name: 'Guia Chico',
    role: 'Alpinista da Serra',
    homeX: 2,
    homeZ: 126,
    patrolRadius: 4.5,
    skin: {
      presetName: 'Serrano',
      skinTone: '#e8b68c',
      hairColor: '#3b281c',
      hatStyle: 'bone',
      shirtStyle: 'explorador',
      pantsColor: '#1e293b',
    },
    dialogues: [
      'Bem-vindo ao Mirante da Serra das Araucárias! Daqui dá para avistar todo o vale.',
      'Pegue o Cristal do Mirante aqui no alto e aproveite para voar de Teco-Teco ou Tucano!',
    ],
  },
  {
    id: 'npc-pantaneiro',
    name: 'Seu Pantaneiro',
    role: 'Pescador do Pântano',
    homeX: 195,
    homeZ: 175,
    patrolRadius: 6,
    skin: {
      presetName: 'Pantaneiro',
      skinTone: '#b07246',
      hairColor: '#18181b',
      hatStyle: 'palha',
      shirtStyle: 'branca',
      pantsColor: '#365314',
    },
    dialogues: [
      'Cuidado com o jacaré do pântano, moço! Ele fica quietinho na água, mas morde quem chega perto demais.',
      'Aqui no pântano a pescaria é boa e as capivaras são mansas — só não confunda uma com a outra na hora de pescar!',
    ],
  },
];

export const CAPYBARA_SPAWNS: { id: string; x: number; z: number }[] = [
  { id: 'cap-1', x: 38, z: 2 },
  { id: 'cap-2', x: 40, z: 14 },
  { id: 'cap-3', x: -6, z: -52 },
  { id: 'cap-4', x: 10, z: 12 },
  { id: 'cap-5', x: 18, z: -68 },
  { id: 'cap-6', x: -102, z: 20 },
  { id: 'cap-7', x: 125, z: 8 },
  { id: 'cap-8', x: 180, z: 160 },
  { id: 'cap-9', x: 205, z: 185 },
  { id: 'cap-10', x: 195, z: 200 },
];

export const JACARE_SPAWNS: { id: string; x: number; z: number }[] = [
  { id: 'jac-1', x: 170, z: 150 },
  { id: 'jac-2', x: 185, z: 165 },
  { id: 'jac-3', x: 200, z: 180 },
  { id: 'jac-4', x: 215, z: 195 },
  { id: 'jac-5', x: 190, z: 200 },
  { id: 'jac-6', x: 175, z: 185 },
];

