import { NextRequest, NextResponse } from 'next/server';
import { getGameState, saveGameState } from '@/lib/db';
import { generateSingleCycleDraw } from '@/lib/secretSanta';

export async function GET(req: NextRequest) {
  const state = await getGameState();

  const safeAdminParticipants = state.participants.map((p) => ({
    id: p.id,
    name: p.name,
    phone: p.phone,
    pin: p.pin,
    hasEntered: p.hasEntered,
    discovered: p.discovered,
    lastActiveAt: p.lastActiveAt,
  }));

  return NextResponse.json({
    isDrawn: state.isDrawn,
    drawnAt: state.drawnAt,
    participants: safeAdminParticipants,
    cluesCount: (state.clues || []).length,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { action, participants } = await req.json();
    const state = await getGameState();

    if (action === 'draw') {
      const drawn = generateSingleCycleDraw(state.participants);
      state.participants = drawn;
      state.isDrawn = true;
      state.drawnAt = new Date().toISOString();
      await saveGameState(state);

      return NextResponse.json({
        success: true,
        message: '¡Sorteo generado exitosamente con ciclo único de 5!',
      });
    }

    if (action === 'update_participants' && Array.isArray(participants)) {
      state.participants = state.participants.map((current) => {
        const updated = participants.find((p: any) => p.id === current.id);
        if (updated) {
          return {
            ...current,
            name: updated.name || current.name,
            phone: updated.phone || current.phone,
          };
        }
        return current;
      });
      await saveGameState(state);
      return NextResponse.json({ success: true, message: 'Participantes actualizados' });
    }

    if (action === 'reset') {
      state.isDrawn = false;
      state.drawnAt = null;
      state.participants = state.participants.map((p) => ({
        ...p,
        targetId: null,
        hasEntered: false,
        discovered: false,
      }));
      state.clues = [];
      await saveGameState(state);
      return NextResponse.json({ success: true, message: 'Estado reiniciado' });
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
  } catch (error: any) {
    console.error('Error in admin action:', error);
    return NextResponse.json({ error: error.message || 'Error del servidor' }, { status: 500 });
  }
}
