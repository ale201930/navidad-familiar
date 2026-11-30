'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.7;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.error('Audio play error:', err);
        });
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      {/* Real MP3 track of Feliz Navidad / I Wanna Wish You A Merry Christmas */}
      <audio
        ref={audioRef}
        src="/audio/feliz-navidad.mp3"
        preload="auto"
        loop
      />

      <button
        onClick={toggleMusic}
        type="button"
        className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 border transition-all cursor-pointer shadow-md ${
          isPlaying
            ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold shadow-amber-400/40 animate-pulse'
            : 'bg-white/10 hover:bg-white/20 text-amber-200 border-amber-400/40 hover:border-amber-300'
        }`}
        title={isPlaying ? 'Pausar música' : 'Reproducir canción: I Wanna Wish You a Merry Christmas'}
      >
        {isPlaying ? (
          <>
            <Volume2 className="w-4 h-4 animate-bounce text-emerald-950" />
            <span className="font-semibold text-[11px]">I Wanna Wish You a Merry Christmas 🎶</span>
          </>
        ) : (
          <>
            <Music className="w-4 h-4 text-amber-300" />
            <span className="text-[11px] font-semibold">I Wanna Wish You a Merry Christmas 🎵</span>
          </>
        )}
      </button>
    </div>
  );
}
