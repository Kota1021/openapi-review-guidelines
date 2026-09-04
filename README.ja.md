# OpenAPI Review Guidelines

[English](./README.md) · **日本語**

OpenAPI 定義（API サーフェス / スキーマ設計）の変更をレビューするための、特定の言語やツールに依存しない原則集です。これらのルールは、ある命名・nullability・型付け・構造・モデリングの選択をレビューで指摘すべき *理由* を、特定のプログラミング言語・コードジェネレーター・YAML 構文に依存しない抽象度で記述します。

これらは **原則であって、絶対的な法則ではありません。** 永続化済みデータや外部 API との互換性、あるいは確立されたビジネス上の理由によって正当化される場合、逸脱は妥当です。ただし、そのような逸脱はレビューの中で明示的にしておくべきです。

## 言語

**日本語（`ja/`）が正本。** 英語（`en/`）は公開リポジトリで参照しやすくするための翻訳。GitHub の既定入口として英語版（[README.md](./README.md)）も置いている。両者が食い違ったら `ja/` が正。

- 日本語（正本）: [`principles`](./ja/principles.md)
- English: [`principles`](./en/principles.md)

> ルールを編集するときは `ja/principles.md` を先に変更し、その後 `en/principles.md` に反映して 2 つを同期させること。

## 構成

```
openapi-review-guidelines/
├── ja/                            # 正本（日本語）
│   └── principles.md              #   レビュー基準: 言語・ツール非依存
├── en/                            # 英語訳（ja と同じツリー）
│   └── principles.md
└── examples/
    ├── README.md                  # 各連携例の使い方
    ├── spectral/                  # 機械判定できるルールの Spectral ルールセット
    │   ├── core.yaml              #   宣言的ルール（vacuum でも動く）
    │   ├── cross-document.yaml    #   文書全体の突き合わせが要るルール
    │   └── fixtures/              #   検証用の違反 spec と修正済み spec
    └── github-actions/
        └── openapi-ai-review.yml  # CI ワークフロー例（LLM が spec 差分をレビュー）
```

姉妹リポジトリ [code-review-guidelines](https://github.com/Kota1021/code-review-guidelines) と同じ構成。`ja/` に基準を置き、`en/` はその翻訳、`examples/` にはコピーして使える CI 連携例を置く。

## 取り上げるトピック

- **命名（Naming）** — 簡潔さよりも明確さ、場当たり的な省略形の禁止、実装・経緯の漏洩の禁止、名前と値の意味的な一致、正しい英語、ブール値のプレフィックス（`is`/`has`/`can`）、配列の複数形、概念に基づくスキーマ名。
- **Nullability** — *オプショナル*（非 `required`）と *nullable* の分離、null を実際のユースケースに根拠づけること、null の意味を文書化すること、「ゼロ」と「不在」の区別。
- **型とフォーマット（Types & formats）** — 文字列より数値・ブール型、整数カウンター、一貫した ID 型、RFC 3339 の date-time と date の使い分け、`uri` フォーマット、小数の精度。
- **スキーマ構造と再利用（Schema structure & reuse）** — 繰り返し現れる構造を components に抽出すること（SSOT）、`allOf` による合成、契約上の概念ごとに 1 つのスキーマ、`oneOf`/`anyOf`/`discriminator`、導出可能なフィールドの回避。
- **概念モデリングと責務（Conceptual modeling & responsibility）** — スキーマごとの単一責務、enum ごとに 1 つの分類軸、ドメインと UI 表示の分離、サーバー側での権威ある計算、外部のコード体系を漏洩させないこと。
- **一貫性（Consistency）** — タグ・パス・スキーマ・enum・プロパティ間でのスペル・大文字小文字・複数形の統一、説明と実装の一致、一貫したページネーション。
- **直感的な理解しやすさ（Intuitive understandability）** — マジックナンバーを enum で置き換えること、自己説明的な enum 値、前方互換性のためのオープン enum とクローズド enum、自己完結した説明、不要なフィールドの削除。
- **セキュリティと認証（Security & auth）** — 共有ヘッダーを再利用可能なパラメーターとして集約すること、サーバー間 webhook の分離、外部 API スキーマを実際の挙動に根拠づけること。
- **仕様の健全性（Spec health）** — 信頼できる唯一の情報源、検証済みの仕様、修正のファイル横断での反映。

## 使用例

- [`examples/spectral/`](./examples/spectral) —
  静的解析で判定できる 24 ルールを実装した Spectral ルールセットです。各ルールが実際に発火することを確認するための fixture を同梱しています。宣言的な部分は [vacuum](https://github.com/daveshanley/vacuum) でもそのまま動きます。
- [`examples/github-actions/openapi-ai-review.yml`](./examples/github-actions/openapi-ai-review.yml) —
  PR の OpenAPI 差分を本ルールに照らしてレビューし、インラインコメントを投稿する、最小構成の GitHub Actions ワークフローです（レビュー言語は `en`/`ja` で切り替え可能）。

linter と LLM レビューは代替ではなく補完の関係にあります。`principles.md` の大半（概念の境界、責務の分割、英語として正しいか）には誠実な機械的代理指標が存在せず、無理にルール化すると「linter を通すために spec を歪める」方向に働きます。
[`examples/README.md`](./examples/README.md) を参照してください。

## 関連文献

本ルールセットは、以下の権威ある広く参照される情報源と照合されており、それらと概ね整合しています。

### 公式・仕様

- **OpenAPI Initiative — Best Practices** — デザインファースト、信頼できる唯一の情報源、バージョン管理、コンポーネントの再利用、タグ。<https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — 仕様そのもの（`oneOf`/`anyOf`/`allOf`、`discriminator`、`nullable`、フォーマットを含む）。<https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — OpenAPI が基盤とするスキーマ語彙。<https://json-schema.org/>

### 業界の API 設計ガイドライン

- **Zalando RESTful API Guidelines** — 最も網羅的な公開企業ガイドライン。命名、null の扱い（ルール 122–124）、date-time フォーマット（169）、拡張可能な enum（`x-extensible-enum`、112）、継承より合成（173）、共通フィールド（174）、ページネーション（159–161）。<http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — リソース指向設計、一貫した語彙、リソース命名。<https://google.aip.dev/> · AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines**（Azure & Graph）— ブール値の命名、required と nullable、required フィールドに関する破壊的変更のルール。<https://github.com/microsoft/api-guidelines>

### 実務者向けリファレンス

- **Speakeasy — Null in OpenAPI** — オプショナルか nullable かという 3 状態問題と、その SDK 上のコスト。<https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — オープン enum とクローズド enum、前方互換性。<https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — 公開 API 設計ガイドラインを厳選して集めたコレクション。<https://apistylebook.com/>

### 本ルールセットを超えて参照する価値のあるトピック

文献では重視されているものの、本ルールセットでは現状ごく軽くしか扱っていない領域です。関連する場合は、上記の情報源を参照する価値があります。

- 標準化されたエラーフォーマット — **RFC 9457 / RFC 7807（Problem Details）**。
- レスポンス側のページネーション形状（カーソルページネーション、リンクを伴う標準的なページングオブジェクト）。
- 冪等性と楽観的ロック（`ETag` / `If-Match`）。
- 標準的な値フォーマット — ISO 4217（通貨）、ISO 3166（国）、ISO 639（言語）。
- API バージョニング戦略の具体（URL パス vs メディアタイプ vs ヘッダー）。
- `additionalProperties` / マップと辞書の扱い。

## ライセンス

[MIT](./LICENSE) © 2026 Kotaro Matsumoto
