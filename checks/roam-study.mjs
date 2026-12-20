// Run against an already built index.html with node checks/roam-study.mjs.
import assert from 'node:assert/strict'
import {open} from './render.mjs'

const {page,browser}=await open()
const errors=[]
function observe(p){
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
}
async function shot(p,name){
 await p.waitForTimeout(600)
 await p.screenshot({path:'checks/'+name+'.png',timeout:30000})
}
async function view(p,expected){
 await p.locator('#roamHud').waitFor({state:'visible'})
 await p.waitForFunction(value=>document.querySelector('#roamHud').dataset.view===value,expected)
}
async function reading(p,book,question,answer){
 await view(p,'first')
 await p.locator('#studyBar').waitFor({state:'visible'})
 await p.waitForFunction(()=>!document.pointerLockElement)
 const expected={book:String(book),page:String(question)}
 if(answer!==undefined)expected.answer=answer
 await p.waitForFunction(state=>{
  const data=document.getElementById('studyBar').dataset
  return Object.entries(state).every(([key,value])=>data[key]===value)
 },expected)
}
async function closed(p,restore){
 await p.locator('#studyBar').waitFor({state:'hidden'})
 await view(p,restore)
}
async function release(p){
 await p.evaluate(()=>{if(document.pointerLockElement)document.exitPointerLock()})
 await p.waitForFunction(()=>!document.pointerLockElement)
}
const press=key=>page.keyboard.press(key)
try{
 observe(page)
 await press('f')
 await closed(page,'first')
 await press('v')
 await closed(page,'third')
 await shot(page,'third')
 await press('e')
 await reading(page,0,0,'')
 await shot(page,'study')
 // Hit the paper itself in the projected view, not just the shortcuts.
 await page.mouse.click(730,480)
 await reading(page,0,0,'A')
 await press('2')
 await reading(page,0,0,'B')
 await shot(page,'study-answer')
 // Check movement independently of the animated arms or page textures.
 const plan=()=>page.locator('#roamPlan').evaluate(c=>c.toDataURL())
 const before=await plan()
 await page.keyboard.down('w')
 try{await shot(page,'study-walk')}
 finally{await page.keyboard.up('w')}
 assert.notEqual(await plan(),before,'The minimap did not move with W while reading')
 await reading(page,0,0,'B')
 await press('e')
 await closed(page,'third')
 await press('e')
 await reading(page,0,0,'B')
 // Check all four number keys on separate questions, including a wrong answer.
 for(const [book,key,answer] of [[1,'3','C'],[2,'1','A'],[3,'4','D']]){
  await press('q')
  await reading(page,book,0,'')
  if(book===1)await shot(page,'study-53')
  await press(key)
  await reading(page,book,0,answer)
 }
 await shot(page,'study-correction')
 await press('q')
 await reading(page,0,0)
 await press('n')
 await reading(page,0,1,'')
 await press('e')
 await closed(page,'third')

 // Also enter from first person using the on-screen desktop buttons.
 await release(page)
 await page.click('#roamView')
 await closed(page,'first')
 await release(page)
 await page.click('#roamStudy')
 await reading(page,0,1,'')
 await page.click('#studyNext')
 await reading(page,0,2,'')
 await page.click('#roamStudy')
 await closed(page,'first')
 await page.selectOption('#roamStart','steps')
 await press('v')
 await page.keyboard.down('w')
 await page.waitForFunction(()=>parseFloat(document.getElementById('roamHeight').textContent)>11.2)
 await shot(page,'third-steps')
 await page.keyboard.up('w')
 await page.selectOption('#roamStart','garage')
 await shot(page,'third-garage')
 await press('e')
 await reading(page,0,2,'')
 await press('Escape')
 await closed(page,'third')
 await press('f')
 await page.locator('#roamHud').waitFor({state:'hidden'})
 assert(await page.locator('#search').isVisible())
 console.log('Desktop study mode, views, movement, saved answer, books and shortcuts OK')

 const mobile=await browser.newPage({
  viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'
 })
 observe(mobile)
 await mobile.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=undefined})
 await mobile.goto(page.url())
 await mobile.waitForFunction(()=>window.ready)
 await mobile.tap('#roam')
 await closed(mobile,'first')
 await mobile.tap('#roamView')
 await closed(mobile,'third')
 await shot(mobile,'third-mobile')
 await mobile.tap('#roamStudy')
 await reading(mobile,0,0,'')
 await shot(mobile,'study-mobile')
 await mobile.tap('#scene',{position:{x:258,y:409}})
 await reading(mobile,0,0,'B')
 await mobile.tap('#studyBook')
 await reading(mobile,1,0,'')
 await shot(mobile,'study-53-mobile')
 await mobile.tap('#studyNext')
 await reading(mobile,1,1,'')
 await shot(mobile,'study-next-mobile')
 await mobile.tap('#roamStudy')
 await closed(mobile,'third')
 await mobile.tap('#roamExit')
 await mobile.locator('#roamHud').waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('Mobile study buttons, page advance, book switching and view restoration OK')
}finally{await browser.close()}
