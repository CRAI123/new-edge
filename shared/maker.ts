import { MATERIAL_PARAMS, TROUBLESHOOTING_DATA } from './printing.js'

export const grades = ['小学', '初中', '高中'] as const
export const minutes = [30, 40, 45, 60, 90]
export const tasks = ['lesson', 'fix', 'cost'] as const
export type Task = typeof tasks[number]
export type Lesson = { task: 'lesson'; topic: string; grade: string; duration: number; notes: string }
export type Diagnosis = { task: 'fix'; material: string; issue: string; notes: string }
export type Cost = { task: 'cost'; grams: number; price: number; hours: number; watts: number; rate: number; count: number; notes: string }
export type RequestData = Lesson | Diagnosis | Cost
export type Plan = { summary: string; steps: { title: string; body: string }[] }

export const examples: {lesson: Lesson; fix: Diagnosis; cost: Cost} = {
  lesson: { task: 'lesson', topic: '设计一枚 3D 打印姓名牌', grade: '小学', duration: 40, notes: '' },
  fix: { task: 'fix', material: 'PLA', issue: 'warping', notes: '' },
  cost: { task: 'cost', grams: 100, price: 80, hours: 2, watts: 100, rate: 0.6, count: 1, notes: '' },
}
export const costFields = [
  ['grams', '单件耗材', '克', 100000], ['price', '耗材单价', '元/kg', 100000],
  ['hours', '单件时长', '小时', 10000], ['watts', '平均功率', '瓦', 100000],
  ['rate', '电价', '元/度', 1000], ['count', '打印数量', '件', 10000],
] as const

// Reconstruct the request from known fields only. Raw client objects never reach the model.
export function parseInput(raw: unknown): RequestData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (typeof r.notes !== 'string' || r.notes.length > 400) return null
  const notes = r.notes.trim()
  if (r.task === 'lesson' && typeof r.topic === 'string' && r.topic.trim() && r.topic.length <= 120 &&
    grades.some(g => g === r.grade) && typeof r.duration === 'number' && minutes.includes(r.duration)) {
    return { task: 'lesson', topic: r.topic.trim(), grade: String(r.grade), duration: r.duration, notes }
  }
  if (r.task === 'fix' && MATERIAL_PARAMS.some(m => m.name === r.material) && TROUBLESHOOTING_DATA.some(i => i.id === r.issue)) {
    return { task: 'fix', material: String(r.material), issue: String(r.issue), notes }
  }
  if (r.task !== 'cost') return null
  const result: Cost = { ...examples.cost, notes }
  for (const [key, , , max] of costFields) {
    const value = r[key]
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max) return null
    if ((key === 'grams' || key === 'count') && value <= 0) return null
    if (key === 'count' && !Number.isInteger(value)) return null
    result[key] = value
  }
  return result
}

export function estimate(r: Cost) {
  const material = r.grams * r.price / 1000
  const electricity = r.hours * r.watts * r.rate / 1000
  const unit = material + electricity
  return { material: material * r.count, electricity: electricity * r.count, unit, total: unit * r.count,
    saveMaterial: material * r.count * 0.1, saveTime: electricity * r.count * 0.1 }
}

export function schedule(duration: number) {
  const intro = Math.round(duration * 0.12)
  const demo = Math.round(duration * 0.23)
  const review = Math.round(duration * 0.15)
  return [intro, demo, duration - intro - demo - review, review]
}

export function printContext(r: Diagnosis) {
  return { material: MATERIAL_PARAMS.find(m => m.name === r.material)!, issue: TROUBLESHOOTING_DATA.find(i => i.id === r.issue)! }
}
export const safetyNote = '先暂停打印并等设备冷却。学生请在老师指导下操作，参数以材料标签和设备说明书为准。冒烟、焦味或异常高温时停止使用并联系专业人员。'
export const danger = (r: RequestData) => r.task === 'fix' && /冒烟|起火|焦[糊臭]?味|烧焦|火花|漏电|触电|热失控|异常高温|燃烧|熔毁|着火|smoke|sparks?|burning/i.test(r.notes)

export function titleFor(r: RequestData) {
  if (r.task === 'lesson') return r.topic
  if (r.task === 'fix') return r.material + ' · ' + printContext(r).issue.title
  return r.count + ' 件打印成本分析'
}

