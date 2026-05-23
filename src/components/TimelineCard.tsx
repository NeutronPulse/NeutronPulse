"use client";

import { Memory } from "@/lib/types";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import Link from "next/link";

export default function TimelineCard({ memory }: { memory: Memory }) {
  return (
    <Link href={`/memory/${memory.id}`} className="block group">
      <article className="relative pl-6 pb-8 border-l-2 border-warm-200 last:border-l-transparent">
        <span className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-warm-400 group-hover:bg-warm-500 transition-colors" />
        <time className="text-xs text-ink-light mb-1 block">
          {format(new Date(memory.event_date), "yyyy 年 M 月 d 日", { locale: zhCN })}
        </time>
        <h3 className="font-serif text-lg text-ink font-semibold group-hover:text-warm-600 transition-colors mb-1">
          {memory.title}
        </h3>
        <p className="text-sm text-ink-light">{memory.author_name}</p>
      </article>
    </Link>
  );
}
