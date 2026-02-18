# tambo ホテル予約管理サンプル

[tambo](https://github.com/tambo-ai/tambo) (Generative UI SDK) を使ったホテル予約管理の AI チャットアプリケーションです。
ユーザーがチャットで「予約一覧を見せて」と入力すると、AI がデータベースを検索し、結果を React コンポーネントとしてインライン描画します。

## アーキテクチャ

```
┌──────────────────────────────────────────────┐
│  tambo self-hosted (Docker)                  │
│  ├─ PostgreSQL 17  (port 5433)  tambo内部DB  │
│  ├─ NestJS API     (port 8261)  LLMオーケストラ │
│  └─ Next.js Web    (port 8260)  管理ダッシュボード │
└──────────────────────────────────────────────┘
         ↑ API通信 (@tambo-ai/react SDK)
┌──────────────────────────────────────────────┐
│  hotel-app (Next.js, port 3000)              │
│  ├─ SQLite (hotel.db)        予約データ       │
│  ├─ API Routes               DB操作          │
│  ├─ Tambo Components         UI描画          │
│  └─ Tambo Tools              API呼び出し      │
└──────────────────────────────────────────────┘
```

**Tambo Tools はブラウザ (クライアントサイド) で実行されます。** SQLite (`better-sqlite3`) は Node.js 専用のため、全ての DB 操作は Next.js API Routes 経由で行います。

## 必要な環境

- Node.js >= 22
- npm >= 11
- Docker & Docker Compose (tambo セルフホスト用、メモリ **8GB 以上** を推奨)
- LLM プロバイダの API キー (OpenAI, Anthropic, Google Gemini, Mistral 等 — tambo の LLM バックエンド用)

## セットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/Mink16/tambo-hotel-reservation.git
cd tambo-hotel-reservation
```

### 2. tambo セルフホスト環境の構築

```bash
# tambo リポジトリをクローン
git clone https://github.com/tambo-ai/tambo.git
cd tambo

# セットアップスクリプトで docker.env を生成
./scripts/cloud/tambo-setup.sh
```

`docker.env` を編集して以下の値を設定:

```bash
# 必須 — 安全なランダム文字列に変更
POSTGRES_PASSWORD=your-secure-password
API_KEY_SECRET=your-32-character-api-key-secret
PROVIDER_KEY_SECRET=your-32-character-provider-secret
NEXTAUTH_SECRET=your-nextauth-secret

# LLM プロバイダ (任意) — OpenAI をフォールバックとして使う場合のみ設定
# Anthropic 等の他プロバイダのみを使う場合はプレースホルダーのままでOK
OPENAI_API_KEY=sk-your-openai-api-key
EXTRACTION_OPENAI_API_KEY=sk-your-openai-api-key
FALLBACK_OPENAI_API_KEY=sk-your-openai-api-key
```

> **LLM プロバイダについて**: tambo は OpenAI 以外にも **Anthropic (Claude)**, Google Gemini, Mistral, Cerebras, および OpenAI 互換プロバイダをサポートしています。`docker.env` の `OPENAI_API_KEY` / `FALLBACK_OPENAI_API_KEY` は OpenAI のデフォルトモデル使用時のフォールバック専用です。Anthropic 等を使う場合、これらは未設定でも問題ありません。LLM プロバイダの API キーはダッシュボードの Settings > LLM Providers から登録します（手順 3 参照）。

#### OAuth プロバイダの設定 (いずれか一つ)

ダッシュボード (http://localhost:8260) へのログインに OAuth が必要です。GitHub または Google のいずれかを設定してください。

**GitHub OAuth** の場合:

GitHub > Settings > Developer settings > OAuth Apps で作成し、以下を設定:

| 項目 | 値 |
|------|-----|
| Homepage URL | `http://localhost:8260` |
| Authorization callback URL | `http://localhost:8260/api/auth/callback/github` |

```bash
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

**Google OAuth** の場合:

[Google Cloud Console](https://console.cloud.google.com/apis/credentials) で OAuth 2.0 クライアント ID を作成し、以下を設定:

| 項目 | 値 |
|------|-----|
| 承認済みの JavaScript 生成元 | `http://localhost:8260` |
| 承認済みのリダイレクト URI | `http://localhost:8260/api/auth/callback/google` |

```bash
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

#### Docker 起動

```bash
# Docker 起動
./scripts/cloud/tambo-start.sh

# データベース初期化
./scripts/cloud/init-database.sh
```

起動後:
- **Web ダッシュボード**: http://localhost:8260
- **API**: http://localhost:8261

#### docker.env の変更を反映する

`docker.env` を編集した後は **`up -d`** でコンテナを再作成する必要があります。`restart` では環境変数の変更が反映されません。

```bash
cd tambo

# 特定のサービスのみ再作成 (web / api / postgres / minio)
docker compose --env-file docker.env up -d web

# 全サービスを再作成
docker compose --env-file docker.env up -d
```

> **注意**: `docker compose restart` は既存コンテナを停止→再起動するだけで、環境変数やイメージの変更を反映しません。設定変更時は必ず `up -d` を使ってください。

### 3. tambo API キーと LLM プロバイダの設定

1. http://localhost:8260 にアクセスし、OAuth プロバイダでログイン
2. プロジェクトを作成
3. Settings > API Keys から API キーを発行
4. Settings > LLM Providers で使用する LLM プロバイダとモデルを設定:
   - プロバイダを選択 (OpenAI / **Anthropic** / Google Gemini / Mistral 等)
   - モデルを選択 (例: Anthropic なら `claude-sonnet-4-5-20250929`)
   - 選択したプロバイダの API キーを登録

### 4. hotel-app のセットアップ

```bash
cd hotel-app

# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.local.example .env.local
```

`.env.local` を編集して、手順 3 で取得した API キーを設定:

```bash
NEXT_PUBLIC_TAMBO_API_KEY=tambo_xxxxx...
NEXT_PUBLIC_TAMBO_API_URL=http://localhost:8261
```

```bash
# データベースのシード (モックデータ投入)
npm run seed

# 開発サーバーの起動
npm run dev
```

http://localhost:3000/chat にアクセスしてチャットを開始できます。

## プロジェクト構成

```
tambo-hotel-reservation/
├── README.md
├── tambo/                          # (gitignore) tambo リポジトリ clone
└── hotel-app/
    ├── .env.local.example          # 環境変数テンプレート
    ├── next.config.ts
    ├── package.json
    ├── data/                       # SQLite ファイル (seed で生成)
    └── src/
        ├── app/
        │   ├── page.tsx            # /chat へリダイレクト
        │   ├── chat/page.tsx       # チャット画面 (TamboProvider)
        │   └── api/
        │       ├── reservations/
        │       │   ├── route.ts         # GET(検索) / POST(作成)
        │       │   ├── [id]/route.ts    # GET(詳細)
        │       │   ├── stats/route.ts   # GET(統計)
        │       │   └── status/route.ts  # PATCH(ステータス変更)
        │       └── rooms/
        │           └── availability/route.ts  # GET(空室確認)
        ├── components/tambo/
        │   ├── reservation-table.tsx    # 予約一覧テーブル
        │   ├── reservation-card.tsx     # 予約詳細カード
        │   ├── room-status-board.tsx    # 部屋状況ボード
        │   ├── reservation-stats.tsx    # 統計ダッシュボード
        │   ├── message-thread.tsx       # チャットスレッド
        │   └── message-input.tsx        # メッセージ入力
        ├── lib/
        │   ├── tambo.ts           # Components + Tools 登録
        │   ├── db.ts              # SQLite 接続
        │   └── schema.ts          # テーブル定義
        ├── services/
        │   └── reservation-service.ts  # DB クエリ関数群
        └── scripts/
            └── seed.ts            # モックデータ投入スクリプト
```

## データベース

### rooms テーブル (30 部屋: 5 フロア x 6 部屋)

| カラム | 型 | 説明 |
|--------|------|------|
| room_number | TEXT | 部屋番号 (101, 201 等) |
| room_type | TEXT | single / double / twin / suite / deluxe |
| floor | INTEGER | 階数 |
| price_per_night | REAL | 1 泊料金 (円) |
| max_guests | INTEGER | 最大宿泊人数 |

料金: single=8,000円, double=12,000円, twin=14,000円, suite=25,000円, deluxe=35,000円

### reservations テーブル (seed で 25 件投入)

| カラム | 型 | 説明 |
|--------|------|------|
| guest_name | TEXT | 宿泊者名 |
| room_type / room_number | TEXT | 部屋情報 |
| check_in_date / check_out_date | TEXT | 宿泊期間 |
| status | TEXT | confirmed / checked_in / checked_out / cancelled |
| total_price | REAL | 合計金額 |
| special_requests | TEXT | 特別リクエスト |

## API エンドポイント

| メソッド | パス | 機能 |
|----------|------|------|
| GET | `/api/reservations` | 予約検索 (?name, ?status, ?date, ?roomType) |
| POST | `/api/reservations` | 新規予約作成 |
| GET | `/api/reservations/[id]` | 予約詳細取得 |
| GET | `/api/reservations/stats` | 統計情報 |
| PATCH | `/api/reservations/status` | ステータス変更 |
| GET | `/api/rooms/availability` | 空室検索 (?checkIn, ?checkOut, ?roomType) |

## Tambo コンポーネント

| コンポーネント | 用途 | AI が使うタイミング |
|---------------|------|-------------------|
| ReservationTable | 予約一覧テーブル | 予約検索結果の表示 |
| ReservationCard | 予約詳細カード | 個別予約の詳細表示 |
| RoomStatusBoard | 空室状況ボード | 空室検索結果の表示 |
| ReservationStats | 統計ダッシュボード | 売上・稼働率の表示 |

## Tambo ツール

| ツール名 | 機能 | 対応 API |
|----------|------|----------|
| searchReservations | 予約検索 | GET /api/reservations |
| getReservation | 予約詳細取得 | GET /api/reservations/[id] |
| getRoomAvailability | 空室確認 | GET /api/rooms/availability |
| getReservationStats | 統計取得 | GET /api/reservations/stats |
| createReservation | 予約作成 | POST /api/reservations |
| updateReservationStatus | ステータス変更 | PATCH /api/reservations/status |

## チャット例

チャット画面で以下のような操作ができます:

- **「予約一覧を表示して」** → ReservationTable が描画される
- **「予約ID 1の詳細」** → ReservationCard が描画される
- **「3月1日〜3日の空室を確認して」** → RoomStatusBoard が描画される
- **「予約統計を見せて」** → ReservationStats (グラフ付き) が描画される
- **「田中さんの予約をキャンセルして」** → ステータス変更 + ReservationCard で結果表示
- **「3月10日から2泊、ツインルームを予約して」** → 空室確認 + 予約作成

## 技術スタック

- **フロントエンド**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **AI 連携**: @tambo-ai/react (Generative UI SDK)
- **データベース**: SQLite (better-sqlite3)
- **バリデーション**: Zod 4
- **グラフ**: Recharts
- **アイコン**: Lucide React
- **バックエンド**: tambo self-hosted (Docker) — PostgreSQL 17, NestJS, Next.js

## ライセンス

MIT
