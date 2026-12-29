import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Calculator, Check, Copy, Download, LoaderCircle, RotateCcw, Sparkles, Wrench, ArrowDown, AlertTriangle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { MATERIAL_PARAMS, TROUBLESHOOTING_DATA } from '../../shared/printing'
import {
  costFields, danger, estimate, examples, grades, localPlan, minutes, parseInput, parsePlan,
  printContext, safetyNote, schedule, tasks, titleFor, type Plan, type RequestData, type Task,
} from '../../shared/maker'
import './maker.css'

const modes = {
  lesson: { icon: BookOpen, name: '备课', form:'设计一节课', result:'课堂流程', cta:'生成教案', prompt:'例如，只有 1 台打印机，学生没有建模经验' },
  fix: { icon: Wrench, name:'打印排障', form:'描述打印问题', result:'排查清单', cta:'分析故障', prompt:'例如，首层正常，打印 20 分钟后左侧翘起，已清洁平台' },
  cost: { icon: Calculator, name:'成本优化', form:'输入打印用量', result:'成本明细', cta:'生成省钱建议', prompt:'例如，为社团打印 20 个徽章，需要保留正面细节' },
}
const endpoint = (import.meta.env.VITE_API_BASE_URL || '') + '/api/maker'
const sessionKey = 'rayzo.maker.pending'
type FormData = Record<string,string>
const asForm = (data: RequestData) => Object.fromEntries(Object.entries(data).map(([key,v])=> [key, String(v)]))
function initial(task: Task, params: URLSearchParams): FormData {
  const fields = asForm(examples[task])
  for (const key of Object.keys(fields)) {
    const v = params.get(key)
    if (v === null || key === 'task' || key === 'notes') continue
    if (key === 'topic') fields[key] = v.slice(0,120)
    if (key === 'grade' && grades.some(g=>g===v)) fields[key] = v
    if (key === 'material' && MATERIAL_PARAMS.some(m=>m.name===v)) fields[key] = v
    if (key === 'issue' && TROUBLESHOOTING_DATA.some(i=>i.id===v)) fields[key] = v
    if (task==='cost') fields[key] = v.slice(0,12)
  }
  if (params.get('resume')==='1') {
    try {
      const saved = JSON.parse(sessionStorage.getItem(sessionKey) || 'null')
      if (saved && saved.task === task && Date.now() - saved.at < 1800000 && parseInput(saved.input)) return asForm(saved.input)
    } catch { /* Storage is optional. */ }
  }
  return fields
}
function validate(form: FormData) {
  const data: Record<string,unknown> = {...form}
  for (const field of ['duration', ...costFields.map(([k])=>k)]) {
    if (field in form) data[field] = form[field].trim() === '' ? NaN : Number(form[field])
  }
  return parseInput(data)
}

function Related({topic,grade}:{topic:string;grade:string}) {
  const [list,setList] = useState<{title:string;category:string}[]>([])
  const [loaded,setLoaded] = useState(false)
  useEffect(()=>{
    let live = true
    supabase.from('resources').select('title,category').eq('status','published')
      .order('order_index',{ascending:true}).limit(200).then(({data})=>{
        if (live) {setList(data || []); setLoaded(true)}
      })
    return ()=>{live=false}
  },[])
  const tokens = topic.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]{2,}/g) || []
  const terms = new Set(tokens.flatMap(w=>/^[a-z0-9]+$/.test(w) ? [w] : Array.from({length:w.length-1},(_,i)=>w.slice(i,i+2))))
  const stage = ({'小学':'primary','初中':'middle','高中':'high'} as Record<string,string>)[grade]
  const matching = list.map(row=>{
    const title = row.title?.toLowerCase() || ''
    const match = [...terms].filter(term=>title.includes(term)).length
    const cat = row.category?.toLowerCase() || ''
    return {title:row.title, score:match ? match + (cat.includes(grade) || cat.includes(stage) ? 2 : 0) : 0}
  }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
  return <div className="mk-related">
    <div className="mk-line"><strong>相关课件</strong><Link to={'/resources?stage='+stage}>查看{grade}课件 <ArrowRight size={14}/></Link></div>
    {!loaded ? <small>正在匹配课件…</small> : matching.length ? matching.map(row=>
      <Link key={row.title} to={'/resources?search='+encodeURIComponent(row.title)}><BookOpen size={15}/>{row.title}</Link>
    ) : <small>暂未匹配到同名课件，可按学段继续查找。</small>}
  </div>
}

