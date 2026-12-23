// 每个任务有独立 id。改派后，拿着旧版本的页面不能继续提交。
export function updateTasks(rows, command, now = Date.now()) {
  const { actor, action, ids, versions, target } = command
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) throw Error('请选择房间')
  const picked = ids.map(id => rows.find(r => r.id === id))
  if (picked.some((r, i) => !r || versions[ids[i]] !== r.version)) throw Error('任务有变化，请刷新')
  if (action === 'assign') {
    if (actor !== 'desk' || !target || target === 'desk' || picked.some(r => r.stage !== 'todo'))
      throw Error('只能分派待打扫的房间')
  } else {
    if (actor === 'desk' || picked.length !== 1 || picked[0].owner !== actor) throw Error('请核对负责人')
    const r = picked[0]
    if (action === 'start' ? r.stage !== 'todo' :
      action === 'finish' ? r.stage !== 'doing' || !Number.isFinite(r.start) || now < r.start : true)
      throw Error('请核对任务进度')
  }
  return rows.map(r => {
    if (!ids.includes(r.id)) return r
    const change = action === 'assign' ? {owner: target} :
      action === 'start' ? {stage:'doing', start:now} :
      {stage:'done', end:now}
    return {...r, ...change, version:r.version + 1}
  })
}
export function elapsed(row) {
  if (row.stage !== 'done') return ''
  const seconds = Math.floor((row.end - row.start) / 1000)
  return seconds < 60 ? seconds + ' 秒' : Math.floor(seconds/60) + ' 分钟'
}
