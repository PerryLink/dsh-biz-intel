<div align="center">

# dsh-biz-intel

**面向 DSH 0.4.x 的企业工商、风险与多级股权穿透查询插件**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel`（Cordis ID：`perrylink-biz-intel`）专为投研、法务与招投标尽调打造，建立“本地 TTL 缓存 → 费用预估 → 日预算硬熔断 + 429 退避”三重保护，提供企业工商基础画像、司法/失信/行政处罚风险核查与带环路检测的多级股权穿透计算，彻底杜绝商业工商接口的积分黑洞。

## 核心能力

- **本地 TTL 缓存优先**：重复查询同一统一社会信用代码或企业名称时直接命中本地缓存，零重复扣费。
- **日预算硬熔断（Budget Guard）**：可配置每日最大查询次数与费用上限，超限自动阻断外部计费调用。
- **带环路检测的股权穿透**：支持多层股东股权比例连乘汇总，识别最终受益人及投标主体间的交叉持股关联。
- **零明文凭据边界**：外部数据源密钥通过 `dsh-keyseam` 句柄隔离管理，绝不将 AppKey/Secret 写入对话或日志。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `biz_lookup_profile` | R0 本地只读/缓存优先 | 查询企业工商基础信息、存续状态、注册资本与统一社会信用代码 |
| `biz_check_risks` | R0 本地只读/缓存优先 | 核查失信被执行、司法诉讼、经营异常与行政处罚风险项 |
| `biz_equity_trace` | R0 本地只读/缓存优先 | 执行多级股权穿透计算，识别最终受益人与关联交叉持股 |
| `biz_cache_status` | R0 本地只读 | 查看本地工商缓存命中统计、条目数与 TTL 过期状态 |
| `biz_budget_guard` | R1 本地写入 | 查询或调整每日查询次数/费用上限并触发超额熔断保护 |

## 快速安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置中填写任何必填或可选配置项；外部工商数据源凭据请统一经 `dsh-keyseam` 句柄管理。

## 安全与数据边界

- **执行隔离级别**：`Controlled Local Cache + Keyseam Ref` —— 优先命中本地 TTL 缓存，涉及外部工商数据源时经 `dsh-keyseam` 句柄鉴权并受日预算硬熔断保护。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 企业画像、风险条目与股权穿透结果会进入宿主 LLM 上下文，取决于宿主机模型端点。
- **非官方征信声明**：输出仅供投研、法务与采购尽调辅助参考，不替代官方企业信用信息公示系统证明文件。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源许可：[LICENSE](LICENSE)
