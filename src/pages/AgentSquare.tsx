import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Calculator, Search, UsersRound, Wrench, X, Sparkles, Bot, Globe, type LucideIcon } from 'lucide-react'
import { roles, teams, type Team } from '../../shared/campaign'
import { SquareLinks, StudioOutlet } from './AgentNavigation'
import { agents } from './agentCatalog'
import { supabase } from '@/lib/supabase'
import { motion } from 'framer-motion'
import flight from '@/assets/cloud-flight.jpg'
import './agentHome.css'
import './agentSquare.css'

type Listing = {
  id:string; group:string; name:string; text:string; output:string; to:string; icon?:LucideIcon
}

const listings: Listing[] = [
  ...agents.map(({role, text, group}) => ({
    id:role, group, text, ...roles[role], to:'?studio=' + role,
  })),
  { id:'lesson', name:'AI 备课助手', text:'按学段和课堂时长设计教学活动', group:'创客教育', output:'课堂教案', to:'/ai?task=lesson', icon:BookOpen },
  { id:'fix', name:'打印排障助手', text:'根据材料和打印现象逐步排查', group:'创客教育', output:'3D 打印排查清单', to:'/ai?task=fix', icon:Wrench },
  { id:'cost', name:'成本优化助手', text:'估算耗材和电费，找出省钱空间', group:'创客教育', output:'3D 打印成本明细', to:'/ai?task=cost', icon:Calculator },
]

const groups = ['全部', ...new Set(listings.map(item => item.group))]
const teamDescriptions: Record<Team,string> = {
  team:'从客群分析到发布排期，规划一周的推广内容。',
  opening:'围绕门店周边客群，策划开业活动并邀请顾客到店。',
  release:'把新品卖点写成首发帖，拍成 30 秒产品演示。',
  recruit:'从活动日倒推招募节奏，准备招募帖和预热视频脚本。',
}
const teamIds = Object.keys(teams) as Team[]

function AgentCard({item}: {item:Listing}) {
  const Icon = item.icon
  return <Link to={item.to} preventScrollReset={!Icon} className={'rz-card card-hover rz-' + item.id}>
    <div className="sq-card-top">
      {Icon ? <span className="sq-tool"><Icon size={29} /></span> : <span className="rz-art" aria-hidden="true" />}
      <span className="sq-meta">{item.group}</span>
    </div>
    <h2 className="rz-card-title">{item.name}</h2>
    <p className="rz-card-desc">{item.text}</p>
    <span className="rz-try">立即使用 <ArrowRight size={16} /></span>
  </Link>
}

function TeamCard({id}: {id:Team}) {
  const team = teams[id]
  return <Link to={'?studio=' + id} preventScrollReset className="rz-card card-hover sq-team">
    <div className="sq-card-top">
      <h2 className="rz-card-title">{team.name}</h2>
      <span className="rz-try">使用团队 <ArrowRight size={16} /></span>
    </div>
    <p className="rz-card-desc">{teamDescriptions[id]}</p>
    <ul aria-label={team.name + '岗位分工'}>
      {team.members.map(([member, task]) =>
        <li key={member}>
          <span aria-hidden="true" className={'rz-art rz-' + member} />
          <strong>{roles[member].name}</strong>
          <span>{task}</span>
        </li>)}
    </ul>
  </Link>
}

