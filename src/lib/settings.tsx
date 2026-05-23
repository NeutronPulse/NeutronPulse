"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Theme = "warm" | "japanese" | "dark" | "rose" | "ocean" | "forest" | "sunset" | "lavender" | "coffee" | "mint";
export type FontFamily = "serif" | "handwriting" | "modern";

const THEMES: Theme[] = ["warm", "japanese", "dark", "rose", "ocean", "forest", "sunset", "lavender", "coffee", "mint"];
const FONTS: FontFamily[] = ["serif", "handwriting", "modern"];

const THEME_LABELS: Record<Theme, string> = {
  warm: "暖黄旧书",
  japanese: "清新日式",
  dark: "暗黑静谧",
  rose: "玫瑰藕粉",
  ocean: "深海蓝调",
  forest: "森林绿意",
  sunset: "日落暖橙",
  lavender: "薰衣草紫",
  coffee: "咖啡棕调",
  mint: "薄荷清新",
};

const FONT_LABELS: Record<FontFamily, string> = {
  serif: "衬线体",
  handwriting: "手写体",
  modern: "现代体",
};

interface SettingsContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
  font: FontFamily;
  setFont: (f: FontFamily) => void;
  showSettings: boolean;
  setShowSettings: (v: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType>({
  theme: "warm",
  setTheme: () => {},
  font: "serif",
  setFont: () => {},
  showSettings: false,
  setShowSettings: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("warm");
  const [font, setFontState] = useState<FontFamily>("serif");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("mem_theme") as Theme | null;
    if (stored && THEMES.includes(stored)) setThemeState(stored);
    const storedFont = localStorage.getItem("mem_font") as FontFamily | null;
    if (storedFont && FONTS.includes(storedFont)) setFontState(storedFont);
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("mem_theme", t);
  };

  const setFont = (f: FontFamily) => {
    setFontState(f);
    localStorage.setItem("mem_font", f);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-font", font);
  }, [font]);

  return (
    <SettingsContext.Provider value={{ theme, setTheme, font, setFont, showSettings, setShowSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
export { THEME_LABELS, FONT_LABELS, THEMES, FONTS };
