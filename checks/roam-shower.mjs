import {open} from './render.mjs'
import assert from 'node:assert/strict'
const {page,browser}=await open(1000,650)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 await page.evaluate(()=>location.hash='dorm2/inside')
 await page.waitForFunction(()=>document.querySelector('#roamStart').value==='room-dorm2')
 await page.waitForTimeout(300)
 // Drive the normal key and animation events with fixed frame times.
 // A slow GPU must not change the number of metres walked for this check.
 await page.evaluate(()=>{
  const original=window.requestAnimationFrame.bind(window)
  const ticks=[]
  let time=performance.now()
  window.requestAnimationFrame=f=>ticks.push(f)
  performance.now=()=>time
  window.testTick=dt=>{time+=dt;for(const f of ticks.splice(0))f(time)}
  window.resumeFrames=()=>{window.requestAnimationFrame=original;delete performance.now;for(const f of ticks.splice(0))original(f)}
 })
 const holder=page.locator('#showerCard')
 const screen=async name=>page.screenshot({path:'checks/visit-'+name+'.jpg',quality:93})
 const frame=ms=>page.evaluate(t=>window.testTick(t),ms)
 async function move(key,metres){
  await page.keyboard.down('Shift');await page.keyboard.down(key)
  const ms=metres/5.7*1000,n=Math.ceil(ms/114)
  for(let i=0;i<n;i++)await frame(ms/n)
  await page.keyboard.up(key);await page.keyboard.up('Shift');await frame(16)
 }
 await move('w',7.10)
 await screen('wash')
 await move('d',1.28);await move('w',2.54)
 assert(await holder.isVisible(),'walk to the shower')
 // Face the side wall and look down across the pan. The beds run along Z.
 await page.mouse.move(178,142)
 await page.mouse.down()
 await page.mouse.move(799,585,{steps:3})
 await page.mouse.up()
 await frame(18)
 await screen('pan')
 await page.mouse.move(780,493);await page.mouse.down()
 await page.mouse.move(780,117,{steps:2});await page.mouse.up();await frame(18)
 await screen('reader')
 await page.keyboard.press('c');await frame(70)
 assert.match(await holder.textContent(),/停水/)
 await screen('water')
 await page.evaluate(()=>document.querySelector('#showerCard').click())
 await frame(50)
 assert.match(await holder.textContent(),/刷卡淋浴/)
 await page.keyboard.press('c');await frame(70);await frame(18100)
 assert.match(await holder.textContent(),/刷卡淋浴/)
 await page.evaluate(()=>window.resumeFrames())
 assert.deepEqual(errors,[])
 console.log('Shower: approached from bunk, swiped on/off by key and button; timeout OK')
}finally{await browser.close()}
