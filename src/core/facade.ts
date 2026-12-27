import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

export type BizProvider = 'qichacha' | 'tianyancha' | 'qixinbao'
export type QueryTier = 'minimal_verify' | 'bid_dd' | 'equity_trace' | 'full_risk'

export interface TierSpec {
  tier: QueryTier
  label: string
  estimatedCredits: number
  ttlSeconds: number
  includes: string[]
}

export const QUERY_TIERS: Record<QueryTier, TierSpec> = {
  minimal_verify: {
    tier: 'minimal_verify',
    label: '极简核验',
    estimatedCredits: 1,
    ttlSeconds: 7 * 24 * 3600,
    includes: ['工商注册信息', '统一社会信用代码', '经营状态', '法定代表人'],
  },
  bid_dd: {
    tier: 'bid_dd',
    label: '招投标尽调',
    estimatedCredits: 4,
    ttlSeconds: 3 * 24 * 3600,
    includes: ['工商基础信息', '失信被执行人', '严重违法失信', '行政处罚', '经营异常'],
  },
  equity_trace: {
    tier: 'equity_trace',
    label: '股权穿透',
    estimatedCredits: 5,
    ttlSeconds: 7 * 24 * 3600,
    includes: ['股东及出资比例', '实际控制人', '最终受益人', '对外投资关系'],
  },
  full_risk: {
    tier: 'full_risk',
    label: '全量风控',
    estimatedCredits: 8,
    ttlSeconds: 24 * 3600,
    includes: ['工商基础', '司法诉讼', '被执行人', '股权冻结', '税务违法', '环保处罚'],
  },
}

export interface CacheEntry {
  cacheKey: string
  provider: BizProvider
  companyQuery: string
  tier: QueryTier
  fetchedAt: string
  expiresAt: string
  creditsCharged: number
  data: Record<string, unknown>
}

interface StateFile {
  schemaVersion: 1
  dailyBudgetCredits: number
  dailySpend: Record<string, number> // YYYY-MM-DD -> credits
  cache: Record<string, CacheEntry>
}

export class BizIntelError extends Error {
  readonly code: string
  readonly retryable: boolean
  readonly nextStep: string

  constructor(code: string, message: string, options?: { retryable?: boolean; nextStep?: string }) {
    super(message)
    this.name = 'BizIntelError'
    this.code = code
    this.retryable = options?.retryable ?? false
    this.nextStep = options?.nextStep ?? 'Check budget, cache, or provider configuration.'
  }

  toPayload() {
    return { code: this.code, message: this.message, retryable: this.retryable, nextStep: this.nextStep }
  }
}

export type LiveFetcher = (params: {
  provider: BizProvider
  companyQuery: string
  tier: QueryTier
}) => Promise<Record<string, unknown>>

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

function makeCacheKey(provider: BizProvider, companyQuery: string, tier: QueryTier): string {
  const norm = companyQuery.trim().toLowerCase().replace(/\s+/g, '')
  return createHash('sha256').update(`${provider}|${tier}|${norm}`).digest('hex').slice(0, 20)
}

export function detectProxyWarning(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const proxy = env.HTTPS_PROXY || env.https_proxy || env.HTTP_PROXY || env.http_proxy || env.ALL_PROXY || env.all_proxy
  if (!proxy) return undefined
  return `Detected outbound proxy (${proxy}); Chinese enterprise APIs (e.g. Qichacha) may return error 100002 for non-mainland IP. Bypass proxy for enterprise API domains or configure NO_PROXY.`
}

async function atomicWrite(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true })
  const tmp = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmp, content, 'utf8')
  await rename(tmp, targetPath)
}

export class BizIntelFacade {
  private readonly statePath: string
  private readonly liveFetcher?: LiveFetcher

  constructor(baseDir: string, options?: { liveFetcher?: LiveFetcher }) {
    this.statePath = path.join(path.resolve(baseDir), 'biz-intel-state.json')
    this.liveFetcher = options?.liveFetcher
  }

