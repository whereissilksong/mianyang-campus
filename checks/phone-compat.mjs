// Build the live entry in memory, then emulate missing APIs in a touch
// browser. All requests, including the public lobby, stay on a mock origin.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'

const {outputFiles}=await build({entryPoints:['src/main.js'],write:false,format:'iife',bundle:true,minify:true,
 target:'es2018',loader:{'.png':'dataurl','.webp':'dataurl','.jpg':'dataurl'}})
const html=readFileSync('src/template.html','utf8')
 .replace('<head>','<head><meta name="campus-room" content="public">')
 .replace('/* STYLE */',()=>['style','theme','activities','sky-atlas','observatory'].map(id=>readFileSync('src/'+id+'.css','utf8')).join('\n'))
 .replace('/* JS */',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader','--mute-audio'],headless:true
})
try{
 for(const legacy of [true,false]){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message.slice(0,200))})
  await page.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname
   if(path==='/HiMianYangZhongXue')return route.fulfill({contentType:'text/html',body:html})
   if(path==='/api/join')return route.fulfill({json:{id:1,token:'0'.repeat(36),name:'测试同学'}})
   if(path==='/api/social')return route.fulfill({json:{people:[],chat:[],meal:[],quiz:[],me:{}}})
   if(path==='/api/sync'||path==='/api/leave')return route.fulfill({body:''})
   return route.abort()
  })
  await page.addInitScript(legacy=>{
   if(legacy){
    delete Object.fromEntries
    delete Array.prototype.flatMap
    delete String.prototype.matchAll
    delete String.prototype.trimStart
    delete String.prototype.trimEnd
    delete Array.prototype.at
    delete String.prototype.at
    delete Object.hasOwn
    delete String.prototype.replaceAll
    delete CanvasRenderingContext2D.prototype.roundRect
    delete Element.prototype.replaceChildren
    delete HTMLDialogElement.prototype.showModal
    delete HTMLDialogElement.prototype.close
    delete HTMLDialogElement.prototype.open
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}})
   }
   window.originalMethods=[Object.fromEntries,Array.prototype.flatMap,String.prototype.trimStart,String.prototype.trimEnd,Array.prototype.at,String.prototype.at,Object.hasOwn,String.prototype.replaceAll,
    CanvasRenderingContext2D.prototype.roundRect,Element.prototype.replaceChildren,HTMLDialogElement.prototype.showModal]
  },legacy)
  await page.goto('http://127.0.0.1/HiMianYangZhongXue')
  await page.waitForSelector('#campusChat')
  assert.equal(await page.locator('#roamStart').inputValue(),'gate')
  if(!legacy)assert(await page.evaluate(()=>[Object.fromEntries,Array.prototype.flatMap,String.prototype.trimStart,String.prototype.trimEnd,Array.prototype.at,String.prototype.at,Object.hasOwn,String.prototype.replaceAll,
   CanvasRenderingContext2D.prototype.roundRect,Element.prototype.replaceChildren,HTMLDialogElement.prototype.showModal]
   .every((method,i)=>method===window.originalMethods[i])))
  await page.tap('#roamView')
  assert.match(await page.textContent('#roamView'),/第三人称/)
  await page.tap('#roamView')
  assert.match(await page.textContent('#roamView'),/第一人称/)
  await page.tap('#campusChat')
  await page.waitForSelector('#campusMessages')
  await page.tap('.closePlay')
  await page.tap('#playGames')
  await page.tap('.playCover.quiz')
  await page.waitForSelector('#campusRanks')
  await page.tap('.closePlay')
  await page.tap('#roamStudy')
  await page.tap('#studyNext')
  await page.waitForFunction(()=>document.querySelector('#studyBar')?.dataset.page==='1')
  await page.tap('#roamStudy')
  await page.tap('#roamExit')
  await page.waitForSelector('#roamHud',{state:'hidden'})
  assert.deepEqual(errors,[])
  console.log('PASS:',legacy?'missing mobile APIs + denied storage':'native APIs preserved','gate, perspective, chat, rankings, study, exit')
  await page.close()
 }
}finally{await browser.close()}
