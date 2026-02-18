# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

tambo (Generative UI SDK) を使ったホテル予約管理 AI チャットアプリ。チャットでの自然言語入力に対し、AIがデータベースを検索・操作し、結果をReactコンポーネントとしてインライン描画する。

## コマンド

すべてのコマンドは `hotel-app/` ディレクトリで実行する。

```bash
npm run dev          # 開発サーバー起動 (http://localhost:3000)
npm run build        # プロダクションビルド
npm run lint         # ESLint実行 (flat config v9)
npm run seed         # SQLiteにモックデータ投入 (data/hotel.db)
```

## アーキテクチャ

```
tambo self-hosted (Docker, port 8261) ← LLMオーケストレーション
        ↑ @tambo-ai/react SDK
hotel-app (Next.js 16, port 3000)
  ├─ TamboProvider (chat/page.tsx) ← エントリポイント
  │    ├─ tamboTools (クライアントサイド実行、fetch で API Routes 呼び出し)
  │    └─ tamboComponents (AIが選択して描画するReactコンポーネント)
  ├─ API Routes (/api/*) ← サーバーサイド DB 操作
  ├─ reservation-service.ts ← クエリビルダー
  └─ SQLite (better-sqlite3, data/hotel.db)
```

### 重要な設計判断

- **Tambo Tools はブラウザで実行される**。`better-sqlite3` は Node.js 専用のため、ツールから直接 DB にアクセスできない。すべての DB 操作は API Routes 経由で行う。
- **`src/lib/tambo.ts`** がコンポーネントとツールの登録を一括管理する。新しいコンポーネント/ツール追加時はここを編集する。
- 各 Tambo コンポーネントは Zod スキーマで props を定義し、`propsSchema` として登録する。
- ルートページ (`/`) は `/chat` にリダイレクトする。

### Tambo ツール → コンポーネント対応

| ツール | 描画コンポーネント |
|--------|-------------------|
| searchReservations | ReservationTable |
| getReservation | ReservationCard |
| getRoomAvailability | RoomStatusBoard |
| getReservationStats | ReservationStats |
| createReservation | ReservationCard |
| updateReservationStatus | ReservationCard |

## 技術スタック

- Next.js 16 (App Router) / React 19 / TypeScript 5 (strict)
- @tambo-ai/react でGenerative UI
- Tailwind CSS 4 (PostCSS plugin方式)
- SQLite (better-sqlite3) — `serverExternalPackages` で Node.js 専用設定
- Zod 4 (バリデーション + tambo スキーマ定義、`zod/v4` からインポート)
- Recharts (統計グラフ) / Lucide React (アイコン) / date-fns (日付処理)

## 主要ファイル

- `src/lib/tambo.ts` — Tambo コンポーネント・ツール登録（変更頻度高）
- `src/lib/db.ts` — SQLite 接続・テーブル初期化
- `src/lib/schema.ts` — rooms / reservations テーブル定義
- `src/services/reservation-service.ts` — DB クエリ関数群
- `src/app/chat/page.tsx` — メインチャット画面 (TamboProvider 設定)
- `src/components/tambo/` — AI が描画する4コンポーネント + チャットUI

## 環境変数

`.env.local` に設定（`.env.local.example` を参照）:

```
NEXT_PUBLIC_TAMBO_API_KEY=tambo_xxxxx
NEXT_PUBLIC_TAMBO_API_URL=http://localhost:8261
```

`NEXT_PUBLIC_` プレフィックスにより、ブラウザ側の Tambo SDK から参照される。

## パスエイリアス

`@/*` → `./src/*` (tsconfig.json)

## 前提条件

- Node.js >= 22 / npm >= 11
- tambo セルフホスト環境 (Docker) が起動済みであること
