import {open} from './render.mjs'
import {byId} from '../src/places.js'
import {guidePoints} from '../src/guide-labels.js'
import assert from 'node:assert/strict'

const keys=guidePoints.map(([id])=>id).sort()
assert.equal(keys.length,35)
assert.equal(new Set(keys).size,keys.length)
const {page,browser}=await open()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const frame=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
async function atlas(width,height){
 await page.setViewportSize({width,height})
 await frame()
 const result=await page.evaluate(()=>{
  const bounds=document.querySelector('#markers').getBoundingClientRect()
  const rects=[...document.querySelectorAll('.pin:not([hidden])')].map(el=>({key:el.dataset.place,b:el.getBoundingClientRect()}))
  const dots=[...document.querySelectorAll('#leads g')].filter(g=>g.style.display!=='none').map(el=>el.querySelector('circle').getBoundingClientRect())
  const issues=[]
  for(const [i,{key,b}] of rects.entries()){
   if(b.left<bounds.left||b.top<bounds.top||b.right>bounds.right+1||b.bottom>bounds.bottom+1)issues.push(key+' clipped')
   for(const {key:k,b:r} of rects.slice(i+1))if(b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top)issues.push(key+' overlaps '+k)
   for(const d of dots)if(d.left<b.right&&d.right>b.left&&d.top<b.bottom&&d.bottom>b.top)issues.push('covered dot at '+key)
  }
  return {ids:rects.map(r=>r.key).sort(),dots:dots.length,issues}
 })
 assert.deepEqual(result.ids,keys)
 assert.equal(result.dots,keys.length)
 console.log(width,height,result.issues)
 if([390,1280,1600].includes(width))await page.screenshot({path:'checks/atlas-'+width+'.jpg',quality:96})
 return result.issues
}
try{
 await page.click('#atlas')
 const issues=[]
 for(const dims of [[1600,960],[1920,1080],[1280,720],[1120,740],[1024,768],[768,1024],[390,844],[360,760],[1440,900]])issues.push(...await atlas(...dims))
 await page.locator('.pin[data-place="yiqing"]').click()
 assert.equal(await page.locator('#side h2').innerText(),'逸清楼')
 assert(!await page.locator('body').evaluate(b=>b.classList.contains('atlas')))
 await page.click('#reset')
 await page.click('#guide')
 await page.locator('#popup.guide img').evaluate(img=>img.decode())
 assert.deepEqual(await page.locator('.paperMap button').evaluateAll(els=>els.map(e=>e.dataset.place).sort()),keys)
 // Each printed red label must resolve to a real selectable place.
 const opened=await page.evaluate(ids=>ids.map(id=>{
  const el=document.querySelector('.paperMap [data-place="'+id+'"]')
  el.click()
  const name=document.querySelector('#side h2').textContent
  document.querySelector('#guide').click()
  return name
 }),keys)
 assert.deepEqual(opened,keys.map(k=>byId[k].name))
 await page.locator('.paperMap [data-place="dorm5"]').click()
 assert.equal(await page.locator('#side h2').innerText(),'航空班宿舍')
 for(const [term,id] of Object.entries({'惠风园':'dorm5','高三食堂':'canteen','校服服务中心':'service','高三生活区':'northres','绵中中门':'northgate','备用教室':'annex','逸夫楼':'yifu','绵州苑':'mianzhou','世界苑':'shijie','菜根鲜':'canteen'})){
  await page.fill('#search',term);await page.keyboard.press('Enter')
  assert.equal(await page.locator('#side h2').innerText(),byId[id].name,term)
 }
 await page.click('#reset')
 for(const [width,height] of [[1440,900],[1280,720],[390,844],[360,760]]){
  await page.setViewportSize({width,height})
  await frame()
  const buttons=await page.evaluate(()=>['roam','guide','atlas','garage'].filter(id=>{
   const el=document.getElementById(id),b=el.getBoundingClientRect()
   return !el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))
  }))
  assert.deepEqual(buttons,[],'Blocked map controls at '+width)
  await page.click('[data-view="xiang"]');await frame()
  const high=await page.locator('.pin:visible').allTextContents()
  for(const name of ['逸清楼','逸远楼','逸馨楼','中华苑','卓立苑','世界苑','菜根鲜'])assert(high.includes(name),width+' '+name)
 }
 await page.click('#atlas')
 await page.keyboard.press('Escape')
 await frame()
 assert(await page.locator('#roam').isVisible())
 assert.deepEqual(errors,[])
 assert.deepEqual(issues,[])
 console.log('All 35 map links, labels and markers, high school names, legacy search and navigation passed')
}finally{await browser.close()}
