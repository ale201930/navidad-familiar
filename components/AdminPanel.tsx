'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Send,
  Shuffle,
  RefreshCw,
  Phone,
  Key,
  CheckCircle2,
  Clock,
  ExternalLink,
  Save,
  AlertTriangle,
  ArrowLeft,
  Copy,
  Check,
} from 'lucide-react';
import { buildWhatsAppLink } from '@/lib/secretSanta';

interface AdminParticipant {
  id: string;
  name: string;
  phone: string;
  pin: string;
  hasEntered: boolean;
  discovered: boolean;
  lastActiveAt?: string;
}

interface AdminData {
  isDrawn: boolean;
  drawnAt: string | null;
  participants: AdminParticipant[];
  cluesCount: number;
}

interface AdminPanelProps {
  onBackToApp: () => void;
}

export default function AdminPanel({ onBackToApp }: AdminPanelProps) {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form states for phone numbers and names
  const [participantsForm, setParticipantsForm] = useState<Array<{ id: string; name: string; phone: string }>>([]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin');
      if (res.ok) {
        const json: AdminData = await res.json();
        setData(json);
        setParticipantsForm(
          json.participants.map((p) => ({
            id: p.id,
            name: p.name,
            phone: p.phone || '',
          }))
        );
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateField = (id: string, field: 'name' | 'phone', value: string) => {
    setParticipantsForm((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveParticipants = async () => {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_participants',
          participants: participantsForm,
        }),
      });
      const resJson = await res.json();
      if (res.ok) {
        setMessage({ text: 'Participantes actualizados correctamente.', type: 'success' });
        fetchAdminData();
      } else {
        setMessage({ text: resJson.error || 'Error al actualizar.', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Error de conexión con el servidor.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateDraw = async () => {
    if (data?.isDrawn) {
      const confirm = window.confirm(
        '⚠️ El sorteo ya fue generado previamente. Si generas un nuevo sorteo, se crearán nuevos PINs y nuevas asignaciones. ¿Deseas continuar?'
      );
      if (!confirm) return;
    }

    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'draw' }),
      });
      const resJson = await res.json();
      if (res.ok) {
        setMessage({
          text: '🎉 ¡Sorteo Secreto generado con ciclo único de 5! (Nadie se regala a sí mismo ni en parejas mutuas).',
          type: 'success',
        });
        fetchAdminData();
      } else {
        setMessage({ text: resJson.error || 'Error al generar sorteo.', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Error de conexión con el servidor.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReset = async () => {
    const confirm = window.confirm('¿Seguro que deseas reiniciar el juego y borrar las pistas?');
    if (!confirm) return;

    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      });
      if (res.ok) {
        setMessage({ text: 'Juego reiniciado correctamente.', type: 'success' });
        fetchAdminData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyLinkAndPin = (p: AdminParticipant) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const text = `🎄 Hola ${p.name}! Tu PIN secreto es: ${p.pin}. Entra en: ${origin}`;
    navigator.clipboard.writeText(text);
    setCopiedId(p.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading && !data) {
    return (
      <div className="w-full max-w-md mx-auto p-8 text-center text-white">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-amber-200 text-sm">Cargando panel de administración...</p>
      </div>
    );
  }

  const appOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 text-white animate-fade-in pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBackToApp}
          type="button"
          className="flex items-center gap-1.5 text-xs text-amber-200/90 hover:text-amber-100 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-xl border border-white/15 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la App</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Panel Admin</span>
        </div>
      </div>

      {/* Main Admin Card */}
      <div className="bg-[#0b2318] border-2 border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-emerald-950">
        <div className="text-center pb-4 border-b border-white/10 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-300">
            Control del Intercambio Familiar
          </h2>
          <p className="text-xs text-emerald-200/80 mt-1">
            Configura participantes, ejecuta el sorteo de 5 ciclo único y monitorea el avance en vivo.
          </p>
        </div>

        {/* Message Banner */}
        {message && (
          <div
            className={`p-3 rounded-xl text-xs mb-5 flex items-start gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-400/50 text-emerald-200'
                : 'bg-rose-950/80 border border-rose-400/50 text-rose-200'
            }`}
          >
            <div className="mt-0.5">{message.type === 'success' ? '✨' : '⚠️'}</div>
            <div className="flex-1">{message.text}</div>
          </div>
        )}

        {/* Draw Status & Action */}
        <div className="bg-[#081b12] rounded-2xl p-4 border border-emerald-700/50 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs text-white/60 uppercase font-semibold">Estado del Sorteo:</span>
              <div className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                {data?.isDrawn ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Sorteo Activo
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Pendiente por sortear
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-white/60 uppercase font-semibold">Pistas en muro:</span>
              <div className="text-lg font-bold text-amber-300">{data?.cluesCount || 0}</div>
            </div>
          </div>

          <button
            onClick={handleGenerateDraw}
            disabled={actionLoading}
            type="button"
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-emerald-950 shadow-lg shadow-amber-950/50 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <Shuffle className="w-4 h-4" />
            <span>{data?.isDrawn ? 'Volver a Generar Sorteo Secreto' : 'Generar Sorteo Secreto 🎲'}</span>
          </button>
          <p className="text-[11px] text-emerald-300/70 text-center mt-2">
            Garantiza matemáticamente ciclo único de 5: sin auto-regalos ni parejas mutuas A↔B.
          </p>
        </div>

        {/* Live Progress Monitoring (WITHOUT revealing secret pairs) */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-amber-200 uppercase tracking-wider">
              Avance en Tiempo Real (Sin spoilers)
            </h3>
            <span className="text-[11px] text-emerald-300/70">
              {data?.participants.filter((p) => p.discovered).length} de 5 listos
            </span>
          </div>

          <div className="space-y-3">
            {data?.participants.map((p) => {
              const formItem = participantsForm.find((item) => item.id === p.id);
              const waLink = buildWhatsAppLink(
                {
                  id: p.id,
                  name: p.name,
                  phone: formItem?.phone || p.phone,
                  pin: p.pin,
                  targetId: null,
                  hasEntered: p.hasEntered,
                  discovered: p.discovered,
                },
                appOrigin
              );

              return (
                <div
                  key={p.id}
                  className="rounded-2xl bg-[#0e2c1f] border border-emerald-700/40 p-3.5 space-y-3"
                >
                  {/* Name and Progress Badges */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-base text-white">{p.name}</span>
                      <div className="text-[11px] text-emerald-300/70 flex items-center gap-2 mt-0.5">
                        <span>PIN: <strong className="font-mono text-amber-300 text-xs">{p.pin}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {p.hasEntered ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Entró ✓
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-white/40 border border-white/10">
                          No ha entrado
                        </span>
                      )}

                      {p.discovered ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/40 font-semibold">
                          Descubrió 🎁
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-white/40 border border-white/10">
                          Sopa pendiente
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-emerald-400/60">
                        <Phone className="w-3.5 h-3.5" />
                      </div>
                      <input
                        type="tel"
                        value={formItem?.phone || ''}
                        onChange={(e) => handleUpdateField(p.id, 'phone', e.target.value)}
                        placeholder="Ej: +58 412 1234567"
                        className="w-full bg-[#081d14] border border-emerald-700/50 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* WhatsApp Fast Share Button */}
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1.5 shadow transition-colors cursor-pointer"
                      title="Abrir chat de WhatsApp con mensaje personalizado y PIN"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Copy quick button */}
                    <button
                      onClick={() => handleCopyLinkAndPin(p)}
                      type="button"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white cursor-pointer"
                      title="Copiar mensaje al portapapeles"
                    >
                      {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleSaveParticipants}
              disabled={actionLoading}
              type="button"
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 border border-emerald-600 cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Teléfonos</span>
            </button>
            <button
              onClick={fetchAdminData}
              type="button"
              className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refrescar</span>
            </button>
          </div>
        </div>

        {/* Danger Zone: Reset Game */}
        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-xs">
          <span className="text-white/50">¿Necesitas reiniciar todo?</span>
          <button
            onClick={handleReset}
            disabled={actionLoading}
            type="button"
            className="text-rose-400 hover:text-rose-300 underline cursor-pointer"
          >
            Reiniciar estado del juego
          </button>
        </div>
      </div>
    </div>
  );
}
