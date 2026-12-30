import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowRight, FileText, Sparkles } from 'lucide-react'
import { isRole, roles, type Brief, type Role } from '../../shared/campaign'
import flight from '@/assets/cloud-flight.jpg'
import './agentHome.css'

const Studio = lazy(() => import('./CampaignStudio'))

const agents = [
  { role: 'launch', text: '把推广目标拆成七天行动计划', group: '策略分析' },
  { role: 'insight', text: '分析目标客群，找到产品卖点', group: '策略分析' },
  { role: 'copy', text: '为同一产品写出三种社媒文案', group: '内容创作' },
  { role: 'video', text: '编排镜头、旁白和字幕', group: '内容创作' },
] as const

const cases = [
  {
    title: '新店开业', product: '巷口茶铺的桂花乌龙', audience: '周边写字楼的上班族',
    goal: '用 500 元预算推广新店，让附近的上班族午休时愿意来试喝。',
    heading: '把午休的十分钟，留给一杯桂花乌龙',
    lines: [
      ['推广策略', '先沿写字楼到店的步行路线拍一段实景。用 300 元准备小杯试饮，150 元制作路线卡，预留 50 元补充物料。'],
      ['社媒文案', '今天午休，换条路走。拐进巷口，先闻一闻桂花，再尝一口乌龙。跟着这张路线图来，告诉我们你更喜欢花香还是茶香。'],
      ['发布安排', '周一发路线图，周三拍摄冲泡过程，周五整理试喝反馈。每天记录午间到店人数，周末核算每次试喝的成本。'],
    ],
  },
  {
    title: '新品上市', product: '折叠通勤背包', audience: '经常短途出差的职场人',
    goal: '用一条 30 秒视频展示背包如何从行李箱里的备用包变成当天的通勤包。',
    heading: '出差两天，为什么多带一个包？',
    lines: [
      ['开场 0–4 秒', '镜头俯拍酒店门口，主角看看行李箱，又看看手机上的会议提醒。字幕出现「还有 20 分钟开会，要拖着箱子去吗？」'],
      ['展示 4–23 秒', '拉开行李箱，从夹层里取出折叠背包。镜头跟随双手展开包体，依次装入笔记本和充电线。保留拉链合上的声音。'],
      ['收尾 23–30 秒', '主角背包走出电梯，画面切回折叠前后的对比。旁白「你出差时，有什么一定会带的备用装备？」'],
    ],
  },
  {
    title: '活动招募', product: '周末城市摄影漫步', audience: '想学习手机摄影的初学者',
    goal: '为周末摄影活动设计一篇招募帖，说明零基础也能参加，引导读者留言了解路线。',
    heading: '同一条街，试着拍出三种光',
    lines: [
      ['内容角度', '用同一扇窗的顺光、侧光和逆光照片作封面。保留拍摄位置和时间，让读者知道只用手机就能跟拍。'],
      ['招募文案', '周末带上手机，我们去找三种光。先跟着示范拍一张，再和同伴交换角度。不会调参数也没关系，第一站就从观察影子开始。'],
      ['互动邀请', '留言写下你最想拍的街角，我们会回复集合地点和步行路线。出发前一天，再发一份天气和随身物品提醒。'],
    ],
  },
]

type CaseSelector = { selected: number; select: (index: number) => void }

function CaseTabs({selected, select}: CaseSelector) {
  return <div className="rz-toggle" role="group" aria-label="选择应用场景">
    {cases.map(({title}, i) => <button key={title} aria-pressed={selected === i} onClick={() => select(i)}>{title}</button>)}
  </div>
}

