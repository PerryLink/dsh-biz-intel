import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { BizIntelFacade } from '../core/facade.js'
import { createTools } from './tools.js'

export const name = 'dsh-biz-intel'
export const inject = ['tools']

export * from '../core/facade.js'

export async function apply(ctx: Context): Promise<void> {
  const baseDir =
    process.env.DSH_BIZ_INTEL_HOME ??
    path.join(process.env.DSH_HOME ?? process.cwd(), 'storages', 'dsh-biz-intel')

  const fiber = (ctx as { fiber?: { isDisposed?: boolean; uid?: number | null; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return

  const facade = new BizIntelFacade(baseDir)
  const host = ctx as unknown as {
    tools?: { register: (tool: unknown) => (() => void) | void }
    effect?: (callback: () => (() => void) | void, label?: string) => void
  }

  const registerTools = () => {
    const disposers = createTools(facade, fiber?.signal).map((tool) => host.tools?.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        const dispose = disposers[i]
        if (typeof dispose === 'function') dispose()
      }
    }
  }

  if (typeof host.effect === 'function') host.effect(registerTools, 'dsh-biz-intel: tools')
  else registerTools()
}
