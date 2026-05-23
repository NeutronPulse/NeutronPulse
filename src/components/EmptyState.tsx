import Link from "next/link";

interface EmptyStateProps {
  isAuthed: boolean;
}

export default function EmptyState({ isAuthed }: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center min-h-[calc(100dvh-56px)]">
      <div className="text-center">
        <div className="w-3 h-3 rounded-full bg-accent mx-auto mb-6 animate-breathe" />
        <p className="text-ink-muted text-base mb-6">还没有回忆，来写下第一条吧</p>
        {isAuthed ? (
          <Link
            href="/editor"
            className="inline-block px-6 py-2.5 bg-accent text-white rounded-full hover:bg-accent-dim transition-colors text-sm font-medium"
          >
            开始写作
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-block px-6 py-2.5 border border-accent/30 text-accent rounded-full hover:bg-accent/5 transition-colors text-sm"
          >
            登录后开始
          </Link>
        )}
      </div>
    </div>
  );
}
