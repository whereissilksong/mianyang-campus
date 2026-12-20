import assert from 'node:assert/strict'
import {open} from './render.mjs'
import {books} from '../src/exercises.js'
import {letters} from '../src/challenges.js'
const {page,browser}=await open(1300,800)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const record=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('my-campus.activity.v1')))
const press=k=>page.keyboard.press(k)
const go=key=>page.click('#campusPlay[open] [data-go="'+key+'"]')
const shot=async id=>{await page.waitForTimeout(320);await page.screenshot({path:'checks/play-'+id+'.jpg',quality:91})}
page.setDefaultTimeout(13000)
try{
 await page.click('#playDoor');await shot('hub')
 await go('how');await go('home')
 await page.uncheck('#npcToggle')
 await page.evaluate(()=>Math.random=()=>.999999)
 await go('quiz')
 await page.waitForSelector('#campusRanks')
 assert(!await page.locator('#roamHud').isVisible())
 assert(!await page.locator('#challenge').isVisible())
 await shot('quiz')
 await go('close')
 await press('f')
 await page.waitForSelector('#roamHud')
 await page.selectOption('#roamStart','room-xiang')
 await press('e')
 for(let n=0;n<2;n++){
  if(n)await press('q')
  for(let i=0;i<4;i++){
   await press(String(books[n].questions[i][2]+1))
   if(!n&&!i)await shot('graded')
   await press('n')
  }
 }
 assert((await record()).earned.includes('perfect'))
 await press('e')
 await press('m')
 await go('quiz')
 await shot('quiz-win')
 assert.match(await page.textContent('.rankMe'),/800 分/)
 await go('home')
 await page.setViewportSize({width:390,height:844})
 await shot('mobile')
 await go('quiz');await shot('mobileQuiz')
 await go('mealRank')
 await shot('mobileGrade')
 await go('close')
 await press('f')
 await page.reload()
 await page.waitForFunction(()=>window.ready)
 await page.setViewportSize({width:1300,height:800})
 await press('m')
 assert(!await page.isChecked('#npcToggle'))
 await page.check('#npcToggle')
 assert.match(await page.textContent('[data-go=quiz]'),/800/)
 for(const [i,l] of letters.entries()){
  await go('letters');await go('letter-'+l.start)
  await page.waitForSelector('#roamHud')
  await page.waitForTimeout(220)
  try{
   await page.keyboard.down('w')
   await page.waitForSelector('#playAction',{timeout:11500})
  }finally{await page.keyboard.up('w')}
  if(i===0)await shot('plane')
  if(i%2)await page.click('#playAction')
  else await press('g')
  assert((await record()).found.includes(l.start),l.start)
  console.log('Walked to',l.place)
  if(i)await press('m')
  else await page.click('#playGames')
 }
 assert((await record()).earned.includes('all'))
 await go('letters');await shot('letters')
 await go('home');await go('stamps');await shot('stamps')
 await go('close');await press('f')
 assert.deepEqual(errors,[])
 console.log('PASS: offline free study, rankings, mobile layouts, saved score, NPC preference and 5 walkable letters')
}finally{await browser.close()}

