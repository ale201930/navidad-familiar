'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SnowEffect from '@/components/SnowEffect';
import WelcomeLetter from '@/components/WelcomeLetter';
import PlayerSelector from '@/components/PlayerSelector';
import WordSearch from '@/components/WordSearch';
import ClueBoard from '@/components/ClueBoard';
import AdminPanel from '@/components/AdminPanel';
import AudioPlayer from '@/components/AudioPlayer';
import { PublicGameState, UserPreferences } from '@/lib/types';
import { Settings } from 'lucide-react';

interface CurrentUserSession {
  id: string;
  pin: string;
  name: string;
  discovered: boolean;
  targetName: string | null;
  targetId: string | null;
  preferences?: UserPreferences;
  targetPreferences?: UserPreferences | null;
}

function MainGame() {
  const searchParams = useSearchParams();
  const isAdminParam = searchParams.get('admin') === 'true';

  const [isAdminView, setIsAdminView] = useState(isAdminParam);
  const [currentView, setCurrentView] = useState<'letter' | 'select' | 'wordsearch' | 'board'>('letter');
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUserSession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  // Fetch public game state
  const fetchGameState = async () => {
    try {
      const res = await fetch('/api/game');
      if (res.ok) {
        const data: PublicGameState = await res.json();
        setGameState(data);
      }
    } catch (err) {
      console.error('Error fetching game state:', err);
    }
  };

  useEffect(() => {
    fetchGameState();
  }, []);

  // Check stored session in localStorage
  useEffect(() => {
    const checkStoredSession = async () => {
      try {
        const saved = localStorage.getItem('navidad_family_session');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.id && parsed.pin) {
            const res = await fetch('/api/auth/verify-pin', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: parsed.id, pin: parsed.pin }),
            });

            if (res.ok) {
              const data = await res.json();
              const userSession: CurrentUserSession = {
                id: data.participant.id,
                pin: parsed.pin,
                name: data.participant.name,
                discovered: data.participant.discovered,
                targetName: data.participant.targetName,
                targetId: data.participant.targetId,
                preferences: data.participant.preferences || {},
                targetPreferences: data.participant.targetPreferences || null,
              };

              setCurrentUser(userSession);

              if (data.participant.discovered) {
                setCurrentView('board');
              } else {
                setCurrentView('wordsearch');
              }
            } else {
              localStorage.removeItem('navidad_family_session');
            }
          }
        }
      } catch (err) {
        console.error('Session restore error:', err);
      } finally {
        setIsLoadingSession(false);
      }
    };

    checkStoredSession();
  }, []);

  useEffect(() => {
    if (isAdminParam) {
      setIsAdminView(true);
    }
  }, [isAdminParam]);

  const handleSelectSuccess = (user: {
    id: string;
    name: string;
    discovered: boolean;
    targetName: string | null;
    targetId: string | null;
    preferences?: UserPreferences;
    targetPreferences?: UserPreferences | null;
  }) => {
    const saved = localStorage.getItem('navidad_family_session');
    let pin = '';
    if (saved) {
      try {
        pin = JSON.parse(saved).pin || '';
      } catch {}
    }

    const session: CurrentUserSession = {
      ...user,
      pin,
    };
    setCurrentUser(session);

    if (user.discovered) {
      setCurrentView('board');
    } else {
      setCurrentView('wordsearch');
    }
  };

  const handleWordSearchSuccess = (targetName: string) => {
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        discovered: true,
        targetName,
      });
    }
    setCurrentView('board');
  };

  const handleChangeUser = () => {
    localStorage.removeItem('navidad_family_session');
    setCurrentUser(null);
    setCurrentView('select');
    fetchGameState();
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#06140d] via-[#091f15] to-[#040e09] text-[#f7f5ee] flex flex-col justify-between overflow-x-hidden">
      {/* Snowfall Canvas Effect */}
      <SnowEffect />

      {/* Top Navbar / Floating Header */}
      <header className="relative z-20 w-full px-4 py-3 flex items-center justify-between border-b border-amber-500/15 bg-[#06140d]/70 backdrop-blur-md">
        <button
          onClick={() => {
            if (currentUser) {
              if (currentUser.discovered) setCurrentView('board');
              else setCurrentView('wordsearch');
            } else {
              setCurrentView('letter');
            }
          }}
          type="button"
          className="flex items-center gap-2 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-amber-200 text-emerald-950 flex items-center justify-center font-bold text-sm shadow">
            🎄
          </div>
          <div>
            <div className="text-xs font-serif font-bold text-amber-200 tracking-wide">
              Navidad Familiar 2026
            </div>
            <div className="text-[10px] text-emerald-300/70">Zoraida, Alexander, Adrian, AdrianJ, Ismer</div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {/* Christmas Chime Music Player */}
          <AudioPlayer />

          {/* Admin toggle icon button */}
          <button
            onClick={() => setIsAdminView(!isAdminView)}
            type="button"
            className={`p-2 rounded-xl text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
              isAdminView
                ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold'
                : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10'
            }`}
            title="Panel de Configuración Admin"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-20 flex-1 flex flex-col justify-center py-2">
        {isAdminView ? (
          <AdminPanel onBackToApp={() => setIsAdminView(false)} />
        ) : (
          <>
            {currentView === 'letter' && (
              <WelcomeLetter onEnter={() => setCurrentView('select')} />
            )}

            {currentView === 'select' && (
              <PlayerSelector
                participants={gameState?.participants || []}
                onSelectSuccess={handleSelectSuccess}
                onBackToLetter={() => setCurrentView('letter')}
              />
            )}

            {currentView === 'wordsearch' && currentUser && (
              <WordSearch
                currentUser={currentUser}
                onSuccess={handleWordSearchSuccess}
                onChangeUser={handleChangeUser}
              />
            )}

            {currentView === 'board' && currentUser && (
              <ClueBoard currentUser={currentUser} onChangeUser={handleChangeUser} />
            )}
          </>
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-20 py-3 text-center text-[11px] text-emerald-400/50 border-t border-white/5 bg-black/20">
        <span>Hecho con amor para nuestra familia • Navidad 2026 ❤️</span>
      </footer>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07130e] flex items-center justify-center text-white">
          <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <MainGame />
    </Suspense>
  );
}