function summaryLines(input:RequestData) {
  if (input.task==='lesson') return [input.grade+' · '+input.duration+' 分钟']
  if (input.task==='fix') {
    const {material} = printContext(input)
    return danger(input) ? [] : ['喷嘴参考 '+material.nozzleTemp,'热床参考 '+material.bedTemp]
  }
  const c = estimate(input)
  return ['材料费 ¥'+c.material.toFixed(2),'电费 ¥'+c.electricity.toFixed(2),'合计 ¥'+c.total.toFixed(2)]
}

function AssistantForm({task,params}:{task:Task;params:URLSearchParams}) {
  const [form,setForm] = useState(()=>initial(task,params))
  const [plan,setPlan] = useState<Plan|null>(null)
  const [status,setStatus] = useState<{configured:boolean;preview:boolean}|null>(null)
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [login,setLogin] = useState(false)
  const [completed,setCompleted] = useState<number[]>([])
  const [copied,setCopied] = useState(false)
  const navigate = useNavigate()
  const controller = useRef<AbortController|null>(null)
  const paper = useRef<HTMLElement>(null)
  const current = modes[task]
  const input = validate(form)
  const warning = input && danger(input)
  const output = input && (plan || localPlan(input))
  const times = input?.task==='lesson' ? schedule(input.duration) : []
  const lines = input ? summaryLines(input) : []
  const heading = input ? titleFor(input) : ''
  const resultText = output && input ? [
    heading,lines.join('   '),plan ? 'AI 生成 · 请结合实际核对' : '本地参考方案',
    ...(task==='fix' ? [safetyNote] : []),
    ...(task==='cost' ? ['每件 '+form.grams+' 克，'+form.price+' 元/kg，'+form.hours+' 小时，'+form.watts+' 瓦，'+form.rate+' 元/度。仅含材料和用电。'] : []),
    output.summary,...output.steps.map((s,i)=> (i+1)+'、'+s.title+(times[i]?'（'+times[i]+' 分钟）':'')+'\n'+s.body)
  ].join('\n\n') : ''

  useEffect(()=>{
    const ac = new AbortController()
    let live = true
    const id = setTimeout(()=>ac.abort(),6000)
    fetch(endpoint+'/status',{signal:ac.signal}).then(r=>r.json()).then(s=>{ if (live) setStatus(s) }).catch(()=>{ if (live) setStatus({configured:false,preview:false}) }).finally(()=>clearTimeout(id))
    try { sessionStorage.removeItem(sessionKey) } catch { /* Storage is optional. */ }
    return ()=>{live=false;ac.abort();controller.current?.abort();controller.current=null}
  },[])

  function change(values:FormData) {
    controller.current?.abort()
    controller.current=null
    setBusy(false);setMessage('');setLogin(false);setPlan(null);setCompleted([]);setCopied(false)
    setForm({...form,...values})
  }
  function goToResult() {
    paper.current?.scrollIntoView({block:'start',behavior:'smooth'})
  }
  function goLogin() {
    if (!input) return
    try { sessionStorage.setItem(sessionKey, JSON.stringify({task,at:Date.now(),input})) }
    catch {setMessage('浏览器未允许临时保存，请先复制内容。');return}
    navigate('/auth?mode=login&callback='+encodeURIComponent('/ai?task='+task+'&resume=1'))
  }
  async function generate() {
    if (!input || busy || warning) return
    const ac = new AbortController()
    controller.current = ac
    setBusy(true);setMessage('');setLogin(false);setCopied(false)
    const timer = setTimeout(()=>ac.abort(),35000)
    try {
      const {data} = await supabase.auth.getSession()
      if (ac.signal.aborted) return
      const token = data.session?.access_token
      if (!token && !status?.preview && status?.configured) {setLogin(true);return}
      const response = await fetch(endpoint, {
        method:'POST',signal:ac.signal,
        headers:{'Content-Type':'application/json', ...(token ? {Authorization:'Bearer '+token} : {})},
        body:JSON.stringify(input),
      })
      if (ac.signal.aborted) return
      if (response.status===401) {setLogin(true);return}
      const dataOut = await response.json()
      const next = response.ok && parsePlan(dataOut.plan, task==='lesson'?4:3)
      if (!next) throw Error(response.status===429?'limit':'incomplete')
      if (controller.current!==ac) return
      setPlan(next); setCompleted([]);setStatus(prev=>({configured:true,preview:prev?.preview??false}))
      if (paper.current?.getClientRects().length && window.matchMedia('(max-width: 850px)').matches) goToResult()
    } catch (err) {
      if (controller.current!==ac) return
      setMessage(err instanceof Error && err.message==='limit'?'本小时生成次数已用完，请稍后再试。':'暂时没有收到完整的 AI 结果。已保留当前方案，可以重试。')
    } finally {
      clearTimeout(timer)
      if (controller.current===ac) { controller.current=null;setBusy(false) }
    }
  }
  async function copy() {
    try {await navigator.clipboard.writeText(resultText);setCopied(true);setTimeout(()=>setCopied(false),1800)}
    catch {setMessage('复制未成功，请使用“导出”保存方案。')}
  }
  function save() {
    const url = URL.createObjectURL(new Blob(['\ufeff',resultText],{type:'text/plain;charset=utf-8'}))
    const link = document.createElement('a')
    link.href=url;link.download='睿造云-'+current.result+'.txt';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <div className="mk-grid">
    <section className="mk-panel mk-input">
      <div className="mk-line"><h2>{current.form}</h2><button className="mk-quiet" type="button" onClick={()=>change(asForm(examples[task]))}><RotateCcw size={14}/>重置示例</button></div>
      <form onSubmit={e=>{e.preventDefault();void generate()}}>
        {task==='lesson' && <>
          <label>课程主题<input value={form.topic} maxLength={120} onChange={e=>change({topic:e.target.value})} placeholder="例如，Python 循环入门"/></label>
          <div className="mk-two">
            <label>学段<select value={form.grade} onChange={e=>change({grade:e.target.value})}>{grades.map(g=><option key={g}>{g}</option>)}</select></label>
            <label>课时<select value={form.duration} onChange={e=>change({duration:e.target.value})}>{minutes.map(n=><option key={n} value={n}>{n} 分钟</option>)}</select></label>
          </div></>}
        {task==='fix' && <>
          <label>耗材类型<select value={form.material} onChange={e=>change({material:e.target.value})}>{MATERIAL_PARAMS.map(m=><option key={m.name}>{m.name}</option>)}</select></label>
          <label>打印现象<select value={form.issue} onChange={e=>change({issue:e.target.value})}>{TROUBLESHOOTING_DATA.map(i=><option key={i.id} value={i.id}>{i.title}</option>)}</select></label>
        </>}
        {task==='cost' && <div className="mk-two">{costFields.map(([key,label,unit,max])=>
          <label key={key}>{label}<span className="mk-number"><input type="number" inputMode="decimal" min={key==='count'?1:0} max={max} step={key==='count'?1:'any'} value={form[key]} onChange={e=>change({[key]:e.target.value})}/><small>{unit}</small></span></label>
        )}</div>}
        <label>补充说明 <small>仅用于 AI 生成，选填</small>
          <textarea rows={3} maxLength={400} value={form.notes} onChange={e=>change({notes:e.target.value})} placeholder={current.prompt}/>
        </label>
        {!input && <p className="mk-error" role="alert">{task==='lesson'?'请填写课程主题。':'请检查数值范围，重量必须为正，数量为正整数，其他项目不小于 0。'}</p>}
        {warning ? <div className="mk-safety"><AlertTriangle size={17}/>请停止使用设备，并通知老师或现场负责人。</div> :
          <button type="submit" className="mk-primary" disabled={!input||busy}>
            {busy ? <><LoaderCircle className="animate-spin" size={18}/>正在生成…</> : <><Sparkles size={18}/>{plan?'重新生成': '用 AI '+current.cta}</>}
          </button>}
        {input && <button className="mk-jump" type="button" onClick={goToResult}>{plan?'查看 AI 结果':'查看本地方案'}<ArrowDown size={15}/></button>}
        <div aria-live="polite">
          {login && <div className="mk-login">登录即可生成个性化方案，本地方案可直接使用。<button type="button" onClick={goLogin}>去登录 <ArrowRight size={15}/></button></div>}
          {message && <p className="mk-error">{message}</p>}
          {status && !status.configured && !plan && <p className="mk-error">暂时无法连接 AI，可先使用本地方案。</p>}
        </div>
        <small className="mk-note">点击生成会把表单内容发送给模型服务。请勿填写姓名、联系方式等隐私信息。{!status?.preview && '在线生成需登录。'}</small>
      </form>
    </section>
    <section className="mk-panel mk-paper" ref={paper} aria-label="方案预览">
      <div className="mk-line">
        <div className="mk-meta"><span className={plan?'mk-live':''}>{plan?'AI 生成':warning?'安全提醒':'本地参考'}</span>{current.result}</div>
        <div className="mk-actions">
          <button onClick={copy} disabled={!output}>{copied?<Check size={15}/>:<Copy size={15}/>}{copied?'已复制':'复制'}</button>
          <button onClick={save} disabled={!output}><Download size={15}/>导出</button>
        </div>
      </div>
      {output && input ? <>
        <h2>{heading}</h2>
        <div className={'mk-values '+(task==='cost'?'mk-values-cost':'')}>{lines.map(line=><span key={line}>{line}</span>)}</div>
        {task==='fix' && <p className="mk-safety"><AlertTriangle size={16}/>{safetyNote}</p>}
        {task==='cost' && <small>按单件独立打印估算，不含人工、损耗和设备折旧。</small>}
        <p className="mk-summary">{output.summary}</p>
        <ol>{output.steps.map((step,i)=><li key={i} className={completed.includes(i)?'mk-done':''}>
          {task==='fix'?<button className="mk-tick" aria-label={'完成'+step.title} aria-pressed={completed.includes(i)} onClick={()=>setCompleted(completed.includes(i)?completed.filter(n=>n!==i):[...completed,i])}>{completed.includes(i)?<Check size={16}/>:i+1}</button>:<span className="mk-index">{String(i+1).padStart(2,'0')}</span>}
          <div><h3>{step.title}{!!times[i] && <small>{times[i]} 分钟</small>}</h3><p>{step.body}</p></div>
        </li>)}</ol>
        {task==='fix' && <small>已检查 {completed.length} / {output.steps.length} 项。若情况没有改善，请联系老师或设备售后。</small>}
        {plan && <small>AI 生成内容仅供参考，请结合实际情况核对。</small>}
        {input.task==='lesson' && <Related topic={input.topic} grade={input.grade}/>}
        {input.task!=='lesson' && <Link className="mk-more" to="/advice">打开完整创客工具箱 <ArrowRight size={16}/></Link>}
      </> : <p className="mk-summary">补全表单信息后，方案会自动出现。</p>}
    </section>
  </div>
}

export default function MakerAssistant() {
  const [params,setParams] = useSearchParams()
  const task = tasks.find(t=>t===params.get('task')) || 'lesson'
  const [visited, setVisited] = useState<Partial<Record<Task,URLSearchParams>>>(()=>({[task]:params}))
  useEffect(()=>{
    setVisited(old=>old[task] ? old : {...old,[task]:params})
  },[task,params])
  useEffect(()=>{
    const title = document.title
    document.title = 'AI 创客助手 | 睿造云'
    return ()=>{ document.title=title }
  },[])
  return <div className="maker">
    <div className="mk-wrap">
      <div className="mk-head">
        <div><h1><Sparkles size={26}/>AI 创客助手</h1><p>先看本地方案，再用 AI 根据你的具体情况调整。</p></div>
        <div className="mk-tabs" role="group" aria-label="选择任务">
          {tasks.map(key=>{
            const Icon=modes[key].icon
            return <button key={key} aria-pressed={task===key} onClick={()=>{if (key!==task) setParams({task:key})}}><Icon size={17}/>{modes[key].name}</button>
          })}
        </div>
      </div>
      {tasks.map(key=>visited[key] && <div key={key} hidden={key!==task}><AssistantForm task={key} params={visited[key]!}/></div>)}
    </div>
  </div>
}
