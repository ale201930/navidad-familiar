import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const participants = [
  {
    id: 'zoraida',
    name: 'Zoraida',
    phone: '',
    pin: '7142',
    targetId: 'alexander',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Dulces tradicionales, chocolates y galletas navideñas 🍪',
      colorOrSize: 'Rojo vino o dorado ✨',
      smileWish: 'Una carta bonita o un adorno especial para la casa ❤️',
    },
  },
  {
    id: 'alexander',
    name: 'Alexander',
    phone: '',
    pin: '3829',
    targetId: 'adrian',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Snacks salados o frutos secos 🥜',
      colorOrSize: 'Azul marino o verde pino',
      smileWish: 'Cualquier detalle con cariño para disfrutar en familia ☕',
    },
  },
  {
    id: 'adrian',
    name: 'Adrian',
    phone: '',
    pin: '9514',
    targetId: 'adrianj',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Chocolates con leche o papitas 🍫',
      colorOrSize: 'Negro o blanco',
      smileWish: 'Algo divertido o útil para el día a día 🎮',
    },
  },
  {
    id: 'adrianj',
    name: 'AdrianJ',
    phone: '',
    pin: '6208',
    targetId: 'ismer',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Chucherías variadas o gomitas 🍬',
      colorOrSize: 'Colores oscuros',
      smileWish: 'Cualquier sorpresa creativa de \$1 😂',
    },
  },
  {
    id: 'ismer',
    name: 'Ismer',
    phone: '',
    pin: '4391',
    targetId: 'zoraida',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Postres ricos o café especial ☕',
      colorOrSize: 'Rosa suave o beige',
      smileWish: 'Un detalle bonito y significativo para recordar este día 🌸',
    },
  },
];

const sampleClues = [
  {
    id: 'clue-1',
    authorId: 'adrian',
    category: 'wish',
    icon: '🎁',
    text: 'A quien le toque regalarme: me encantan los chocolates y cualquier detalle creativo para compartir en la mesa 🍫✨',
    reactions: { '❤️': 3, '🎁': 2, '😂': 0, '🔥': 1, '🕵️': 0 },
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'clue-2',
    authorId: 'alexander',
    category: 'mystery',
    icon: '🕵️',
    text: 'A mi asignado: ya tengo en mente tu regalo de \$1 y te vas a reír mucho cuando veas lo que es 😂',
    reactions: { '😂': 4, '🔥': 2, '❤️': 1, '🎁': 0, '🕵️': 2 },
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'clue-3',
    authorId: 'ismer',
    category: 'diversion',
    icon: '🎭',
    text: '¡Aquí nadie sospecha de nadie! Este año el amigo secreto va a estar buenísimo...',
    reactions: { '🔥': 3, '❤️': 2, '😂': 1, '🎁': 1, '🕵️': 1 },
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
];

const state = {
  isDrawn: true,
  drawnAt: new Date().toISOString(),
  participants,
  clues: sampleClues,
};

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
console.log('Seeded database with real family names:', participants.map(p => p.name).join(', '));
