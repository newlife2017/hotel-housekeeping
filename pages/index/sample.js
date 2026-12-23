export const staff = [{id:'zhou',name:'小周'}, {id:'lin',name:'小林'}]
export function sample(now = Date.now()) {
  return [
    ['302','大床房','todo','',false],
    ['305','双床房','todo','',false],
    ['306','双床房','doing','zhou',true],
    ['308','大床房','done','lin',false],
    ['401','大床房','todo','lin',false],
    ['405','套房','doing','lin',false]
  ].map(([room,type,stage,owner,repair],i) => ({
    id:'task-'+i, room, type, stage, owner, repair, floor:room[0], version:1,
    start:stage === 'todo' ? null : now - (i+1)*300000,
    end:stage === 'done' ? now-120000 : null
  }))
}
