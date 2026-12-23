<template>
  <view class="board">
    <view class="summary">
      <view class="line"><text class="heading">{{desk?'房务进度':'我的清扫任务'}}</text><text class="meta">{{done}} / {{rows.length}} 间已完成</text></view>
      <view class="track"><view class="bar" :style="{width:(rows.length?done/rows.length*100:0)+'%'}"></view></view>
      <view class="line meta"><text>待打扫　{{todo}}</text><text>打扫中　{{rows.length-done-todo}}</text><text>已完成　{{done}}</text></view>
    </view>
    <view class="line filters">
      <button v-for="f in floors" :key="f" :class="{chosen:floor===f}" @click="choose(f)">{{f==='all'?'全部楼层':f+' 楼'}}</button>
    </view>
    <view class="cards">
      <view v-for="row in shown" :key="row.id" class="room" :class="{picked:ids.includes(row.id)}">
        <view class="line">
          <view><text class="number">{{row.room}}</text><text class="sub">{{row.type}}</text></view>
          <text class="badge" :class="row.stage">{{labels[row.stage]}}</text>
        </view>
        <view class="line detail">
          <view><text>{{person(row.owner)}}</text><text v-if="row.repair" class="repair">维修中</text><text v-if="row.stage==='done'"> · {{elapsed(row)}}</text></view>
          <button v-if="desk && row.stage==='todo'" class="pick" @click="toggle(row.id)">{{ids.includes(row.id)?'✓ 已选':row.owner?'选中改派':'选中派单'}}</button>
          <button v-else-if="!desk && row.stage!=='done'" class="work" @click="send(row.stage==='todo'?'start':'finish',[row.id])">{{row.stage==='todo'?'开始打扫':'完成打扫'}}</button>
        </view>
      </view>
    </view>
    <view v-if="!shown.length" class="empty">当前没有清扫任务</view>
    <view v-if="desk" class="assign">
      <text>已选 {{ids.length}} 间</text>
      <button v-for="p in staff" :key="p.id" :disabled="!ids.length" @click="send('assign',ids,p.id)">派给{{p.name}}</button>
    </view>
  </view>
</template>
<script setup>
import {ref,computed,watch} from 'vue'
import {elapsed} from './rules.js'
const props=defineProps({rows:{type:Array,required:true},staff:{type:Array,required:true},actor:{type:String,required:true}})
const emit=defineEmits(['command'])
const labels={todo:'待打扫',doing:'打扫中',done:'已完成'}
const desk=computed(()=>props.actor==='desk')
const rows=computed(()=>desk.value?props.rows:props.rows.filter(r=>r.owner===props.actor))
const floors=computed(()=>['all',...new Set(rows.value.map(r=>r.floor))])
const floor=ref('all'),ids=ref([])
const done=computed(()=>rows.value.filter(r=>r.stage==='done').length)
const todo=computed(()=>rows.value.filter(r=>r.stage==='todo').length)
const shown=computed(()=>rows.value.filter(r=>floor.value==='all'||r.floor===floor.value))
function person(id){return props.staff.find(p=>p.id===id)?.name||'待分派'}
function choose(f){floor.value=f; ids.value=[]}
watch(()=>[props.actor,props.rows],()=>choose(floors.value.includes(floor.value)?floor.value:'all'))
function toggle(id){ids.value=ids.value.includes(id)?ids.value.filter(v=>v!==id):[...ids.value,id]}
function send(action,list,target){
  const versions={}
  for(const row of shown.value) if(list.includes(row.id)) versions[row.id]=row.version
  emit('command',{action,ids:[...list],versions,target})
  ids.value=[]
}
</script>
<style scoped>
.board{font:15px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#183b3b}
.line,.assign{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.summary{background:radial-gradient(ellipse at top right,#216961,transparent 68%),#103c40;color:white;padding:16px;border-radius:16px}
.heading{font-size:18px;font-weight:700}.meta{color:#def3e9;font-size:13px}.track{height:6px;border-radius:6px;background:#ffffff35;margin:14px 0}.bar{height:100%;background:#9de6bd;border-radius:6px}
.board button{cursor:pointer;background:#fff;color:#315853;font:inherit;font-size:14px;line-height:36px;border:0;border-radius:10px;margin:0;padding:0 12px;white-space:nowrap}
.board button:after{border:0}.filters{margin:13px 0;justify-content:flex-start}.board .chosen{background:#183e40;color:white}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.room{background:white;padding:12px;border-radius:14px;border:1px solid #e1e9e6;min-width:0}
.picked{border-color:#04836f;box-shadow:inset 0 0 0 1px #04836f;background:#f7fffa}
.number{font-size:23px;font-weight:700;letter-spacing:.3px}.sub{font-size:12px;color:#657c77;margin-left:6px}.badge{font-size:12px;padding:3px 7px;border-radius:6px}.todo{color:#8c5005;background:#fff1d8}.doing{color:#2153a6;background:#e4eeff}.done{color:#006450;background:#dff6ec}
.detail{font-size:13px;min-height:36px;color:#48635e;margin-top:6px}.repair{margin-left:6px;color:#a33120;font-weight:bold}
.board .pick{background:#e4f3ef;color:#006856;padding:0 10px}.board .picked .pick,.board .work,.assign button{background:#067363;color:white}
.assign{margin-top:12px;font-size:14px}.assign button{flex:1;line-height:43px;padding:0 6px}.assign button[disabled]{background:#d7e4e1;color:#516c68;cursor:default}.empty{text-align:center;padding:28px 0}
@media(max-width:395px){.room{padding:9px}.sub{display:none}.board .pick,.board .work{padding:0 6px;font-size:13px}.detail{font-size:12px}.number{font-size:20px}.badge{padding:3px 5px}.cards{gap:6px}}
@media(max-width:350px){.cards{grid-template-columns:1fr}.filters button{padding:0 8px}}
</style>
