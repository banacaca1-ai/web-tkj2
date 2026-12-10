'use client';

import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';

export default function AudioPlayer({ audioUrl, isActive }: { audioUrl: string; isActive: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!audioUrl || !isActive) return;

    const handleFirstInteraction = () => {
      if (audioRef.current && !isPlaying) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
      window.removeEventListener('scroll', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
    };

    window.addEventListener('scroll', handleFirstInteraction);
    window.addEventListener('click', handleFirstInteraction);

    return () => {
      window.removeEventListener('scroll', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
    };
  }, [audioUrl, isActive, isPlaying]);

  if (!audioUrl || !isActive) return null;

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 liquid-glass rounded-full px-4 py-2.5 flex items-center gap-3">
      <audio ref={audioRef} src={audioUrl} loop />
      <button
        onClick={togglePlay}
        className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
        aria-label="Toggle Musik Latar"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <div className="text-xs pr-2">
        <p className="font-semibold text-white">Backsound Kelas</p>
        <p className="text-white/70">{isPlaying ? 'Sedang diputar...' : 'Klik untuk memutar'}</p>
      </div>
      {isPlaying ? <Volume2 className="w-4 h-4 text-purple-300 animate-pulse" /> : <VolumeX className="w-4 h-4 text-white/50" />}
    </div>
  );
}
