<div align="center">

# dsh-biz-intel

**面向 DSH 0.4.x 的企業工商、風險與多級股權穿透查詢外掛**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel`（Cordis ID：`perrylink-biz-intel`）專為投研、法務與招投標盡職調查打造，透過本地 TTL 快取、日預算硬熔斷與帶環路偵測的多級股權穿透計算，避免商業工商介面重複扣費。

## 核心能力

- **本地 TTL 快取優先**：重複查詢同一企業時直接命中本地快取，零重複計費。
- **日預算硬熔斷**：可設定每日最大呼叫次數與費用上限，超限自動攔截外部計費請求。
- **帶環路偵測的股權穿透**：計算多層股東持股比例並識別最終受益人與交叉持股關聯。
- **零明文憑證邊界**：外部資料源金鑰統一由 `dsh-keyseam` 託管。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `biz_lookup_profile` | R0 本地唯讀/快取優先 | 查詢企業工商基礎資訊、存續狀態、註冊資本與統一社會信用代碼 |
| `biz_check_risks` | R0 本地唯讀/快取優先 | 核查失信被執行、司法訴訟、經營異常與行政處罰風險項 |
| `biz_equity_trace` | R0 本地唯讀/快取優先 | 執行多級股權穿透計算，識別最終受益人與交叉持股 |
| `biz_cache_status` | R0 本地唯讀 | 檢視本地快取命中統計、條目數與 TTL 狀態 |
| `biz_budget_guard` | R1 本地寫入 | 查詢或調整每日查詢次數/費用上限並觸發超額熔斷 |

## 快速安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## 配置說明

本外掛採用零配置設計，開箱即用；外部工商資料源憑證請統一透過 `dsh-keyseam` 管理。

## 安全與資料邊界

- **執行隔離等級**：`Controlled Local Cache + Keyseam Ref` —— 優先命中本地快取，外部呼叫經 `dsh-keyseam` 鑑權並受日預算熔斷保護。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)` —— 企業畫像與穿透結果進入宿主 LLM 上下文，取決於宿主模型端點。
- **非官方徵信聲明**：輸出僅供盡調輔助參考，不取代官方信用公示證明文件。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：[LICENSE](LICENSE)
