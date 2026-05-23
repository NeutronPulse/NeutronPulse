"use client";

import { useState, useRef, useEffect } from "react";

interface MusicPlayerProps {
  src: string;
}

export default function MusicPlayer({ src }: MusicPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [activated, setActivated] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(src);
    audioRef.current.loop = true;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [src]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (!activated) {
      // First user gesture
      audioRef.current.play().then(() => {
        setPlaying(true);
        setActivated(true);
      }).catch(() => {});
    } else if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  return (
    <button
      onClick={toggle}
      className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all border"
      style={{
        background: playing ? "var(--c-accent)" : "transparent",
        color: playing ? "#fff" : "var(--c-ink-muted)",
        borderColor: playing ? "var(--c-accent)" : "var(--c-border)",
      }}
      aria-label={playing ? "暂停音乐" : "播放音乐"}
    >
      {!activated ? "♪" : playing ? "⏸" : "▶"}
    </button>
  );
}
