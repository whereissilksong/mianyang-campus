// node checks/orbit-facing.mjs
// Bundle from source in memory. One browser walks on the real field and a
// second joins the same temporary LAN room, looking at the walker from above.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {attachCampus} from '../net.mjs'

const source=`
import * as T from 'three'
import {createScene} from './src/scene.js'
import {installRoam} from './src/roam.js'
import {createPeers} from './src/peers.js'
import {walkStarts} from './src/walk-starts.js'
import {X,Z,rad} from './src/places.js'

const nop=()=>{},start=walkStarts.find(s=>s.id==='track1')
const onStatus=s=>window.online=s.count
if(location.pathname==='/observer'){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1.6,.1,150)
 const eye={x:X(start.u),feet:start.y,z:Z(start.v)+12,yaw:0,pitch:0,grounded:true}
 cam.position.set(eye.x,eye.feet+4,eye.z)
 cam.lookAt(eye.x,eye.feet+1,eye.z-12)
 cam.updateMatrixWorld()
 const peers=createPeers({scene,request:nop,onStatus})
 peers.join()
 window.remote=()=>{
  peers.update(cam,eye,performance.now())
  const crowd=scene.getObjectByName('校园联机 · 学生')
  if(!crowd?.count)return
  // The torso is the first instance of the only other player.
  const e=crowd.instanceMatrix.array
  return {yaw:Math.atan2(e[8],e[10])/rad,x:e[12],z:e[14]}
 }
}else{
 const model=createScene(document.querySelector('canvas'),{draw:nop,cancel:nop,pick:nop})
 // Capture the rendered student and camera at the normal game-frame hook.
 // Keep other games and NPCs out of this isolated two-player scene.
 const attach=model.attachPlay
 model.attachPlay=()=>attach((scene,request)=>{
  const peers=createPeers({scene,request,onStatus})
  return {mode:nop,modal:nop,quizState:nop,join:peers.join,waveProgress:()=>1,
   frame(camera,eye,now){
    const avatar=scene.getObjectByName('步行学生')
    const pos=camera.position
    window.local={yaw:camera.rotation.y/rad,body:avatar?.rotation.y/rad,visible:avatar?.visible,
     orbit:Math.hypot(pos.x-eye.x,pos.y-eye.y+.19,pos.z-eye.z),
     x:eye.x,z:eye.z,moving:eye.moving,third:eye.third}
    peers.update(camera,eye,now)
   }
  }
 })
 const roam=installRoam(model,()=>({leaves:true,target:start}),nop)
 roam.begin(false,false)
 roam.join()
}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,
 format:'iife',write:false,minify:true,loader:{'.jpg':'dataurl','.png':'dataurl','.webp':'dataurl'}})
const server=createServer((req,res)=>{
 res.setHeader('content-type','text/html; charset=utf-8')
 res.end('<!doctype html><style>#scene{position:fixed;inset:0;z-index:100;width:100%;height:100%}</style><canvas id="scene"></canvas><dialog id="popup"></dialog>')
})
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']
})
const errors=[]
const delta=(a,b)=>Math.abs(((a-b)%360+540)%360-180)
async function open(path){
 const page=await browser.newPage({viewport:{width:760,height:475},reducedMotion:'reduce'})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.goto('http://127.0.0.1:'+server.address().port+path)
 await page.addScriptTag({content:outputFiles[0].text})
 return page
}
try{
 attachCampus(server)
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const observer=await open('/observer'),page=await open('/walker')
 await page.waitForFunction(()=>window.online===2&&window.local)
 const pose=()=>page.evaluate(()=>local)
 const verifyRemote=async p=>{
  await observer.waitForFunction(p=>{
   const peer=remote()
   return peer&&Math.hypot(peer.x-p.x,peer.z-p.z)<.035&&
    Math.abs(((peer.yaw-p.body)%360+540)%360-180)<.04
  },p,{timeout:8000})
 }
 await page.keyboard.press('v')
 await page.waitForFunction(()=>local.third&&local.visible)
 const initial=await pose()
 await verifyRemote(initial)
 async function orbit(){
  const before=await pose()
  await page.mouse.move(65,210)
  await page.mouse.down()
  await page.mouse.move(685,222)
  await page.mouse.up()
  await page.waitForFunction(yaw=>local.yaw!==yaw,before.yaw)
  const after=await pose()
  assert(delta(after.yaw,before.yaw-89.9)<.3,'camera did not orbit')
  assert(Math.abs(after.orbit-3.35)<.02&&after.visible,'orbit radius changed on open ground')
  assert(delta(after.body,before.body)<.001,'idle avatar followed camera')
  assert(Math.hypot(after.x-before.x,after.z-before.z)<.001,'idle avatar moved')
  await verifyRemote(after)
 }
 for(let i=0;i<5;i++)await orbit()
 for(const [key,turn] of [['w',0],['a',90],['s',180],['d',-90]]){
  const before=await pose()
  await page.keyboard.down(key)
  await page.waitForFunction(({before,turn})=>Math.hypot(local.x-before.x,local.z-before.z)>1&&
   Math.abs(((local.body-before.yaw-turn)%360+540)%360-180)<.7,{before,turn},{timeout:10000})
  await page.keyboard.up(key)
  await page.waitForFunction(()=>!local.moving)
  const after=await pose()
  const direction=Math.atan2(before.x-after.x,before.z-after.z)*180/Math.PI
  assert(delta(direction,before.yaw+turn)<.05,'input no longer camera-relative: '+key)
  assert(delta(after.body,direction)<.71,'avatar did not turn toward motion: '+key)
  assert(delta(after.yaw,before.yaw)<.001,'movement dragged camera: '+key)
  await verifyRemote(after)
 }
 await orbit()
 await page.keyboard.press('v')
 await page.waitForFunction(()=>!local.third&&!local.visible)
 assert.deepEqual(errors,[])
 console.log('PASS: six idle quarter-orbits, WASD facing, remote avatar orientation, first-person return')
}finally{
 await browser.close()
 server.close()
}
