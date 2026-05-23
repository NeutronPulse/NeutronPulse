"use client";

import Link from "next/link";
import { useAuth } from "./AuthGate";
import { useSettings } from "@/lib/settings";

export default function Navbar() {
  const { isAuthed, logout } = useAuth();
  const { setShowSettings } = useSettings();

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-xl border-b"
      style={{
        background: "color-mix(in srgb, var(--c-bg) 80%, transparent)",
        borderColor: "var(--c-border)",
      }}
    >
      <div className="max-w-2xl mx-auto px-5 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="text-lg font-bold tracking-wide"
          style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}
        >
          回忆录
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors hover:opacity-70"
            style={{ color: "var(--c-ink-muted)" }}
            aria-label="外观设置"
          >
            ⚙
          </button>
          {isAuthed && (
            <Link
              href="/editor"
              className="text-sm w-8 h-8 flex items-center justify-center rounded-full transition-colors"
              style={{ background: "color-mix(in srgb, var(--c-accent) 15%, transparent)", color: "var(--c-accent)" }}
              aria-label="写回忆"
            >
              +
            </Link>
          )}
          {isAuthed ? (
            <button
              onClick={logout}
              className="text-xs hover:opacity-70 transition-opacity"
              style={{ color: "var(--c-ink-muted)" }}
            >
              退出
            </button>
          ) : (
            <Link
              href="/login"
              className="text-xs hover:opacity-70 transition-opacity"
              style={{ color: "var(--c-ink-muted)" }}
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
