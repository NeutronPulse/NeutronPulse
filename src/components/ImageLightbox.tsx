"use client";

import { useEffect, useState, useCallback } from "react";

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  onClose: () => void;
}

export default function ImageLightbox({ images, initialIndex, onClose }: ImageLightboxProps) {
  const [current, setCurrent] = useState(initialIndex);
  const [startX, setStartX] = useState(0);
  const [deltaX, setDeltaX] = useState(0);

  const goTo = useCallback((i: number) => {
    if (i < 0) return;
    if (i >= images.length) return;
    setCurrent(i);
  }, [images.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goTo(current - 1);
      if (e.key === "ArrowRight") goTo(current + 1);
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [current, goTo, onClose]);

  const onTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setDeltaX(e.touches[0].clientX - startX);
  };

  const onTouchEnd = () => {
    if (Math.abs(deltaX) > 50) {
      goTo(deltaX > 0 ? current - 1 : current + 1);
    }
    setDeltaX(0);
    setStartX(0);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.92)", animation: "lbFadeIn 0.2s ease-out" }}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Image */}
      <div
        className="max-w-[95vw] max-h-[85vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
        style={{ transform: `translateX(${deltaX}px)`, transition: deltaX ? "none" : "transform 0.3s ease" }}
      >
        <img
          src={images[current]}
          alt=""
          className="max-w-full max-h-[85vh] object-contain rounded-lg select-none"
          draggable={false}
        />
      </div>

      {/* Counter */}
      <div className="absolute top-4 right-4 text-white/60 text-xs bg-white/10 px-2.5 py-1 rounded-full backdrop-blur">
        {current + 1} / {images.length}
      </div>

      {/* Close */}
      <button
        className="absolute top-4 left-4 text-white/60 text-2xl w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
        onClick={onClose}
      >
        ×
      </button>

      {/* Arrows */}
      {current > 0 && (
        <button
          className="absolute left-2 text-white/40 text-3xl w-12 h-12 flex items-center justify-center"
          onClick={(e) => { e.stopPropagation(); goTo(current - 1); }}
        >
          ‹
        </button>
      )}
      {current < images.length - 1 && (
        <button
          className="absolute right-2 text-white/40 text-3xl w-12 h-12 flex items-center justify-center"
          onClick={(e) => { e.stopPropagation(); goTo(current + 1); }}
        >
          ›
        </button>
      )}
    </div>
  );
}
