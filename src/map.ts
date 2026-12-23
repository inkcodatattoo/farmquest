type Area = [name: string, x: number, y: number, width: number, height: number, description?: string];

export const controls: Area[] = [
  ['Perfil',52,39,91,85], ['Notificações',1120,48,70,72],
  ['Pescaria',18,218,101,103], ['Correio',1138,161,93,70],
  ['Trator',1140,258,91,83], ['Deque de pesca',178,641,159,120],
  ['Espaço da casa',309,231,374,176,'Reservado para a casa evolutiva.'],
  ['Espaço do celeiro',719,231,387,176,'Reservado para o celeiro evolutivo.'],
  ['Curral',282,887,256,186], ['Chiqueiro',585,888,255,184],
  ['Galinheiro',887,888,262,184], ['Comunidade',31,1107,139,131],
  ['Armazém',194,1114,124,120], ['Feira',318,1114,124,120],
  ['Conquistas',442,1114,123,120], ['Ferramentas',565,1114,125,120],
  ['Pedidos e missões',690,1114,124,120], ['Ranking',814,1114,124,120],
  ['Fazenda',938,1114,127,120], ['Exploração',1118,1094,112,130],
];

export const beds: Area[] = Array.from({ length: 20 }, (_, index) => [
  `Canteiro ${index + 1}`, 561 + (index % 5) * 96,
  506 + Math.floor(index / 5) * 82, 85, 70,
]);

