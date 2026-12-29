import { test } from 'node:test'
import assert from 'node:assert/strict'
import { danger, estimate, examples, localPlan, minutes, parseInput, parsePlan, schedule } from '../shared/maker.js'
import { MATERIAL_PARAMS, TROUBLESHOOTING_DATA } from '../shared/printing.js'

test('工件成本与批量费用使用未提前舍入的数值',()=>{
  const one=estimate(examples.cost)
  assert.equal(one.total.toFixed(2),'8.12')
  const batch=estimate({...examples.cost,count:20})
  assert.equal(batch.material,160)
  assert.equal(batch.electricity.toFixed(2),'2.40')
  assert.equal(batch.total.toFixed(2),'162.40')
  assert.equal(estimate({...examples.cost,grams:1,price:1,count:20,rate:0}).total.toFixed(2),'0.02')
})
test('输入校验区分有效零值、无效数字和不完整数据',()=>{
  for (const invalid of [{count:0},{count:1.5},{count:10001},{hours:NaN},{watts:-1},{price:Infinity},{grams:0},{grams:''},{rate:null}]) {
    assert.equal(parseInput({...examples.cost,...invalid}),null)
  }
  assert.ok(parseInput({...examples.cost,rate:0,price:0}))
  assert.equal(parseInput({...examples.lesson,topic:'  '}),null)
  assert.equal(parseInput({...examples.lesson,grade:'大学'}),null)
  assert.equal(parseInput({...examples.fix,notes:'长'.repeat(401)}),null)
  assert.equal(parseInput({...examples.fix,issue:'其他'}),null)
  assert.deepEqual(parseInput({...examples.fix, extra:'忽略非表单字段'}),examples.fix)
})
test('备课时间合计与用户选定的课时一致',()=>{
  for(const duration of minutes){
    const parts=schedule(duration)
    assert.equal(parts.length,localPlan(examples.lesson).steps.length)
    assert.equal(parts.reduce((a,b)=>a+b,0),duration)
    assert.ok(parts.every(n=>n>0))
  }
})
test('每种材料和问题都有检查清单，异常工况中止普通步骤',()=>{
  for(const {name} of MATERIAL_PARAMS) for(const {id} of TROUBLESHOOTING_DATA) {
    const input={...examples.fix,material:name,issue:id}
    assert.ok(parseInput(input))
    assert.equal(localPlan(input).steps.length,3)
  }
  const hazard={...examples.fix,notes:'闻到焦味，电源附近冒烟'}
  assert.ok(danger(hazard))
  assert.match(localPlan(hazard).summary,/停止使用/)
})
test('拒绝不完整、过长和带外部链接的模型输出',()=>{
  const plan=localPlan(examples.lesson)
  assert.deepEqual(parsePlan(plan,4),plan)
  assert.equal(parsePlan(plan,3),null)
  assert.equal(parsePlan({...plan,summary:'https://example.org'},4),null)
  assert.equal(parsePlan({...plan,summary:'字'.repeat(300)},4),null)
  assert.equal(parsePlan({...plan,steps:[null]},1),null)
})
