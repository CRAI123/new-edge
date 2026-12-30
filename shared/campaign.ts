export const roles = {
  team: { name: '营销团队', output: '整合推广方案' },
  launch: { name: '营销策划师', output: '七天推广计划' },
  insight: { name: '商业分析师', output: '客群与卖点分析' },
  copy: { name: '社媒文案师', output: '三条社媒文案' },
  video: { name: '短视频编导', output: '30 秒分镜脚本' },
} as const

export type Role = keyof typeof roles
export type Brief = {
  task: 'marketing'
  role: Role
  product: string
  audience: string
  goal: string
}
export const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(roles, value)

export function parseBrief(data: unknown): Brief | null {
  if (!data || typeof data !== 'object') return null
  const {task, role, product, audience, goal} = data as Record<string, unknown>
  const valid = (v: unknown, limit: number): v is string =>
    typeof v === 'string' && v.length <= limit && !!v.trim()
  if (task !== 'marketing' || !isRole(role) || !valid(product, 60) || !valid(audience, 60) || !valid(goal, 320)) return null
  return {task, role, product: product.trim(), audience: audience.trim(), goal: goal.trim()}
}

export const stepCount = (role: Role) => role === 'team' ? 4 : 3

export function campaignTemplate({product, audience, goal, role}: Brief) {
  const sections = {
    insight: [
      ['找到需求', `请 5 位${audience}回忆最近一次挑选同类产品的经历。先问当时为什么想买，再问最后选了什么，记录他们对「${product}」的第一反应。`],
      ['验证卖点', `为「${product}」准备两张对照图。一张展示使用前后的差别，另一张展示制作细节。让受访者选出更能打动自己的一张，并说出理由。`],
      ['判断效果', '将两组内容分时段发布，分别记录曝光、收藏、有效咨询和成交。先比较每百次浏览带来的咨询量，再按目标决定下一轮主推方向。'],
    ],
    launch: [
      ['第 1–2 天 · 预热', `面向${audience}，用一条提问收集需求。「选择${product}时，你最在意的一个细节是什么？」把高频回答整理成主帖选题。`],
      ['第 3–5 天 · 集中推广', `拍摄「${product}」的真实使用过程，首图放结果，第二张解释如何做到。次日用短视频回应最常见的疑问，第三天邀请感兴趣的用户私信咨询。`],
      ['第 6–7 天 · 复盘', '跟进未回复的咨询，汇总收藏、咨询与成交数。根据目标挑出带来最多有效反馈的一条内容，替换首图和标题做第二轮测试。'],
    ],
    copy: [
      ['互动提问', `${audience}，你们会怎么选？聊起${product}，有人先看细节，有人更在意实际体验。说说你最关心的一点，我们下一条就拍给你看。`],
      ['幕后故事', `把镜头拉近一点，看看${product}背后容易被忽略的细节。今天从准备到完成，带你顺着整个过程走一遍。你觉得哪一步最有意思？`],
      ['咨询邀请', `还在犹豫${product}适不适合自己？把你打算怎么用、最在意什么发给我们。我们会把选择时值得注意的地方逐条讲清楚。`],
    ],
    video: [
      ['0–4 秒 · 开场', `画面先给「${product}」最有辨识度的特写，再切到真实场景。旁白「${audience}，这个细节你注意过吗？」`],
      ['4–23 秒 · 展示', `用三个镜头依次拍摄准备过程、使用细节和最后效果。镜头各留 5–7 秒，保留现场声音，用字幕点出「${product}」的可验证特点。`],
      ['23–30 秒 · 收尾', `定格在「${product}」的全景，字幕和旁白同步「想看哪种使用场景？留言告诉我们。」最后两秒留出品牌名和咨询入口。`],
    ],
  }
  const parts = role === 'team' ? [
    ['客群研究', sections.insight[0][1]],
    ['首发文案', sections.copy[0][1]],
    ['短视频分镜', sections.video.map(([, body]) => body).join(' ')],
    ['七天排期', '第 1–2 天收集需求并准备素材，第 3 天发布首帖，第 4 天上线短视频，第 5 天集中答疑，第 6 天跟进咨询，第 7 天对照推广目标复盘。'],
  ] : sections[role]
  return {summary: `面向${audience}推广「${product}」。本次目标是${goal}`, steps: parts.map(([title, body]) => ({title, body}))}
}
