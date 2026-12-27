import { defineTool } from '@deepseek-ai/dsh-tools'
import { BizIntelError, type BizIntelFacade, type BizProvider } from '../core/facade.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

function wrapErr(err: unknown): Error {
  if (err instanceof BizIntelError) return new Error(JSON.stringify(err.toPayload()))
  return new Error(
    JSON.stringify({
      code: 'E_BIZ_INTERNAL',
      message: err instanceof Error ? err.message : String(err),
      retryable: false,
      nextStep: 'Verify query parameters and provider configuration.',
    }),
  )
}

function assertNotAborted(fiberSignal?: AbortSignal, execSignal?: AbortSignal): void {
  const signals = [fiberSignal, execSignal].filter((s): s is AbortSignal => Boolean(s))
  if (signals.length === 0) return
  const merged = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
  if (merged.aborted) throw new Error('Operation cancelled')
}

export function createTools(facade: BizIntelFacade, fiberSignal?: AbortSignal) {
  const bizLookupProfile = defineTool({
    name: 'biz_lookup_profile',
    isConcurrencySafe: (args: unknown) => Boolean((args as { dry_run?: boolean } | undefined)?.dry_run),
    description:
      'Look up enterprise registration profile (tier: minimal_verify, 1 credit on cache miss; 0 credits on local TTL cache hit). Set dry_run=true to preview credit cost first.',
    parameters: {
      company_query: { type: 'string', required: true, description: 'Company name or 18-char USCC' },
      provider: { type: 'string', enum: ['qichacha', 'tianyancha', 'qixinbao'], description: 'Provider (default qichacha)' },
      dry_run: { type: 'boolean', description: 'Preview cache hit / credit estimate without spending credits' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          cache_hit: { type: 'boolean', required: true },
          dry_run: { type: 'boolean', required: true },
          credits_charged: { type: 'number', required: true },
          estimated_credits: { type: 'number', required: true },
          remaining_daily_credits: { type: 'number', required: true },
          proxy_warning: { type: 'string' },
          summary_json: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Profile (${value.cache_hit ? 'CACHE HIT, 0 credits' : value.dry_run ? `DRY-RUN, est ${value.estimated_credits} credits` : `LIVE, -${value.credits_charged} credits`}; remaining ${value.remaining_daily_credits})\n${value.proxy_warning ? `WARN: ${value.proxy_warning}\n` : ''}${value.summary_json}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      try {
        const res = await facade.query({
          companyQuery: args.company_query,
          tier: 'minimal_verify',
          provider: args.provider as BizProvider | undefined,
          dryRun: args.dry_run,
        })
        return {
          cache_hit: res.cacheHit,
          dry_run: res.dryRun,
          credits_charged: res.creditsCharged,
          estimated_credits: res.estimatedCredits,
          remaining_daily_credits: res.remainingDailyCredits,
          ...(res.proxyWarning ? { proxy_warning: res.proxyWarning } : {}),
          summary_json: JSON.stringify(res.data ?? { status: 'dry_run_preview' }).slice(0, 5000),
        }
      } catch (err) {
        throw wrapErr(err)
      }
    },
  })

  const bizCheckRisks = defineTool({
    name: 'biz_check_risks',
    isConcurrencySafe: (args: unknown) => Boolean((args as { dry_run?: boolean } | undefined)?.dry_run),
    description:
      'Run bidding due-diligence (bid_dd, 4 credits) or full judicial/tax risk check (full_risk, 8 credits) with local TTL cache and daily budget circuit breaker.',
    parameters: {
      company_query: { type: 'string', required: true, description: 'Company name or USCC' },
      depth: { type: 'string', enum: ['bid_dd', 'full_risk'], description: 'Risk depth tier (default bid_dd)' },
      provider: { type: 'string', enum: ['qichacha', 'tianyancha', 'qixinbao'], description: 'Provider (default qichacha)' },
      dry_run: { type: 'boolean', description: 'Preview credit cost without calling live API' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          cache_hit: { type: 'boolean', required: true },
          credits_charged: { type: 'number', required: true },
          remaining_daily_credits: { type: 'number', required: true },
          summary_json: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(`Risk check (${value.cache_hit ? 'cache hit' : `-${value.credits_charged} credits`}, remaining ${value.remaining_daily_credits}):\n${value.summary_json}`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      try {
        const res = await facade.query({
          companyQuery: args.company_query,
          tier: args.depth === 'full_risk' ? 'full_risk' : 'bid_dd',
          provider: args.provider as BizProvider | undefined,
          dryRun: args.dry_run,
        })
        return {
          cache_hit: res.cacheHit,
          credits_charged: res.creditsCharged,
          remaining_daily_credits: res.remainingDailyCredits,
          summary_json: JSON.stringify(res.data ?? { status: 'dry_run_preview', estimated_credits: res.estimatedCredits }).slice(0, 5000),
        }
      } catch (err) {
        throw wrapErr(err)
      }
    },
  })

  const bizEquityTrace = defineTool({
    name: 'biz_equity_trace',
    isConcurrencySafe: (args: unknown) => Boolean((args as { dry_run?: boolean } | undefined)?.dry_run),
    description:
      'Trace shareholders, actual controller, and beneficial owners (tier: equity_trace, 5 credits on cache miss).',
    parameters: {
      company_query: { type: 'string', required: true, description: 'Company name or USCC' },
      provider: { type: 'string', enum: ['qichacha', 'tianyancha', 'qixinbao'], description: 'Provider (default qichacha)' },
      dry_run: { type: 'boolean', description: 'Preview credit cost without calling live API' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          cache_hit: { type: 'boolean', required: true },
          credits_charged: { type: 'number', required: true },
          remaining_daily_credits: { type: 'number', required: true },
          summary_json: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(`Equity trace (${value.cache_hit ? 'cache hit' : `-${value.credits_charged} credits`}, remaining ${value.remaining_daily_credits}):\n${value.summary_json}`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      try {
        const res = await facade.query({
          companyQuery: args.company_query,
          tier: 'equity_trace',
          provider: args.provider as BizProvider | undefined,
          dryRun: args.dry_run,
        })
        return {
          cache_hit: res.cacheHit,
          credits_charged: res.creditsCharged,
          remaining_daily_credits: res.remainingDailyCredits,
          summary_json: JSON.stringify(res.data ?? { status: 'dry_run_preview', estimated_credits: res.estimatedCredits }).slice(0, 5000),
        }
      } catch (err) {
        throw wrapErr(err)
      }
    },
  })

  const bizCacheStatus = defineTool({
    name: 'biz_cache_status',
    isConcurrencySafe: () => true,
    description:
      'Inspect local TTL cache hit inventory, daily credit usage, and proxy/non-CN IP risk warning (0 credits).',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          valid_cached: { type: 'number', required: true },
          expired_cached: { type: 'number', required: true },
          daily_budget_credits: { type: 'number', required: true },
          spent_today: { type: 'number', required: true },
          remaining_today: { type: 'number', required: true },
          proxy_warning: { type: 'string' },
        },
      },
      render: (_args, value) =>
        text(
          `Cache: ${value.valid_cached} valid / ${value.expired_cached} expired | Daily credits: ${value.spent_today}/${value.daily_budget_credits} (remaining ${value.remaining_today})${value.proxy_warning ? `\nWARN: ${value.proxy_warning}` : ''}`,
        ),
    },
    async execute(_args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const s = await facade.getCacheStatus()
      return {
        valid_cached: s.validCached,
        expired_cached: s.expiredCached,
        daily_budget_credits: s.dailyBudgetCredits,
        spent_today: s.spentToday,
        remaining_today: s.remainingToday,
        ...(s.proxyWarning ? { proxy_warning: s.proxyWarning } : {}),
      }
    },
  })

  const bizBudgetGuard = defineTool({
    name: 'biz_budget_guard',
    isConcurrencySafe: () => false,
    description:
      'Configure the hard daily credit circuit breaker to prevent runaway enterprise API charges.',
    parameters: {
      daily_budget_credits: { type: 'number', required: true, description: 'New daily credit hard cap (0–10000)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          daily_budget_credits: { type: 'number', required: true },
          spent_today: { type: 'number', required: true },
          remaining_today: { type: 'number', required: true },
        },
      },
      render: (_args, value) =>
        text(`Daily credit cap set to ${value.daily_budget_credits} (spent ${value.spent_today}, remaining ${value.remaining_today}).`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      try {
        const res = await facade.setDailyBudget(args.daily_budget_credits)
        return {
          daily_budget_credits: res.dailyBudgetCredits,
          spent_today: res.spentToday,
          remaining_today: res.remainingToday,
        }
      } catch (err) {
        throw wrapErr(err)
      }
    },
  })

  return [bizLookupProfile, bizCheckRisks, bizEquityTrace, bizCacheStatus, bizBudgetGuard]
}
