"use client";

import { useSettings, THEMES, FONTS, THEME_LABELS, FONT_LABELS, Theme, FontFamily } from "@/lib/settings";

const THEME_COLORS: Record<Theme, string> = {
  warm: "#c67a3a",
  japanese: "#7a9a6a",
  dark: "#16213e",
  rose: "#c47a8b",
  ocean: "#5a9ab5",
  forest: "#6a9a50",
  sunset: "#d4844a",
  lavender: "#7a7ac4",
  coffee: "#a08060",
  mint: "#5aaf8a",
};

export default function SettingsPanel() {
  const { theme, setTheme, font, setFont, showSettings, setShowSettings } = useSettings();

  if (!showSettings) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[90] bg-black/20 backdrop-blur-sm"
        onClick={() => setShowSettings(false)}
      />
      <div
        className="fixed bottom-0 left-0 right-0 z-[91] rounded-t-2xl shadow-2xl p-6 max-w-lg mx-auto max-h-[80vh] overflow-y-auto"
        style={{
          background: "var(--c-surface)",
          color: "var(--c-ink)",
          borderTop: "1px solid var(--c-border)",
        }}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-6 opacity-30" style={{ background: "var(--c-ink-muted)" }} />

        <h3 className="text-center text-sm font-medium mb-5" style={{ fontFamily: "var(--f-heading)" }}>
          外观设置
        </h3>

        {/* Theme selection — grid of color dots */}
        <div className="mb-6">
          <p className="text-xs mb-3 opacity-60">主题</p>
          <div className="grid grid-cols-5 gap-3">
            {THEMES.map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className="w-10 h-10 rounded-full transition-all border-2"
                  style={{
                    background: THEME_COLORS[t],
                    borderColor: t === theme ? "var(--c-ink)" : "transparent",
                    boxShadow: t === theme ? `0 0 0 2px var(--c-surface), 0 0 0 4px ${THEME_COLORS[t]}` : "none",
                  }}
                />
                <span
                  className="text-[10px] leading-tight text-center"
                  style={{ color: t === theme ? "var(--c-ink)" : "var(--c-ink-muted)" }}
                >
                  {THEME_LABELS[t]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Font selection */}
        <div>
          <p className="text-xs mb-2.5 opacity-60">字体</p>
          <div className="flex gap-2">
            {FONTS.map((f) => (
              <button
                key={f}
                onClick={() => setFont(f)}
                className="flex-1 py-2.5 rounded-xl text-xs font-medium transition-all border"
                style={{
                  background: f === font ? "var(--c-accent)" : "transparent",
                  color: f === font ? "#fff" : "var(--c-ink-muted)",
                  borderColor: f === font ? "var(--c-accent)" : "var(--c-border)",
                  fontFamily: f === "serif" ? "var(--font-serif)" : f === "handwriting" ? "var(--font-handwriting)" : "var(--font-sans)",
                }}
              >
                {FONT_LABELS[f]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
