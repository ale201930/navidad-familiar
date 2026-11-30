import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { id, pin } = await req.json();

    if (!id || !pin) {
      return NextResponse.json({ error: 'Faltan credenciales' }, { status: 400 });
    }

    const state = await getGameState();
    const index = state.participants.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Participante no encontrado' }, { status: 404 });
    }

    const participant = state.participants[index];
    if (participant.pin !== pin.trim()) {
      return NextResponse.json({ error: 'PIN inválido' }, { status: 401 });
    }

    state.participants[index].discovered = true;
    state.participants[index].lastActiveAt = new Date().toISOString();
    await saveGameState(state);

    let targetName: string = '';
    if (participant.targetId) {
      const target = state.participants.find((p) => p.id === participant.targetId);
      if (target) targetName = target.name;
    }

    return NextResponse.json({
      success: true,
      discovered: true,
      targetName,
    });
  } catch (error) {
    console.error('Error in discover route:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
