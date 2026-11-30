import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { id, pin } = await req.json();

    if (!id || !pin) {
      return NextResponse.json({ error: 'Faltan datos de autenticación' }, { status: 400 });
    }

    const state = await getGameState();
    const participantIndex = state.participants.findIndex((p) => p.id === id);

    if (participantIndex === -1) {
      return NextResponse.json({ error: 'Participante no encontrado' }, { status: 404 });
    }

    const participant = state.participants[participantIndex];

    if (participant.pin !== pin.trim()) {
      return NextResponse.json({ error: 'PIN incorrecto. Revisa tu WhatsApp.' }, { status: 401 });
    }

    if (!participant.hasEntered) {
      state.participants[participantIndex].hasEntered = true;
      state.participants[participantIndex].lastActiveAt = new Date().toISOString();
      await saveGameState(state);
    }

    let targetName: string | null = null;
    let targetPreferences = null;
    if (participant.targetId) {
      const target = state.participants.find((p) => p.id === participant.targetId);
      if (target) {
        targetName = target.name;
        targetPreferences = target.preferences || null;
      }
    }

    return NextResponse.json({
      success: true,
      participant: {
        id: participant.id,
        name: participant.name,
        hasEntered: true,
        discovered: participant.discovered,
        targetName,
        targetId: participant.targetId,
        preferences: participant.preferences || {},
        targetPreferences,
      },
    });
  } catch (error) {
    console.error('Error in verify-pin:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
