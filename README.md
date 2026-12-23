# 酒店保洁派单与进度看板 · uni-app Vue 3

[手边酒店](https://www.shoubianjiudian.com/) 的独立前端组件。前台一次派几间房，保洁员用手机点开始和完成。用两位员工、六间房就能试一次换人交接。

[在线模拟派单](https://www.shoubianjiudian.com/tool/hotel-housekeeping/)

<img src="preview.png" width="340" alt="前台选中 302 和 305，准备一起派单">

## 先试一次

用 HBuilderX 导入含 manifest.json 的示例工程，运行到浏览器。数据只在内存中，点「重置示例」即可恢复。

1. 前台选中 302、305，点「派给小周」。再选中 305，改派给小林。
2. 切换成小周，确认只看到 302 和 306。给 302 点「开始打扫」和「完成打扫」。
3. 把 306 也打扫完。回到前台，已完成从 1 间变成 3 间，306 仍标着维修中。清扫进度不会改动维修记录。

[工具中心](https://www.shoubianjiudian.com/tool/)里还有手机房态表，可以接着试房号在不同日期的占用。

## 接到自己的页面

复制整个 `components/shoubian-housekeeping` 目录。CLI 工程放在 src/components 下。开启默认 easycom 后，下面的页面就能派一间房。

```vue
<template>
  <shoubian-housekeeping :rows="rows" :staff="staff" :actor="actor" @command="apply" />
  <button @click="actor = actor === 'desk' ? 'zhou' : 'desk'">切换前台和小周</button>
</template>
<script setup>
import { ref } from 'vue'
import { updateTasks } from '@/components/shoubian-housekeeping/rules.js'
const actor = ref('desk')
const staff = [{ id: 'zhou', name: '小周' }]
const rows = ref([{ id: 'job-1', version: 1, room: '302', type: '大床房',
  floor: '3', stage: 'todo', owner: '', repair: false }])
function apply(cmd) {
  rows.value = updateTasks(rows.value, { ...cmd, actor: actor.value })
}
</script>
```

- `rows` 传当前身份能看的任务。每条任务用唯一的 id，同一房号下次退房另建任务。楼层用字符串，时间戳 start、end 用毫秒。统计条汇总当前身份全部楼层，楼层按钮只筛选卡片。
- `staff` 是可分派的员工列表。actor 为 desk 代表前台，其他值对应员工 id。owner 空字符串表示还没派人。
- `@command` 回传 action、任务 ids、各任务的 versions 和派单目标 target。assign 仅限待打扫的任务，start 和 finish 每次操作一间。状态依次为 todo、doing、done。
- 示例用 updateTasks 模拟更新。接真实系统时，后端要从登录会话核对门店、员工和任务归属，校验目标员工、进度及版本，批量操作放在同一事务里。提交成功后用服务端数据刷新看板。演示里的身份切换只为试用，不提供跨设备同步或权限认证。

## 测试与许可

Node.js 22.18+ 运行 `node tests/tasks.mjs`。uni-app 5.34、Vue 3，已在 H5 Chrome 试过派单和完工，微信小程序已编译，未做真机测试。MIT 许可仅适用于本示例。
