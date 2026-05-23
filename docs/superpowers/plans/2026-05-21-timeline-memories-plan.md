# 回忆时间线网站 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个温暖怀旧风格的时间线回忆网站，公开可读，邀请码登录，富文本发布

**Architecture:** Next.js 14 App Router + Supabase (PostgreSQL + Storage) + TipTap 富文本编辑器 + Tailwind CSS。API Routes 处理写操作（验证邀请码后使用 service_role key），客户端用 anon key 读数据。

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, TipTap, Supabase JS SDK, date-fns, cookies-next

---

### Task 1: 初始化项目

**Files:**
- Create: `package.json`, `next.config.js`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `app/globals.css`, `app/layout.tsx`

- [ ] **Step 1: 创建 Next.js 项目**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias --turbopack
```

- [ ] **Step 2: 安装依赖**

```bash
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-image @tiptap/extension-placeholder @tiptap/extension-link @supabase/supabase-js @supabase/ssr date-fns cookies-next
```

- [ ] **Step 3: 配置 tailwind.config.ts - 温暖怀旧主题**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        warm: {
          50: "#fdf8f0",
          100: "#f9eddb",
          200: "#f2d8b0",
          300: "#e8bc7d",
          400: "#dd9c4e",
          500: "#d4842e",
          600: "#b86823",
          700: "#964e1f",
          800: "#7a3f1f",
          900: "#63361d",
        },
        paper: "#faf6f1",
        ink: "#4a3728",
        "ink-light": "#8b7355",
      },
      fontFamily: {
        serif: ["Noto Serif SC", "Georgia", "serif"],
        sans: ["Noto Sans SC", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 4: 创建 .env.local**

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
INVITE_CODE=your_invite_code
```

- [ ] **Step 5: Commit**

---

### Task 2: Supabase 数据库设置

**Files:**
- Create: `supabase-schema.sql` (参考用，实际在 Supabase 控制台执行)

- [ ] **Step 1: 创建 memories 表**

在 Supabase SQL Editor 执行：

```sql
CREATE TABLE memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  event_date DATE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  author_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_memories_event_date ON memories(event_date DESC);

-- 公开可读
CREATE POLICY "Anyone can read memories" ON memories
  FOR SELECT USING (true);
```

- [ ] **Step 2: 设置 Storage bucket**

在 Supabase Storage 创建 `memories` bucket（公开访问）。

- [ ] **Step 3: Storage RLS 策略**

```sql
CREATE POLICY "Anyone can read storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'memories');

CREATE POLICY "Anyone can insert storage" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'memories');
```

- [ ] **Step 4: 填入环境变量**

将 Supabase 项目的 URL、anon key、service role key 填入 `.env.local`。设置 `INVITE_CODE`。

- [ ] **Step 5: Commit**

---

### Task 3: 核心库文件

**Files:**
- Create: `src/lib/supabase.ts`, `src/lib/types.ts`, `src/lib/auth.ts`

- [ ] **Step 1: `src/lib/supabase.ts` - Supabase 客户端**

```typescript
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

- [ ] **Step 2: `src/lib/types.ts` - 类型定义**

```typescript
export interface Memory {
  id: string;
  title: string;
  event_date: string;
  content: Record<string, unknown>;
  author_name: string;
  created_at: string;
}

export interface MemoryFormData {
  title: string;
  event_date: string;
  content: Record<string, unknown>;
  author_name: string;
}
```

- [ ] **Step 3: `src/lib/auth.ts` - 认证工具**

```typescript
import { cookies } from "next/headers";

const AUTH_COOKIE = "mem_auth";
const SESSION_DAYS = 30;

export async function setAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, "true", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
    path: "/",
  });
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE)?.value === "true";
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
}
```

- [ ] **Step 4: Commit**

---

### Task 4: API 路由

**Files:**
- Create: `src/app/api/auth/route.ts`
- Create: `src/app/api/memories/route.ts`
- Create: `src/app/api/memories/[id]/route.ts`
- Create: `src/app/api/upload/route.ts`

- [ ] **Step 1: `src/app/api/auth/route.ts` - 登录/登出**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { setAuthCookie, clearAuthCookie, isAuthenticated } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { code } = await req.json();

  if (code === process.env.INVITE_CODE) {
    await setAuthCookie();
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "邀请码错误" }, { status: 401 });
}

export async function DELETE() {
  await clearAuthCookie();
  return NextResponse.json({ success: true });
}

export async function GET() {
  const authed = await isAuthenticated();
  return NextResponse.json({ authenticated: authed });
}
```

