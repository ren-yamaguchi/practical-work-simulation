"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "", displayName: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem("token", data.token);
      router.push("/");
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "登録に失敗しました");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-3xl font-extrabold text-violet-700">新規登録</h1>
          <p className="text-gray-500 mt-1 text-sm">チームに参加しましょう！</p>
        </div>
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">ユーザー名（英数字）</label>
              <input
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                placeholder="例: tanaka_taro"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">パスワード</label>
              <input
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">表示名（省略可）</label>
              <input
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                placeholder="例: 田中 太郎"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              />
            </div>
            <button
              className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 p-3 text-white font-bold shadow-md hover:opacity-90 transition mt-1"
              type="submit"
            >
              アカウントを作成する
            </button>
            {error && (
              <p className="text-red-500 text-sm text-center bg-red-50 rounded-xl p-2">{error}</p>
            )}
          </form>
          <p className="mt-5 text-sm text-gray-500 text-center">
            すでにアカウントをお持ちの方は{" "}
            <Link href="/" className="text-violet-600 font-semibold hover:underline">ログイン</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
