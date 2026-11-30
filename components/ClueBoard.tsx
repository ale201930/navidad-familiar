'use client';

import React, { useState, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  PlusCircle,
  Coins,
  Gift,
  Sparkles,
  Send,
  X,
  Clock,
  Heart,
  Smile,
  Edit3,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PublicClue, ClueCategory, UserPreferences } from '@/lib/types';

interface ClueBoardProps {
  currentUser: {
    id: string;
    pin: string;
    name: string;
    targetName: string | null;
    preferences?: UserPreferences;
    targetPreferences?: UserPreferences | null;
  };
  onChangeUser: () => void;
}

const CATEGORY_MAP: Record<ClueCategory, { label: string; tagClass: string; icon: string }> = {
  wish: {
    label: 'Para quien me regala / Qué me gustaría',
    tagClass: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
    icon: '🎁',
  },
  mystery: {
    label: 'Pista de misterio para mi asignado',
    tagClass: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/40',
    icon: '🕵️',
  },
  diversion: {
    label: 'Despiste divertido',
    tagClass: 'bg-purple-400/20 text-purple-200 border-purple-400/40',
    icon: '🎭',
  },
};

const REACTION_EMOJIS = ['❤️', '😂', '🔥', '🎁', '🕵️'];

function formatRelativeTime(dateStr: string): string {
  try {
    const now = new Date();
    const date = new Date(dateStr);
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return 'hace un momento';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `hace ${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `hace ${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    return `hace ${diffDays} d`;
  } catch {
    return 'reciente';
  }
}

export default function ClueBoard({ currentUser, onChangeUser }: ClueBoardProps) {
  const [clues, setClues] = useState<PublicClue[]>([]);
  const [filter, setFilter] = useState<'all' | ClueCategory>('all');
  const [isSecretVisible, setIsSecretVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrefModalOpen, setIsPrefModalOpen] = useState(false);
  const [isTargetPrefExpanded, setIsTargetPrefExpanded] = useState(false);

  // Preference forms
  const [myPreferences, setMyPreferences] = useState<UserPreferences>(currentUser.preferences || {});
  const [targetPreferences, setTargetPreferences] = useState<UserPreferences | null>(currentUser.targetPreferences || null);
  const [isSavingPref, setIsSavingPref] = useState(false);
  const [prefSaveSuccess, setPrefSaveSuccess] = useState(false);

  // Clue form
  const [category, setCategory] = useState<ClueCategory>('wish');
  const [clueText, setClueText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  // Fetch clues
  const fetchClues = async () => {
    try {
      const res = await fetch('/api/clues');
      if (res.ok) {
        const data = await res.json();
        setClues(data);
      }
    } catch (err) {
      console.error('Error fetching clues:', err);
    }
  };

  useEffect(() => {
    fetchClues();
    const timer = setInterval(fetchClues, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePostClue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clueText.trim()) return;

    setIsSubmitting(true);
    setPostError(null);

    try {
      const res = await fetch('/api/clues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentUser.id,
          pin: currentUser.pin,
          category,
          text: clueText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPostError(data.error || 'No se pudo publicar la pista.');
        setIsSubmitting(false);
        return;
      }

      setClues((prev) => [data.clue, ...prev]);
      setClueText('');
      setIsModalOpen(false);
    } catch {
      setPostError('Error de red al publicar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReact = async (clueId: string, emoji: string) => {
    // Optimistic UI update
    setClues((prev) =>
      prev.map((c) => {
        if (c.id === clueId) {
          const reactions = { ...(c.reactions || {}) };
          reactions[emoji] = (reactions[emoji] || 0) + 1;
          return { ...c, reactions };
        }
        return c;
      })
    );

    try {
      await fetch('/api/clues/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clueId, emoji }),
      });
    } catch (err) {
      console.error('Error in reaction:', err);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPref(true);

    try {
      const res = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentUser.id,
          pin: currentUser.pin,
          preferences: myPreferences,
        }),
      });

      if (res.ok) {
        setPrefSaveSuccess(true);
        setTimeout(() => {
          setPrefSaveSuccess(false);
          setIsPrefModalOpen(false);
        }, 1200);
      }
    } catch (err) {
      console.error('Error saving preferences:', err);
    } finally {
      setIsSavingPref(false);
    }
  };

  const filteredClues = filter === 'all' ? clues : clues.filter((c) => c.category === filter);

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 animate-fade-in text-white pb-20">
      {/* User Session Bar */}
      <div className="flex items-center justify-between mb-4 bg-emerald-950/70 border border-emerald-700/40 rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎄</span>
          <div>
            <div className="text-[10px] text-emerald-300/80 uppercase tracking-wider font-semibold">
              Sesión activa
            </div>
            <div className="text-sm font-bold text-amber-200">{currentUser.name}</div>
          </div>
        </div>
        <button
          onClick={onChangeUser}
          className="text-xs text-white/70 hover:text-white px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer"
        >
          Cambiar de jugador
        </button>
      </div>

      {/* Private Secret Target Header (Collapsible with Eye) */}
      <div className="bg-gradient-to-br from-[#123625] to-[#0b2116] border-2 border-amber-400/40 rounded-3xl p-4 shadow-xl shadow-emerald-950/80 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-200/90">
              Tu Amigo Secreto Asignado
            </span>
          </div>
          <button
            onClick={() => setIsSecretVisible(!isSecretVisible)}
            type="button"
            className="flex items-center gap-1.5 text-xs text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 px-2.5 py-1 rounded-full border border-amber-400/30 cursor-pointer transition-colors"
          >
            {isSecretVisible ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Ocultar</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Ver nombre</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-2.5 py-2.5 px-3 rounded-2xl bg-black/40 border border-white/5 text-center">
          {isSecretVisible ? (
            <span className="text-xl sm:text-2xl font-bold font-serif text-amber-300 tracking-wider animate-fade-in">
              {currentUser.targetName || 'Sorteo pendiente'}
            </span>
          ) : (
            <span className="text-xl sm:text-2xl font-mono text-emerald-400/60 tracking-widest">
              ••••••••••
            </span>
          )}
        </div>

        {/* Gift Rules Reminder Badges */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-emerald-800/40 text-[11px]">
          <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-500/20 rounded-xl p-2">
            <div className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold text-xs">
              $1
            </div>
            <div>
              <span className="font-bold text-amber-200 block">Simbólico</span>
              <span className="text-amber-100/70 text-[10px]">Creativo o chiquito</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-rose-950/40 border border-rose-500/20 rounded-xl p-2">
            <div className="w-6 h-6 rounded-lg bg-[#851e2b] text-white flex items-center justify-center font-bold text-xs">
              $10
            </div>
            <div>
              <span className="font-bold text-rose-200 block">Principal</span>
              <span className="text-rose-100/70 text-[10px]">El detalle especial</span>
            </div>
          </div>
        </div>

        {/* Target Preferences / Clues from assigned friend */}
        {targetPreferences && (
          <div className="mt-3 pt-3 border-t border-emerald-800/40">
            <button
              onClick={() => setIsTargetPrefExpanded(!isTargetPrefExpanded)}
              type="button"
              className="w-full flex items-center justify-between text-xs text-amber-300/90 hover:text-amber-200 font-semibold cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-amber-400" />
                <span>¿Qué le gusta a {currentUser.targetName || 'tu amigo'}?</span>
              </span>
              {isTargetPrefExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {isTargetPrefExpanded && (
              <div className="mt-2 p-3 bg-black/30 rounded-xl border border-amber-400/20 space-y-2 text-xs text-emerald-100/90 animate-fade-in">
                {targetPreferences.snack && (
                  <div>
                    <span className="text-amber-300 font-semibold block text-[11px]">🍬 Dulce o snack favorito:</span>
                    <span>{targetPreferences.snack}</span>
                  </div>
                )}
                {targetPreferences.colorOrSize && (
                  <div>
                    <span className="text-amber-300 font-semibold block text-[11px]">🎨 Color o talla:</span>
                    <span>{targetPreferences.colorOrSize}</span>
                  </div>
                )}
                {targetPreferences.smileWish && (
                  <div>
                    <span className="text-amber-300 font-semibold block text-[11px]">❤️ Algo que le saca una sonrisa:</span>
                    <span>{targetPreferences.smileWish}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons: Dejar una pista, Editar mis gustos & Actualizar */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={() => setIsModalOpen(true)}
          type="button"
          className="py-3 px-3 rounded-2xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 shadow-lg shadow-amber-950/50 flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>✍️ Dejar una pista</span>
        </button>

        <button
          onClick={() => setIsPrefModalOpen(true)}
          type="button"
          className="py-3 px-3 rounded-2xl font-semibold text-xs sm:text-sm bg-emerald-900/80 hover:bg-emerald-800 border border-amber-500/30 text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
        >
          <Edit3 className="w-4 h-4" />
          <span>Mis gustos</span>
        </button>
      </div>

      {/* Clue Category Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
            filter === 'all'
              ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold'
              : 'bg-emerald-950/50 text-white/70 border-white/10 hover:text-white'
          }`}
        >
          Todas ({clues.length})
        </button>
        <button
          onClick={() => setFilter('wish')}
          className={`px-3 py-1.5 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
            filter === 'wish'
              ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold'
              : 'bg-emerald-950/50 text-white/70 border-white/10 hover:text-white'
          }`}
        >
          🎁 Deseos
        </button>
        <button
          onClick={() => setFilter('mystery')}
          className={`px-3 py-1.5 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
            filter === 'mystery'
              ? 'bg-cyan-400 text-emerald-950 border-cyan-300 font-bold'
              : 'bg-emerald-950/50 text-white/70 border-white/10 hover:text-white'
          }`}
        >
          🕵️ Misterio
        </button>
        <button
          onClick={() => setFilter('diversion')}
          className={`px-3 py-1.5 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
            filter === 'diversion'
              ? 'bg-purple-400 text-emerald-950 border-purple-300 font-bold'
              : 'bg-emerald-950/50 text-white/70 border-white/10 hover:text-white'
          }`}
        >
          🎭 Despiste
        </button>
      </div>

      {/* Feed of Anonymous Clues with Emoji Reactions */}
      <div className="space-y-3">
        {filteredClues.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-emerald-950/30 border border-emerald-800/30">
            <span className="text-4xl block mb-2">🕯️</span>
            <h4 className="text-base font-bold text-amber-200">El muro está en silencio...</h4>
            <p className="text-xs text-emerald-200/70 mt-1 max-w-xs mx-auto">
              Aún nadie ha publicado pistas en esta categoría. ¡Aprovecha y sé el primero en dejar un misterio!
            </p>
          </div>
        ) : (
          filteredClues.map((clue) => {
            const catInfo = CATEGORY_MAP[clue.category] || CATEGORY_MAP.wish;

            return (
              <div
                key={clue.id}
                className="rounded-3xl bg-[#0d261b] border border-amber-500/20 p-4 shadow-lg shadow-black/30 hover:border-amber-400/40 transition-colors"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${catInfo.tagClass}`}
                  >
                    <span>{catInfo.icon}</span>
                    <span>{catInfo.label}</span>
                  </span>

                  <div className="flex items-center gap-1 text-[10px] text-white/50">
                    <Clock className="w-3 h-3" />
                    <span>{formatRelativeTime(clue.createdAt)}</span>
                  </div>
                </div>

                {/* Message */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 flex-shrink-0 flex items-center justify-center text-xl shadow-inner">
                    {clue.icon || '🎅'}
                  </div>
                  <div className="text-sm text-emerald-100/95 leading-relaxed break-words flex-1 pt-0.5">
                    {clue.text}
                  </div>
                </div>

                {/* Interactive Emoji Reaction Bar */}
                <div className="mt-3 pt-2.5 border-t border-emerald-800/30 flex items-center gap-1.5 flex-wrap">
                  {REACTION_EMOJIS.map((emoji) => {
                    const count = (clue.reactions && clue.reactions[emoji]) || 0;
                    return (
                      <button
                        key={emoji}
                        onClick={() => handleReact(clue.id, emoji)}
                        type="button"
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs transition-all active:scale-90 cursor-pointer ${
                          count > 0
                            ? 'bg-amber-400/15 border border-amber-400/30 text-amber-200'
                            : 'bg-white/5 hover:bg-white/10 border border-white/5 text-white/60'
                        }`}
                      >
                        <span>{emoji}</span>
                        {count > 0 && <span className="font-mono text-[10px]">{count}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal: Write Clue */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#0c2318] border border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl text-white">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✍️</span>
                <h3 className="text-lg font-bold text-amber-200">Dejar una pista anónima</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-emerald-200/80 mb-4">
              Tu nombre NO aparecerá en el muro. Se mostrará con un ícono festivo aleatorio para mantener el misterio entre nosotros.
            </p>

            <form onSubmit={handlePostClue} className="space-y-4">
              {/* Category Selector */}
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-2">
                  Selecciona la intención de tu pista:
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'wish', label: '🎁 Pista para quien me regala / Qué me gustaría', desc: 'Indica gustos, tallas o antojos' },
                    { id: 'mystery', label: '🕵️ Pista de misterio para mi asignado', desc: 'Déjale saber algo que solo él/ella entenderá' },
                    { id: 'diversion', label: '🎭 Despiste divertido', desc: 'Hazlos dudar o bromea sanamente' },
                  ].map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-start gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                        category === item.id
                          ? 'bg-amber-400/20 border-amber-400 text-white'
                          : 'bg-emerald-950/40 border-emerald-800/60 text-white/70 hover:bg-emerald-900/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={item.id}
                        checked={category === item.id}
                        onChange={() => setCategory(item.id as ClueCategory)}
                        className="mt-1 text-amber-400 focus:ring-0"
                      />
                      <div className="text-xs">
                        <span className="font-semibold block">{item.label}</span>
                        <span className="text-[10px] text-emerald-300/60">{item.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Text Area */}
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  Escribe tu pista:
                </label>
                <textarea
                  value={clueText}
                  onChange={(e) => setClueText(e.target.value)}
                  maxLength={400}
                  rows={4}
                  placeholder="Ej: 'A quien me regale: me encantan los chocolates con leche...' o 'A mi asignado: prepárate porque te conozco bien...'"
                  className="w-full bg-[#071911] border border-emerald-700/60 rounded-xl p-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400 resize-none"
                />
                <div className="text-right text-[10px] text-white/50 mt-1">
                  {clueText.length} / 400 caracteres
                </div>
              </div>

              {postError && (
                <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg p-2 text-center">
                  {postError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !clueText.trim()}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-transform"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Publicando...' : 'Publicar Pista Anónima'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit My Preferences */}
      {isPrefModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#0c2318] border border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl text-white">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎁</span>
                <h3 className="text-lg font-bold text-amber-200">Mis Gustos y Deseos</h3>
              </div>
              <button
                onClick={() => setIsPrefModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-emerald-200/80 mb-4">
              Completa estas 3 pistas para que la persona a la que le tocó tu nombre tenga ideas certeras:
            </p>

            <form onSubmit={handleSavePreferences} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  1. Mi dulce, snack o comida favorita:
                </label>
                <input
                  type="text"
                  value={myPreferences.snack || ''}
                  onChange={(e) => setMyPreferences({ ...myPreferences, snack: e.target.value })}
                  placeholder="Ej: Chocolate blanco, galletas, frutos secos..."
                  className="w-full bg-[#071911] border border-emerald-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  2. Mi color o talla favorita:
                </label>
                <input
                  type="text"
                  value={myPreferences.colorOrSize || ''}
                  onChange={(e) => setMyPreferences({ ...myPreferences, colorOrSize: e.target.value })}
                  placeholder="Ej: Color azul rey, talla M..."
                  className="w-full bg-[#071911] border border-emerald-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  3. Algo que me sacaría una sonrisa:
                </label>
                <input
                  type="text"
                  value={myPreferences.smileWish || ''}
                  onChange={(e) => setMyPreferences({ ...myPreferences, smileWish: e.target.value })}
                  placeholder="Ej: Una taza bonita, algo chistoso de $1..."
                  className="w-full bg-[#071911] border border-emerald-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400"
                />
              </div>

              {prefSaveSuccess && (
                <div className="p-2 text-xs text-emerald-200 bg-emerald-950 border border-emerald-500/40 rounded-xl text-center flex items-center justify-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>¡Gustos guardados correctamente!</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingPref}
                className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 hover:from-amber-300 hover:to-amber-400 flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-transform"
              >
                <span>{isSavingPref ? 'Guardando...' : 'Guardar mis gustos'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
