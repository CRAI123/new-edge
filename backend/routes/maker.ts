import express from 'express'
import { supabase } from '../utils/supabase.js'
import { danger, parseInput } from '../../shared/maker.js'
import { parseBrief } from '../../shared/campaign.js'
import { generatePlan, modelConfig } from '../utils/makerModel.js'

const router = express.Router()
// Single-process safeguards. Keep the paid endpoint signed-in by default.
const requests = new Map<string, { until: number; used: number }>()
function allow(key: string, limit: number) {
  const now = Date.now()
  if (requests.size > 2000) {
    for (const [k, v] of requests) if (v.until <= now) requests.delete(k)
    if (requests.size > 2000 && !requests.has(key)) return false
  }
  let state = requests.get(key)
  if (!state || state.until <= now) {
    state = {until: now + 60 * 60 * 1000, used:0}
    requests.set(key, state)
  }
  if (state.used >= limit) return false
  state.used++
  return true
}
function localPreview(req: express.Request, checkOrigin = true) {
  return process.env.RAYZO_AI_LOCAL_PREVIEW === '1' && process.env.NODE_ENV !== 'production' &&
    !process.env.VERCEL && ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '') &&
    (!checkOrigin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.origin || ''))
}

router.use((_req, res, next) => { res.set('Cache-Control','no-store'); next() })
router.get('/status', (req, res) => {
  res.json({configured: !!modelConfig(), preview: localPreview(req, false)})
})

router.post('/', async (req, res) => {
  if (!req.is('application/json') || Number(req.headers['content-length']) > 8192 || JSON.stringify(req.body || {}).length > 4096) {
    res.status(400).json({error:'请缩短输入后再试。'}); return
  }
  const input = parseBrief(req.body) || parseInput(req.body)
  if (req.body?.task === 'marketing' && !input) {
    res.status(400).json({error:'请检查产品、目标人群和推广目标。'}); return
  }
  if (!input || (input.task !== 'marketing' && danger(input))) {
    res.status(400).json({error:'请检查输入内容，涉及设备安全时请先停止使用。'}); return
  }
  if (!modelConfig()) { res.status(503).json({error:'暂未配置模型，本地方案仍可使用。'}); return }
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  let identity = ''
  if (token) {
    try {
      const {data, error} = await supabase.auth.getUser(token)
      if (!error && data.user && !data.user.is_anonymous) identity = data.user.id
    } catch {
      res.status(503).json({error:'暂时无法验证登录状态，请稍后再试。'}); return
    }
  } else if (localPreview(req)) {
    identity = 'local-preview'
  }
  if (!identity) { res.status(401).json({error:'请先登录，再使用 AI 生成。'}); return }
  if (!allow(identity, 12) || !allow('all', 120)) {
    res.status(429).json({error:'本小时生成次数已用完，请稍后再试。本地方案不受影响。'}); return
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 28000)
  res.once('close', () => controller.abort())
  try {
    const plan = await generatePlan(input, controller.signal)
    res.json({plan})
  } catch {
    if (!res.destroyed) res.status(502).json({error:'AI 暂时没有返回完整方案，请重试或使用本地草稿。'})
  } finally { clearTimeout(timer) }
})

export default router
