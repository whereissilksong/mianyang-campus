// Exercise the production menu, key handling, mobile button and result.
// Drive frame durations only. Positions, order, collision and score come from
// the standalone page, including when running on a slow software GPU.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import {open} from './render.mjs'
import {RUN_SPEED} from '../src/walk-speeds.js'
import {lunchRoute,diningPoint} from '../src/lunch-route.js'
import {landscape} from '../src/terrain.js'
import {buildings} from '../src/buildings.js'
import {landmarks} from '../src/landmarks.js'
import {submit} from '../src/shapes.js'

const nop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]??nop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
landscape();buildings();landmarks();submit()
const {spawn,origin,route}=lunchRoute()

const {page,browser}=await open(1160,756)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const order=page.locator('#challenge strong'),action=page.locator('#playAction')
const shot=key=>page.screenshot({path:'checks/lunch-play-'+key+'.jpg',quality:92})
// CAMPUS_LUNCH_LAN=1 uses two independent browser profiles, a loopback
// server and its real clock. No direct score submissions or pose injection.
const lan=process.env.CAMPUS_LUNCH_LAN==='1'
let server,observer,runner,wallTime,submitted
const passed=[]
try{
 if(lan){
  const {createCampusServer}=await import('../serve.mjs')
  server=createCampusServer()
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  observer=await browser.newPage({viewport:{width:1160,height:756},reducedMotion:'reduce'})
  observer.on('pageerror',e=>errors.push(e.message))
  await Promise.all([page,observer].map(async tab=>{
   await tab.goto(url)
   await tab.waitForFunction(()=>window.ready)
   await tab.click('#playDoor')
   await tab.click('[data-go=join]')
   await tab.waitForFunction(()=>document.querySelector('#who').textContent.includes('2/100'))
  }))
  runner=(await page.textContent('#who')).split(' · ')[0]
  assert.notEqual(runner,(await observer.textContent('#who')).split(' · ')[0])
  page.on('response',async response=>{
   if(response.url()!==url+'/api/social')return
   const {op}=response.request().postDataJSON()
   if(op!=='checkpoint'&&op!=='finish')return
   const answer=await response.json()
   if(op==='checkpoint')passed.push(answer.step)
   else submitted=answer.score
  })
  await page.keyboard.press('m')
 }else await page.click('#playDoor')
 const meal=page.locator('#campusPlay button[data-go="meal"]')
 assert(await meal.isVisible(),'campus activities must offer lunch')
 await page.evaluate(async()=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  let t=performance.now()
  const pending=[]
  window.requestAnimationFrame=f=>pending.push(f)
  performance.now=()=>t
  window.lunchTick=ms=>{
   t+=ms
   for(const f of pending.splice(0))f(t)
  }
 })
 const tick=async(ms=16)=>{
  if(wallTime!=null){
   wallTime+=ms
   const delay=wallTime-performance.now()
   if(delay>0)await wait(delay)
  }
  await page.evaluate(ms=>window.lunchTick(ms),ms)
 }
 const move=async(key,metres,speed=RUN_SPEED)=>{
  await page.keyboard.down('Shift')
  await page.keyboard.down(key)
  const ms=metres*1000/speed,n=Math.ceil(ms/112)
  for(let j=0;j<n;j++)await tick(ms/n)
  await page.keyboard.up(key)
  await page.keyboard.up('Shift')
  await tick()
 }
 let pos=origin,yaw=spawn.yaw
 // Drag the actual canvas to face every bend. Round the yaw to whole
 // pointer pixels, correcting for the residual on the following turn.
 async function face(angle){
  const turn=((yaw-angle+540)%360+360)%360-180
  let pixels=Math.round(turn/.145)
  while(pixels){
   const n=Math.sign(pixels)*Math.min(Math.abs(pixels),365)
   await page.mouse.move(580,365)
   await page.mouse.down()
   await page.mouse.move(580+n,390)
   await page.mouse.move(580+n,365)
   await page.mouse.up()
   yaw-=n*.145
   pixels-=n
  }
 }
 async function follow(p,k){
  const dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz)
  await face(Math.atan2(-dx,-dz)*180/Math.PI)
  if(k===5){
   // The indoor speed ends just past the threshold (z=7.22).
   await move('w',1.8,5.7)
   await move('w',d-1.8)
  }else await move('w',d,k<5?5.7:RUN_SPEED)
  pos=p
 }
 let x=0
 async function strafe(target){
  const dx=target-x
  await move(dx>0?'d':'a',Math.abs(dx))
  x=target
 }
 async function serve(button=false){
  assert(await action.isVisible(),'missing action: '+await page.locator('.playDetail').textContent())
  if(button)await action.click()
  else await page.keyboard.press('g')
  await tick(485)
 }
 await meal.click()
 if(lan)wallTime=performance.now()
 await tick();await tick()
 assert.match(await order.textContent(),/铭志楼 202/)
 assert(!await action.isVisible(),'cannot collect in class')
 await shot('start')
 for(const [k,step] of route.entries()){
  await follow(step.point,k)
  const next=await order.textContent()
  if(k+1<route.length)assert.equal(next,route[k+1].title,'wrong turn after '+step.title+' · '+next)
  if(k===2||k===7)await shot('turn-'+k)
 }
 assert.match(await order.textContent(),/11.*白米饭/)
 await follow(diningPoint(0,-13.54),route.length)
 await serve()
 for(let i=0;i<2;i++){
  const number=parseInt(await order.textContent())
  assert([8,9,13,14].includes(number))
  await strafe((number-11)*3.74)
  await serve(i===1)
 }
 assert.match(await order.textContent(),/餐桌/)
 await shot('loaded')
 await strafe(Math.sign(x)*2.64)
 await move('s',1.55)
 await serve()
 await shot('eat')
 await page.setViewportSize({width:390,height:800})
 await tick()
 await shot('mobile')
 await serve(true);await serve(true);await serve(true)
 const result=page.locator('.playResult')
 assert.match(await result.textContent(),/挑战成功/)
 const score=parseInt(await result.locator('strong').textContent())
 assert(score>1000&&score<8500)
 if(lan){
  wallTime=null
  await page.waitForFunction(()=>!document.querySelector('#mealStatus').textContent.includes('正在保存'),null,{polling:100})
  assert.equal(await page.textContent('#mealStatus'),'已提交干饭榜','server response '+await page.textContent('#mealStatus')+' checkpoints '+passed)
  assert.deepEqual([...new Set(passed.filter(Boolean))],[1,2,3])
  await observer.keyboard.press('m')
  await observer.click('[data-go=mealRank]')
  const top=observer.locator('#campusRanks[data-kind=meal] li').first()
  await top.waitFor()
  assert.equal(await top.locator('span').textContent(),runner)
  assert.equal(await top.locator('b').textContent(),score+' 分')
  assert.equal(submitted,score)
  await observer.screenshot({path:'checks/lunch-online-board.jpg',quality:92})
  console.log('LAN lunch: server checkpoints',passed.join(' → '),'score verified by second player',submitted)
 }
 await shot('win')
 await page.locator('.playChoices button[data-go="restart"]').click()
 await tick();await tick()
 assert.match(await order.textContent(),/铭志楼 202/)
 await tick(151000)
 assert.match(await result.textContent(),/时间到/)
 await page.locator('.playChoices button[data-go="close"]').click()
 await tick()
 assert(!await page.locator('#challenge').isVisible())
 assert(await page.locator('#roamHud').isVisible())
 await page.reload()
 await page.waitForFunction(()=>window.ready)
 await page.click('#playDoor')
 assert((await meal.textContent()).includes(score+' 分'),'winning score must survive timeout and reload')
 assert.deepEqual(errors,[])
 console.log('Lunch browser: real WASD, G, touch-size action, win, replay, timeout, best score restored',score)
}finally{
 await browser.close()
 server?.close()
 server?.closeAllConnections?.()
}