const checks: Record<string, string[][]> = {
  warping: [
    ['对照底面', '观察翘起的位置。如果只在某一角出现，检查该处是否有污渍或气流直吹。'],
    ['检查首层', '按设备说明清洁冷却后的平台。用同一材料试打一层小方片，观察相邻线条是否均匀贴合。'],
    ['对照切片设置', '核对材料预设和首层速度。若只有尖角抬起，在切片预览中比较添加裙边前后的接触面积。'],
  ],
  clogging: [
    ['检查送料路径', '待设备停止并冷却后，查看线盘有无打结、导料管有无急弯。不要强行推料。'],
    ['核对耗材配置', '对照线盘标签检查类型、直径和切片预设是否一致，先排除选错材料的情况。'],
    ['确认是否需要维护', '记录停料时的层数和异常声音。若反复出现，停止试打，请老师按设备手册检查送料机构。'],
  ],
  stringing: [
    ['观察细丝位置', '在切片预览中显示空移路径，查看细丝是否连接两个独立区域。'],
    ['排除受潮', '保持原切片设置，用已知干燥的同种耗材打印小型对照件，对比细丝数量。'],
    ['核对回抽预设', '检查切片软件中的挤出机类型与设备是否一致。恢复厂商推荐预设后一次只改一个变量。'],
  ],
  'layer-separation': [
    ['定位开裂层', '记录裂纹是否集中在同一高度，检查切片预览中该层是否有薄壁或缺口。'],
    ['排除环境干扰', '检查打印位置是否正对空调出风口。保持必要通风，避免冷风直接吹向模型。'],
    ['核对层高', '确认实际喷嘴直径与切片配置一致，先用厂家标准层高做小样，比较裂纹是否消失。'],
  ],
}

export function localPlan(r: RequestData): Plan {
  if (r.task === 'fix') {
    if (danger(r)) return {summary: '可能存在设备安全风险，请停止使用。', steps: [
      { title: '远离设备', body: '不要继续试打、触摸或拆机。请立即通知老师或现场负责人。' },
      { title: '寻求专业帮助', body: '如发生火情，撤离危险区域并联系当地应急服务。待人员确认安全后再检修。' },
    ] }
    const { issue } = printContext(r)
    return { summary: issue.symptom + ' 可先排查' + issue.causes.slice(0, 2).join('、') + '等因素。', steps: checks[r.issue].map(([title, body]) => ({title, body})) }
  }
  if (r.task === 'cost') {
    const c = estimate(r)
    return {summary: '按每件独立打印估算，仅含耗材和用电。以下两项分别比较，其他条件保持不变。', steps: [
      {title: '先看主要支出', body: c.total === 0 ? '当前材料费和电费均为零，请核对单价和电价。' : (c.material >= c.electricity ? '材料费' : '电费') + '占比更高。先用同一模型比较两套切片方案，再决定是否批量打印。'},
      {title: '如果少用 10% 耗材', body: '本批预计节省 ' + c.saveMaterial.toFixed(2) + ' 元。比较不同摆放方向产生的支撑量，保留必要的壁厚与结构强度。'},
      {title: '如果缩短 10% 时间', body: '本批预计节省电费 ' + c.saveTime.toFixed(2) + ' 元。先比较标准预设与草稿预设的切片时间和表面质量。'},
    ] }
  }
  const coding = /python|编程|算法|代码|循环|变量/i.test(r.topic)
  const model = /3d|建模|打印|造物|三维|模型|姓名牌/i.test(r.topic)
  const task = coding ? '写一段接收输入并输出结果的程序，分别用常规值和边界值验证。' :
    model ? '画出草图，标注两个关键尺寸。用基础几何体搭建模型，在切片预览里检查底面和悬空部位。' :
    '用一张图解释关键步骤，完成一个最小示例，并记录一次改进前后的区别。'
  const review = r.grade === '小学' ? '用自己的话介绍一个设计选择。' : r.grade === '初中' ? '交换作品，找出一个问题并说明修改方法。' : '用两组数据比较不同方案，说明取舍。'
  return { summary: '围绕「' + r.topic + '」完成一份可展示的课堂作品，并说明一次修改的理由。', steps: [
    {title:'情境导入', body:'展示与「' + r.topic + '」相关的两个例子，让学生说出差别，并选出一个想要改进的地方。'},
    {title:'教师示范', body: coding ? '用一组输入演示程序如何执行。运行前让学生预测输出，再逐行核对。' : model ? '演示从草图到切片预览的过程。请学生指出作品怎样摆放更稳，操作设备由老师负责。' : '把任务拆成准备、操作和检查三步。演示其中最易出错的一步，并展示纠正方法。'},
    {title:'分组实践', body: task},
    {title:'展示与评价', body:review + ' 课末提交作品和一句自评。'},
  ] }
}

export function parsePlan(raw: unknown, count: number): Plan | null {
  if (!raw || typeof raw !== 'object') return null
  const {summary, steps} = raw as Record<string, unknown>
  const valid = (s: unknown, max: number): s is string => typeof s === 'string' && !!s.trim() && s.length <= max && !/https?:\/\//i.test(s)
  if (!valid(summary, 260) || !Array.isArray(steps) || steps.length !== count) return null
  const clean: Plan = { summary, steps: [] }
  for (const step of steps) {
    if (!valid(step?.title, 42) || !valid(step?.body, 480)) return null
    clean.steps.push({title:step.title, body:step.body})
  }
  return clean
}
