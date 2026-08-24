-- PostgreSQLコンテナの初回起動時に一度だけ実行される初期化SQL。
-- テーブルはアプリ(JPA)が起動時に作成するため、ここではDBレベルの設定のみ行う。
-- (検証用ダミーデータの投入は 07_検証確認書 の手順で行う)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
