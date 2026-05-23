"use client";

import { Memory } from "@/lib/types";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface ChapterGridProps {
  memories: Memory[];
  onSelect: (index: number) => void;
  onClose: () => void;
}

export default function ChapterGrid({ memories, onSelect, onClose }: ChapterGridProps) {
  return (
    <>
      <div className="fixed inset-0 z-[90] bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div
        className="fixed inset-0 z-[91] overflow-y-auto"
        onClick={onClose}
        style={{ animation: "gridIn 0.3s ease-out" }}
      >
        <div className="min-h-full flex items-center justify-center p-4">
          <div
            className="w-full max-w-lg p-5 rounded-2xl"
            style={{ background: "var(--c-bg)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium" style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}>
                章节目录
              </h2>
              <button
                onClick={onClose}
                className="text-lg leading-none px-2 opacity-50 hover:opacity-100 transition-opacity"
                style={{ color: "var(--c-ink-muted)" }}
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {memories.map((memory, i) => (
                <button
                  key={memory.id}
                  onClick={() => onSelect(i)}
                  className="text-left p-3 rounded-xl border transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: "var(--c-surface)",
                    borderColor: "var(--c-border)",
                  }}
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full mb-2"
                    style={{ background: "var(--c-accent)" }}
                  />
                  <time className="block text-[10px] opacity-50 mb-1" style={{ color: "var(--c-ink-muted)" }}>
                    {format(new Date(memory.event_date), "yyyy.MM.dd")}
                  </time>
                  <h3
                    className="text-sm font-semibold leading-snug"
                    style={{ fontFamily: "var(--f-heading)", color: "var(--c-ink)" }}
                  >
                    {memory.title}
                  </h3>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
