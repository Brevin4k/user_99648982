import { Recipe } from '../types';

export const RECIPES: Recipe[] = [
  {
    id: 'cappuccino-cremoso-barista',
    title: 'Cappuccino Cremoso Italiano com Leite A2A2',
    category: 'Cafés Especiais',
    timeMinutes: 7,
    difficulty: 'Fácil',
    servings: 2,
    recommendedMilkId: 'piracanjuba-a2',
    recommendedMilkName: 'Leite Piracanjuba A2 Fácil Digestão',
    description: 'Espuma aveludada, brilhante e doce sem precisar adicionar açúcar, graças às proteínas intactas do leite A2A2 aquecido a 65°C.',
    ingredients: [
      '200ml de Leite Piracanjuba A2 bem gelado',
      '60ml de café espresso duplo ou café coado bem concentrado',
      'Cacau 100% em pó ou canela do Ceilão para polvilhar'
    ],
    instructions: [
      'Vaporize ou bata o Leite A2A2 gelado no espumador elétrico ou prensa francesa até dobrar de volume e atingir textura sedosa (60°C a 65°C).',
      'Extraia o café espresso direto na xícara de cerâmica pré-aquecida.',
      'Despeje o leite com a jarra inclinada criando a base cremosa e finalize com a espuma densa no topo.',
      'Polvilhe raspas de cacau 100% e sirva imediatamente.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'pudim-leite-fazenda',
    title: 'Pudim de Leite da Fazenda Tradicional sem Furinhos',
    category: 'Sobremesas',
    timeMinutes: 60,
    difficulty: 'Médio',
    servings: 8,
    recommendedMilkId: 'itambe-integral',
    recommendedMilkName: 'Leite Integral Itambé',
    description: 'Textura acetinada, corte firme e sabor nostálgico de leite fresco cozido com fava de baunilha.',
    ingredients: [
      '500ml de Leite Integral Itambé',
      '1 lata de leite condensado artesanal',
      '4 ovos caipiras frescos',
      '1 colher de chá de extrato natural de baunilha',
      '1 xícara de açúcar para o caramelo'
    ],
    instructions: [
      'Derreta o açúcar em fogo brando na própria forma de pudim até virar um caramelo dourado brilhante.',
      'No liquidificador em velocidade mínima (ou à mão para evitar bolhas), misture os ovos, o leite condensado, o Leite Integral e a baunilha por 1 minuto.',
      'Passe a mistura por uma peneira fina diretamente sobre a forma caramelizada.',
      'Asse em banho-maria coberto com papel alumínio a 160°C por 50 a 60 minutos.',
      'Deixe gelar por no mínimo 6 horas antes de desenformar.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'molho-bechamel-aveludado',
    title: 'Molho Béchamel Clássico Aveludado com Leite Xandô',
    category: 'Pratos Salgados',
    timeMinutes: 20,
    difficulty: 'Fácil',
    servings: 4,
    recommendedMilkId: 'xando-tipo-a-integral',
    recommendedMilkName: 'Leite Xandô Tipo A Integral',
    description: 'A base perfeita para lasanhas, suflês e gratinados, sem empelotar e com brilho apetitoso.',
    ingredients: [
      '500ml de Leite Xandô Tipo A morno',
      '40g de manteiga de primeira qualidade',
      '40g de farinha de trigo especial',
      'Noz-moscada ralada na hora',
      'Pimenta branca moída e sal a gosto'
    ],
    instructions: [
      'Em uma panela de fundo grosso, derreta a manteiga e junte a farinha, cozinhando por 2 minutos (roux claro).',
      'Adicione o leite morno aos poucos, mexendo vigorosamente com um fouet para não formar grumos.',
      'Cozinhe em fogo médio mexendo sempre até engrossar e atingir ponto napê (quando cobre as costas da colher).',
      'Tempere com noz-moscada fresca ralada, pimenta branca e ajuste o sal.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281691?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'smoothie-proteico-kefir',
    title: 'Smoothie Proteico de Frutas Vermelhas com Leitíssimo',
    category: 'Bebidas',
    timeMinutes: 5,
    difficulty: 'Fácil',
    servings: 1,
    recommendedMilkId: 'leitissimo-integral-garrafa',
    recommendedMilkName: 'Leite Leitíssimo Integral a Pasto',
    description: 'Refrescância matinal rica em proteínas de alto valor biológico e cálcio biodisponível.',
    ingredients: [
      '200ml de Leite Leitíssimo Integral bem gelado',
      '1 xícara de morangos e mirtilos congelados',
      '1 colher de sopa de sementes de chia ou linhaça',
      '1 colher de sopa de mel silvestre'
    ],
    instructions: [
      'Coloque o kefir gelado no liquidificador.',
      'Adicione as frutas vermelhas congeladas, a chia e o mel.',
      'Bata na potência máxima por 40 segundos até ficar homogêneo e espesso.',
      'Decore com frutas frescas e sirva em um copo alto.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800&q=80'
  }
];