- [ ] **Step 2: `src/app/api/memories/route.ts` - 列表 + 创建**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { supabase, supabaseAdmin } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";

export async function GET() {
  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const body = await req.json();
  const { data, error } = await supabaseAdmin
    .from("memories")
    .insert(body)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
```

- [ ] **Step 3: `src/app/api/memories/[id]/route.ts` - 单个操作**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { supabase, supabaseAdmin } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return NextResponse.json({ error: "未找到" }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { data, error } = await supabaseAdmin
    .from("memories")
    .update(body)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const { error } = await supabaseAdmin.from("memories").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
```

- [ ] **Step 4: `src/app/api/upload/route.ts` - 文件上传**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "没有文件" }, { status: 400 });

  const buffer = await file.arrayBuffer();
  const filename = `${Date.now()}-${file.name}`;

  const { data, error } = await supabaseAdmin.storage
    .from("memories")
    .upload(filename, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: urlData } = supabaseAdmin.storage
    .from("memories")
    .getPublicUrl(filename);

  return NextResponse.json({ url: urlData.publicUrl });
}
```

- [ ] **Step 5: Commit**

---

### Task 5: 组件

**Files:**
- Create: `src/components/Navbar.tsx`
- Create: `src/components/TimelineCard.tsx`
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/AuthGate.tsx`
- Create: `src/components/RichTextEditor.tsx`
- Create: `src/components/RichTextViewer.tsx`

- [ ] **Step 1: `src/components/Navbar.tsx`**

