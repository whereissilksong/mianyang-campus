// Run from the project root: node checks/roam-perf.mjs [path/to/index.html]
// Override the number of measured frames per view with ROAM_FRAMES.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const file=resolve(process.argv[2]||'index.html')
const samples=Number(process.env.ROAM_FRAMES||60)
assert(Number.isInteger(samples)&&samples>=3)
const sites=process.argv.length>3?process.argv.slice(3):['gate','track1','passage','steps','xiang','garage']
const viewport={width:1440,height:900}
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-first-run']
})
const start=Date.now(),errors=[]
try{
 const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'reduce'})
 page.on('pageerror',err=>errors.push(err.message))
 await page.addInitScript(()=>{
  // Use the real browser clock. Group all WebGL submissions in the same
  // animation frame, including instances and any offscreen render passes.
  const raf=window.requestAnimationFrame.bind(window)
  let stamp=0,frames=null,eye=null,heading=0
  window.requestAnimationFrame=fn=>raf(t=>{stamp=t;return fn(t)})
  const proto=WebGL2RenderingContext.prototype
  const locations=new WeakSet()
  const originalLocation=proto.getUniformLocation
  proto.getUniformLocation=function(program,name){
   const location=originalLocation.call(this,program,name)
   if(name==='viewMatrix'&&location)locations.add(location)
   return location
  }
  const matrix=proto.uniformMatrix4fv
  proto.uniformMatrix4fv=function(location,transpose,data){
   // Recover the actual eye position from the camera view matrix, so that
   // measuring a stationary render loop cannot pass as a walking test.
   if(frames&&locations.has(location)&&this.canvas.id==='scene'){
    const coord=k=>-data[k]*data[12]-data[k+1]*data[13]-data[k+2]*data[14]
    eye=[coord(0),coord(8)]
    heading=Math.atan2(data[2],data[10])*180/Math.PI
   }
   return matrix.apply(this,arguments)
  }
  for(const [name,countIndex,instanceIndex] of [
   ['drawArrays',2],['drawElements',1],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]
  ]){
   const draw=proto[name]
   proto[name]=function(...args){
    if(frames&&this.canvas.id==='scene'){
     let frame=frames.at(-1)
     if(frame?.stamp!==stamp){
      frame={stamp,time:performance.now(),calls:0,triangles:0}
      frames.push(frame)
     }
     frame.calls++
     frame.eye=eye
     frame.heading=heading
     const mode=args[0],n=args[countIndex],instances=args[instanceIndex]??1
     if(mode===this.TRIANGLES)frame.triangles+=Math.floor(n/3)*instances
     if(mode===this.TRIANGLE_STRIP||mode===this.TRIANGLE_FAN)frame.triangles+=Math.max(n-2,0)*instances
    }
    return draw.apply(this,args)
   }
  }
  window.benchmarkWalk=async({site,samples})=>{
   const select=document.getElementById('roamStart')
   const key=type=>document.body.dispatchEvent(new KeyboardEvent(type,{bubbles:true,key:'w',code:'KeyW'}))
   select.value=site
   select.dispatchEvent(new Event('change',{bubbles:true}))
   if(select.value!==site)throw Error('No such spawn: '+site)
   frames=[]
   key('keydown')
   try{
    const started=performance.now()
    while(frames.length<samples+8){
     await new Promise(raf)
     if(performance.now()-started>25000)throw Error('No moving frames at '+site)
    }
    // Discard relocation and seven startup frames. Compute the real interval
    // between consecutive submitted frames, not elapsed Playwright time.
    return frames.slice(8).map((f,i)=>({...f,ms:f.time-frames[i+7].time}))
   }finally{
    key('keyup')
    frames=null
   }
  }
 })
 await page.goto(pathToFileURL(file).href)
 await page.waitForFunction(()=>window.ready)
 await page.keyboard.press('f')
 await page.waitForFunction(()=>!document.getElementById('roamHud').hidden)
 const gpu=await page.evaluate(()=>{
  const gl=document.getElementById('scene').getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return [gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)]
 })
 console.log(file,'Edge',browser.version(),'viewport',viewport,'WebGL',...gpu)
 function median(frames,key){
  const sorted=frames.map(f=>f[key]).sort((a,b)=>a-b),m=Math.floor(sorted.length/2)
  return (sorted[m]+sorted[sorted.length-1-m])/2
 }
 for(const site of sites){
  const frames=await page.evaluate(params=>window.benchmarkWalk(params),{site,samples})
  const [x,z]=frames[0].eye,[x2,z2]=frames.at(-1).eye
  const moved=Math.hypot(x-x2,z-z2)
  assert(moved>.03&&frames.every(f=>f.triangles>0&&f.ms>0),'No movement at '+site)
  const times=frames.map(f=>f.ms).sort((a,b)=>a-b)
  const mean=times.reduce((a,b)=>a+b)/times.length
  const p95=times[Math.ceil(times.length*.95)-1]
  const yaw=frames[0].heading
  assert(frames.every(f=>Math.abs(f.heading-yaw)<.01),'View direction changed at '+site)
  console.log(site,JSON.stringify({frames:frames.length,triangles:median(frames,'triangles'),
   drawCalls:median(frames,'calls'),medianMs:+median(frames,'ms').toFixed(2),p95Ms:+p95.toFixed(2),
   meanFps:+(1000/mean).toFixed(2),yaw:+yaw.toFixed(2),movedM:+moved.toFixed(2)}))
 }
 assert.deepEqual(errors,[])
 console.log('Elapsed',((Date.now()-start)/1000).toFixed(1),'seconds')
}finally{await browser.close()}
