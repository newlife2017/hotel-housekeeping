<template>
  <view class="demo">
    <view class="top"><text>模拟身份</text><button class="reset" @click="reset">重置示例 ↻</button></view>
    <view class="roles">
      <button v-for="r in roles" :key="r.id" :class="{active:actor===r.id}" @click="switchTo(r.id)">{{r.name}}</button>
    </view>
    <shoubian-housekeeping :key="actor+round" :rows="visible" :staff="staff" :actor="actor" @command="apply" />
    <view class="notice" aria-live="polite">{{note}}</view>
  </view>
</template>
<script setup>
import {ref,computed} from 'vue'
import {sample, staff} from './sample.js'
import {updateTasks} from '../../components/shoubian-housekeeping/rules.js'
const rows=ref(sample()), actor=ref('desk'), round=ref(0)
const roles=[{id:'desk',name:'前台'}, ...staff]
const hint='试一试　选 302、305，派给小周，再切到小周。'
const note=ref(hint)
const visible=computed(()=>actor.value==='desk' ? rows.value : rows.value.filter(r=>r.owner===actor.value))
function switchTo(id){
  actor.value=id
  note.value=id==='desk' ? '维修标记单独保留。清扫完成不代表房间可售。' : '这里只显示分给你的任务。先核对房号再开始。'
}
function reset(){ rows.value=sample(); actor.value='desk'; round.value++; note.value=hint }
function apply(cmd){
  try {
    rows.value=updateTasks(rows.value,{...cmd,actor:actor.value})
    const names=rows.value.filter(r=>cmd.ids.includes(r.id)).map(r=>r.room).join('、')
    const result=cmd.action==='assign' ? '已派给'+staff.find(s=>s.id===cmd.target).name : cmd.action==='start' ? '已开始打扫' : '已完成清扫'
    note.value=names+' '+result+'。'+(cmd.action==='assign'?'切换上方身份查看任务。':'可切回前台查看进度。')
  }catch(e){ note.value=e.message }
}
</script>
<style scoped>
.demo{font:15px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:#f1f5f4;max-width:540px;color:#183b3b;padding:14px;margin:auto;border-radius:22px;box-sizing:border-box}.top,.roles{display:flex;align-items:center;justify-content:space-between}.top{font-size:13px;color:#456563;margin-bottom:9px}.roles{padding:4px;background:#dfe9e6;border-radius:13px;margin-bottom:14px}.top button,.roles button{font:inherit;line-height:38px;flex:1;margin:0;border:none;cursor:pointer;background:transparent;color:#355552;border-radius:10px;padding:0}.top button:after,.roles button:after{border:0}.demo .reset{flex:none;line-height:28px;color:#066862}.roles .active{background:white;color:#075e52;font-weight:700;box-shadow:0 2px 5px #14372f12}.notice{padding:12px 2px 0;font-size:13px;color:#3e635d}
</style>
