-- ============================================================
-- ダミーデータ投入スクリプト
-- ユーザーは DataInitializer.java で投入するためここでは不要
-- ============================================================

-- カテゴリ
INSERT INTO category (name)
VALUES ('技術'), ('お知らせ'), ('雑談')
ON CONFLICT (name) DO NOTHING;

-- タグ
INSERT INTO tag (name)
VALUES ('Java'), ('Spring'), ('Next.js'), ('Docker'), ('AWS')
ON CONFLICT (name) DO NOTHING;

-- 記事 (WHERE NOT EXISTS で重複挿入を防ぐ)
INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'Spring Boot と Next.js で社内ブログを作ってみた',
  'このプロジェクトでは Spring Boot 3.5 をバックエンド、Next.js 15 をフロントエンドに採用しました。'
  || E'\n\n' ||
  'Docker Compose で4コンテナ構成にしており、ローカル環境でも本番に近い構成で開発できます。',
  '山田',
  NULL,
  c.id,
  NOW() - INTERVAL '3 days'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'Spring Boot と Next.js で社内ブログを作ってみた');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  '社内ブログをリリースしました！',
  'チームの知識共有を目的とした社内ブログをリリースしました。'
  || E'\n\n' ||
  'カテゴリ・タグ・コメント機能を備えています。ぜひ積極的に投稿してください！',
  '管理者',
  NULL,
  c.id,
  NOW() - INTERVAL '2 days'
FROM category c WHERE c.name = 'お知らせ'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = '社内ブログをリリースしました！');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'AWS の EC2 と Docker で本番デプロイしてみた',
  'Terraform で EC2 を 2台（staging / production）構築し、GitHub Actions で自動デプロイする構成を作りました。',
  '鈴木',
  NULL,
  c.id,
  NOW() - INTERVAL '1 day'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'AWS の EC2 と Docker で本番デプロイしてみた');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'PostgreSQL と JPA の使い方まとめ',
  'Spring Boot で JPA を使う際によくハマるポイントをまとめました。'
  || E'\n\n' ||
  '・ddl-auto の設定は開発中は update、本番では validate が安全です。' || E'\n'
  || '・N+1問題を避けるために FetchType.LAZY を基本とし、必要な場所で JOIN FETCH を使いましょう。' || E'\n'
  || '・ManyToMany では中間テーブルを明示的に定義すると管理しやすくなります。',
  '山田',
  NULL,
  c.id,
  NOW() - INTERVAL '12 hours'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'PostgreSQL と JPA の使い方まとめ');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  '最近おすすめのランチスポット',
  'オフィス近くで最近よく行くランチスポットを紹介します。'
  || E'\n\n' ||
  '📍 〇〇定食屋 — ボリューム満点の日替わり定食が800円。混む前に11時半には行くのがコツです。' || E'\n'
  || '📍 △△カフェ — Wi-Fiあり・電源あり。ランチタイムはパスタセットがお得です。' || E'\n\n'
  || 'みなさんのおすすめも教えてください！',
  '鈴木',
  NULL,
  c.id,
  NOW() - INTERVAL '6 hours'
FROM category c WHERE c.name = '雑談'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = '最近おすすめのランチスポット');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  '健康診断のお知らせ',
  '今年度の健康診断の予約受付を開始しました。'
  || E'\n\n' ||
  '対象: 全社員' || E'\n'
  || '期限: 今月末' || E'\n'
  || '予約方法: 社内ポータルの「健康診断予約」フォームから申し込んでください。' || E'\n\n'
  || '期限を過ぎると受診できなくなりますので、早めにご予約ください。',
  '管理者',
  NULL,
  c.id,
  NOW() - INTERVAL '5 days'
FROM category c WHERE c.name = 'お知らせ'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = '健康診断のお知らせ');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'GitHub Actions で CI/CD を構築した話',
  'このプロジェクトの CI/CD パイプラインを GitHub Actions で構築しました。'
  || E'\n\n' ||
  '構成のポイント:' || E'\n'
  || '・push 時に Docker イメージをビルドして GHCR にプッシュ' || E'\n'
  || '・AWS OIDC 連携で秘密鍵不要のデプロイを実現' || E'\n'
  || '・staging → production の順に自動デプロイされる' || E'\n\n'
  || 'ワークフローファイルは .github/workflows/ に置いてあるので参考にしてください。',
  '田中',
  NULL,
  c.id,
  NOW() - INTERVAL '4 days'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'GitHub Actions で CI/CD を構築した話');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  '週報の書き方を工夫してみた',
  '毎週の週報をもう少しわかりやすくしようと思い、フォーマットを見直しました。'
  || E'\n\n' ||
  '新しいフォーマット:' || E'\n'
  || '1. 今週やったこと（箇条書き）' || E'\n'
  || '2. 来週やること（箇条書き）' || E'\n'
  || '3. 課題・相談事項' || E'\n\n'
  || 'シンプルにしたことで書く時間が半分になりました。よかったら使ってみてください。',
  '田中',
  NULL,
  c.id,
  NOW() - INTERVAL '2 days'
