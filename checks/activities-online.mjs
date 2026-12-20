import assert from 'node:assert/strict'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {createCampusServer} from '../serve.mjs'

const server=createCampusServer()
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
const errors=[]
try{
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port
 const [a,b]=await Promise.all([0,1].map(async()=>{
  const page=await browser.newPage({viewport:{width:1220,height:790}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url,{timeout:60000})
  await page.waitForFunction(()=>window.ready)
  await page.click('#playDoor')
  await page.click('[data-go=join]')
  await page.waitForFunction(()=>document.querySelector('#who').textContent.includes('2/100'))
  return page
 }))
 assert.notEqual(await a.textContent('#who'),await b.textContent('#who'))
 await b.keyboard.down('w')
 await b.waitForTimeout(1390)
 await b.keyboard.up('w')
 await b.keyboard.press('h')
 await b.waitForFunction(()=>JSON.parse(localStorage.getItem('my-campus.activity.v1')).earned.includes('hello'))
 await a.waitForTimeout(300)
 await a.screenshot({path:'checks/play-online.jpg',quality:92})
 await b.keyboard.press('e')
 await b.waitForTimeout(450)
 await b.keyboard.press('f')
 await a.waitForFunction(()=>document.querySelector('#who').textContent.includes(' 1/100'))
 await a.keyboard.press('m')
 await a.click('[data-go=leave]')
 await a.waitForSelector('[data-go=join]')
 assert.deepEqual(errors,[])
 console.log('PASS: two independent campus pages, mutual presence, wave achievement, disconnect and rejoin button')
}finally{
 await browser.close()
 server.close()
 server.closeAllConnections?.()
}

