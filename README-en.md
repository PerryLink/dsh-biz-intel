<div align="center">

# dsh-biz-intel

**Enterprise registry, risk screening, and multi-tier equity penetration tracing with TTL cache and daily budget guard for DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel` (Cordis ID: `perrylink-biz-intel`) provides a controlled enterprise intelligence facade for due diligence across investment research, legal review, and procurement. It pairs a local TTL cache with a hard daily credit budget circuit breaker and cycle-safe multi-tier equity tracing, preventing runaway API spend.

## Key Features

- **Local TTL Cache First**: Reuses cached profiles by USCC or company name with zero duplicate API billing.
- **Daily Budget Circuit Breaker**: Enforces configurable daily call and credit caps, hard-blocking external billable calls once reached.
- **Cycle-Safe Equity Tracing**: Computes multi-tier ownership percentages with loop detection to surface ultimate beneficiaries and cross-shareholdings.
- **Zero Plaintext Credentials**: Manages external provider keys strictly via `dsh-keyseam` handles.

## Tools Overview

| Tool | Risk Level | Description |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Cache-First Read | Queries business registration profile, operating status, capital, and USCC |
| `biz_check_risks` | R0 Cache-First Read | Checks court enforcement, litigation, operating anomalies, and administrative penalties |
| `biz_equity_trace` | R0 Cache-First Read | Runs cycle-safe multi-tier equity tracing to identify ultimate beneficiaries and cross-holdings |
| `biz_cache_status` | R0 Local Read-Only | Inspects local cache hit statistics, entry counts, and TTL expiration |
| `biz_budget_guard` | R1 Local Write | Reads or updates daily query/credit limits and enforces hard circuit breaking |

## Quick Install

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## Configuration

This plugin is zero-config and works out of the box without plugin-level config keys. Manage external enterprise-registry credentials via `dsh-keyseam`.

## Security & Data Boundaries

- **Execution Isolation**: `Controlled Local Cache + Keyseam Ref` — prioritizes local TTL cache; external calls authenticate via `dsh-keyseam` handles behind a hard daily budget guard.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — profiles, risk summaries, and equity traces enter the host LLM context according to the host's model endpoint.
- **Compliance Notice**: Output is for due-diligence assistance only and does not replace official enterprise credit registry certificates.

## Documentation & License

- Market Listing (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Market Listing (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
