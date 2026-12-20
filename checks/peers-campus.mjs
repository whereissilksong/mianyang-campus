// Run after npm run build. Full WebGL campus scene with 0 and 99 remote
// players; the other clients exercise the real WS endpoint, without GPUs.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {WebSocket} from 'ws'
import {createCampusServer} from '../serve.mjs'
import {walkStarts} from '../src/walk-starts.js'
import {X,Z,unit,rad} from '../src/places.js'
import {elevation} from '../src/hill.js'

const samples=Number(process.env.PEERS_FRAMES||120),viewport={width:1080,height:672}
assert(Number.isInteger(samples)&&samples>=10&&samples<=600)
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']
})
const page=await browser.newPage({viewport,reducedMotion:'reduce'})
const server=createCampusServer(),clients=[],errors=[]
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
let timer
const gate=walkStarts[0],a=gate.yaw*rad,c=Math.cos(a),s=Math.sin(a)
const groundOffset=gate.y-elevation(gate.u,gate.v)
const poses=Array.from({length:99},()=>Buffer.alloc(10))
let spread=false
function move(){
 const t=performance.now()/1000
 clients.forEach((ws,i)=>{
  if(ws.readyState!==WebSocket.OPEN)return
  const pose=poses[i]
  const lane=(i%11-5)*.76+.123*Math.sin(t*3.8+i)
  const forward=5.56+Math.floor(i/11)*1.05+.165*Math.cos(t*4+i)
  let x=X(gate.u)-forward*s+lane*c,z=Z(gate.v)-forward*c-lane*s
  let feet=elevation(x/unit+432,z/unit+1025)+groundOffset
  if(spread&&i>=5){
   const p=walkStarts[1+i%(walkStarts.length-1)]
   x=X(p.u)+.7*(i%4)+.33*Math.sin(t*3+i)
   z=Z(p.v)+.46*Math.cos(t*2+i);feet=p.y
  }
  pose.writeInt16LE(Math.round(x*32),0);pose.writeInt16LE(Math.round(feet*32),2)
  pose.writeInt16LE(Math.round(z*32),4);pose.writeInt16LE(Math.round((gate.yaw+180)*100),6)
  pose[8]=1;pose[9]=90
  ws.send(pose)
 })
}
async function measure(name){
 // Same camera movement and resolution, no background schoolmates in all
 // cases, so the baseline does not get free frames from the idle renderer.
 await page.mouse.move(540,332);await page.mouse.down()
 const frames=await page.evaluate(n=>window.measureCampus(n),samples)
 await page.mouse.up()
 const times=frames.map(f=>f.ms).sort((a,b)=>a-b)
 const avg=key=>Math.round(frames.reduce((s,f)=>s+f[key],0)/frames.length)
 const result={samples,meanFrameMs:+(times.reduce((s,t)=>s+t,0)/times.length).toFixed(2),
  medianMs:+times[Math.floor(times.length*.5)].toFixed(2),p95Ms:+times[Math.ceil(times.length*.95)-1].toFixed(2),
  calls:avg('calls'),triangles:avg('triangles'),size:frames.at(-1).size}
 result.fps=+(1000/result.meanFrameMs).toFixed(1)
 console.log(name,result)
 assert(frames.length===samples&&frames.every(f=>f.calls>10&&f.ms>0&&f.triangles>50000))
 await page.screenshot({path:'checks/peers-campus-'+name+'.jpg',quality:94})
 return result
}
try{
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.addInitScript(()=>{
  // Keep the default student population active for a realistic comparison.
  const raf=requestAnimationFrame.bind(window)
  let frames=null,stamp=0,pointerId
  document.addEventListener('pointerdown',e=>{pointerId=e.pointerId},true)
  window.requestAnimationFrame=fn=>raf(t=>{stamp=t;return fn(t)})
  const proto=WebGL2RenderingContext.prototype
  for(const [method,count,index] of [['drawArrays',2],['drawElements',1],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]]){
   const draw=proto[method]
   proto[method]=function(...args){
    if(frames&&this.canvas.id==='scene'){
     let last=frames.at(-1)
     if(last?.stamp!==stamp){
      const time=performance.now()
      const entry={stamp,time,ms:last?time-last.time:0,calls:0,triangles:0,size:this.drawingBufferWidth+'x'+this.drawingBufferHeight}
      frames.push(entry);last=entry
     }
     last.calls++
     if(args[0]===this.TRIANGLES)last.triangles+=args[count]*(index?args[index]:1)/3
    }
    return draw.apply(this,args)
   }
  }
  window.measureCampus=async n=>{
   const canvas=document.querySelector('#scene')
   const move=x=>canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId,clientX:x,clientY:332,bubbles:true}))
   const start=performance.now()
   frames=[]
   try{
    for(let i=0;frames.length<n+36;i++){
     move(540+Math.sin((i+1)*.37)*12)
     await new Promise(raf)
     if(performance.now()-start>60000)throw Error('Missing campus frames')
    }
    move(540);await new Promise(raf)
    return frames.slice(36,36+n)
   }finally{frames=null}
  }
 })
 await page.goto(origin+'/',{timeout:60000})
 await page.waitForFunction(()=>window.ready)
 await page.click('#playDoor');await page.click('button[data-go=join]')
 await page.waitForSelector('#onlineStrip')
 await page.waitForFunction(()=>document.querySelector('#who').textContent.includes(' 1/100'))
 assert.equal(await page.locator('#roamStart').inputValue(),'gate')
 const gpu=await page.evaluate(()=>{
  const gl=document.querySelector('#scene').getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)
 })
 console.log(browser.version(),gpu,viewport)
 await page.waitForTimeout(2200)
 const baseline=await measure('baseline')
 for(let i=0;i<99;i++){
  const sock=new WebSocket(origin.replace('http:','ws:')+'/campus',{origin})
  clients.push(sock)
  const [message]=await once(sock,'message')
  assert.equal(JSON.parse(message).type,'welcome')
 }
 move();timer=setInterval(move,68)
 await page.waitForFunction(()=>document.querySelector('#who').textContent.includes('100/100'))
 await page.waitForTimeout(1000)
 const crowd=await measure('dense')
 assert(crowd.triangles>baseline.triangles+38000,'missing nearby bodies')
 spread=true
 await page.waitForTimeout(1200)
 const scattered=await measure('scattered')
 assert(scattered.triangles<crowd.triangles-20000,'distant bodies not culled')
 assert.deepEqual(errors,[])
 console.log('PASS: one real campus browser, 99 simulated moving classmates, local network')
}finally{
 clearInterval(timer)
 for(const ws of clients)ws.terminate()
 await browser.close()
 server.close()
}
