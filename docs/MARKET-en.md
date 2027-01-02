# dsh-biz-intel Market Listing (English)

## What Problem It Solves

Pay-per-call enterprise registry APIs (Qichacha, Tianyancha, Qixinbao) can burn through credits quickly when an agent loops across dozens of suppliers or bidders. `dsh-biz-intel` layers a local TTL cache, per-call cost checks, and a hard daily budget circuit breaker over enterprise profile lookup, litigation/sanction risk checks, and cycle-safe multi-tier equity penetration tracing.

## Core Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Cache-First Read | Queries business registration profile, operating status, capital, and USCC |
| `biz_check_risks` | R0 Cache-First Read | Checks court enforcement, litigation, operating anomalies, and administrative penalties |
| `biz_equity_trace` | R0 Cache-First Read | Traces multi-tier equity ownership with cycle detection to identify ultimate beneficiaries |
| `biz_cache_status` | R0 Local Read-Only | Inspects local cache hit statistics, entry counts, and TTL expiration |
| `biz_budget_guard` | R1 Local Write | Reads or updates daily query/credit limits and enforces hard circuit breaking |

## First Prompt to Try

> First check today's remaining enterprise-intel budget and local cache status, then look up the target supplier's registration profile, high-risk litigation records, and 3-tier equity ownership trace.

## Security & Privacy Boundaries

- **Execution Isolation**: `Controlled Local Cache + Keyseam Ref` — prioritizes local TTL cache; external registry calls authenticate via `dsh-keyseam` handles behind a daily budget guard with zero plaintext keys.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — profiles, risk summaries, and equity traces enter the host LLM context according to the host's model endpoint.
- **Compliance Notice**: Output is for due-diligence assistance only and does not replace official enterprise credit registry certificates.

## Compatibility & Install

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero native deps · Zero-Config
- Install: `dsh plugin --profile <name> add dsh-biz-intel`
