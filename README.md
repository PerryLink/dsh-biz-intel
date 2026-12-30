# dsh-biz-intel

[![npm version](https://img.shields.io/npm/v/dsh-biz-intel?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-biz-intel)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-biz-intel?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-biz-intel?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的企业工商、风险与股权穿透查询插件：内置本地 TTL 缓存、日预算硬熔断护栏与 `dsh-keyseam` 凭据句柄隔离，专为投研、法务与招投标尽调打造，杜绝积分黑洞。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Controlled Local Cache + Keyseam Ref`（默认优先命中本地 TTL 缓存，涉及外部工商数据源时经 `dsh-keyseam` 句柄鉴权且受日预算熔断）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（企业画像、风险条目与股权穿透结果会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-biz-intel`（Cordis 行 ID `perrylink-biz-intel`）针对企查查/天眼查类商业接口按次计费、容易在循环查数十家供应商时意外烧干积分的痛点，建立“本地 TTL 缓存 → 单次费用预估 → 日预算硬熔断 + 429 退避”三重保护。支持企业工商基础画像、司法/失信/行政处罚风险核查、多级股权穿透与实控人识别，天然适配招投标围标关联核查与合同签约前背景尽调。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

2. 确认 profile 中已挂载 `perrylink-biz-intel`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-biz-intel'
```

### 装完后第一句试试

> 先检查当前工商查询的日预算余额和本地缓存状态，再查询目标供应商的工商画像、高危司法风险与三层股权穿透图。

卸载请执行 `dsh plugin --profile <name> remove dsh-biz-intel`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **本地 TTL 缓存优先**：重复查询同一统一社会信用代码或企业名称时直接命中本地缓存，零重复扣费。
- **日预算硬熔断（Budget Guard）**：可配置每日最大调用次数与费用上限，超限自动拦截并提示，彻底杜绝积分黑洞。
- **股权穿透与实控人计算**：支持多层股东股权比例连乘汇总，识别最终受益人及多家投标主体间的交叉持股关联。
- **零明文凭据边界**：外部数据源密钥通过 `dsh-keyseam` 句柄管理，绝不将 AppKey/Secret 写入对话或本地日志。

## 工作原理

每次查询先通过 `biz_budget_guard` 核验当日剩余额度并检查 `biz_cache_status` 的本地 TTL 缓存；未命中时记录消耗成本并将结果原子写入本地缓存库；股权穿透引擎对多级股东关系执行有向无环图遍历（带环路检测防死循环），输出精简 `<= 8 KB` 决策摘要。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `biz_lookup_profile` | R0（只读/缓存优先） | 查询企业工商基础信息、存续状态、注册资本与统一社会信用代码 |
| `biz_check_risks` | R0（只读/缓存优先） | 核查失信被执行、司法诉讼、经营异常与行政处罚风险项 |
| `biz_equity_trace` | R0（只读/缓存优先） | 执行多级股权穿透计算，识别最终受益人与关联交叉持股 |
| `biz_cache_status` | R0（只读） | 查看本地工商缓存命中统计、条目数与 TTL 过期状态 |
| `biz_budget_guard` | R1（本地写入） | 查询或调整每日查询次数/费用上限并触发超额熔断保护 |

## 配置

```yaml
- insert:
    - id: perrylink-biz-intel
      name: 'dsh-biz-intel'
```

## 安全边界、权限与已知限制

- **费用硬闸**：超过日预算阈值时强制拒绝对外计费请求，必须由用户显式提高额度或使用缓存结果。
- **数据实效性提示**：缓存结果均带 `fetchedAt` 与 `ttlSeconds` 时间戳，重大签约或投标前建议核对时效。
- **非官方征信报告**：输出仅供投研、法务与采购尽调辅助参考，不替代官方企业信用信息公示系统证明文件。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **批量查 50 家供应商会把我的 API 积分刷光吗？**
  不会。先命中本地缓存，再受 `biz_budget_guard` 日预算上限强制熔断保护。
- **股权穿透遇到交叉环形持股会死循环吗？**
  不会。穿透引擎内置已访问节点集合与最大层数上限，遇到环路会自动截断并标注。
- **离线环境下能测试和使用吗？**
  可以。本地缓存库支持离线导入与完整查询、风险核查及股权穿透计算。

## 生态与互操作

可与 `dsh-keyseam`（凭据托管）、`dsh-bid-qual-check` / `dsh-bid-health-check`（招投标关联排查）及 `dsh-contract-suite`（签约主体尽调）无缝协同。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-biz-intel`
<!-- /automd:footer -->
