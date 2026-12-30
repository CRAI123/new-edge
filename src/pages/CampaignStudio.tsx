import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Download, LoaderCircle, Sparkles, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useUserStore } from '@/store/useUserStore'
import { campaignTemplate, isTeam, parseBrief, roles, stepCount, teams, type Brief, type Role } from '../../shared/campaign'
import { parsePlan, type Plan } from '../../shared/maker'
import { examples } from './agentCatalog'
import './campaignStudio.css'

const endpoint = (import.meta.env.VITE_API_BASE_URL || '') + '/api/maker'
const storageKey = 'rayzo.campaign.resume'
type Props = { role: Role; template?: Brief; resume: boolean; close: () => void }

function initial({role, template, resume}: Props): Brief {
  if (resume) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null')
      const brief = parseBrief(saved?.brief)
      if (brief?.role === role && Date.now() - saved.at < 1800000) return brief
    } catch { /* Storage is optional. */ }
  }
  return template || { task:'marketing', role, product:'', audience:'', goal:'' }
}

export default function CampaignStudio(props: Props) {
  const [brief, setBrief] = useState(() => initial(props))
  const [status, setStatus] = useState<{configured:boolean;preview:boolean}>()
  const [result, setResult] = useState<{plan: Plan; source: string}>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const user = useUserStore(s => s.user)
  const dialog = useRef<HTMLDialogElement>(null)
  const request = useRef<AbortController>()
  const current = roles[brief.role]
  const { pathname } = useLocation()
  const members = isTeam(brief.role) ? teams[brief.role].members : null
  const sample = brief.role === 'release' || brief.role === 'recruit' ? examples[brief.role] : examples.opening
  const loginPath = '/auth?mode=login&callback=' + encodeURIComponent(pathname + '?studio=' + brief.role + '&resume=1')
  const canGenerate = status?.configured && (user || status.preview)

  useEffect(() => {
    const modal = dialog.current!
    const previous = document.body.style.overflow
    modal.showModal()
    document.body.style.overflow = 'hidden'
    if (props.resume) {
      try { sessionStorage.removeItem(storageKey) } catch { /* Optional. */ }
    }
    const ac = new AbortController()
    const timeout = window.setTimeout(() => ac.abort(), 6000)
    fetch(endpoint + '/status', {signal:ac.signal}).then(r => r.json())
      .then(data => setStatus({configured:data.configured === true, preview:data.preview === true}))
      .catch(() => setStatus({configured:false, preview:false})).finally(() => clearTimeout(timeout))
    return () => {
      ac.abort()
      request.current?.abort()
      document.body.style.overflow = previous
      modal.close()
    }
  }, [props.resume])

  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0
  }, [result])

  function saveBrief() {
    try { sessionStorage.setItem(storageKey, JSON.stringify({brief,at:Date.now()})) } catch { /* Optional. */ }
  }

  async function run(ai: boolean) {
    const input = parseBrief(brief)
    if (!input) { setError('请填写产品、目标人群和推广目标，不能只填空格。'); return }
    setError('')
    setCopied(false)
    if (!ai) {
      setResult({source:'模板草稿', plan:campaignTemplate(input)})
      return
    }
    if (!canGenerate || busy) return
    const controller = new AbortController()
    request.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 32000)
    setBusy(true)
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token
      const response = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json', ...(token && {Authorization:'Bearer ' + token})},
        body:JSON.stringify(input), signal:controller.signal,
      })
      const data = await response.json()
      if (!response.ok) {
        setError(typeof data.error === 'string' ? data.error : '暂时无法生成，请重试或使用模板。')
        return
      }
      const plan = parsePlan(data.plan, stepCount(brief.role))
      if (!plan) throw new Error('Invalid output')
      setResult({source:'AI 定制', plan})
    } catch {
      setError('AI 服务未能返回完整方案，请稍后重试。也可以先生成模板草稿。')
    } finally {
      clearTimeout(timeout)
      setBusy(false)
    }
  }

  function heading(i:number, title:string) {
    const member = members?.[i]
    return (i + 1) + '. ' + (member ? roles[member[0]].name + ' · ' : '') + title
  }
  function asText() {
    if (!result) return ''
    return [brief.product + ' · ' + current.output, result.source + ' · 睿造云', result.plan.summary,
      ...result.plan.steps.map((step,i) => heading(i, step.title) + '\n' + step.body)].join('\n\n')
  }
  function download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['\ufeff', asText()], {type:'text/plain;charset=utf-8'}))
    link.download = '睿造云-' + current.output + '.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  async function copy() {
    try { await navigator.clipboard.writeText(asText()); setCopied(true); setError('') }
    catch { setError('浏览器未允许复制，请下载方案或手动选择文字。') }
  }

  return <dialog ref={dialog} className="rz-studio" aria-labelledby="studio-title" onCancel={props.close}
    onClick={e => { if (e.target === e.currentTarget) props.close() }}>
    <div className="rz-sheet">
      <div className="rz-studio-head">
        <div className="rz-kicker"><Sparkles size={15} />{result ? result.source : '睿造云工作台'}</div>
        <button className="rz-dismiss" aria-label="关闭工作台" onClick={props.close}><X size={20} /></button>
      </div>
      <h2 id="studio-title">{result ? current.output : '这次想推广什么？'}</h2>
      {result ? <div className="rz-results" aria-live="polite">
        <p>{result.plan.summary}</p>
        {result.plan.steps.map((step,i) => <div key={i}><h3>{heading(i, step.title)}</h3><p>{step.body}</p></div>)}
        <div className="rz-controls">
          <button className="rz-back" onClick={() => { setResult(undefined); setError('') }}><ArrowLeft size={16} /> 修改需求</button>
          <button className="rz-btn btn-secondary" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? '已复制' : '复制'}</button>
          <button className="rz-btn btn-primary" onClick={download}><Download size={16} /> 下载方案</button>
        </div>
      </div> : <form onSubmit={e => { e.preventDefault(); run(false) }}>
        <fieldset disabled={busy}>
          <label>交付内容
            <select value={brief.role} onChange={e => setBrief({...brief, role: e.target.value as Role})}>
              {Object.entries(roles).map(([id, role]) => <option key={id} value={id}>{role.name} · {role.output}</option>)}
            </select>
          </label>
          {members && <p className="rz-assignment">{members.map(([id,task]) =>
            <span key={id}>{roles[id].name} · {task}</span>)}</p>}
          <div className="rz-field-pair">
            <label>品牌、产品或活动<input required maxLength={60} value={brief.product} placeholder="如，巷口茶铺的桂花乌龙" onChange={e => setBrief({...brief, product:e.target.value})} /></label>
            <label>目标人群<input required maxLength={60} value={brief.audience} placeholder="如，附近的上班族" onChange={e => setBrief({...brief, audience:e.target.value})} /></label>
          </div>
          <label>推广目标与要求<textarea rows={3} required maxLength={320} value={brief.goal} placeholder="描述你的目标，也可以加上预算、渠道或想结合的热点。"
            onChange={e => setBrief({...brief, goal:e.target.value})} /></label>
          <div className="rz-helper"><button type="button" onClick={() => { setBrief({task:'marketing', role:brief.role, product:sample.product, audience:sample.audience, goal:sample.goal}); setError('') }}>填入{sample.label}示例</button><span>{brief.goal.length} / 320</span></div>
        </fieldset>
        <p className="rz-hint">{canGenerate ? '模板在本地生成。选择 AI 定制将把以上内容发给模型，请勿填写敏感信息。' :
          status?.configured ? '免费生成模板草稿，登录后可根据你的要求定制 AI 方案。' : '模板草稿可免费使用，无需登录。'}</p>
        <div className="rz-controls">
          <button disabled={busy} type="submit" className={'rz-btn ' + (canGenerate ? 'btn-secondary' : 'btn-primary')}>生成模板草稿 <ArrowRight size={17} /></button>
          {canGenerate ? <button disabled={busy} type="button" className="rz-btn btn-primary" onClick={() => run(true)}>
            {busy ? <><LoaderCircle className="animate-spin" size={17} /> 正在生成…</> : <><Sparkles size={17} /> AI 定制方案</>}
          </button> : status?.configured && <Link to={loginPath} onClick={saveBrief} className="rz-btn btn-secondary">登录使用 AI</Link>}
        </div>
      </form>}
      {error && <p className="rz-error" role="alert">{error}</p>}
    </div>
  </dialog>
}
