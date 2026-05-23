"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/lib/settings";

export default function CoverScreen() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const { theme } = useSettings();

  useEffect(() => {
    const dismissed = localStorage.getItem("mem_cover_dismissed");
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    setExiting(true);
    setTimeout(() => {
      setVisible(false);
      localStorage.setItem("mem_cover_dismissed", "1");
    }, 600);
  };

  if (!visible) return null;

  const isDark = theme === "dark";

  return (
    <div
      onClick={dismiss}
      className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer"
      style={{
        background: isDark
          ? "radial-gradient(ellipse at center, #1a1a2e 0%, #0d0d1a 100%)"
          : "radial-gradient(ellipse at center, #fdf8f1 0%, #f0e4d0 100%)",
        animation: exiting ? "coverExit 0.6s ease-in forwards" : "coverFadeIn 0.8s ease-out",
        perspective: "1000px",
      }}
    >
      <div className="text-center px-8">
        <div
          className="w-4 h-4 rounded-full mx-auto mb-8 animate-breathe"
          style={{ background: isDark ? "#e8a555" : "var(--c-accent)" }}
        />
        <h1
          className="text-3xl font-bold mb-3"
          style={{
            fontFamily: "var(--f-heading)",
            color: isDark ? "#e2d5c1" : "var(--c-ink)",
          }}
        >
          我们的回忆录
        </h1>
        <p style={{ color: isDark ? "#a8a8b8" : "var(--c-ink-muted)" }}>
          滑动翻开
        </p>
        <p
          className="text-xs mt-12 animate-float"
          style={{ color: isDark ? "#6a6a7a" : "var(--c-ink-muted)" }}
        >
          点击任意位置进入
        </p>
      </div>
    </div>
  );
}