FROM category c WHERE c.name = '雑談'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = '週報の書き方を工夫してみた');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'Docker の基本コマンドまとめ',
  'よく使う Docker コマンドをまとめました。初学者の参考になれば幸いです。'
  || E'\n\n' ||
  '■ コンテナ操作' || E'\n'
  || '  docker compose up -d --build   # 起動（バックグラウンド）' || E'\n'
  || '  docker compose down            # 停止・削除' || E'\n'
  || '  docker compose ps              # 状態確認' || E'\n\n'
  || '■ ログ確認' || E'\n'
  || '  docker compose logs backend --tail 50' || E'\n\n'
  || '■ コンテナ内に入る' || E'\n'
  || '  docker compose exec backend bash',
  '佐藤',
  NULL,
  c.id,
  NOW() - INTERVAL '2 days 6 hours'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'Docker の基本コマンドまとめ');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  '新人歓迎ランチのご案内',
  '今月から加わった新メンバーの歓迎ランチを開催します。'
  || E'\n\n' ||
  '日時: 来週金曜 12:00〜' || E'\n'
  || '場所: 〇〇ビル1Fのイタリアンレストラン（予約済み）' || E'\n'
  || '参加費: 1,000円（会社補助あり）' || E'\n\n'
  || '参加希望の方は木曜午前中までに佐藤まで連絡してください！',
  '佐藤',
  NULL,
  c.id,
  NOW() - INTERVAL '18 hours'
FROM category c WHERE c.name = 'お知らせ'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = '新人歓迎ランチのご案内');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'Next.js の App Router に移行してみた',
  'Pages Router から App Router への移行作業を進めたのでメモを残します。'
  || E'\n\n' ||
  '主な変更点:' || E'\n'
  || '・pages/ ディレクトリ → app/ ディレクトリに移動' || E'\n'
  || '・getServerSideProps を廃止し、Server Component で fetch を直接呼ぶ形に' || E'\n'
  || '・layout.tsx でレイアウトを共通化' || E'\n\n'
  || 'ハマりポイントは「use client」の付け忘れでした。クライアント側の状態管理が必要なコンポーネントには必ず付けましょう。',
  '伊藤',
  NULL,
  c.id,
  NOW() - INTERVAL '1 day 12 hours'
FROM category c WHERE c.name = '技術'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'Next.js の App Router に移行してみた');

INSERT INTO post (title, content, author_name, image_url, category_id, created_at)
SELECT
  'チームで使っているメモツール紹介',
  '日々の作業メモや調査ログを残すためにチームで使っているツールを紹介します。'
  || E'\n\n' ||
  '・Notion — ドキュメント管理・議事録。ページのネストで整理しやすい。' || E'\n'
  || '・GitHub Issues — タスク管理と進捗共有。PRと紐づけて使うのが便利。' || E'\n'
  || '・このブログ — 技術Tips・お知らせの共有に活用中。' || E'\n\n'
  || 'みなさんのおすすめツールもコメントで教えてください！',
  '伊藤',
  NULL,
  c.id,
  NOW() - INTERVAL '9 hours'
FROM category c WHERE c.name = '雑談'
  AND NOT EXISTS (SELECT 1 FROM post WHERE title = 'チームで使っているメモツール紹介');

-- 記事とタグの紐付け (post_tag は複合主キーなので ON CONFLICT DO NOTHING が有効)
INSERT INTO post_tag (post_id, tag_id)
SELECT p.id, t.id
FROM post p, tag t
WHERE p.title = 'Spring Boot と Next.js で社内ブログを作ってみた'
  AND t.name IN ('Java', 'Spring', 'Next.js', 'Docker')
ON CONFLICT DO NOTHING;

INSERT INTO post_tag (post_id, tag_id)
SELECT p.id, t.id
FROM post p, tag t
WHERE p.title = 'AWS の EC2 と Docker で本番デプロイしてみた'
  AND t.name IN ('Docker', 'AWS')
ON CONFLICT DO NOTHING;

-- コメント (WHERE NOT EXISTS で重複挿入を防ぐ)
INSERT INTO comment (post_id, author_name, content, created_at)
SELECT p.id, '鈴木', 'とても参考になりました！自分も試してみます。', NOW() - INTERVAL '2 days'
FROM post p WHERE p.title = 'Spring Boot と Next.js で社内ブログを作ってみた'
  AND NOT EXISTS (
    SELECT 1 FROM comment c
    WHERE c.post_id = p.id AND c.author_name = '鈴木'
      AND c.content = 'とても参考になりました！自分も試してみます。'
  );

INSERT INTO comment (post_id, author_name, content, created_at)
SELECT p.id, '山田', 'リリースおめでとうございます🎉 早速投稿してみます！', NOW() - INTERVAL '1 day'
FROM post p WHERE p.title = '社内ブログをリリースしました！'
  AND NOT EXISTS (
    SELECT 1 FROM comment c
    WHERE c.post_id = p.id AND c.author_name = '山田'
      AND c.content = 'リリースおめでとうございます🎉 早速投稿してみます！'
  );