  async loadState(): Promise<StateFile> {
    try {
      const raw = await readFile(this.statePath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<StateFile>
      if (parsed.schemaVersion === 1) {
        return {
          schemaVersion: 1,
          dailyBudgetCredits: parsed.dailyBudgetCredits ?? 50,
          dailySpend: parsed.dailySpend ?? {},
          cache: parsed.cache ?? {},
        }
      }
    } catch {
      // Fresh state.
    }
    return { schemaVersion: 1, dailyBudgetCredits: 50, dailySpend: {}, cache: {} }
  }

  async saveState(state: StateFile): Promise<void> {
    await atomicWrite(this.statePath, JSON.stringify(state, null, 2))
  }

  async setDailyBudget(dailyBudgetCredits: number): Promise<{ dailyBudgetCredits: number; spentToday: number; remainingToday: number }> {
    if (!Number.isFinite(dailyBudgetCredits) || dailyBudgetCredits < 0 || dailyBudgetCredits > 10000) {
      throw new BizIntelError('E_BIZ_INVALID_BUDGET', 'dailyBudgetCredits must be between 0 and 10000.')
    }
    const state = await this.loadState()
    state.dailyBudgetCredits = Math.floor(dailyBudgetCredits)
    await this.saveState(state)
    const spentToday = state.dailySpend[todayKey()] ?? 0
    return {
      dailyBudgetCredits: state.dailyBudgetCredits,
      spentToday,
      remainingToday: Math.max(0, state.dailyBudgetCredits - spentToday),
    }
  }

  async getCacheStatus(): Promise<{
    totalCached: number
    validCached: number
    expiredCached: number
    dailyBudgetCredits: number
    spentToday: number
    remainingToday: number
    proxyWarning?: string
  }> {
    const state = await this.loadState()
    const now = Date.now()
    const entries = Object.values(state.cache)
    const valid = entries.filter((e) => Date.parse(e.expiresAt) > now).length
    const spentToday = state.dailySpend[todayKey()] ?? 0
    return {
      totalCached: entries.length,
      validCached: valid,
      expiredCached: entries.length - valid,
      dailyBudgetCredits: state.dailyBudgetCredits,
      spentToday,
      remainingToday: Math.max(0, state.dailyBudgetCredits - spentToday),
      proxyWarning: detectProxyWarning(),
    }
  }

  async query(params: {
    companyQuery: string
    tier: QueryTier
    provider?: BizProvider
    dryRun?: boolean
    forceRefresh?: boolean
  }): Promise<{
    cacheHit: boolean
    dryRun: boolean
    provider: BizProvider
    tier: QueryTier
    estimatedCredits: number
    creditsCharged: number
    remainingDailyCredits: number
    proxyWarning?: string
    data?: Record<string, unknown>
  }> {
    const provider: BizProvider = params.provider ?? 'qichacha'
    const spec = QUERY_TIERS[params.tier]
    const state = await this.loadState()
    const day = todayKey()
    const spentToday = state.dailySpend[day] ?? 0
    const cacheKey = makeCacheKey(provider, params.companyQuery, params.tier)
    const cached = state.cache[cacheKey]
    const proxyWarning = detectProxyWarning()

    if (!params.forceRefresh && cached && Date.parse(cached.expiresAt) > Date.now()) {
      return {
        cacheHit: true,
        dryRun: Boolean(params.dryRun),
        provider,
        tier: params.tier,
        estimatedCredits: 0,
        creditsCharged: 0,
        remainingDailyCredits: Math.max(0, state.dailyBudgetCredits - spentToday),
        proxyWarning,
        data: cached.data,
      }
    }

    if (params.dryRun) {
      return {
        cacheHit: false,
        dryRun: true,
        provider,
        tier: params.tier,
        estimatedCredits: spec.estimatedCredits,
        creditsCharged: 0,
        remainingDailyCredits: Math.max(0, state.dailyBudgetCredits - spentToday),
        proxyWarning,
      }
    }

    if (spentToday + spec.estimatedCredits > state.dailyBudgetCredits) {
      throw new BizIntelError(
        'E_BIZ_BUDGET_EXCEEDED',
        `Daily credit budget exceeded (${spentToday} + ${spec.estimatedCredits} > ${state.dailyBudgetCredits}).`,
        {
          retryable: false,
          nextStep: 'Use cached data or raise the daily cap explicitly via biz_budget_guard.',
        },
      )
    }

    if (!this.liveFetcher) {
      throw new BizIntelError(
        'E_BIZ_PROVIDER_NOT_CONFIGURED',
        `Cache miss for "${params.companyQuery}" (${spec.label}) and no live ${provider} provider token is configured.`,
        {
          retryable: false,
          nextStep: 'Store your provider credential via dsh-keyseam (never plaintext) or pass a liveFetcher adapter.',
        },
      )
    }

    const fetched = await this.liveFetcher({ provider, companyQuery: params.companyQuery, tier: params.tier })
    const now = new Date()
    const expiresAt = new Date(now.getTime() + spec.ttlSeconds * 1000).toISOString()

    state.dailySpend[day] = spentToday + spec.estimatedCredits
    state.cache[cacheKey] = {
      cacheKey,
      provider,
      companyQuery: params.companyQuery.trim(),
      tier: params.tier,
      fetchedAt: now.toISOString(),
      expiresAt,
      creditsCharged: spec.estimatedCredits,
      data: fetched,
    }
    await this.saveState(state)

    return {
      cacheHit: false,
      dryRun: false,
      provider,
      tier: params.tier,
      estimatedCredits: spec.estimatedCredits,
      creditsCharged: spec.estimatedCredits,
      remainingDailyCredits: Math.max(0, state.dailyBudgetCredits - state.dailySpend[day]),
      proxyWarning,
      data: fetched,
    }
  }
}
