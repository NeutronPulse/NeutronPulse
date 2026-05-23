"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthGate";
import RichTextEditor from "@/components/RichTextEditor";
import { createMemory, updateMemory, fetchMemory, deleteMemory, uploadImage } from "@/lib/supabase";
import { MemoryFormData } from "@/lib/types";

const STORED_NAMES_KEY = "mem_authors";

function getStoredNames(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORED_NAMES_KEY) || "[]");
  } catch { return []; }
}

function storeName(name: string) {
  const names = getStoredNames().filter((n) => n !== name);
  names.unshift(name);
  localStorage.setItem(STORED_NAMES_KEY, JSON.stringify(names.slice(0, 10)));
}

function EditorContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(new Date().toISOString().split("T")[0]);
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [storedNames, setStoredNames] = useState<string[]>([]);
  const [showNameDropdown, setShowNameDropdown] = useState(false);
  const [pageLoading, setPageLoading] = useState(!!editId);

  const { isAuthed, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => { setStoredNames(getStoredNames()); }, []);

  useEffect(() => {
    if (!isLoading && !isAuthed) router.push("/login");
  }, [isAuthed, isLoading, router]);

  useEffect(() => {
    if (!editId) return;
    fetchMemory(editId).then((data) => {
      if (data) {
        setTitle(data.title);
        setEventDate(data.event_date);
        setAuthorName(data.author_name);
        setContent(data.content);
      }
      setPageLoading(false);
    });
  }, [editId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !authorName) { setError("标题和作者名不能为空"); return; }
    setSaving(true);
    setError("");

    const form: MemoryFormData = { title, event_date: eventDate, author_name: authorName, content };

    try {
      if (editId) {
        await updateMemory(editId, form);
        router.push("/");
      } else {
        await createMemory(form);
        storeName(authorName);
        router.push("/");
      }
    } catch {
      setError("保存失败");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!editId || !confirm("确定要删除这条回忆吗？")) return;
    await deleteMemory(editId);
    router.push("/");
  };

  if (isLoading || !isAuthed || pageLoading) {
    return (
      <div className="min-h-[calc(100dvh-56px)] flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-accent animate-breathe" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-56px)] overflow-y-auto">
      <div className="max-w-2xl mx-auto px-5 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-accent" />
            <h1 className="font-serif text-xl text-ink">{editId ? "编辑回忆" : "写下回忆"}</h1>
          </div>
          <button
            type="submit" form="editor-form"
            disabled={saving}
            className="px-5 py-2 bg-accent text-white rounded-full hover:bg-accent-dim disabled:opacity-30 transition-all font-medium text-sm"
          >
            {saving ? "保存中..." : editId ? "保存" : "发布"}
          </button>
        </div>
        <form id="editor-form" onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs text-ink-muted mb-1.5 ml-0.5">标题</label>
            <input
              type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="给这段回忆起个名字"
              className="w-full px-4 py-2.5 border border-border rounded-xl bg-white text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs text-ink-muted mb-1.5 ml-0.5">事件日期</label>
              <input
                type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-white text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all"
              />
            </div>
            <div className="flex-1 relative">
              <label className="block text-xs text-ink-muted mb-1.5 ml-0.5">作者</label>
              <input
                type="text" value={authorName}
                onChange={(e) => { setAuthorName(e.target.value); setShowNameDropdown(false); }}
                onFocus={() => setShowNameDropdown(true)}
                onBlur={() => setTimeout(() => setShowNameDropdown(false), 200)}
                placeholder="你的名字"
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-white text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all"
              />
              {showNameDropdown && storedNames.length > 0 && (
                <div className="absolute top-full mt-1 w-full bg-white border border-border rounded-xl shadow-xl z-10 max-h-40 overflow-y-auto">
                  {storedNames.filter((n) => n.includes(authorName)).map((name) => (
                    <button key={name} type="button"
                      className="w-full text-left px-4 py-2 hover:bg-amber-50 text-ink text-sm"
                      onMouseDown={() => { setAuthorName(name); setShowNameDropdown(false); }}
                    >{name}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs text-ink-muted mb-1.5 ml-0.5">内容</label>
            <RichTextEditor content={content} onChange={setContent} uploadFn={uploadImage} />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          {editId && (
            <button type="button" onClick={handleDelete}
              className="w-full py-3 border border-red-300 text-red-500 rounded-xl hover:bg-red-50 transition-colors text-sm"
            >删除</button>
          )}
        </form>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[calc(100dvh-56px)] flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-accent animate-breathe" />
      </div>
    }>
      <EditorContent />
    </Suspense>
  );
}