function Scenarios({selected, select, useCase}: CaseSelector & { useCase: (brief: Brief) => void }) {
  const item = cases[selected]
  return <section id="scenarios" className="rz-scenes">
    <div className="rz-wrap rz-showcase">
      <div>
        <h2 className="heading-medium">应用场景</h2>
        <CaseTabs selected={selected} select={select} />
        <p className="rz-quote">“{item.goal}”</p>
        <button className="rz-btn btn-primary" onClick={() => useCase({task:'marketing',role: selected === 1 ? 'video' : selected === 2 ? 'copy' : 'team',
          product:item.product, audience:item.audience, goal:item.goal})}>使用此模板 <ArrowRight size={18} /></button>
      </div>
      <article className="rz-document" aria-live="polite">
        <div className="rz-doctag"><FileText size={17} /> {item.product} <span>交付示例</span></div>
        <h3>{item.heading}</h3>
        {item.lines.map(([label, body]) => <div key={label}><h4>{label}</h4><p>{body}</p></div>)}
      </article>
    </div>
  </section>
}

export default function AgentHome() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('全部')
  const [template, setTemplate] = useState<Brief>()
  const role = params.get('studio')
  const [goal, setGoal] = useState('')
  const [selected, select] = useState(0)
  const location = useLocation()
  useEffect(() => {
    if (location.hash !== '#agents' && location.hash !== '#scenarios') return
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'})
  }, [location.hash, location.key])
  function start(value: Role = 'team', brief?: Brief) {
    setTemplate(brief)
    const next = new URLSearchParams(params)
    next.set('studio', value)
    setParams(next, {preventScrollReset:true})
  }
  function close() {
    const next = new URLSearchParams(params)
    next.delete('studio')
    next.delete('resume')
    setParams(next, {replace:true, preventScrollReset:true})
    setTemplate(undefined)
  }
  return <div id="home" className="rz-page">
    <section className="rz-hero" aria-labelledby="rz-title">
      <div className="rz-wrap rz-intro">
        <div className="rz-kicker"><Sparkles size={16} />睿造云 Rayzo Cloud · AI 智能体平台</div>
        <h1 id="rz-title">一个人，也能拥有<br /><span className="gradient-text-hero">一支 AI 团队</span></h1>
        <p>告诉睿造云你想推广什么，获取营销计划、文案和短视频脚本。</p>
        <form className="rz-prompt" onSubmit={e => {
          e.preventDefault()
          start('team', { task:'marketing', role:'team', product:'', audience:'', goal:goal.trim() })
        }}>
          <Sparkles size={21} aria-hidden="true" />
          <input aria-label="推广任务" placeholder="说说你的推广计划" maxLength={320}
            value={goal} onChange={e => setGoal(e.target.value)} />
          <button type="submit">免费体验 <ArrowRight size={17} /></button>
        </form>
      </div>
      <div className="rz-preview">
        <img className="rz-sky" src={flight} fetchPriority="high" width="1983" height="793" alt="" />
        <div className="rz-preview-body">
          <CaseTabs selected={selected} select={select} />
          <p aria-live="polite">{cases[selected].goal}</p>
          <a className="rz-btn btn-primary" href="#scenarios">查看示例 <ArrowDown size={16} /></a>
        </div>
      </div>
    </section>
    <section className="rz-agents" id="agents">
      <div className="rz-wrap">
        <div className="rz-section-head">
          <h2 className="heading-medium">智能体广场</h2>
          <div className="rz-toggle" aria-label="筛选智能体" role="group">
            {['全部','策略分析','内容创作'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
          </div>
        </div>
        <div className="rz-cards">
          {agents.filter(a => filter === '全部' || a.group === filter).map(a =>
            <button key={a.role} className={'rz-card card-hover rz-' + a.role} onClick={() => start(a.role)}>
              <span className="rz-art" aria-hidden="true" />
              <span className="rz-card-title">{roles[a.role].name}</span>
              <span className="rz-card-desc">{a.text}</span>
              <span className="rz-try">立即体验 <ArrowRight size={16} /></span>
            </button>)}
        </div>
      </div>
    </section>
    <Scenarios selected={selected} select={select} useCase={brief => start(brief.role, brief)} />
    {isRole(role) && <Suspense fallback={<div role="status" className="rz-loading">正在打开工作台…</div>}>
      <Studio key={role} role={role} template={template} resume={params.get('resume') === '1'} close={close} />
    </Suspense>}
  </div>
}
