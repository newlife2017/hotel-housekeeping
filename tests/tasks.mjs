import assert from 'node:assert/strict'
import {updateTasks,elapsed} from '../components/shoubian-housekeeping/rules.js'
import {sample} from '../pages/index/sample.js'
let rows=sample(2000000)
function cmd(actor,action,rooms,target){
  const list=rows.filter(r=>rooms.includes(r.room))
  return {actor,action,target,ids:list.map(r=>r.id),versions:Object.fromEntries(list.map(r=>[r.id,r.version]))}
}
rows=updateTasks(rows,cmd('desk','assign',['302','305'],'zhou'))
assert.equal(rows.filter(r=>r.owner==='zhou').length,3)
const old=cmd('zhou','start',['302'])
rows=updateTasks(rows,cmd('desk','assign',['302'],'lin'))
assert.throws(()=>updateTasks(rows,old),/刷新/)
assert.throws(()=>updateTasks(rows,cmd('zhou','start',['302'])),/负责人/)
assert.throws(()=>updateTasks(rows,cmd('lin','finish',['302'])),/进度/)
rows=updateTasks(rows,cmd('lin','start',['302']),2000000)
assert.throws(()=>updateTasks(rows,cmd('desk','assign',['305','302'],'zhou')),/只能分派/)
rows=updateTasks(rows,cmd('lin','finish',['302']),2720000)
assert.equal(elapsed(rows[0]),'12 分钟')
assert.throws(()=>updateTasks(rows,cmd('lin','finish',['302'])),/进度/)
rows=updateTasks(rows,cmd('zhou','finish',['306']),2000000)
assert.equal(rows[2].repair,true)
assert.equal(rows[2].stage,'done')
console.log('批量派单、改派、过期操作、负责人、开工与完工顺序、计时、维修标记 OK')
