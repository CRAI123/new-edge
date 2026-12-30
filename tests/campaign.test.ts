import assert from 'node:assert/strict'
import { test } from 'node:test'
import { campaignTemplate, parseBrief, roles, stepCount, type Brief, type Role } from '../shared/campaign.js'
import { generatePlan } from '../backend/utils/makerModel.js'

const brief: Brief = {task:'marketing', role:'team', product:'桂花乌龙', audience:'附近上班族', goal:'用 500 元推广新店。'}
const allRoles = Object.keys(roles) as Role[]

test('工作台只接受已定义的服务和有效字段', () => {
  assert.deepEqual(parseBrief({...brief, product:'  桂花乌龙 ', model:'ignore'}), brief)
  for (const field of [{role:'other'}, {role:'constructor'}, {task:'lesson'}, {goal:' '}, {goal:'a'.repeat(321)}, {product:42}, {audience:null}]) {
    assert.equal(parseBrief({...brief,...field}), null)
  }
})

test('四种单项任务和整合方案分别生成可导出的本地草稿', () => {
  for (const role of allRoles) {
    const result = campaignTemplate({...brief,role})
    assert.equal(result.steps.length, role === 'team' ? 4 : 3)
    for (const field of [brief.product,brief.audience,brief.goal]) assert.ok(result.summary.includes(field))
    assert.ok(result.steps.every(step => step.title && step.body))
  }
})

test('模拟模型服务，验证每个岗位的请求和返回格式，不调用付费服务', async t => {
  const env = { ...process.env }
  process.env.RAYZO_AI_BASE_URL = 'https://example.invalid/v1'
  process.env.RAYZO_AI_KEY = 'test-only'
  t.after(() => { process.env = env })
  const model = t.mock.method(globalThis, 'fetch', async (url:string, init: RequestInit) => {
    assert.equal(url, 'https://example.invalid/v1/chat/completions')
    const {messages} = JSON.parse(String(init.body))
    const input: Brief = JSON.parse(messages[1].content)
    assert.ok(messages[0].content.includes(roles[input.role].name))
    const content = JSON.stringify(campaignTemplate(input))
    return Response.json({choices:[{message:{content}}]})
  })
  for (const role of allRoles) {
    const result = await generatePlan({...brief, role}, new AbortController().signal)
    assert.equal(result.steps.length, stepCount(role))
  }
  assert.equal(model.mock.callCount(), allRoles.length)
})
