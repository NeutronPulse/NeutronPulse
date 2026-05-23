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
    <div className="min-h-[calc(100dvh-56px)] flex items-center justify-center">
      <div className="w-full max-w-sm px-6">
        <div className="text-center mb-8">
          <div className="w-3 h-3 rounded-full bg-accent mx-auto mb-4 animate-breathe" />
          <h1 className="font-serif text-2xl text-ink mb-1">登录回忆录</h1>
          <p className="text-ink-muted text-sm">输入邀请码进入</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="请输入邀请码"
            className="w-full px-4 py-3 border border-border rounded-xl bg-white text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all text-center"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading || !code}
            className="w-full py-3 bg-accent text-white rounded-xl hover:bg-accent-dim disabled:opacity-30 transition-all font-medium text-sm"
          >
            {loading ? "验证中..." : "进入"}
          </button>
        </form>
      </div>
    </div>
  );
}
