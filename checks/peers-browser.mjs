// From the project root: node checks/peers-browser.mjs. Isolate the real
// avatar renderer and socket client from campus draw cost for this benchmark.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {WebSocket} from 'ws'
import {build} from 'esbuild'
import {createServer} from 'node:http'
import {attachCampus} from '../net.mjs'

const source=`
import * as T from 'three'
import {createPeers} from './src/peers.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(960,600)
document.body.append(renderer.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1.6,.07,500)
cam.position.set(0,1.65,0)
scene.add(new T.HemisphereLight(0xffffff,0xc4d8ed,2.1))
const sun=new T.DirectionalLight(0xfff1de,2.15)
sun.position.set(-4,6,2);scene.add(sun)
scene.background=new T.Color(0xdce8f5)
const eye={x:0,feet:0,z:0,yaw:0,pitch:0,grounded:true}
const states=[]
let queued=false
function request(){
 if(queued)return
 queued=true
 requestAnimationFrame(now=>{queued=false;render(now)})
}
const peers=createPeers({scene,request,onStatus:s=>states.push(s)})
function render(now){
 cam.position.set(eye.x,eye.feet+1.65,eye.z)
 cam.rotation.y=eye.yaw*Math.PI/180
 cam.updateMatrixWorld()
 peers.update(cam,eye,now)
 renderer.render(scene,cam)
}
const people=()=>scene.getObjectByName('校园联机 · 学生')
window.sim={
 states,peers,eye,
 pose(next){Object.assign(eye,next);request()},
 inspect(){
  const crowd=people()
  return {count:states.at(-1)?.count,visible:crowd?.count||0,
   x:crowd?.instanceMatrix.array[12],calls:renderer.info.render.calls,
   labels:(scene.getObjectByName('校园联机 · 姓名')?.geometry.drawRange.count||0)/6,
   state:states.at(-1)?.state,objects:scene.children.length,
   textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries}
 },
 async bench(){
  const timings=[]
  for(let i=0;i<100;i++){
   // Move the camera and force a rebatch of every visible avatar.
   eye.x=Math.sin(i*.05)*.2
   cam.position.x=eye.x;cam.updateMatrixWorld()
   const t=performance.now()
   peers.update(cam,eye,t)
   if(i>=10)timings.push(performance.now()-t)
   if(i%10===9)renderer.render(scene,cam)
  }
  timings.sort((a,b)=>a-b)
  return {...this.inspect(),triangles:renderer.info.render.triangles,
   medianCPUms:timings[45],p95CPUms:timings[85]}
 },
 render
}
request()`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true})
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']
})
const server=createServer((req,res)=>{
 if(req.url!=='/peers'){res.writeHead(204);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
 res.end('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><body><script>'+outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
})
const wires=[]
server.on('upgrade',(_,socket)=>wires.push(socket))
attachCampus(server)
const clients=[],errors=[],links=[]
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const snap=page=>page.evaluate(()=>sim.inspect())
const wait=(page,condition)=>page.waitForFunction(condition,null,{timeout:8000})
async function client(){
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('websocket',ws=>links.push(ws.url()))
 await page.goto(origin+'/peers')
 await wait(page,()=>!!window.sim)
 return page
}
const shot=(page,name)=>page.screenshot({path:'checks/peers-'+name+'.jpg',quality:94})
try{
 const a=await client(),b=await client()
 assert.equal(links.length,0,'unexpected initial network access')
 await a.evaluate(()=>sim.peers.join())
 await wait(a,()=>sim.inspect().count===1)
 await b.evaluate(()=>{sim.pose({z:-3.2,yaw:180});sim.peers.join()})
 await wait(a,()=>sim.inspect().count===2&&sim.inspect().visible>25)
 await wait(b,()=>sim.inspect().count===2&&sim.inspect().visible>25)
 const base=await snap(a)
 assert.equal(base.labels,1);assert.equal(base.calls,2)
 assert(await b.evaluate(()=>sim.peers.wave()))
 await a.waitForTimeout(380)
 await shot(a,'wave')
 await b.evaluate(()=>sim.pose({x:.96,meal:true}))
 await wait(a,()=>sim.inspect().x>.92)
 assert((await snap(a)).visible>base.visible)
 await a.waitForTimeout(1300);await shot(a,'meal')
 await b.evaluate(()=>sim.pose({meal:false,study:true}))
 await wait(a,()=>sim.inspect().visible>20)
 await a.waitForTimeout(180);await shot(a,'book')
 await b.evaluate(()=>sim.pose({x:100,z:40}))
 await wait(a,()=>sim.inspect().visible===0)
 // Terminate the second browser's transport. Its fresh roster must restore
 // the lost peer, and manual leave must cancel subsequent reconnects.
 wires[1].destroy()
 await wait(b,()=>sim.states.some(s=>s.state==='reconnecting'))
 await wait(b,()=>sim.inspect().state==='online'&&sim.inspect().count===2)
 await wait(a,()=>sim.inspect().count===2)
 await b.evaluate(()=>sim.peers.leave())
 await wait(a,()=>sim.inspect().count===1)
 assert.equal((await snap(b)).objects,2)
 // A single GPU renderer, two browser clients, then 99 actual WS peers in a
 // crowd. The CPU result excludes rendering the full campus and network time.
 for(let i=0;i<99;i++){
  const sock=new WebSocket(origin.replace('http:','ws:')+'/campus',{origin})
  clients.push(sock)
  await once(sock,'message')
  const pose=Buffer.alloc(10)
  pose.writeInt16LE(Math.round(((i%11)-5)*.85*32),0)
  pose.writeInt16LE(Math.round((-5-Math.floor(i/11)*1.21)*32),4)
  pose.writeInt16LE(18000,6);pose[8]=i%3===0?64:i%3===1?16:32;pose[9]=90
  sock.send(pose)
 }
 // Wait for the entire first snapshot, not just the roster. Each nearby
 // student has 43 body blocks, plus a book (+3) or meal tray (+4).
 await wait(a,()=>sim.inspect().count===100&&sim.inspect().visible===99*43+33*7)
 const result=await a.evaluate(()=>sim.bench())
 assert.equal(result.calls,2,'crowd batching invalid')
 assert(result.visible<52*100&&result.labels<=12)
 console.log('99 visible peers, avatar layer only:',result)
 await shot(a,'crowd')
 await b.evaluate(()=>sim.peers.join())
 await wait(b,()=>sim.inspect().state==='full')
 for(const ws of clients)ws.terminate()
 await wait(a,()=>sim.inspect().count===1&&sim.inspect().visible===0)
 await b.evaluate(()=>sim.peers.join())
 await wait(b,()=>sim.inspect().count===2)
 await a.evaluate(()=>sim.peers.leave())
 await wait(b,()=>sim.inspect().count===1)
 const resources=await snap(a)
 assert.equal(resources.textures,0)
 assert.equal(resources.geometries,0)
 assert.equal(resources.objects,2)
 assert.deepEqual(errors,[])
 console.log('PASS: two WebGL clients, gestures, movement, culling, reconnect, 100 capacity, rejoin and disposal')
}finally{
 for(const ws of clients)ws.terminate()
 await browser.close()
 server.close()
}
