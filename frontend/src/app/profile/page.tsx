"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Me = { username: string; displayName: string; bio: string; avatarUrl: string; jobType: string };

export default function ProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [form, setForm] = useState({ displayName: "", bio: "" });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const token = () => localStorage.getItem("token");

  const authFetch = (path: string, init: RequestInit = {}) =>
    fetch(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${token()}`,
      },
    });

  useEffect(() => {
    const t = token();
    if (!t) { router.push("/"); return; }
    authFetch("/api/me").then(async (res) => {
      if (!res.ok) { router.push("/"); return; }
      const data = await res.json();
      setMe(data);
      setForm({ displayName: data.displayName, bio: data.bio ?? "" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    const res = await authFetch("/api/me/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (avatarFile) {
      const fd = new FormData();
      fd.append("file", avatarFile);
      await authFetch("/api/me/avatar", { method: "POST", body: fd });
    }

    if (res.ok) {
      setIsSuccess(true);
      setMessage("プロフィールを更新しました 🎉");
      const updated = await authFetch("/api/me").then(r => r.json());
      setMe(updated);
    } else {
      setIsSuccess(false);
      setMessage("更新に失敗しました");
    }
  };

  if (!me) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-lg px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-violet-700">⚙️ プロフィール設定</h1>
          <Link href="/" className="rounded-full border-2 border-violet-200 px-4 py-1.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
            ← トップへ戻る
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-8">
        {/* アバターカード */}
        <div className="bg-white rounded-3xl shadow-md p-8 mb-6 text-center">
          {me.avatarUrl ? (
            <img src={me.avatarUrl} alt="avatar" className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-violet-200 shadow-md" />
          ) : (
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-pink-400 text-5xl shadow-md">
              👤
            </div>
          )}
          <p className="mt-3 text-lg font-bold text-gray-800">{me.displayName}</p>
          <p className="text-sm text-gray-400">@{me.username}</p>
          {me.jobType && <span className="mt-1 inline-block rounded-full bg-violet-100 text-violet-700 text-xs font-semibold px-3 py-1">{me.jobType}</span>}
        </div>

        {/* フォームカード */}
        <div className="bg-white rounded-3xl shadow-md p-6">
          <form onSubmit={saveProfile} className="grid gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">表示名</label>
              <input
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">自己紹介</label>
              <textarea
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="自己紹介文を入力..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-600 mb-2">プロフィール画像</label>
              <div className="rounded-xl border-2 border-dashed border-gray-200 p-4">
                <input
                  type="file"
                  accept="image/*"
                  className="text-sm text-gray-600"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
            <button
              className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 p-3 text-white font-bold shadow-md hover:opacity-90 transition"
              type="submit"
            >
              保存する
            </button>
            {message && (
              <p className={`text-sm text-center rounded-xl p-3 font-medium ${isSuccess ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
                {message}
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
