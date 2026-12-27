# dsh-biz-intel

[简体中文](README.md) | English

> Enterprise due-diligence, risk screening, ultimate beneficial owner (UBO) equity tracing, and API budget guard (`perrylink-biz-intel`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local cache-first with optional user-configured enterprise registry APIs (e.g., Qichacha / Tianyancha)
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-biz-intel` equips due-diligence, procurement, and legal workflows in DeepSeek Harness with structured corporate profile lookups, litigation/enforcement risk screening, multi-hop equity penetration, and strict per-day API cost caps so paid data calls never run away.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-biz-intel
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-biz-intel:
    cacheDir: ~/.dsh/biz-intel-cache
    cacheTtlHours: 168
    dailyBudgetUnits: 50
```

**First prompt to try**:

> Look up the corporate profile, litigation/enforcement risks, and 3-layer equity structure for this supplier, using cached records first and checking our remaining API budget.

## Core Capabilities

- **Corporate Profile Lookup**: Retrieves unified social credit code, legal representative, registered capital, and operating status (`biz_lookup_profile`).
- **Risk & Litigation Screening**: Flags abnormal operations, court enforcement records, tax arrears, and administrative penalties (`biz_check_risks`).
- **Multi-Hop Equity Tracing**: Computes indirect shareholding percentages and identifies ultimate beneficial owners (UBOs) (`biz_equity_trace`).
- **Cache & Cost Governance**: Inspects cache hit freshness (`biz_cache_status`) and enforces hard daily call budgets (`biz_budget_guard`).

## How It Works

1. Check `biz_budget_guard` and `biz_cache_status` before querying paid external providers.
2. Fetch or read cached company metadata with `biz_lookup_profile` and `biz_check_risks`.
3. Run `biz_equity_trace` to traverse parent/subsidiary ownership graphs and calculate effective control shares.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `biz_lookup_profile` | Retrieve company registration profile from local cache or configured provider | Updates local cache |
| `biz_check_risks` | Screen judicial, enforcement, regulatory, and operational risk signals | Updates local cache |
| `biz_equity_trace` | Trace multi-layer ownership paths and compute effective UBO shares | Read-only / cache update |
| `biz_cache_status` | Inspect cached entities, freshness timestamps, and hit rates | Read-only |
| `biz_budget_guard` | Check or enforce daily API call quotas before paid lookups | Read-only / updates quota ledger |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `cacheDir` | `string` | `~/.dsh/biz-intel-cache` | Local cache directory for corporate snapshots |
| `cacheTtlHours` | `number` | `168` | Cache expiration window in hours (default 7 days) |
| `dailyBudgetUnits` | `number` | `50` | Maximum paid provider calls permitted per day |

## Security & Privacy Boundaries

- **Offline-Safe by Default**: Works immediately with local fixtures and cached snapshots; external API calls only execute when the user supplies credentials via environment variables or `dsh-keyseam`.
- **Hard Spend Cap**: `biz_budget_guard` blocks unexpected API spend loops before requests are sent.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Can I run `dsh-biz-intel` without a paid API key?**
Yes. You can import local JSON/CSV registry exports or fixtures to run equity tracing and risk summaries completely offline.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-keyseam` for secure API credential storage and `dsh-esign-track` for vendor contract workflows.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
