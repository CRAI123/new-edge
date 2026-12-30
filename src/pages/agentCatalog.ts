import type { Specialist } from '../../shared/campaign'

export const agents = [
  { role: 'launch', text: '把推广目标拆成七天行动计划', group: '策略分析' },
  { role: 'insight', text: '分析目标客群，找到产品卖点', group: '策略分析' },
  { role: 'copy', text: '为同一产品写出三种社媒文案', group: '内容创作' },
  { role: 'video', text: '编排镜头、旁白和字幕', group: '内容创作' },
] as const satisfies readonly {role: Specialist; text: string; group: string}[]

export const examples = {
  opening: {
    label:'茶铺', product:'巷口茶铺的桂花乌龙', audience:'周边写字楼的上班族',
    goal:'用 500 元预算推广新店，围绕午休时间做一周宣传，吸引附近的上班族到店试喝。',
  },
  release: {
    label:'背包', product:'折叠通勤背包', audience:'经常短途出差的职场人',
    goal:'在小红书发布新品，展示背包从行李箱里的备用包变成当天通勤包的过程，引导读者咨询容量。',
  },
  recruit: {
    label:'摄影活动', product:'周末城市摄影漫步', audience:'想学习手机摄影的初学者',
    goal:'招募 12 人参加周六上午的免费手机摄影活动，说明零基础也能参加，引导大家留言了解路线并报名。',
  },
}