```tsx
"use client";

import Link from "next/link";
import { useAuth } from "./AuthGate";

export default function Navbar() {
  const { isAuthed, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-paper/90 backdrop-blur border-b border-warm-200">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-serif text-xl text-ink font-bold">
          回忆录
        </Link>
        <div className="flex items-center gap-3">
          {isAuthed && (
            <Link
              href="/editor"
              className="text-sm px-3 py-1.5 bg-warm-500 text-white rounded-full hover:bg-warm-600 transition-colors"
            >
              写回忆
            </Link>
          )}
          {isAuthed ? (
            <button
              onClick={logout}
              className="text-sm text-ink-light hover:text-ink transition-colors"
            >
              退出
            </button>
          ) : (
            <Link
              href="/login"
              className="text-sm text-ink-light hover:text-ink transition-colors"
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: `src/components/AuthGate.tsx`**

```tsx
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface AuthContextType {
  isAuthed: boolean;
  isLoading: boolean;
  login: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthed: false,
  isLoading: true,
  login: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthed, setIsAuthed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => setIsAuthed(d.authenticated))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (code: string): Promise<boolean> => {
    const res = await fetch("/api/auth", {
      method: "POST",
      body: JSON.stringify({ code }),
      headers: { "Content-Type": "application/json" },
    });
    if (res.ok) {
      setIsAuthed(true);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setIsAuthed(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthed, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

- [ ] **Step 3: `src/components/TimelineCard.tsx`**

```tsx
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
```

- [ ] **Step 4: `src/components/EmptyState.tsx`**

```tsx
import Link from "next/link";

interface EmptyStateProps {
  isAuthed: boolean;
}

export default function EmptyState({ isAuthed }: EmptyStateProps) {
  return (
    <div className="text-center py-20">
      <p className="text-ink-light text-lg mb-4">还没有回忆，来写下第一条吧</p>
      {isAuthed ? (
        <Link
          href="/editor"
          className="inline-block px-6 py-2 bg-warm-500 text-white rounded-full hover:bg-warm-600 transition-colors"
        >
          开始写作
        </Link>
      ) : (
        <Link
          href="/login"
          className="inline-block px-6 py-2 border border-warm-300 text-ink rounded-full hover:bg-warm-100 transition-colors"
        >
          登录后开始
        </Link>
      )}
    </div>
  );
}
```

- [ ] **Step 5: `src/components/RichTextEditor.tsx` - TipTap 编辑器**

```tsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import LinkExtension from "@tiptap/extension-link";
import { useCallback } from "react";

interface RichTextEditorProps {
  content: Record<string, unknown>;
  onChange: (content: Record<string, unknown>) => void;
}

export default function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExtension,
      Placeholder.configure({ placeholder: "写下你的回忆..." }),
      LinkExtension.configure({ openOnClick: false }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON() as Record<string, unknown>);
    },
    editorProps: {
      attributes: {
        class: "prose prose-stone max-w-none focus:outline-none min-h-[300px]",
      },
    },
    immediatelyRender: false,
  });

  const addImage = useCallback(async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file || !editor) return;

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const { url } = await res.json();

      editor.chain().focus().setImage({ src: url }).run();
    };
    input.click();
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="border border-warm-200 rounded-lg overflow-hidden bg-white">
      <div className="flex gap-1 p-2 border-b border-warm-100 bg-warm-50 flex-wrap">
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>B</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>I</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}>H2</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}>H3</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>列表</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}>引用</ToolBtn>
        <ToolBtn onClick={addImage} active={false}>📷</ToolBtn>
      </div>
      <div className="p-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function ToolBtn({
  onClick,
  active,
  children,
}: {
  onClick: () => void;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2 py-1 text-sm rounded transition-colors ${
        active ? "bg-warm-300 text-white" : "hover:bg-warm-200 text-ink-light"
      }`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 6: `src/components/RichTextViewer.tsx`**

```tsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";

interface RichTextViewerProps {
  content: Record<string, unknown>;
}

export default function RichTextViewer({ content }: RichTextViewerProps) {
  const editor = useEditor({
    extensions: [StarterKit, ImageExtension, LinkExtension],
    content,
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-stone max-w-none",
      },
    },
  });

  if (!editor) return null;

  return <EditorContent editor={editor} />;
}
```

- [ ] **Step 7: Commit**

---

### Task 6: 页面

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/login/page.tsx`
- Create: `src/app/editor/page.tsx`
- Create: `src/app/editor/[id]/page.tsx`
- Create: `src/app/memory/[id]/page.tsx`

- [ ] **Step 1: `src/app/layout.tsx` - 根布局（暖色主题 + Google Fonts）**

```tsx
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/components/AuthGate";

export const metadata: Metadata = {
  title: "回忆录",
  description: "我们的时间线回忆",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;700&family=Noto+Serif+SC:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-paper text-ink min-h-screen">
        <AuthProvider>
          <Navbar />
          <main className="max-w-2xl mx-auto px-4 py-6">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: `src/app/globals.css` - 全局样式**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  -webkit-font-smoothing: antialiased;
}

/* TipTap editor styles */
.ProseMirror {
  outline: none;
  min-height: 300px;
}

.ProseMirror p.is-editor-empty:first-child::before {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

.ProseMirror img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 1rem 0;
}

.prose h2 {
  font-family: "Noto Serif SC", Georgia, serif;
  color: #4a3728;
}

.prose h3 {
  font-family: "Noto Serif SC", Georgia, serif;
  color: #4a3728;
}
```

- [ ] **Step 3: `src/app/page.tsx` - 时间线首页**

```tsx
"use client";

import { useEffect, useState } from "react";
import { Memory } from "@/lib/types";
import TimelineCard from "@/components/TimelineCard";
import EmptyState from "@/components/EmptyState";
import { useAuth } from "@/components/AuthGate";

export default function Home() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthed, isLoading: authLoading } = useAuth();

  useEffect(() => {
    fetch("/api/memories")
      .then((r) => r.json())
      .then(setMemories)
      .finally(() => setLoading(false));
  }, []);

  if (authLoading || loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="w-3 h-3 rounded-full bg-warm-200 mt-1" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-warm-200 rounded w-1/3" />
              <div className="h-5 bg-warm-200 rounded w-2/3" />
              <div className="h-3 bg-warm-200 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (memories.length === 0) {
    return <EmptyState isAuthed={isAuthed} />;
  }

  return (
    <div className="pt-4">
      {memories.map((memory) => (
        <TimelineCard key={memory.id} memory={memory} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: `src/app/login/page.tsx` - 登录页**

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthGate";

export default function LoginPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const ok = await login(code);
    setLoading(false);

    if (ok) {
      router.push("/");
    } else {
      setError("邀请码不正确");
    }
  };

  return (
    <div className="max-w-sm mx-auto pt-20">
      <h1 className="font-serif text-2xl text-ink text-center mb-8">登录回忆录</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="请输入邀请码"
            className="w-full px-4 py-3 border border-warm-300 rounded-lg bg-white text-ink placeholder:text-ink-light/50 focus:outline-none focus:ring-2 focus:ring-warm-400 transition-shadow"
            autoFocus
          />
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <button
          type="submit"
          disabled={loading || !code}
          className="w-full py-3 bg-warm-500 text-white rounded-lg hover:bg-warm-600 disabled:opacity-50 transition-colors font-medium"
        >
          {loading ? "验证中..." : "进入"}
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 5: `src/app/editor/page.tsx` - 新建回忆**

```tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthGate";
import RichTextEditor from "@/components/RichTextEditor";

const STORED_NAMES_KEY = "mem_authors";

function getStoredNames(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORED_NAMES_KEY) || "[]");
  } catch {
    return [];
  }
}

function storeName(name: string) {
  const names = getStoredNames().filter((n) => n !== name);
  names.unshift(name);
  localStorage.setItem(STORED_NAMES_KEY, JSON.stringify(names.slice(0, 10)));
}

export default function EditorPage() {
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [storedNames, setStoredNames] = useState<string[]>([]);
  const [showNameDropdown, setShowNameDropdown] = useState(false);

  const { isAuthed, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setStoredNames(getStoredNames());
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthed) {
      router.push("/login");
    }
  }, [isAuthed, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !authorName) {
      setError("标题和作者名不能为空");
      return;
    }

    setSaving(true);
    setError("");

    const res = await fetch("/api/memories", {
      method: "POST",
      body: JSON.stringify({
        title,
        event_date: eventDate,
        author_name: authorName,
        content,
      }),
      headers: { "Content-Type": "application/json" },
    });

    if (res.ok) {
      storeName(authorName);
      router.push("/");
    } else {
      const data = await res.json();
      setError(data.error || "发布失败");
    }
    setSaving(false);
  };

  if (isLoading || !isAuthed) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-serif text-2xl text-ink mb-6">写下回忆</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm text-ink-light mb-1">标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="给这段回忆起个名字"
            className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink placeholder:text-ink-light/50 focus:outline-none focus:ring-2 focus:ring-warm-400"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm text-ink-light mb-1">事件日期</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink focus:outline-none focus:ring-2 focus:ring-warm-400"
            />
          </div>
          <div className="flex-1 relative">
            <label className="block text-sm text-ink-light mb-1">作者</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => {
                setAuthorName(e.target.value);
                setShowNameDropdown(false);
              }}
              onFocus={() => setShowNameDropdown(true)}
              onBlur={() => setTimeout(() => setShowNameDropdown(false), 200)}
              placeholder="你的名字"
              className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink placeholder:text-ink-light/50 focus:outline-none focus:ring-2 focus:ring-warm-400"
            />
            {showNameDropdown && storedNames.length > 0 && (
              <div className="absolute top-full mt-1 w-full bg-white border border-warm-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                {storedNames
                  .filter((n) => n.includes(authorName))
                  .map((name) => (
                    <button
                      key={name}
                      type="button"
                      className="w-full text-left px-4 py-2 hover:bg-warm-50 text-ink text-sm"
                      onMouseDown={() => {
                        setAuthorName(name);
                        setShowNameDropdown(false);
                      }}
                    >
                      {name}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm text-ink-light mb-1">内容</label>
          <RichTextEditor content={content} onChange={setContent} />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-warm-500 text-white rounded-lg hover:bg-warm-600 disabled:opacity-50 transition-colors font-medium text-lg"
        >
          {saving ? "发布中..." : "发布回忆"}
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 6: `src/app/editor/[id]/page.tsx` - 编辑回忆**

```tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/components/AuthGate";
import RichTextEditor from "@/components/RichTextEditor";
import { Memory } from "@/lib/types";

function getStoredNames(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("mem_authors") || "[]");
  } catch {
    return [];
  }
}

export default function EditPage() {
  const params = useParams();
  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [storedNames, setStoredNames] = useState<string[]>([]);
  const [showNameDropdown, setShowNameDropdown] = useState(false);

  const { isAuthed, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setStoredNames(getStoredNames());
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthed) {
      router.push("/login");
      return;
    }
    if (!isAuthed) return;

    fetch(`/api/memories/${id}`)
      .then((r) => r.json())
      .then((data: Memory) => {
        setTitle(data.title);
        setEventDate(data.event_date);
        setAuthorName(data.author_name);
        setContent(data.content);
      })
      .finally(() => setLoading(false));
  }, [id, isAuthed, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !authorName) {
      setError("标题和作者名不能为空");
      return;
    }

    setSaving(true);
    setError("");

    const res = await fetch(`/api/memories/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        title,
        event_date: eventDate,
        author_name: authorName,
        content,
      }),
      headers: { "Content-Type": "application/json" },
    });

    if (res.ok) {
      router.push(`/memory/${id}`);
    } else {
      const data = await res.json();
      setError(data.error || "更新失败");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm("确定要删除这条回忆吗？")) return;

    const res = await fetch(`/api/memories/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 bg-warm-200 rounded w-1/3" />
        <div className="h-10 bg-warm-200 rounded" />
        <div className="h-64 bg-warm-200 rounded" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-serif text-2xl text-ink mb-6">编辑回忆</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm text-ink-light mb-1">标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink focus:outline-none focus:ring-2 focus:ring-warm-400"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm text-ink-light mb-1">事件日期</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink focus:outline-none focus:ring-2 focus:ring-warm-400"
            />
          </div>
          <div className="flex-1 relative">
            <label className="block text-sm text-ink-light mb-1">作者</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => {
                setAuthorName(e.target.value);
                setShowNameDropdown(false);
              }}
              onFocus={() => setShowNameDropdown(true)}
              onBlur={() => setTimeout(() => setShowNameDropdown(false), 200)}
              className="w-full px-4 py-2.5 border border-warm-300 rounded-lg bg-white text-ink focus:outline-none focus:ring-2 focus:ring-warm-400"
            />
            {showNameDropdown && storedNames.length > 0 && (
              <div className="absolute top-full mt-1 w-full bg-white border border-warm-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                {storedNames
                  .filter((n) => n.includes(authorName))
                  .map((name) => (
                    <button
                      key={name}
                      type="button"
                      className="w-full text-left px-4 py-2 hover:bg-warm-50 text-ink text-sm"
                      onMouseDown={() => {
                        setAuthorName(name);
                        setShowNameDropdown(false);
                      }}
                    >
                      {name}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm text-ink-light mb-1">内容</label>
          <RichTextEditor content={content} onChange={setContent} />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 bg-warm-500 text-white rounded-lg hover:bg-warm-600 disabled:opacity-50 transition-colors font-medium"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="px-6 py-3 border border-red-300 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
          >
            删除
          </button>
        </div>
      </form>
    </div>
  );
}
```

- [ ] **Step 7: `src/app/memory/[id]/page.tsx` - 回忆详情页**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Memory } from "@/lib/types";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import RichTextViewer from "@/components/RichTextViewer";
import { useAuth } from "@/components/AuthGate";

export default function MemoryDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [memory, setMemory] = useState<Memory | null>(null);
  const [loading, setLoading] = useState(true);
  const { isAuthed, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/memories/${id}`)
      .then((r) => r.json())
      .then(setMemory)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || authLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse pt-4">
        <div className="h-4 bg-warm-200 rounded w-1/4" />
        <div className="h-8 bg-warm-200 rounded w-2/3" />
        <div className="h-4 bg-warm-200 rounded w-1/6" />
        <div className="h-64 bg-warm-200 rounded mt-8" />
      </div>
    );
  }

  if (!memory) {
    return (
      <div className="text-center py-20">
        <p className="text-ink-light text-lg">未找到这条回忆</p>
      </div>
    );
  }

  return (
    <article className="max-w-2xl mx-auto pt-4">
      <time className="text-sm text-ink-light">
        {format(new Date(memory.event_date), "yyyy 年 M 月 d 日", { locale: zhCN })}
      </time>
      <h1 className="font-serif text-2xl md:text-3xl text-ink font-bold mt-1 mb-2">
        {memory.title}
      </h1>
      <p className="text-ink-light mb-8">— {memory.author_name}</p>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-warm-200">
        <RichTextViewer content={memory.content} />
      </div>

      {isAuthed && (
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push(`/editor/${id}`)}
            className="px-6 py-2 border border-warm-300 text-ink rounded-full hover:bg-warm-100 transition-colors"
          >
            编辑
          </button>
        </div>
      )}
    </article>
  );
}
```

- [ ] **Step 8: Commit**

---

### Task 7: 验证与收尾

- [ ] **Step 1: 本地跑起来测试**

```bash
npm run dev
```

- [ ] **Step 2: 验证所有功能**

检查清单：
- 首页时间线展示正常
- 登录/登出正常
- 新建回忆正常（含图片上传）
- 编辑回忆正常
- 删除回忆正常
- 详情页展示正常
- 手机端布局正常
- 未登录不能发布/编辑

- [ ] **Step 3: 构建检查**

```bash
npm run build
```

确保无报错，然后提交修改。

- [ ] **Step 4: 准备部署**

在 Vercel 导入项目，设置环境变量：
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `INVITE_CODE`
