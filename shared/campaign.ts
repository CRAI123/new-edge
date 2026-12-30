const specialists = {
  launch: { name: '营销策划师', output: '七天推广计划' },
  insight: { name: '商业分析师', output: '客群与卖点分析' },
  copy: { name: '社媒文案师', output: '三条社媒文案' },
  video: { name: '短视频编导', output: '30 秒分镜脚本' },
} as const

export type Specialist = keyof typeof specialists
export const teams = {
  team: {
    name: '全案营销团队', output: '整合推广方案',
    members: [['insight', '客群洞察'], ['copy', '首发文案'], ['video', '短视频分镜'], ['launch', '七天排期']],
  },
  opening: {
    name: '新店开业团队', output: '开业引流方案',
    members: [['insight', '商圈分析'], ['launch', '到店活动'], ['copy', '开业邀请函']],
  },
  release: {
    name: '新品发布团队', output: '新品发布方案',
    members: [['insight', '卖点提炼'], ['copy', '新品首发帖'], ['video', '产品演示脚本']],
  },
  recruit: {
    name: '活动招募团队', output: '活动招募方案',
    members: [['launch', '招募排期'], ['copy', '活动招募帖'], ['video', '预热视频脚本']],
  },
} as const satisfies Record<string, { name:string; output:string; members:readonly (readonly [Specialist,string])[] }>

export type Team = keyof typeof teams
export const roles = { ...teams, ...specialists }
export type Role = keyof typeof roles
export const isTeam = (role: Role): role is Team => Object.prototype.hasOwnProperty.call(teams, role)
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

export const stepCount = (role: Role) => isTeam(role) ? teams[role].members.length : 3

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
  const summary = `面向${audience}推广「${product}」。本次目标是${goal}`
  if (!isTeam(role)) return {summary, steps:sections[role].map(([title, body]) => ({title, body}))}

  const drafts = {
    team: [
      sections.insight[0][1], sections.copy[0][1], sections.video.map(([, body]) => body).join(' '),
      '第 1–2 天收集需求并准备素材，第 3 天发布首帖，第 4 天上线短视频，第 5 天集中答疑，第 6 天跟进咨询，第 7 天对照推广目标复盘。',
    ],
    opening: [
      `以门店为中心，实地走一遍 10 分钟步行范围，标记${audience}最常经过的路口。分两个时段观察客流，选一条容易找到门店的路线拍成指引。`,
      `开业前两天发布路线图，邀请顾客预约体验「${product}」。当天在门口展示体验步骤，记录预约人数和实际到店人数，次日跟进未到店的咨询。`,
      `${audience}，我们在附近开了一家新店！想亲自体验一下「${product}」吗？留言说说你方便到店的时间，我们把路线和可预约的时段发给你。`,
    ],
    release: [
      `找 3 位${audience}试用「${product}」，记录他们完成同一件事时最在意的细节。选一个能当场演示、有实物依据的区别作为首发卖点。`,
      `「${product}」上新了！这次我们把它放进日常场景，从第一次上手到完成操作，拍下全过程。${audience}，你最想看哪一步的细节？欢迎留言点题。`,
      `0–5 秒拍下日常使用中的不便。5–22 秒用同一机位展示「${product}」的操作过程，给关键差别一个特写。22–30 秒回放结果，旁白“下次你想看我们怎么测？”`,
    ],
    recruit: [
      `活动前 7 天向${audience}发布招募帖，列明时间、地点、费用和报名方式。前 3 天发布预热视频并答疑，前 1 天确认出席名单、路线和准备事项。`,
      `「${product}」开始招募啦！如果你是${audience}，欢迎一起参加。想先了解流程和需要准备的物品？留言“参加”，我们会把活动详情和报名方式发给你。`,
      `0–4 秒用一句话邀请${audience}参加「${product}」。4–22 秒拍准备过程和活动场地，演示一个参与环节。22–30 秒放上已确认的时间、地点和报名方式，邀请观众留言咨询。`,
    ],
  }
  return {summary, steps:teams[role].members.map(([,title], i) => ({title, body:drafts[role][i]}))}
}
