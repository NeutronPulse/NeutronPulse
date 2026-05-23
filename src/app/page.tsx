"use client";

import { useEffect, useState, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { Memory } from "@/lib/types";
import { fetchMemories } from "@/lib/supabase";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import RichTextViewer from "@/components/RichTextViewer";
import EmptyState from "@/components/EmptyState";
import { useAuth } from "@/components/AuthGate";
import CoverScreen from "@/components/CoverScreen";
import SettingsPanel from "@/components/SettingsPanel";
import ChapterGrid from "@/components/ChapterGrid";
import ImageLightbox from "@/components/ImageLightbox";

export default function Home() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const { isAuthed, isLoading: authLoading } = useAuth();

  useEffect(() => {
    fetchMemories()
      .then(setMemories)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const allImages = useCallback(() => {
    const imgs: string[] = [];
    memories.forEach((m) => {
      const extractImages = (node: Record<string, unknown>) => {
        if (node.type === "image" && node.attrs) {
          const attrs = node.attrs as Record<string, unknown>;
          if (typeof attrs.src === "string") imgs.push(attrs.src);
        }
        if (node.content && Array.isArray(node.content)) {
          (node.content as Record<string, unknown>[]).forEach(extractImages);
        }
      };
      extractImages(m.content);
    });
    return imgs;
  }, [memories]);

  const handleContentClick = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "IMG") {
        const src = target.getAttribute("src");
        if (src) {
          const images = allImages();
          const idx = images.indexOf(src);
          setLightboxImages(images);
          setLightboxIndex(idx >= 0 ? idx : 0);
        }
      }
    },
    [allImages]
  );

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100dvh-56px)]">
        <div className="space-y-4 text-center animate-float">
          <div className="w-2 h-2 rounded-full mx-auto animate-breathe" style={{ background: "var(--c-accent)" }} />
          <p className="text-sm" style={{ color: "var(--c-ink-muted)" }}>加载回忆中...</p>
        </div>
      </div>
    );
  }

  if (memories.length === 0) {
    return (
      <>
        <CoverScreen />
        <EmptyState isAuthed={isAuthed} />
      </>
    );
  }

  return (
    <div className="relative h-[calc(100dvh-56px)]">
      <CoverScreen />

      <button
        onClick={() => setShowGrid(true)}
        className="absolute top-3 left-4 z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all border"
        style={{
          background: "var(--c-surface)",
          color: "var(--c-ink-muted)",
          borderColor: "var(--c-border)",
        }}
        aria-label="章节目录"
      >
        ▦
      </button>

      <div
        className="absolute top-3 right-4 z-10 text-xs px-2.5 py-1 rounded-full border shadow-sm backdrop-blur"
        style={{
          background: "color-mix(in srgb, var(--c-surface) 80%, transparent)",
          color: "var(--c-ink-muted)",
          borderColor: "var(--c-border)",
        }}
      >
        {activeIndex + 1} / {memories.length}
      </div>

      <Swiper
        effect="coverflow"
        grabCursor
        centeredSlides
        slidesPerView="auto"
        coverflowEffect={{ rotate: 8, stretch: 30, depth: 200, modifier: 1, slideShadows: false }}
        pagination={{ clickable: true }}
        modules={[EffectCoverflow, Pagination]}
        onSlideChange={(s: SwiperType) => setActiveIndex(s.activeIndex)}
        onSwiper={setSwiper}
        className="h-full w-full"
        style={
          {
            "--swiper-pagination-color": "#c67a3a",
            "--swiper-pagination-bullet-inactive-color": "var(--c-ink-muted)",
            "--swiper-pagination-bullet-inactive-opacity": "0.4",
            "--swiper-pagination-bullet-size": "6px",
            "--swiper-pagination-bullet-horizontal-gap": "6px",
            "--swiper-pagination-bottom": "30px",
          } as React.CSSProperties
        }
      >
        {memories.map((memory, i) => (
          <SwiperSlide key={memory.id} className="!w-[85vw] max-w-lg">
            <div
              className={`h-full flex flex-col justify-center px-2 transition-all duration-500 ${
                i === activeIndex ? "animate-float" : "opacity-40 scale-[0.92]"
              }`}
              onClick={handleContentClick}
            >
              <div
                className="rounded-2xl p-6 shadow-xl border"
                style={{
                  background: "var(--c-surface)",
                  borderColor: "var(--c-border)",
                  boxShadow: "var(--c-shadow)",
                }}
              >
                <div className="flex items-center gap-2.5 mb-4">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${i === activeIndex ? "animate-breathe" : ""}`}
                    style={{ background: "var(--c-accent)" }}
                  />
                  <time className="text-xs tracking-wide uppercase" style={{ color: "var(--c-ink-muted)" }}>
                    {format(new Date(memory.event_date), "yyyy.MM.dd")}
                  </time>
                </div>

                <h2 className="text-xl font-bold leading-snug mb-3" style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}>
                  {memory.title}
                </h2>

                <div className="w-10 h-px mb-4" style={{ background: "linear-gradient(90deg, var(--c-accent), transparent)" }} />

                <div className="max-h-[50vh] overflow-y-auto text-sm leading-relaxed" style={{ color: "var(--c-ink-light)" }}>
                  <RichTextViewer content={memory.content} />
                </div>

                <p className="text-xs mt-5 text-right" style={{ color: "var(--c-ink-muted)" }}>
                  — {memory.author_name}
                </p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {showGrid && (
        <ChapterGrid memories={memories} onSelect={(i) => { setShowGrid(false); if (swiper) swiper.slideTo(i); }} onClose={() => setShowGrid(false)} />
      )}

      {lightboxImages.length > 0 && (
        <ImageLightbox images={lightboxImages} initialIndex={lightboxIndex} onClose={() => setLightboxImages([])} />
      )}

      <SettingsPanel />
    </div>
  );
}
