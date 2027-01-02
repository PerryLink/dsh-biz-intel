<div align="center">

# dsh-biz-intel

**DSH 0.4.x 向けの企業登記・リスク審査・多層持株トレースプラグイン（ローカル TTL キャッシュ＆日次予算ガード付き）**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · ゼロ設定

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel`（Cordis ID: `perrylink-biz-intel`）は、ローカル TTL キャッシュ、日次クレジット予算サーキットブレーカー、循環検知付きの多層持株トレースを備え、デューデリジェンスや調達審査における企業情報 API の過剰課金を防ぎます。

## 主な機能

- **ローカル TTL キャッシュ優先**：同一企業の再照会時はキャッシュから返し重複課金をゼロにします。
- **日次予算サーキットブレーカー**：上限到達時に外部課金 API 呼び出しを強制遮断します。
- **循環安全な持株比率トレース**：最終受益者や入札企業間の持ち合い関係を算出します。
- **平文認証情報ゼロ**：API キーは `dsh-keyseam` ハンドルで隔離管理します。

## ツール一覧

| ツール名 | リスクレベル | 説明 |
| --- | --- | --- |
| `biz_lookup_profile` | R0 キャッシュ優先読取 | 企業登記情報・営業状況・資本金・統一社会信用コードを照会します |
| `biz_check_risks` | R0 キャッシュ優先読取 | 訴訟・強制執行・経営異常・行政処分リスクを確認します |
| `biz_equity_trace` | R0 キャッシュ優先読取 | 多層持株トレースを実行し最終受益者と関連持ち合いを特定します |
| `biz_cache_status` | R0 ローカル読取専用 | ローカルキャッシュのヒット率・件数・TTL 状態を確認します |
| `biz_budget_guard` | R1 ローカル書込 | 日次クエリ回数・費用上限を照会または設定し超過時に遮断します |

## クイックインストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## 設定

本プラグインはゼロ設定で利用できます。外部企業情報ソースの認証情報は `dsh-keyseam` で管理してください。

## セキュリティとデータ境界

- **実行分離**：`Controlled Local Cache + Keyseam Ref` —— ローカルキャッシュを優先し、外部呼び出しは `dsh-keyseam` と日次予算ガードで保護されます。
- **エンドツーエンド境界**：`Egress: Unknown (Host-Managed)` —— 企業プロファイルとリスク要約は DSH ホストのモデル設定に従って LLM コンテキストへ渡されます。
- **免責境界**：デューデリジェンス補助用であり、公的企業信用証明書を代替するものではありません。

## ドキュメントとライセンス

- マーケット説明（中国語）：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- マーケット説明（英語）：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
