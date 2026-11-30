import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';
import { Clue, ClueCategory } from '@/lib/types';

const FESTIVE_ICONS = ['🎅', '🎄', '🎁', '⭐', '❄️', '🦌', '🔔', '🕯️', '🍪', '✨'];

export async function GET() {
  const state = await getGameState();
  const publicClues = (state.clues || []).map((c) => ({
    id: c.id,
    category: c.category,
    icon: c.icon,
    text: c.text,
    reactions: c.reactions || { '❤️': 0, '😂': 0, '🔥': 0, '🎁': 0, '🕵️': 0 },
    createdAt: c.createdAt,
  }));
  return NextResponse.json(publicClues);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, pin, category, text } = body;

    if (!id || !pin || !category || !text || !text.trim()) {
      return NextResponse.json({ error: 'Todos los campos son requeridos' }, { status: 400 });
    }

    const state = await getGameState();
    const participant = state.participants.find((p) => p.id === id);

    if (!participant || participant.pin !== pin.trim()) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const randomIcon = FESTIVE_ICONS[Math.floor(Math.random() * FESTIVE_ICONS.length)];

    const newClue: Clue = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      authorId: participant.id,
      category: category as ClueCategory,
      icon: randomIcon,
      text: text.trim().slice(0, 500),
      reactions: { '❤️': 0, '😂': 0, '🔥': 0, '🎁': 0, '🕵️': 0 },
      createdAt: new Date().toISOString(),
    };

    if (!state.clues) {
      state.clues = [];
    }

    state.clues.unshift(newClue);
    await saveGameState(state);

    return NextResponse.json({
      success: true,
      clue: {
        id: newClue.id,
        category: newClue.category,
        icon: newClue.icon,
        text: newClue.text,
        reactions: newClue.reactions,
        createdAt: newClue.createdAt,
      },
    });
  } catch (error) {
    console.error('Error posting clue:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
