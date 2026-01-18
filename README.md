# 画像保護検証ツール

Webブラウザ上での画像保護技術を検証・比較するためのデモアプリケーション。

## 概要

画像保護は「完全防御」ではなく「コスト上昇」が目的。このツールでは5種類の保護手法を実際に試して、それぞれの効果と限界を体験できる。

## 保護タイプ一覧

| Type   | 名称             | 説明                             | 主な保護                    |
| ------ | ---------------- | -------------------------------- | --------------------------- |
| Type.0 | Basic `<img>`    | 通常のimgタグ                    | なし（ベースライン）        |
| Type.1 | Canvas描画       | Canvas + 右クリック/ドラッグ無効 | 一般ユーザーの保存を阻止    |
| Type.2 | タイル分割       | 画像をN×Mに分割してランダム取得  | Network取得対策             |
| Type.3 | ウォーターマーク | ユーザーID動的焼き込み           | 流出追跡・心理的抑止        |
| Type.4 | 署名付きURL      | 短命トークン + セッション検証    | URL共有・スクレイピング対策 |

> **重要**: Type.2〜4は独立した手法であり、累積ではない。すべてType.1の基本保護を含むが、互いの機能は含まない。

## なぜスクショは防げないのか

Webブラウザ上での画像スクリーンショット完全防止は**技術的に不可能**。

- DRM動画がスクショで黒くなるのは、ハードウェアオーバーレイという別レイヤーで再生されるため
- 画像にはDRM規格が存在せず、通常のレンダリングパイプラインで表示される
- ネイティブアプリ（FLAG_SECURE等）と違い、ブラウザはOSレベルのイベントにアクセス不可

**現実的な解決策**: サービス設計で防ぐ

- Web版: 投稿・プロフィール編集・自分のコンテンツ管理
- アプリ専用: 他ユーザーのコンテンツ閲覧（FLAG_SECURE等でスクショ防止可能）

## 技術スタック

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Image Processing**: Sharp
- **Linter/Formatter**: Biome

## セットアップ

```bash
# 依存関係のインストール
pnpm install

# 開発サーバー起動
pnpm dev
```

[http://localhost:3000](http://localhost:3000) を開く。

## プロジェクト構成

```
app/
├── page.tsx                    # メインページ（モード切替UI）
├── components/
│   └── ProtectedImage.tsx      # 保護画像コンポーネント
├── lib/
│   └── signed-url.ts           # 署名付きURLユーティリティ
├── api/
│   ├── tiles/                  # タイル分割API
│   │   ├── route.ts            # タイル情報取得
│   │   └── [id]/route.ts       # 個別タイル取得
│   └── signed-image/           # 署名付き画像API
│       ├── route.ts            # トークン生成
│       └── [token]/route.ts    # 画像配信
└── test/
    ├── layout.tsx              # テストページ共通レイアウト
    ├── img/page.tsx            # Type.0 テストページ
    ├── canvas/page.tsx         # Type.1 テストページ
    ├── tiles/page.tsx          # Type.2 テストページ
    ├── watermark/page.tsx      # Type.3 テストページ
    ├── signed/page.tsx         # Type.4 テストページ
    └── screenshot/page.tsx     # スクショ対策解説ページ
```

## 検証方法

各保護タイプに対して以下を試す:

1. **右クリック保存** - 画像を右クリックして「名前を付けて保存」
2. **DevTools Network** - F12 → Network → 画像URLを確認
3. **ドラッグ&ドロップ** - 画像をデスクトップにドラッグ
4. **OSスクリーンショット** - Cmd+Shift+4 (Mac) / Win+Shift+S (Windows)
