// All URLs are intercepted locally. Check both genuine cross-origin
// rendering and a WebView that refuses to load the campus frame.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const base='https://whereissilksong.github.io/mianyang-campus/'
const portal=base+'himianyangzhongxue/'
const game='https://himianyangzhongxue.awakewren2048.chatgpt.site/HiMianYangZhongXue'
const root=readFileSync('index.html','utf8')
const html=root.replace('<head>','<head><meta name="campus-room" content="public">')
const shell=readFileSync('himianyangzhongxue/index.html','utf8')
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const mode of ['touch','touch3','touch1','webgl','blocked']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:mode==='touch3'?3:mode==='touch1'?1:2})
  page.setDefaultTimeout(40000)
  await page.route('**/*',route=>{
   const req=route.request(),url=req.url(),path=new URL(url).pathname
   if(url===portal)return route.fulfill({contentType:'text/html',body:shell})
   if(url===base)return route.fulfill({contentType:'text/html',body:root})
   if(url===game){
    if(mode==='blocked'&&req.frame().parentFrame())return route.abort('blockedbyclient')
    return route.fulfill({contentType:'text/html',body:html})
   }
   if(url===base+'assets/gate.webp')return route.fulfill({path:'assets/gate.webp',contentType:'image/webp'})
   if(path==='/api/join')return route.fulfill({json:{id:1,token:'f'.repeat(36),name:'测试同学'}})
   if(path==='/api/social')return route.fulfill({json:{people:[],chat:[],meal:[],quiz:[],me:{}}})
   if(path==='/api/sync'||path==='/api/leave')return route.fulfill({body:''})
   return route.abort()
  })
  await page.addInitScript(mode=>{
   const original=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(kind,...rest){
    if(kind==='webgl2'&&mode==='webgl')return null
    return original.call(this,kind,...rest)
   }
  },mode)
  await page.goto(portal,{waitUntil:'domcontentloaded'})
  if(mode==='blocked'){
   await page.waitForSelector('#trouble')
   await page.screenshot({path:'checks/phone-fallback.jpg',quality:90,scale:'css'})
   assert.equal(await page.getAttribute('#direct','href'),game)
   await page.tap('#direct')
   await page.waitForSelector('#campusChat')
   await page.tap('#roamExit')
   await page.goto(portal,{waitUntil:'domcontentloaded'})
   await page.tap('#solo')
   await page.waitForSelector('#playDoor')
   await page.waitForFunction(()=>window.ready)
   assert.equal(page.url(),base+'#gate')
  }else{
   // Depending on the browser, DPR emulation can affect cross-origin
   // frames. Both paths must lead to usable, full-size touch controls.
   await page.waitForFunction(()=>location.pathname==='/HiMianYangZhongXue'||document.getElementById('arrival')?.hidden)
   const direct=page.url()===game
   const f=direct?page:page.frameLocator('iframe')
   if(mode==='touch1')assert(!direct)
   if(mode==='webgl'){
    await f.locator('#bootIssue').waitFor()
    assert.match(await f.locator('#bootMessage').textContent(),/WebGL/)
    await f.locator('#mapPreview summary').tap()
    await f.locator('#mapPreview img').waitFor()
    assert(await f.locator('#mapPreview img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}))
    await page.screenshot({path:'checks/phone-webgl.jpg',quality:90,scale:'css'})
   }else{
    await f.locator('#campusChat').waitFor()
    assert.equal(await f.locator('#roamStart').inputValue(),'gate')
    const scene=f.locator('#scene')
    const frame=page.frames().find(frame=>frame.url()===game)
    await frame.waitForFunction(()=>Math.abs(innerWidth-390)<=1&&Math.abs(innerHeight-844)<=1,null,{timeout:5000})
    await frame.waitForFunction(()=>document.querySelector('#scene').width>=300,null,{timeout:5000})
    const stats=await scene.evaluate(c=>{
     const gl=c.getContext('webgl2')
     return {width:c.width,height:c.height,keepsBuffer:gl.getContextAttributes().preserveDrawingBuffer}
    })
    const box=await scene.boundingBox()
    console.log('Touch canvas',direct?'direct':'embedded',stats,box)
    assert(Math.abs(box.width-390)<=1&&Math.abs(box.height-844)<=1)
    assert(stats.width>=300&&stats.height>=600&&!stats.keepsBuffer)
    for(const id of ['#roamExit','#campusChat','#roamStick']){
     const bounds=await f.locator(id).boundingBox()
     assert(bounds&&bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=390&&bounds.y+bounds.height<=844,id)
    }
    if(mode==='touch'){
     await frame.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
     await page.screenshot({path:'checks/phone-ok.jpg',quality:90,scale:'css'})
     await page.setViewportSize({width:844,height:390})
     await frame.waitForFunction(()=>Math.abs(innerWidth-844)<=1&&Math.abs(innerHeight-390)<=1,null,{timeout:5000})
    }
    await f.locator('#roamExit').tap()
   }
  }
  await page.close()
  console.log('PASS mobile entry',mode)
 }
}finally{await browser.close()}
