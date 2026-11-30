import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { id, pin, preferences } = await req.json();

    if (!id || !pin || !preferences) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 });
    }

    const state = await getGameState();
    const index = state.participants.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Participante no encontrado' }, { status: 404 });
    }

    const participant = state.participants[index];
    if (participant.pin !== pin.trim()) {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    state.participants[index].preferences = {
      snack: (preferences.snack || '').trim().slice(0, 150),
      colorOrSize: (preferences.colorOrSize || '').trim().slice(0, 100),
      smileWish: (preferences.smileWish || '').trim().slice(0, 200),
    };

    await saveGameState(state);

    return NextResponse.json({
      success: true,
      preferences: state.participants[index].preferences,
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
