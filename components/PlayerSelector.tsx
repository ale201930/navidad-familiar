'use client';

import React, { useState } from 'react';
import { Lock, Sparkles, X, Delete, CheckCircle2 } from 'lucide-react';
import { PublicParticipant } from '@/lib/types';

interface PlayerSelectorProps {
  participants: PublicParticipant[];
  onSelectSuccess: (user: {
    id: string;
    name: string;
    discovered: boolean;
    targetName: string | null;
    targetId: string | null;
    preferences?: any;
    targetPreferences?: any;
  }) => void;
  onBackToLetter?: () => void;
}

const AVATAR_MAP: Record<string, { icon: string; bg: string; border: string }> = {
  zoraida: { icon: '🌸', bg: 'from-rose-950/80 to-emerald-950/90', border: 'border-rose-400/40' },
  alexander: { icon: '👑', bg: 'from-amber-950/80 to-emerald-950/90', border: 'border-amber-400/40' },
  adrian: { icon: '🎮', bg: 'from-blue-950/80 to-emerald-950/90', border: 'border-cyan-400/40' },
  adrianj: { icon: '✨', bg: 'from-purple-950/80 to-emerald-950/90', border: 'border-pink-400/40' },
  ismer: { icon: '🎁', bg: 'from-emerald-900/80 to-emerald-950/90', border: 'border-emerald-400/40' },
};

export default function PlayerSelector({
  participants,
  onSelectSuccess,
  onBackToLetter,
}: PlayerSelectorProps) {
  const [selectedParticipant, setSelectedParticipant] = useState<PublicParticipant | null>(null);
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleOpenPinModal = (p: PublicParticipant) => {
    setSelectedParticipant(p);
    setPin('');
    setError(null);
  };

  const handleCloseModal = () => {
    setSelectedParticipant(null);
    setPin('');
    setError(null);
  };

  const handleKeypadPress = (val: string) => {
    if (isVerifying) return;
    setError(null);
    if (pin.length < 4) {
      const nextPin = pin + val;
      setPin(nextPin);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (isVerifying) return;
    setPin((prev) => prev.slice(0, -1));
    setError(null);
  };

  const verifyPin = async (fullPin: string) => {
    if (!selectedParticipant) return;
    setIsVerifying(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedParticipant.id,
          pin: fullPin,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
        setError(data.error || 'PIN incorrecto. Revisa tu WhatsApp.');
        setPin('');
        setIsVerifying(false);
        return;
      }

      // Success: Save in local storage
      localStorage.setItem(
        'navidad_family_session',
        JSON.stringify({
          id: data.participant.id,
          pin: fullPin,
          name: data.participant.name,
        })
      );

      onSelectSuccess(data.participant);
    } catch (err) {
      setError('Error al conectar con el servidor.');
      setIsVerifying(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-6">
        <span className="inline-block text-3xl mb-1 animate-bounce">🎅</span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-200">
          ¿Quién eres tú?
        </h2>
        <p className="text-xs sm:text-sm text-emerald-200/80 mt-1">
          Toca tu nombre e ingresa tu PIN secreto de 4 dígitos
        </p>
      </div>

      {/* 5 Big Cards */}
      <div className="space-y-3.5">
        {participants.map((p) => {
          const avatar = AVATAR_MAP[p.id.toLowerCase()] || {
            icon: '👤',
            bg: 'from-emerald-900 to-emerald-950',
            border: 'border-emerald-500/30',
          };

          return (
            <button
              key={p.id}
              onClick={() => handleOpenPinModal(p)}
              type="button"
              className={`w-full p-4 rounded-2xl bg-gradient-to-r ${avatar.bg} border ${avatar.border} shadow-lg shadow-black/40 flex items-center justify-between text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer group`}
            >
              <div className="flex items-center gap-4">
                <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-2xl shadow-inner group-hover:rotate-6 transition-transform">
                  {avatar.icon}
                </div>
                <div>
                  <div className="text-lg font-bold text-white group-hover:text-amber-200 transition-colors">
                    {p.name}
                  </div>
                  <div className="text-xs text-emerald-200/70 flex items-center gap-1.5 mt-0.5">
                    {p.discovered ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Amigo descubierto
                      </span>
                    ) : p.hasEntered ? (
                      <span className="text-amber-300/90 font-medium">
                        ⏳ En juego
                      </span>
                    ) : (
                      <span className="text-white/60">Toca para ingresar con tu PIN</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/50 group-hover:text-amber-300 group-hover:bg-amber-400/20 transition-all">
                <Lock className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {onBackToLetter && (
        <div className="text-center mt-6">
          <button
            onClick={onBackToLetter}
            type="button"
            className="text-xs text-amber-200/60 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
          >
            ← Volver a leer la carta de bienvenida
          </button>
        </div>
      )}

      {/* Tactile Keypad PIN Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div
            className={`w-full max-w-sm bg-[#0c2218] border border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl shadow-emerald-950 text-white ${
              isShaking ? 'animate-bounce' : ''
            }`}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                  Acceso Privado
                </span>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>{AVATAR_MAP[selectedParticipant.id.toLowerCase()]?.icon || '🎁'}</span>
                  <span>{selectedParticipant.name}</span>
                </h3>
              </div>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-emerald-200/80 mb-5">
              Ingresa el código numérico de 4 dígitos enviado a tu WhatsApp.
            </p>

            {/* PIN Dots Display */}
            <div className="flex justify-center items-center gap-4 mb-4">
              {[0, 1, 2, 3].map((index) => {
                const filled = pin.length > index;
                return (
                  <div
                    key={index}
                    className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-mono font-bold transition-all ${
                      filled
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-md shadow-amber-400/20 scale-105'
                        : 'border-emerald-800/80 bg-emerald-950/50 text-white/20'
                    }`}
                  >
                    {filled ? '•' : ''}
                  </div>
                );
              })}
            </div>

            {/* Error Message */}
            {error && (
              <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg p-2 text-center mb-4">
                {error}
              </div>
            )}

            {isVerifying && (
              <div className="text-xs text-amber-300 text-center mb-4 animate-pulse">
                Verificando PIN secreto...
              </div>
            )}

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto mt-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeypadPress(digit)}
                  className="h-14 rounded-2xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-700/40 text-xl font-bold text-white shadow active:scale-95 transition-transform cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <div className="h-14 flex items-center justify-center">
                {/* empty space */}
              </div>
              <button
                type="button"
                onClick={() => handleKeypadPress('0')}
                className="h-14 rounded-2xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-700/40 text-xl font-bold text-white shadow active:scale-95 transition-transform cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-14 rounded-2xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800/40 flex items-center justify-center text-rose-200 active:scale-95 transition-transform cursor-pointer"
              >
                <Delete className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
