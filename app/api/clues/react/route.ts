import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { clueId, emoji } = await req.json();

    if (!clueId || !emoji) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });
    }

    const state = await getGameState();
    const clueIndex = (state.clues || []).findIndex((c) => c.id === clueId);

    if (clueIndex === -1) {
      return NextResponse.json({ error: 'Pista no encontrada' }, { status: 404 });
    }

    const clue = state.clues[clueIndex];
    if (!clue.reactions) {
      clue.reactions = {};
    }

    clue.reactions[emoji] = (clue.reactions[emoji] || 0) + 1;
    await saveGameState(state);

    return NextResponse.json({
      success: true,
      reactions: clue.reactions,
    });
  } catch (error) {
    console.error('Error in reaction:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
