import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'

let server,store,url=process.env.CAMPUS_VERIFY_URL
if(!url){
 const {default:worker}=await import('../public-campus/dist/server/index.js')
 const module=await import('./room-db.mjs');store=module.store
 server=createServer(async(req,res)=>{
  const chunks=[]
  for await(const chunk of req)chunks.push(chunk)
  const r=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined})
  const reply=await worker.fetch(r,{DB:module.db})
  res.writeHead(reply.status,Object.fromEntries(reply.headers));res.end(Buffer.from(await reply.arrayBuffer()))
 })
 server.listen(0,'127.0.0.1');await once(server,'listening')
 url='http://127.0.0.1:'+server.address().port+'/HiMianYangZhongXue'
}
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const errors=[]
 const [a,b]=await Promise.all([0,1].map(async n=>{
  const page=await browser.newPage({viewport:n?{width:390,height:844}:{width:1360,height:840}})
  page.setDefaultTimeout(35000)
  page.on('pageerror',e=>{console.log(e.message.slice(0,200));errors.push(e.message)})
  page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))console.log(new URL(r.url()).pathname,r.status())})
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  console.log('guest',n,response.status(),await page.title())
  await page.waitForFunction(()=>document.querySelector('#who')?.textContent?.includes('2/100'))
  assert.equal(await page.locator('#roamStart').inputValue(),'gate')
  return page
 }))
 assert.notEqual(await a.textContent('#who'),await b.textContent('#who'))
 if(server){
  const first=(await a.textContent('#who')).split(' · ')[0]
  await a.keyboard.press('Enter')
  await a.waitForSelector('#campusMessages')
  await b.click('#campusChat')
  await a.fill('#postMessage input','大家好！<b>期末冲刺</b>')
  await a.press('#postMessage input','Enter')
  await b.waitForFunction(()=>document.querySelector('#campusMessages').textContent.includes('<b>期末冲刺</b>'))
  assert.equal(await b.locator('#campusMessages b').count(),0)
  await b.fill('#postMessage input','一起去天文台吧。')
  await b.click('#postMessage button')
  await a.waitForFunction(()=>document.querySelector('#campusMessages').textContent.includes('一起去天文台吧。'))
  await a.screenshot({path:'checks/social-chat.jpg'})
  await b.screenshot({path:'checks/social-mobile.jpg'})
  await a.keyboard.press('Escape')
  await b.keyboard.press('Escape')
  await a.selectOption('#roamStart','room-xiang')
  await a.waitForTimeout(1200)
  await a.keyboard.press('e')
  await a.keyboard.press('2')
  await a.waitForTimeout(650)
  await a.keyboard.press('e')
  await b.keyboard.press('m')
  await b.click('[data-go=quiz]')
  await b.waitForFunction(()=>document.querySelector('#campusRanks')?.textContent.includes('100 分'))
  assert((await b.textContent('#campusRanks')).includes(first))
  await b.screenshot({path:'checks/social-rank.jpg'})
  await b.keyboard.press('Escape')
  await a.reload()
  await a.waitForFunction(()=>document.querySelector('#who')?.textContent.includes('2/100'))
  assert.equal((await a.textContent('#who')).split(' · ')[0],first)
  await a.keyboard.press('m')
  await a.click('[data-go=quiz]')
  await a.waitForFunction(()=>document.querySelector('.rankMe')?.textContent.includes('100 分'))
  await a.keyboard.press('Escape')
  console.log('PASS: chat and text escaping, cross-screen ranking and nickname after reload')
 }
 await b.keyboard.down('w')
 await b.waitForTimeout(1450)
 await b.keyboard.up('w')
 await b.keyboard.press('h')
 await b.waitForFunction(()=>JSON.parse(localStorage.getItem('my-campus.activity.v1')).earned.includes('hello'))
 await a.waitForTimeout(790)
 await a.screenshot({path:'checks/public-'+(server?'local':'live')+'.jpg',quality:92})
 await a.keyboard.press('m')
 await a.waitForSelector('[data-go=invite]')
 await a.keyboard.press('Escape')
 await b.keyboard.press('f')
 await a.waitForFunction(()=>document.querySelector('#who')?.textContent.includes(' 1/100'))
 await a.keyboard.press('f')
 await a.waitForTimeout(400)
 assert.deepEqual(errors,[])
 console.log('PASS: two fresh visitors open public campus at gate, see 2/100, move, wave, share menu and leave')
}finally{
 await browser.close()
 server?.closeAllConnections();server?.close();store?.close()
}