export default function AgentSquare({teamView=false}: {teamView?:boolean}) {
  const [keyword, setKeyword] = useState('')
  const [group, setGroup] = useState('全部')
  const [publicTeams, setPublicTeams] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const title = teamView ? 'AI 员工团队广场' : '智能体广场'

  useEffect(() => {
    fetchPublicTeams()
  }, [])

  const fetchPublicTeams = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('custom_teams')
        .select('*, team_members(*, custom_agents(*))')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setPublicTeams(data || [])
    } catch (err) {
      console.error('Error fetching public teams:', err)
    } finally {
      setIsLoading(false)
    }
  }
  useEffect(() => {
    const previous = document.title
    document.title = title + ' · 睿造云'
    return () => { document.title = previous }
  }, [title])
  const query = keyword.trim().toLowerCase().replace(/\s+/g, '')
  const match = (values:string[]) => values.some(v => v.toLowerCase().replace(/\s+/g, '').includes(query))
  const visibleTeams = teamIds.filter(id => {
    const team = teams[id]
    return match([team.name, team.output, teamDescriptions[id], ...team.members.flatMap(([role,task]) => [roles[role].name, task])])
  })
  const visibleAgents = listings.filter(a =>
    (group === '全部' || a.group === group) && match([a.name, a.text, a.output, a.group]))
  const count = teamView ? visibleTeams.length : visibleAgents.length
  return <div className="rz-page rz-square">
    <div className="rz-wrap">
      <header className="sq-hero">
        <img className="rz-sky" src={flight} alt="" />
        <h1>{title}</h1>
          <p>{teamView ? '选一支团队，填一次需求，按岗位查看完整方案。' : '选一个 AI 助手，开始策划、写作或备课。'}</p>
        <SquareLinks />
      </header>
      <div className="sq-bar">
        {teamView ? <h2>{query ? '搜索结果' : '全部团队'} <span>{count}</span></h2>
          : <div className="sq-filter" role="group" aria-label="筛选智能体">
            {groups.map(g => <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}
          </div>}
        <div className="sq-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label={teamView ? '搜索团队' : '搜索智能体'} value={keyword}
            onChange={e => setKeyword(e.target.value)} maxLength={80}
            placeholder={teamView ? '搜索团队、岗位或交付内容' : '搜索智能体或任务'} />
          {keyword && <button type="button" aria-label="清空搜索" onClick={() => setKeyword('')}><X size={17} /></button>}
        </div>
      </div>
      <span className="sr-only" role="status">{teamView ? '团队' : '智能体'}共 {count} 个结果</span>
      
      {/* 动态搭建入口 */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <Link to="/agent-studio" className="flex items-center justify-between p-8 md:p-12 rounded-[3rem] bg-gradient-to-br from-[#1d1d1f] to-[#2c2c2e] text-white shadow-2xl shadow-black/10 group overflow-hidden relative border border-white/10">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full translate-x-1/2 -translate-y-1/2 blur-[120px] group-hover:bg-blue-500/30 transition-all duration-700"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-blue-400 border border-blue-500/30">
              <Sparkles size={12} />
              AI Agent Studio
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">定制我的 AI 专家团队</h2>
            <p className="text-gray-400 text-xl max-w-2xl leading-relaxed">
              模仿 Trae CN 的智能体验。输入您的项目愿景，让 DeepSeek 为您精准组建、调度并编排专属的数字员工团队。
            </p>
          </div>
          <div className="relative z-10 hidden lg:flex items-center gap-4">
            <div className="w-20 h-20 rounded-[2rem] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-500 shadow-2xl">
              <ArrowRight size={40} />
            </div>
          </div>
        </Link>
      </motion.div>

      {/* 社区共享团队板块 */}
      {teamView && publicTeams.length > 0 && (
        <section className="mb-20">
          <div className="flex items-center justify-between mb-10 px-2">
            <div>
              <h2 className="text-2xl font-black text-[#1d1d1f] flex items-center gap-3">
                <Globe size={24} className="text-blue-500" />
                社区定制团队
              </h2>
              <p className="text-[#86868b] font-medium">由创客们共享的高质量 AI 协作组合</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publicTeams.map((team, idx) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link to={`/agent-workspace?teamId=${team.id}`} className="rz-card p-0 overflow-hidden bg-white/80 backdrop-blur-sm border border-gray-100 hover:border-blue-300 hover:shadow-2xl transition-all group block">
                  <div className="p-6 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100 relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform">
                        <UsersRound size={24} />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">DeepSeek 驱动</span>
                        <span className="text-[10px] font-bold text-gray-400">@{team.author_name?.split('@')[0]}</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-[#1d1d1f] mb-2 group-hover:text-blue-600 transition-colors">{team.name}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem] italic">"{team.mission}"</p>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-2 mb-6">
                      {team.team_members?.slice(0, 3).map((m: any) => (
                        <div key={m.id} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 text-gray-600 text-[10px] font-bold border border-gray-100">
                          <Bot size={10} />
                          {m.custom_agents?.name}
                        </div>
                      ))}
                      {team.team_members?.length > 3 && (
                        <div className="px-3 py-1 rounded-full bg-gray-50 text-gray-400 text-[10px] font-bold">
                          +{team.team_members.length - 3}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-blue-600 font-bold text-sm">
                      <span>立即启用团队</span>
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {count ? <div className={'rz-cards' + (teamView ? ' sq-teams' : '')}>
        {teamView ? visibleTeams.map(id => <TeamCard id={id} key={id} />) :
          visibleAgents.map(item => <AgentCard key={item.id} item={item} />)}
        {!teamView && !query && group === '全部' &&
          <Link to="/teams" className="rz-card card-hover sq-team-link">
            <span className="sq-tool"><UsersRound size={30} /></span>
            <h2>AI 员工团队广场</h2>
            <p className="rz-card-desc">一次选用多个岗位，完成整套方案</p>
            <span className="rz-try">浏览团队 <ArrowRight size={16} /></span>
          </Link>}
      </div> : <div className="sq-empty">
        <p>没有找到匹配的{teamView ? '团队' : '智能体'}</p>
        <button onClick={() => { setKeyword(''); setGroup('全部') }}>查看全部{teamView ? '团队' : '智能体'}</button>
      </div>}
    </div>
    <StudioOutlet />
  </div>
}
