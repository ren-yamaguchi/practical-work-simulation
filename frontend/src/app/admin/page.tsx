"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type UserSummary = {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = () => localStorage.getItem("token");

  const authFetch = (path: string, init: RequestInit = {}) =>
    fetch(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${token()}`,
      },
    });

  const loadUsers = async () => {
    const res = await authFetch("/api/admin/users");
    if (res.status === 403 || res.status === 401) {
      // 管理者でなければトップへ
      router.push("/");
      return;
    }
    if (res.ok) {
      setUsers(await res.json());
    }
    setLoading(false);
  };

  useEffect(() => {
    const t = token();
    if (!t) { router.push("/"); return; }
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteUser = async (username: string) => {
    if (!confirm(`${username} を削除しますか？\nこの操作は取り消せません。`)) return;
    const res = await authFetch(`/api/admin/users/${username}`, { method: "DELETE" });
    if (res.ok) {
      setMessage(`${username} を削除しました`);
      setUsers(prev => prev.filter(u => u.username !== username));
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error ?? "削除に失敗しました");
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-violet-700">🛡️ 管理者ページ</h1>
          <Link href="/" className="rounded-full border-2 border-violet-200 px-4 py-1.5 text-sm font-semibold text-violet-600 hover:bg-violet-50 transition">
            ← トップへ戻る
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {message && (
          <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm text-sm font-medium text-violet-700 border border-violet-200">
            {message}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-700">👥 ユーザー一覧</h2>
            <p className="text-sm text-gray-400 mt-0.5">登録ユーザー {users.length} 名</p>
          </div>

          {users.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <p>ユーザーがいません</p>
            </div>
          ) : (
            <ul>
              {users.map((u, i) => (
                <li
                  key={u.username}
                  className={`flex items-center gap-4 px-6 py-4 ${i !== users.length - 1 ? "border-b border-gray-50" : ""}`}
                >
                  {/* アバター */}
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} alt="avatar" className="h-12 w-12 rounded-full object-cover ring-2 ring-violet-100 flex-shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-300 to-pink-300 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {u.displayName?.[0] ?? u.username[0]}
                    </div>
                  )}

                  {/* ユーザー情報 */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800">
                      {u.displayName || u.username}
                      {u.username === "admin" && (
                        <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-600">管理者</span>
                      )}
                    </p>
                    <p className="text-sm text-gray-400">@{u.username}</p>
                    {u.bio && <p className="text-sm text-gray-500 mt-0.5 truncate">{u.bio}</p>}
                  </div>

                  {/* 削除ボタン(admin自身は表示しない) */}
                  {u.username !== "admin" && (
                    <button
                      className="rounded-full border-2 border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-100 transition flex-shrink-0"
                      onClick={() => deleteUser(u.username)}
                    >
                      🗑️ 削除
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
