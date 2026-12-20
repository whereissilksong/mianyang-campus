import {open} from './render.mjs'
import {artRooms} from '../src/interiors.js'
import assert from 'node:assert/strict'
const errors=[]
const {browser,page}=await open(1080,684)
page.on('pageerror',e=>errors.push(e.message))
try{
 for(const [i,key] of ['entry',...Object.keys(artRooms)].entries()){
  await page.evaluate(k=>location.hash='art/'+k,key)
  const v=key==='entry'?'entry-art':'room-'+key
  await page.waitForFunction(v=>document.getElementById('roamStart').value===v&&!document.getElementById('roamHud').hidden,v,{timeout:8000})
  await page.waitForTimeout(300)
  const height=await page.locator('#roamHeight').textContent()
  console.log(key,height)
  if(i)assert(height.startsWith([0,1,1,2,2,3,4,4][i]+'F'))
  await page.screenshot({path:'checks/art-view-'+key+'.jpg',quality:92})
 }
 // A bookmarked room used to lose the building shell until the first
 // movement. Compare the stationary view before and after a forced redraw.
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.reload()
 await page.waitForFunction(()=>window.ready&&!document.querySelector('#roamHud').hidden&&document.querySelector('#roamStart').value==='room-metal')
 const diff=await page.evaluate(async()=>{
  const frames=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const sample=document.createElement('canvas')
  sample.width=160;sample.height=96
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  const read=()=>{
   ctx.drawImage(document.getElementById('scene'),0,0,160,96)
   return ctx.getImageData(0,0,160,96).data
  }
  await frames()
  const before=read()
  window.dispatchEvent(new Event('resize'))
  await frames()
  const after=read()
  let changed=0
  for(let i=0;i<before.length;i+=4)if(Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2])>45)changed++
  return changed/(160*96)
 })
 console.log('Metal room stationary redraw, changed pixels:',diff)
 assert(diff<.02,'The room shell changed after the first redraw')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
