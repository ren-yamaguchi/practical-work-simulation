"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Category = { id: number; name: string };

const emptyForm = { title: "", content: "", categoryId: "", tagNames: "", image: null as File | null };

function PostForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id") ? Number(searchParams.get("id")) : null;

  const [token, setToken] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const api = useCallback(
    async (path: string, init: RequestInit = {}, tk?: string | null) => {
      const t = tk ?? token;
      return fetch(path, {
        ...init,
        headers: {
          ...(init.headers ?? {}),
          ...(t ? { Authorization: `Bearer ${t}` } : {}),
        },
      });
    },
    [token]
  );

  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (!saved) { router.push("/"); return; }
    setToken(saved);

    (async () => {
      // カテゴリ一覧取得
      const catRes = await fetch("/api/categories", {
        headers: { Authorization: `Bearer ${saved}` },
      });
      if (catRes.ok) setCategories(await catRes.json());

      // 編集モードのとき既存記事を取得
      if (editId) {
        const postRes = await fetch(`/api/posts/${editId}`, {
          headers: { Authorization: `Bearer ${saved}` },
        });
        if (postRes.ok) {
          const p = await postRes.json();
          setForm(f => ({ ...f, title: p.title, content: p.content ?? "" }));
        }
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    setError("");

    try {
      if (editId) {
        // 編集
        const res = await api(`/api/posts/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: form.title, content: form.content }),
        });
        if (res.ok) { router.push("/"); return; }
        setError("更新に失敗しました");
      } else {
        // 新規投稿
        const fd = new FormData();
        fd.append("title", form.title);
        if (form.content) fd.append("content", form.content);
        if (form.categoryId) fd.append("categoryId", form.categoryId);
        if (form.tagNames) fd.append("tagNames", form.tagNames);
        if (form.image) fd.append("image", form.image);

        const res = await api("/api/posts", { method: "POST", body: fd });
        if (res.ok) { router.push("/"); return; }
        setError("投稿に失敗しました");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="mx-auto max-w-2xl px-4 py-3 flex items-center gap-3">
          <Link href="/" className="rounded-full border-2 border-gray-200 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 transition">
            ← 戻る
          </Link>
          <h1 className="text-xl font-extrabold text-violet-700">
            {editId ? "✏️ 記事を編集" : "✨ 新しい記事を投稿"}
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="bg-white rounded-3xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">タイトル <span className="text-red-400">*</span></label>
              <input
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                placeholder="記事のタイトルを入力"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">本文</label>
              <textarea
                className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                placeholder="記事の内容を入力（任意）"
                rows={10}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>

            {!editId && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">カテゴリ</label>
                  <select
                    className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-700 p-3 focus:border-violet-400 focus:outline-none transition"
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="">📂 カテゴリを選択（任意）</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">タグ</label>
                  <input
                    className="w-full rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                    placeholder="🏷️ タグ（カンマ区切り例: 技術,お知らせ）"
                    value={form.tagNames}
                    onChange={(e) => setForm({ ...form, tagNames: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">サムネイル画像</label>
                  <div className="rounded-xl border-2 border-dashed border-gray-200 p-4">
                    <p className="text-xs text-gray-400 mb-2">🖼️ JPG・PNG・GIF など（任意）</p>
                    <input
                      type="file"
                      accept="image/*"
                      className="text-sm text-gray-600"
                      onChange={(e) => setForm({ ...form, image: e.target.files?.[0] ?? null })}
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <p className="text-red-500 text-sm bg-red-50 rounded-xl p-3">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 px-8 py-3 text-white font-bold shadow-md hover:opacity-90 transition disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? "送信中..." : editId ? "更新する" : "投稿する"}
              </button>
              <Link
                href="/"
                className="rounded-xl border-2 border-gray-200 px-6 py-3 text-gray-600 font-medium hover:bg-gray-50 transition"
              >
                キャンセル
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function PostPage() {
  return (
    <Suspense fallback={null}>
      <PostForm />
    </Suspense>
  );
}
