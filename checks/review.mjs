import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {byId} from '../src/places.js'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
const page=await browser.newPage({viewport:{width:1240,height:800},reducedMotion:'reduce'})
const errors=[]
page.on('pageerror',e=>errors.push(e.stack??e.message))
page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
try{
 await page.goto(pathToFileURL(resolve('校园模型核对.html')).href)
 assert.equal(await page.locator('article img').count(),101)
 assert(await page.evaluate(()=>[...document.images].every(img=>img.complete&&img.naturalWidth===864)))
 const keys=await page.locator("article a[href^='index.html#']").evaluateAll(links=>links.map(a=>a.hash.slice(1)))
 assert.equal(keys.length,101)
 assert.equal(new Set(keys).size,keys.length,'重复视角')
 const places=new Set(keys.map(k=>k.split('/')[0]))
 assert.equal(places.size,57)
 for(const id of places)assert(byId[id]&&keys.includes(id),id)
 assert.deepEqual(keys.slice(16,24),['dorm6','dorm6/front','passage','passage/front','dorm5','dorm5/front','relief','relief/front'])
 assert.deepEqual(keys.slice(-3),['yuanzhi/tower','yuanzhi/dome','yuanzhi/stargaze'])
 await page.screenshot({path:'checks/gallery.png'})
 await page.setViewportSize({width:390,height:844})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.setViewportSize({width:1240,height:800})
 await page.addStyleTag({content:'body{padding:0;background:#fff}header,nav,article p,article span,footer,h2{display:none}section,main{display:contents}body{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}article{border-radius:0}article h3{font-size:12px;margin:0 5px;line-height:20px}'})
 await page.screenshot({path:'checks/all.png',fullPage:true})
 await page.locator('a[href="index.html#shortcut"]').click()
 await page.waitForFunction(()=>window.ready)
 assert.equal(await page.locator('#side h2').innerText(),byId.shortcut.name)
 await page.locator('button[data-walk="shortcut"]').click()
 assert.equal(await page.locator('#walk h3').innerText(),byId.shortcut.name)
 await page.waitForFunction(()=>Number(document.querySelector('#walkProgress').value)>1,null,{timeout:12000})
 await page.locator('#walkProgress').fill("500")
 assert((await page.locator('#alt').innerText()).includes('34.4'))
 assert.deepEqual(errors,[])
 console.log(keys.length,'renders,',places.size,'places, gallery links, offline mode and stair walk OK')
}finally{await browser.close()}
