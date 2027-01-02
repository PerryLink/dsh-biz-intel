# dsh-biz-intel 截图分镜与采集计划

本插件暂未内嵌截图；在完成真实 `1440×900` 脱敏实拍前，11 语 README 严禁插入占位图标签。

## 采集目标与输出目录

- 目标分辨率：`1440×900` PNG（高分屏缩放 100%）
- 暂存采集目录：`C:\dshcap\dsh-biz-intel\`
- 脱敏要求：严禁出现真实商业接口 AppKey/Secret、真实自然人身份证号或未脱敏敏感客户企业，统一使用合成演练企业缓存数据。

## 3 张推荐实拍分镜

1. **`01-cache-and-profile.png`（本地缓存状态与企业画像命中）**
   - 展示 `biz_cache_status` 与 `biz_lookup_profile` 命中本地 TTL 缓存并返回企业基础画像与 `fetchedAt` 时间戳。
2. **`02-equity-and-risks.png`（风险核查与多级股权穿透）**
   - 展示 `biz_check_risks` 与 `biz_equity_trace` 输出司法风险摘要与带环路检测的三层股权穿透结果。
3. **`03-budget-circuit-breaker.png`（日预算硬熔断拦截）**
   - 展示 `biz_budget_guard` 在触及日查询/积分上限时拒绝外部计费请求的安全拦截提示。
