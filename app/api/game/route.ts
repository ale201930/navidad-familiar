import { NextResponse } from 'next/server';
import { getGameState } from '@/lib/db';
import { PublicGameState } from '@/lib/types';

export async function GET() {
  const state = await getGameState();

  const publicState: PublicGameState = {
    isDrawn: state.isDrawn,
    drawnAt: state.drawnAt,
    participants: state.participants.map((p) => ({
      id: p.id,
      name: p.name,
      hasEntered: p.hasEntered,
      discovered: p.discovered,
    })),
    clues: (state.clues || []).map((c) => ({
      id: c.id,
      category: c.category,
      icon: c.icon,
      text: c.text,
      reactions: c.reactions || {},
      createdAt: c.createdAt,
    })),
  };

  return NextResponse.json(publicState);
}
