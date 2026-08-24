"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Me = { username: string; displayName: string; bio: string; avatarUrl: string; jobType: string };
type Category = { id: number; name: string };
type Tag = { id: number; name: string };
type Post = {
  id: number;
  title: string;
  content: string | null;
  authorName: string;
  createdAt: string;
  imageUrl: string | null;
  category: Category | null;
  tags: Tag[];
};
type Comment = {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
};

const CATEGORY_COLORS = [
  "bg-violet-100 text-violet-700 border-violet-200",
  "bg-pink-100 text-pink-700 border-pink-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-teal-100 text-teal-700 border-teal-200",
  "bg-sky-100 text-sky-700 border-sky-200",
];

export default function Home() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [comments, setComments] = useState<Record<number, Comment[]>>({});
  const [openComments, setOpenComments] = useState<Set<number>>(new Set());
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});

  const api = useCallback(
    async (path: string, init: RequestInit = {}, tk?: string | null) => {
      const t = tk ?? token;
      const res = await fetch(path, {
        ...init,
        headers: {
          ...(init.headers ?? {}),
          ...(t ? { Authorization: `Bearer ${t}` } : {}),
        },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        setToken(null);
        setMe(null);
      }
      return res;
    },
    [token]
  );

  const loadPosts = useCallback(
    async (tk?: string | null, catId?: number | null) => {
      const cat = catId !== undefined ? catId : selectedCategory;
      const url = cat ? `/api/posts?category=${cat}` : "/api/posts";
      const res = await api(url, {}, tk);
      if (res.ok) setPosts(await res.json());
    },
    [api, selectedCategory]
  );

  const loadCategories = useCallback(
    async (tk?: string | null) => {
      const res = await api("/api/categories", {}, tk);
      if (res.ok) setCategories(await res.json());
    },
    [api]
  );

  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (!saved) { setChecked(true); return; }
    (async () => {
      const res = await api("/api/me", {}, saved);
      if (res.ok) {
        setToken(saved);
        setMe(await res.json());
        await Promise.all([loadPosts(saved), loadCategories(saved)]);
      }
      setChecked(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login),
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setMe({ username: data.username, displayName: data.displayName, bio: "", avatarUrl: "", jobType: data.jobType ?? "" });
      setLogin({ username: "", password: "" });
      await Promise.all([loadPosts(data.token), loadCategories(data.token)]);
    } else {
      setError("ユーザー名またはパスワードが違います");
    }
  };

  const doLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setMe(null);
    setPosts([]);
    setCategories([]);
  };

  const removePost = async (id: number) => {
    if (!confirm("削除しますか?")) return;
    const res = await api(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) loadPosts();
  };

  const toggleComments = async (postId: number) => {
    const next = new Set(openComments);
    if (next.has(postId)) {
      next.delete(postId);
    } else {
      next.add(postId);
      if (!comments[postId]) {
        const res = await api(`/api/posts/${postId}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(prev => ({ ...prev, [postId]: data }));
        }
      }
    }
    setOpenComments(next);
  };

  const submitComment = async (postId: number) => {
    const content = commentInputs[postId];
    if (!content?.trim()) return;
    const res = await api(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const c = await res.json();
      setComments(prev => ({ ...prev, [postId]: [...(prev[postId] ?? []), c] }));
      setCommentInputs(prev => ({ ...prev, [postId]: "" }));
    }
  };

  const deleteComment = async (postId: number, commentId: number) => {
    const res = await api(`/api/posts/${postId}/comments/${commentId}`, { method: "DELETE" });
    if (res.ok) {
      setComments(prev => ({
        ...prev,
        [postId]: prev[postId].filter(c => c.id !== commentId),
      }));
    }
  };

  if (!checked) return null;

  // ---------- ログイン画面 ----------
  if (!me) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-100 via-pink-50 to-amber-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🏢</div>
            <h1 className="text-3xl font-extrabold text-violet-700">社内ブログ</h1>
            <p className="text-gray-500 mt-1 text-sm">チームの知識をみんなでシェア</p>
          </div>
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <form onSubmit={doLogin} className="grid gap-4">
              <input
                className="rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                placeholder="ユーザー名"
                value={login.username}
                onChange={(e) => setLogin({ ...login, username: e.target.value })}
                required
              />
              <input
                className="rounded-xl border-2 border-gray-200 bg-white text-gray-900 p-3 focus:border-violet-400 focus:outline-none transition"
                type="password"
                placeholder="パスワード"
                value={login.password}
                onChange={(e) => setLogin({ ...login, password: e.target.value })}
                required
              />
              <button
                className="rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 p-3 text-white font-bold shadow-md hover:opacity-90 transition"
                type="submit"
              >
                ログイン
              </button>
              {error && (
                <p className="text-red-500 text-sm text-center bg-red-50 rounded-xl p-2">{error}</p>
              )}
            </form>
            <p className="mt-5 text-sm text-gray-500 text-center">
              アカウントをお持ちでない方は{" "}
              <Link href="/register" className="text-violet-600 font-semibold hover:underline">新規登録</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------- ブログ画面 ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-violet-700">🏢 社内ブログ</h1>
          <div className="flex items-center gap-3 text-sm">
            {me.avatarUrl ? (
              <img src={me.avatarUrl} alt="avatar" className="h-9 w-9 rounded-full object-cover ring-2 ring-violet-300" />
            ) : (
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center text-white font-bold text-sm">
                {me.displayName?.[0] ?? me.username[0]}
              </div>
            )}
            <span className="font-medium text-gray-700 hidden sm:inline">{me.displayName} さん</span>
            {me.jobType && <span className="rounded-full bg-violet-100 text-violet-700 text-xs font-semibold px-2 py-0.5 hidden sm:inline">{me.jobType}</span>}
            <Link href="/post" className="rounded-full border-2 border-pink-300 bg-pink-50 px-3 py-1 text-pink-700 font-medium hover:bg-pink-100 transition">✏️ 新規投稿</Link>
            {me.username === "admin" && (
              <Link href="/admin" className="rounded-full border-2 border-amber-300 bg-amber-50 px-3 py-1 text-amber-700 font-medium hover:bg-amber-100 transition">🛡️ 管理</Link>
            )}
            <Link href="/profile" className="rounded-full border-2 border-violet-200 px-3 py-1 text-violet-600 font-medium hover:bg-violet-50 transition">プロフィール</Link>
            <button className="rounded-full border-2 border-gray-200 px-3 py-1 text-gray-600 hover:bg-gray-50 transition" onClick={doLogout}>ログアウト</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {/* カテゴリフィルター */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            className={`rounded-full px-4 py-1.5 text-sm font-semibold border-2 transition ${selectedCategory === null ? "bg-violet-500 text-white border-violet-500" : "bg-white text-gray-600 border-gray-200 hover:border-violet-300"}`}
            onClick={() => { setSelectedCategory(null); loadPosts(null, null); }}
          >
            すべて
          </button>
          {categories.map((c, i) => (
            <button
              key={c.id}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold border-2 transition ${selectedCategory === c.id ? "bg-violet-500 text-white border-violet-500" : `bg-white ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]} hover:opacity-80`}`}
              onClick={() => { setSelectedCategory(c.id); loadPosts(null, c.id); }}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* 記事一覧 */}
        <div className="grid gap-5">
          {posts.map((p, pi) => (
            <article key={p.id} className="bg-white rounded-3xl shadow-md overflow-hidden hover:shadow-lg transition">
              {p.imageUrl && (
                <img src={p.imageUrl} alt="thumbnail" className="h-48 w-full object-cover" />
              )}
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {p.category && (
                    <span className={`rounded-full px-3 py-0.5 text-xs font-semibold border ${CATEGORY_COLORS[pi % CATEGORY_COLORS.length]}`}>
                      {p.category.name}
                    </span>
                  )}
                  {p.tags.map(t => (
                    <span key={t.id} className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-600">#{t.name}</span>
                  ))}
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">{p.title}</h2>
                <p className="text-xs text-gray-400 mb-3">
                  👤 {p.authorName} ・ 🕐 {p.createdAt?.replace("T", " ").slice(0, 16)}
                </p>
                <p className="text-gray-700 whitespace-pre-wrap mb-4 leading-relaxed">{p.content}</p>
                <div className="flex gap-2 flex-wrap">
                  <button
                    className="rounded-full border-2 border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition"
                    onClick={() => router.push(`/post?id=${p.id}`)}
                  >
                    ✏️ 編集
                  </button>
                  <button
                    className="rounded-full border-2 border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-100 transition"
                    onClick={() => removePost(p.id)}
                  >
                    🗑️ 削除
                  </button>
                  <button
                    className={`rounded-full border-2 px-4 py-1.5 text-xs font-semibold transition ${openComments.has(p.id) ? "border-violet-300 bg-violet-100 text-violet-700" : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"}`}
                    onClick={() => toggleComments(p.id)}
                  >
                    💬 コメント
                  </button>
                </div>

                {/* コメントセクション */}
                {openComments.has(p.id) && (
                  <div className="mt-4 bg-violet-50 rounded-2xl p-4">
                    {(comments[p.id] ?? []).map(c => (
                      <div key={c.id} className="mb-3 bg-white rounded-xl p-3 shadow-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-semibold text-sm text-gray-700">{c.authorName}</span>
                            <span className="ml-2 text-gray-400 text-xs">{c.createdAt?.replace("T", " ").slice(0, 16)}</span>
                          </div>
                          <button
                            className="text-xs text-red-400 hover:text-red-600 transition"
                            onClick={() => deleteComment(p.id, c.id)}
                          >
                            削除
                          </button>
                        </div>
                        <p className="mt-1 text-sm text-gray-700">{c.content}</p>
                      </div>
                    ))}
                    <div className="mt-3 flex gap-2">
                      <input
                        className="flex-1 rounded-xl border-2 border-violet-200 p-2 text-sm focus:border-violet-400 focus:outline-none bg-white text-gray-900"
                        placeholder="コメントを入力..."
                        value={commentInputs[p.id] ?? ""}
                        onChange={(e) => setCommentInputs(prev => ({ ...prev, [p.id]: e.target.value }))}
                      />
                      <button
                        className="rounded-xl bg-violet-500 px-4 py-2 text-sm text-white font-semibold hover:bg-violet-600 transition"
                        onClick={() => submitComment(p.id)}
                      >
                        送信
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
          {posts.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📝</div>
              <p className="text-lg font-medium">まだ投稿がありません</p>
              <p className="text-sm mt-1">ヘッダーの「✏️ 新規投稿」から最初の記事を書いてみましょう！</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
