import {open} from './render.mjs'
import {byId} from '../src/places.js'
import assert from 'node:assert/strict'
const {browser,page}=await open()
const args=process.argv.slice(2)
const list=args.length?args:['ming','ming-front','yuanzhi','yuanzhi-front','fountain','xiang','xiang-front','gate','guard','northgate','northguard','hui','yifu','art','courts','dorm1','track1','track2','gym','canteen']
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 for(const target of list){
  const [id,mode]=target.split('-')
  await page.fill('#search',byId[id].name)
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('#side h2').innerText(),byId[id].name)
  if(mode)await page.locator('#ship'+mode).click()
  await page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  await page.screenshot({path:'checks/'+target+'.png',timeout:45000})
  console.log('OK',target)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
