import { lazy, Suspense } from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { Bot, UsersRound } from 'lucide-react'
import { isRole, type Brief } from '../../shared/campaign'

const Studio = lazy(() => import('./CampaignStudio'))

export function SquareLinks() {
  return <nav className="rz-square-links" aria-label="切换广场">
    <NavLink to="/agents"><Bot size={18} />智能体广场</NavLink>
    <NavLink to="/teams"><UsersRound size={18} />AI 员工团队广场</NavLink>
  </nav>
}

export function StudioOutlet({template, onClose}: {template?:Brief; onClose?:()=>void}) {
  const [params, setParams] = useSearchParams()
  const role = params.get('studio')
  if (!isRole(role)) return null
  function close() {
    const next = new URLSearchParams(params)
    next.delete('studio')
    next.delete('resume')
    setParams(next, {replace:true, preventScrollReset:true})
    onClose?.()
  }
  return <Suspense fallback={<div role="status" className="rz-loading">正在打开工作台…</div>}>
    <Studio key={role} role={role} template={template} resume={params.get('resume') === '1'} close={close} />
  </Suspense>
}
