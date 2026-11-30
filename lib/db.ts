import fs from 'fs';
import path from 'path';
import { GameState, Participant } from './types';
import { connect } from '@tidbcloud/serverless';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const INITIAL_PARTICIPANTS: Participant[] = [
  {
    id: 'zoraida',
    name: 'Zoraida',
    phone: '04243785556',
    pin: '1589',
    targetId: 'ismer',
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
    phone: '04125984615',
    pin: '6481',
    targetId: 'adrianj',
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
    phone: '04161498620',
    pin: '6194',
    targetId: 'alexander',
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
    phone: '04243350027',
    pin: '5980',
    targetId: 'zoraida',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Chucherías variadas o gomitas 🍬',
      colorOrSize: 'Colores oscuros',
      smileWish: 'Cualquier sorpresa creativa de $1 😂',
    },
  },
  {
    id: 'ismer',
    name: 'Ismer',
    phone: '04244444364',
    pin: '9330',
    targetId: 'adrian',
    hasEntered: false,
    discovered: false,
    preferences: {
      snack: 'Postres ricos o café especial ☕',
      colorOrSize: 'Rosa suave o beige',
      smileWish: 'Un detalle bonito y significativo para recordar este día 🌸',
    },
  },
];

const INITIAL_STATE: GameState = {
  isDrawn: true,
  drawnAt: new Date().toISOString(),
  participants: INITIAL_PARTICIPANTS,
  clues: [],
};

// TiDB Connection if DATABASE_URL or TIDB_URL is provided
const dbUrl = process.env.DATABASE_URL || process.env.TIDB_URL;
let tidbConn: any = null;

function getTiDBConnection() {
  if (dbUrl && !tidbConn) {
    tidbConn = connect({ url: dbUrl });
  }
  return tidbConn;
}

let tableInitialized = false;

async function ensureTiDBTable(conn: any) {
  if (tableInitialized) return;
  try {
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS game_state (
        id VARCHAR(50) PRIMARY KEY,
        state_data LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    tableInitialized = true;
  } catch (err) {
    console.error('Error creating TiDB table:', err);
  }
}

function ensureLocalDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_STATE, null, 2), 'utf-8');
  }
}

export async function getGameState(): Promise<GameState> {
  const conn = getTiDBConnection();

  if (conn) {
    try {
      await ensureTiDBTable(conn);
      const rows: any = await conn.execute(
        `SELECT state_data FROM game_state WHERE id = 'main' LIMIT 1`
      );

      if (rows && rows.length > 0 && rows[0].state_data) {
        const parsed = JSON.parse(rows[0].state_data) as GameState;
        if (!parsed.participants || parsed.participants.length === 0) {
          parsed.participants = INITIAL_PARTICIPANTS;
        }
        if (!parsed.clues) parsed.clues = [];
        return parsed;
      } else {
        // Seed TiDB with initial state
        const initialStr = JSON.stringify(INITIAL_STATE);
        await conn.execute(
          `INSERT INTO game_state (id, state_data) VALUES ('main', ?) ON DUPLICATE KEY UPDATE state_data = ?`,
          [initialStr, initialStr]
        );
        return INITIAL_STATE;
      }
    } catch (err) {
      console.error('TiDB query error, falling back to local storage:', err);
    }
  }

  // Local file fallback
  ensureLocalDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed.participants || parsed.participants.length === 0) {
      parsed.participants = INITIAL_PARTICIPANTS;
    }
    if (!parsed.clues) {
      parsed.clues = [];
    }
    return parsed;
  } catch (error) {
    console.error('Error reading local db.json:', error);
    return INITIAL_STATE;
  }
}

export async function saveGameState(state: GameState): Promise<void> {
  const conn = getTiDBConnection();
  const serialized = JSON.stringify(state, null, 2);

  if (conn) {
    try {
      await ensureTiDBTable(conn);
      await conn.execute(
        `INSERT INTO game_state (id, state_data) VALUES ('main', ?) ON DUPLICATE KEY UPDATE state_data = ?`,
        [serialized, serialized]
      );
      return;
    } catch (err) {
      console.error('TiDB save error, saving locally as backup:', err);
    }
  }

  // Local file fallback
  try {
    ensureLocalDbFile();
    fs.writeFileSync(DB_FILE, serialized, 'utf-8');
  } catch (err) {
    console.error('Local db save error:', err);
  }
}
