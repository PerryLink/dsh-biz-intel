import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { BizIntelError, BizIntelFacade, detectProxyWarning } from '../lib/core/facade.js'

test('BizIntelFacade: TTL cache hit (0 credits), daily budget circuit breaker & proxy check', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-biz-intel-test-'))
  let liveCalls = 0
  const facade = new BizIntelFacade(dir, {
    async liveFetcher({ companyQuery, tier }) {
      liveCalls += 1
      return { company: companyQuery, tier, status: '存续' }
    },
  })

  await facade.setDailyBudget(5)

  const dry = await facade.query({ companyQuery: '示例科技有限公司', tier: 'minimal_verify', dryRun: true })
  assert.equal(dry.cacheHit, false)
  assert.equal(dry.estimatedCredits, 1)
  assert.equal(liveCalls, 0)

  const live = await facade.query({ companyQuery: '示例科技有限公司', tier: 'minimal_verify' })
  assert.equal(live.cacheHit, false)
  assert.equal(live.creditsCharged, 1)
  assert.equal(live.remainingDailyCredits, 4)
  assert.equal(liveCalls, 1)

  const cached = await facade.query({ companyQuery: '示例科技有限公司', tier: 'minimal_verify' })
  assert.equal(cached.cacheHit, true)
  assert.equal(cached.creditsCharged, 0)
  assert.equal(liveCalls, 1)

  await assert.rejects(
    () => facade.query({ companyQuery: '示例科技有限公司', tier: 'full_risk' }),
    (err) => err instanceof BizIntelError && err.code === 'E_BIZ_BUDGET_EXCEEDED',
  )

  const warn = detectProxyWarning({ HTTPS_PROXY: 'socks5-proxy:7890' })
  assert.ok(warn && warn.includes('100002'))
})
