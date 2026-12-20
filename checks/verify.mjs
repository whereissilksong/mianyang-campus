import {passageWalk} from '../src/qixin-walk.js'
import {doorProgress} from '../src/gym-drive.js'
import {open} from './render.mjs'
import assert from 'node:assert/strict'
import {simulate,parseSnapshot,exampleText} from '../src/telemetry.js'
import {elevation,BASE,RISE,roadLevels,slopePath,slopeWalk,stairs} from '../src/hill.js'
for(const path of [slopePath,stairs]){
 let last=0
 for(let j=1;j<path.length;j++)for(let i=0;i<=200;i++){
  const q=i/200
  const [x,v]=path[j].map((c,k)=>c*q+path[j-1][k]*(1-q))
  const h=elevation(x,v)
  assert(h>last-.02,'downward segment');last=h
 }
 assert.equal(last,RISE+BASE)
}
assert.equal(simulate(14).readings.length,19)
assert.equal(parseSnapshot(exampleText()).readings.length,5)
assert.throws(()=>parseSnapshot('{}'))
console.log('Route and data tests OK')
const {page,browser}=await open()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const press=async s=>page.locator(s).first().click({timeout:18000})
const snap=async name=>{
 await page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
 await page.screenshot({path:'checks/'+name+'.png',timeout:50000})
}
try{
 await snap('home')
 await page.locator('#search').fill('蓝色栏杆')
 await page.keyboard.press('Enter')
 assert.equal(await page.locator('#side h2').innerText(),'憩心园露天连廊')
 await press('#side [data-place="dorm5"]')
 await press('#side [data-walk="passage"]')
 await press('#playWalk')
 for(const p of [0,69,320,518,872,1000]){
  await page.locator('#walkProgress').fill(String(p))
  assert((await page.locator('#alt').innerText()).includes(passageWalk(p/1000).height.toFixed(1)))
  if(p===69||p===872)await snap('gallery-overhead-'+p)
 }
 await press('#switchWalk')
 assert(await page.locator('body.eyeLevel').count())
 for(const p of [0,200,357,550,795,966,1000]){
  await page.locator('#walkProgress').fill(String(p))
  await snap('gallery-walk-'+p)
 }
 await press('#switchWalk')
 assert(!await page.locator('body.eyeLevel').count())
 await press('#switchWalk');await press('#finishWalk')
 assert.equal(await page.locator('#side h2').innerText(),'憩心园露天连廊')
 assert(await page.locator('#flat').isVisible())
 await press('#reset')
 await press('#garage');await snap('garage')
 assert(await page.locator('#side h2').innerText()==='地下停车场')
 await press('#garage');await press('#reset')
 await page.locator('#search').fill('远航楼');await page.keyboard.press('Enter')
 assert(await page.locator('#side h2').innerText()==='远航楼')
 await snap('ship')
 await press('#shipfront');await snap('shipfront')
 await press('#shiproof');await snap('shiproof')
 await press('#reset')
 await press('[data-view="steps"]');await snap('climb')
 await press('[data-walk="stairs"]');await press('#playWalk')
 await page.locator('#walkProgress').fill('500')
 await snap('stairs')
 await press('#switchWalk');await press('#playWalk')
 for(const progress of [0,550,810,1000]){
  await page.locator('#walkProgress').fill(String(progress))
  assert((await page.locator('#alt').innerText()).includes(slopeWalk(progress/1000).y.toFixed(1)))
  if(progress===550)await snap('ramp-stairs')
  if(progress===810)await snap('ramp')
 }
 await press('#switchWalk');await press('#playWalk')
 await page.locator('#walkProgress').fill('578')
 await snap('approach')
 await press('#switchWalk');await press('#playWalk')
 for(const [progress,grade] of [['0','18.4'],['500','34.4'],['1000','42.4']]){
  await page.locator('#walkProgress').fill(progress)
  assert((await page.locator('#alt').innerText()).includes(grade))
  if(progress==='500')await snap('narrow')
 }
 await press('#finishWalk');await press('#reset')
 await press('[data-view="steps"]');await press('#side [data-place="gymroad"]')
 for(const direction of ['gymup','gymdown']){
  await press('[data-walk="'+direction+'"]')
  await page.locator('#walkProgress').fill(''+Math.round((direction==='gymup'?doorProgress:1-doorProgress)*1000))
  assert((await page.locator('#alt').innerText()).includes('30.9'))
  if(direction==='gymup')await snap('gym-drive')
  await page.locator('#walkProgress').fill('1000')
  assert((await page.locator('#alt').innerText()).includes(direction==='gymup'?'42.5':roadLevels[0].toFixed(1)))
  await press('#finishWalk')
  if(direction==='gymup'){
   await press('[data-view="steps"]')
   await press('#side [data-place="gymroad"]')
  }
 }
 await press('#reset')
 await press('[data-tab="directory"]');await press('[data-filter="life"]')
 assert((await page.locator('#side .row').count())>5)
 await press('#side [data-place="ship"]')
 await snap('detail')
 await press('#read');await press('[data-hour="21"]')
 assert((await page.locator('#side .row').count())===19)
 await page.locator('#file').setInputFiles({name:'t.json',mimeType:'application/json',buffer:Buffer.from(exampleText())})
 await page.waitForFunction(()=>document.querySelectorAll('#side .row').length===5)
 await snap('data')
 await press('#demo');await press('#reset')
 await page.locator('#search').fill('喷泉')
 await page.keyboard.press('Enter')
 assert((await page.locator('#side h2').innerText()).includes('喷泉'))
 await press('#side #close');await press('#reset');await press('#night');await snap('night')
 await press('#night');await press('#layers');await press('[data-layer="leaves"]');await press('[data-layer="leaves"]');await press('#layers')
 await press('#labels');await press('#flat')
 assert(await page.locator('.pin:visible').count()===0)
 await press('#guide');assert(await page.locator('dialog img').isVisible())
 await press('dialog #close');await press('#labels');await press('#reset')
 await page.setViewportSize({width:390,height:844});await snap('mobile')
 await press('[data-tab="directory"]');await press('#side .row');await snap('mobile-detail')
 await page.locator('#search').fill('航空宿舍');await page.keyboard.press('Enter')
 assert.equal(await page.locator('#side h2').innerText(),'航空班宿舍')
 await press('#side [data-walk="passage"]')
 await press('#switchWalk')
 await page.locator('#walkProgress').fill('745')
 await snap('mobile-passage')
 assert(await page.locator('#walk').evaluate(el=>el.scrollWidth<=el.clientWidth))
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('#side h2').innerText(),'憩心园露天连廊')
 assert(await page.locator('#flat').isVisible())
 assert.deepEqual(errors,[])
 console.log('Page interactions OK')
}finally{await browser.close()}
