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
      'Tem uma Lancha Copacabana atracada no Pier da Praia — aperte E perto dela para navegar!',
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
    // Neymar do campinho (pedido do Gilberto 16/12, pelo print
    // dele): o jogador de camisa amarela do lado do gol.
    name: 'Neymar',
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
      'A Lancha e o Navio Explorador estão atracados no Pier! Aperte E para embarcar.',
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
      'Perto do oásis tem água fresca para descansar da travessia do Sertão!',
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
      'Pegue o Cristal do Mirante aqui no alto e aproveite a vista de todo o vale!',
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
  {
    id: 'npc-rei', name: 'Rei do Brasil', role: 'Rei da Capital', homeX: 0, homeZ: -201, patrolRadius: 1.2,
    skin: { presetName: 'Rei do Brasil', skinTone: '#b07a4f', hairColor: '#2b1c10', hatStyle: 'coroa', shirtStyle: 'explorador', pantsColor: '#1e3a8a' },
    dialogues: [
      'Bem-vindo a Capital do Brasil, viajante! Este castelo e de todos os brasileiros.',
      'Derrote o VULTROX de noite e traga o Fragmento Sombrio: o reino agradece!',
      'Os cidadaos da Capital tem todas as profissoes: agricultor, ferreiro, padeiro e muito mais.',
    ],
  },
  {
    id: 'npc-guarda-1', name: 'Guarda Real', role: 'Guarda do Castelo', homeX: -3, homeZ: -199, patrolRadius: 1.5,
    skin: { presetName: 'Guarda Real', skinTone: '#8d5a3b', hairColor: '#2b1c10', hatStyle: 'bone', shirtStyle: 'moletom_verde', pantsColor: '#14532d' },
    dialogues: [
      'Alto! Brincadeira, pode entrar. O rei recebe todos no salao real.',
    ],
  },
  {
    id: 'npc-guarda-2', name: 'Guarda Real', role: 'Guarda do Castelo', homeX: 3, homeZ: -199, patrolRadius: 1.5,
    skin: { presetName: 'Guarda Real', skinTone: '#7d4d31', hairColor: '#2b1c10', hatStyle: 'bone', shirtStyle: 'moletom_verde', pantsColor: '#14532d' },
    dialogues: [
      'A ponte sobre o fosso fica aberta dia e noite. Cuidado com o VULTROX depois que escurece!',
    ],
  },
  {
    id: 'npc-agricultor', name: 'Agricultor', role: 'Sementes e Alimentos', homeX: -20, homeZ: -146, patrolRadius: 6,
    skin: { presetName: 'Agricultor', skinTone: '#9c623b', hairColor: '#2b1c10', hatStyle: 'palha', shirtStyle: 'camisa_xadrez', pantsColor: '#365314' },
    dialogues: [
      'Planto milho, trigo e mandioca nas rocas da Capital. Chuva ajuda a plantacao crescer!',
    ],
  },
  {
    id: 'npc-pescador', name: 'Pescador', role: 'Peixes e Iscas', homeX: 8, homeZ: -166, patrolRadius: 5,
    skin: { presetName: 'Pescador', skinTone: '#7d4d31', hairColor: '#2b1c10', hatStyle: 'palha', shirtStyle: 'camiseta_azul', pantsColor: '#1e40af' },
    dialogues: [
      'Pesco no fosso do castelo e nos rios. Peixe assado enche a fome!',
    ],
  },
  {
    id: 'npc-ferreiro-capital', name: 'Ferreiro', role: 'Ferramentas e Armas', homeX: 24, homeZ: -146, patrolRadius: 4,
    skin: { presetName: 'Ferreiro', skinTone: '#8d5a3b', hairColor: '#2b1c10', hatStyle: 'none', shirtStyle: 'camisa_xadrez', pantsColor: '#292524' },
    dialogues: [
      'Forjo ferramentas na fornalha. Carvao em cima do graveto faz tocha igual Minecraft!',
    ],
  },
  {
    id: 'npc-bibliotecario-capital', name: 'Bibliotecário', role: 'Livros e Encantamentos', homeX: -24, homeZ: -162, patrolRadius: 4,
    skin: { presetName: 'Bibliotecário', skinTone: '#c68652', hairColor: '#2b1c10', hatStyle: 'none', shirtStyle: 'branca', pantsColor: '#4a2f1d' },
    dialogues: [
      'Guardo os livros encantados do reino. Afiacao, Protecao, Fortuna...',
    ],
  },
  {
    id: 'npc-comerciante', name: 'Comerciante', role: 'Trocas Variadas', homeX: 12, homeZ: -140, patrolRadius: 6,
    skin: { presetName: 'Comerciante', skinTone: '#b07a4f', hairColor: '#2b1c10', hatStyle: 'bone', shirtStyle: 'floral', pantsColor: '#7c2d12' },
    dialogues: [
      'Compro e vendo de tudo na feira da Capital! Espetinho, pastel, coxinha...',
    ],
  },
  {
    id: 'npc-padeiro', name: 'Padeiro', role: 'Pães e Doces', homeX: -12, homeZ: -140, patrolRadius: 4,
    skin: { presetName: 'Padeiro', skinTone: '#d9a066', hairColor: '#2b1c10', hatStyle: 'chef', shirtStyle: 'branca', pantsColor: '#57534e' },
    dialogues: [
      'Pao de queijo quentinho saindo do forno! E coxinha de frango tambem.',
    ],
  },
  {
    id: 'npc-cartografo', name: 'Cartógrafo', role: 'Mapas e Baús', homeX: 20, homeZ: -162, patrolRadius: 5,
    skin: { presetName: 'Cartógrafo', skinTone: '#9c623b', hairColor: '#2b1c10', hatStyle: 'bone', shirtStyle: 'camiseta_azul', pantsColor: '#334155' },
    dialogues: [
      'Desenho os mapas do Brasil: vila, vulcao, deserto, pantano e a Capital aqui no norte.',
    ],
  },
  {
    id: 'npc-pastor', name: 'Pastor', role: 'Lã e Couro', homeX: -30, homeZ: -146, patrolRadius: 6,
    skin: { presetName: 'Pastor', skinTone: '#7d4d31', hairColor: '#2b1c10', hatStyle: 'cangaceiro', shirtStyle: 'jaqueta_vaqueira', pantsColor: '#5c4028' },
    dialogues: [
      'Cuido das ovelhas e das vacas. La dourada rara vale muito!',
    ],
  },
  {
    id: 'npc-sapateiro', name: 'Sapateiro', role: 'Botas e Equipamentos', homeX: 30, homeZ: -162, patrolRadius: 4,
    skin: { presetName: 'Sapateiro', skinTone: '#8d5a3b', hairColor: '#2b1c10', hatStyle: 'bone', shirtStyle: 'moletom_verde', pantsColor: '#365314' },
    dialogues: [
      'Faco botas pra andar o Brasil inteiro sem cansar.',
    ],
  },
  {
    id: 'npc-minerador', name: 'Minerador', role: 'Minérios e Pedras', homeX: -8, homeZ: -162, patrolRadius: 5,
    skin: { presetName: 'Minerador', skinTone: '#6b4423', hairColor: '#2b1c10', hatStyle: 'capacete', shirtStyle: 'camisa_xadrez', pantsColor: '#44403c' },
    dialogues: [
      'Desco nas cavernas fundas atras de minerio. Leva tocha na mao esquerda que ilumina andando!',
    ],
  },
  {
    id: 'npc-ferreiro-deserto', name: 'Ferreiro do Deserto', role: 'Forja da Vila do Deserto', homeX: -306, homeZ: -32, patrolRadius: 4,
    skin: { presetName: 'Ferreiro do Deserto', skinTone: '#8d5a3b', hairColor: '#1c1917', hatStyle: 'cangaceiro', shirtStyle: 'camisa_xadrez', pantsColor: '#292524' },
    dialogues: [
      'Bem-vindo a Vila do Deserto! Forjo ferramenta e arma aqui na forja de arenito. Aperte E em mim para trocar!',
      'No deserto nao tem arvore: so areia, duna e cacto. Agua boa e no poco da pracinha e no oasis a leste.',
    ],
  },
  {
    id: 'npc-comerciante-deserto', name: 'Comerciante do Deserto', role: 'Loja da Vila do Deserto', homeX: -284, homeZ: -18, patrolRadius: 4,
    skin: { presetName: 'Comerciante do Deserto', skinTone: '#b07a4f', hairColor: '#2b1c10', hatStyle: 'palha', shirtStyle: 'floral', pantsColor: '#7c2d12' },
    dialogues: [
      'Loja da Vila do Deserto aberta! Aperte E em mim para ver as trocas.',
      'Atravessou o deserto inteiro? Descansa na pracinha, bebe agua do poco e depois segue viagem.',
    ],
  },
  {
    id: 'npc-moradora-deserto', name: 'Dona Areia', role: 'Moradora da Vila do Deserto', homeX: -292, homeZ: -38, patrolRadius: 6,
    skin: { presetName: 'Dona Areia', skinTone: '#9c623b', hairColor: '#2b1c10', hatStyle: 'palha', shirtStyle: 'blusa_rosa', pantsColor: '#7c2d12' },
    dialogues: [
      'Nossa vila e de arenito, com teto plano pra aguentar o sol do deserto.',
      'De dia faz um calorão, mas de noite o deserto esfria que e uma beleza.',
    ],
  },
  {
    id: 'npc-guia-deserto', name: 'Guia das Dunas', role: 'Guia da Vila do Deserto', homeX: -292, homeZ: -12, patrolRadius: 6,
    skin: { presetName: 'Guia das Dunas', skinTone: '#7d4d31', hairColor: '#111111', hatStyle: 'cangaceiro', shirtStyle: 'explorador', pantsColor: '#5c4028' },
    dialogues: [
      'O oasis fica a leste da vila, depois das dunas. Leva agua do poco antes de sair!',
      'Cada bioma no seu lugar agora: deserto aqui, mata longe daqui, sem misturar tudo.',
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
  // Capivara-render 24/12: mais capivaras perto de agua/grama (vila,
  // praia, rio e pantanal) — nascem so perto do jogador, igual ao resto.
  { id: 'cap-11', x: 24, z: 28 },
  { id: 'cap-12', x: -24, z: 30 },
  { id: 'cap-13', x: 46, z: -18 },
  { id: 'cap-14', x: -38, z: -30 },
  { id: 'cap-15', x: 64, z: 44 },
  { id: 'cap-16', x: 150, z: 140 },
  { id: 'cap-17', x: 16, z: -24 },
  { id: 'cap-18', x: -16, z: -14 },
];

export const JACARE_SPAWNS: { id: string; x: number; z: number }[] = [
  { id: 'jac-1', x: 170, z: 150 },
  { id: 'jac-2', x: 185, z: 165 },
  { id: 'jac-3', x: 200, z: 180 },
  { id: 'jac-4', x: 215, z: 195 },
  { id: 'jac-5', x: 190, z: 200 },
  { id: 'jac-6', x: 175, z: 185 },
];

