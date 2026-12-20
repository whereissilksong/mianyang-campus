// Only the hosted Worker inserts this marker. Opening a local HTML file
// never connects to the public room. Joining by invitation requires no login.
export const hosted=typeof document!=='undefined'&&!!document.querySelector?.('meta[name="campus-room"][content="public"]')
export const publicPath='/HiMianYangZhongXue'
const leaf=['青竹','白桦','松柏','春风','银杏','云杉','朝阳','桂花','书香','星河']
const nick=id=>leaf[(id-1)%10]+String(id).padStart(2,'0')
const api='/api/'
const changed=(a,b)=>!a||a.some((v,i)=>v!==b[i])

// A single outstanding exchange coalesces all frames during one round trip.
// Only the most recent pose is sent, with the same ten bytes used on LAN.
export function publicRoom(device){
 let active=true,session,pose,pending=0,lastPost=-Infinity,timer,job,controller,failures=0
 const current=new Map()
 const channel={readyState:0,bufferedAmount:0,close,send(buf){
  if(!active)return
  pose=new Uint8Array(buf.slice(0))
  if(!job)schedule(0)
 }}
 const message=data=>channel.onmessage?.({data})
 const event=data=>message(JSON.stringify(data))
 function schedule(ms){
  if(!active)return
  clearTimeout(timer)
  timer=setTimeout(exchange,Math.max(ms,lastPost+212-performance.now(),0))
 }
 function depart(key){
  if(!key)return
  try{
   if(navigator.sendBeacon?.(api+'leave',key))return
  }catch{}
  fetch(api+'leave',{method:'POST',body:key,keepalive:true}).catch(()=>{})
 }
 function close(code=1000){
  if(!active)return
  active=false;clearTimeout(timer)
  document.removeEventListener('visibilitychange',resume)
  channel.readyState=3
  if(session)controller?.abort()
  depart(session);session=null
  channel.onclose?.({code})
 }
 function resume(){if(!document.hidden&&!job&&session)schedule(0)}
 function accept(array){
  const incoming=new Set()
  if(array.length%11||array.length>1100)throw Error('Malformed room state')
  const updates=new Uint8Array(array.length)
  let length=0
  for(let i=0;i<array.length;i+=11){
   const id=array[i]
   if(!id||id>100||id===session[0])continue
   const row=array.subarray(i,i+11)
   incoming.add(id)
   if(!current.has(id))event({type:'join',id,name:"同学"})
   if(!changed(current.get(id),row))continue
   current.set(id,row.slice())
   updates.set(row,length);length+=11
  }
  for(const id of current.keys())if(!incoming.has(id)){
   current.delete(id)
   event({type:'leave',id})
  }
  if(length)message(updates.buffer.slice(0,length))
  return length
 }
 async function exchange(){
  if(!active||job)return
  let delay=500
  controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),7800)
  job=true
  try{
   if(!session){
    const req=await fetch(api+'join',{method:'POST',body:device,signal:controller.signal,cache:'no-store'})
    if(req.status===409){if(active)event({type:'full'});return}
    if(!req.ok)throw Error('Join failed')
    const {id,token,name}=await req.json()
    if(!Number.isInteger(id)||id<1||id>100||typeof token!=='string'||token.length!==36)throw Error('Join failed')
    const key=new Uint8Array(37)
    key[0]=id;key.set(new TextEncoder().encode(token),1)
    if(!active){depart(key);return}
    session=key;channel.readyState=1
    event({type:'welcome',id,name:name||nick(id),token,players:[]})
    delay=0
   }else{
    const next=pose,body=new Uint8Array(next?47:37)
    body.set(session);if(next)body.set(next,37)
    const start=performance.now();lastPost=start
    const res=await fetch(api+'sync',{method:'POST',signal:controller.signal,body,cache:'no-store'})
    if(!active)return
    if(res.status===401){session=null;close(4000);return}
    if(res.status===429){delay=650;return}
    if(!res.ok)throw Error('Sync failed')
    const bytes=new Uint8Array(await res.arrayBuffer())
    if(!active)return
    if(next===pose)pose=null
    if(accept(bytes))pending=performance.now()+1000
    const period=document.hidden?5500:pose||next||pending>performance.now()?220:current.size?470:1050
    delay=pose?0:period-(performance.now()-start)
   }
   failures=0
  }catch{
   if(!session||++failures>=3){close(4000);return}
   delay=350*failures
  }finally{
   job=false;clearTimeout(timeout)
   if(active)schedule(delay)
  }
 }
 document.addEventListener('visibilitychange',resume)
 schedule(0)
 return channel
}
