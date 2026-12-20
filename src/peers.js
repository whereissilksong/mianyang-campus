import {hosted,publicRoom} from './public-room.js'
import {createCrowd} from './peer-crowd.js'

// Same-origin only. Only the published invitation opens multiplayer on load.
const STEP=1000/15, WAVE_MS=1700
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x))
const angle=a=>a-360*Math.floor((a+180)/360)

// 10-byte little-endian pose. The server prepends the sender's one-byte ID
// when packing updates. No local identity, progress or answers travel here.
function pack(p,waving,out){
 const moving=p.moving&&p.speed>.05
 const flags=(moving?1:0)|(moving&&(p.sprint||p.speed>4.3)?2:0)|
  (p.grounded?0:4)|(p.flip>0?8:0)|(p.study?16:0)|(p.meal?32:0)|(waving?64:0)
 out.setInt16(0,Math.round(32*clamp(-225,225,p.x)),true)
 out.setInt16(2,Math.round(32*clamp(-4,100,p.feet)),true)
 out.setInt16(4,Math.round(32*clamp(-500,500,p.z)),true)
 out.setInt16(6,Math.round(100*angle(p.bodyYaw??p.yaw)),true)
 out.setUint8(8,flags)
 out.setUint8(9,Math.round(clamp(0,180,(p.bodyPitch??p.pitch)+90)))
}

function sample(p,now){
 const a=p.delay?clamp(0,1,(now-p.at)/p.delay):1
 p.x=p.x0+(p.tx-p.x0)*a
 p.y=p.y0+(p.ty-p.y0)*a
 p.z=p.z0+(p.tz-p.z0)*a
 p.yaw=angle(p.yaw0+angle(p.tyaw-p.yaw0)*a)
 p.pitch=p.pitch0+(p.tpitch-p.pitch0)*a
 return a<1
}
function unpack(p,data,i,now){
 const x=data.getInt16(i,true)/32,y=data.getInt16(i+2,true)/32,z=data.getInt16(i+4,true)/32
 const yaw=data.getInt16(i+6,true)/100,flags=data.getUint8(i+8),pitch=data.getUint8(i+9)-90
 if(p.ready)sample(p,now)
 const gap=now-p.at
 // Never tween an avatar across the campus after changing start points.
 // Ease from the last rendered trajectory, crossing ±180° on the short arc.
 const snap=!p.ready||gap>1100||(x-p.x)**2+(y-p.y)**2+(z-p.z)**2>(hosted?8:4.5)**2
 p.x0=snap?x:p.x;p.y0=snap?y:p.y;p.z0=snap?z:p.z
 p.yaw0=snap?yaw:p.yaw;p.pitch0=snap?pitch:p.pitch
 p.tx=x;p.ty=y;p.tz=z;p.tyaw=yaw;p.tpitch=pitch
 p.delay=snap?0:clamp(49,hosted?420:195,gap)
 if((flags&8)&&!(p.flags&8))p.flipAt=now
 if((flags&64)&&!(p.flags&64))p.waveAt=now
 p.flags=flags;p.at=now;p.ready=true
}

export function createPeers({scene,request,onStatus}){
 const peers=new Map()
 let session,device
 function deviceKey(){
  if(device)return device
  const key='my-campus.device.v1'
  try{device=localStorage.getItem(key)}catch{}
  if(!/^[a-f0-9]{32}$/.test(device||'')){
   device=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
   try{localStorage.setItem(key,device)}catch{}
  }
  return device
 }
 async function social(action){
  const auth=session
  if(!auth)return {error:'请先加入校园'}
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),9000)
  try{
   const r=await fetch('/api/social',{method:'POST',body:JSON.stringify({...action,...auth}),signal:controller.signal,cache:'no-store'})
   if(!r.ok)throw Error('Network')
   const result=await r.json()
   if(auth!==session)return {error:'已离开校园'}
   if(result.people)for(const {id,name} of result.people){
    const p=peers.get(id)
    if(p&&name!==p.name){p.name=name;request()}
   }
   return result
  }catch{return {error:'联机同步失败，请稍后重试'}}
  finally{clearTimeout(timeout)}
 }
 let socket=null,active=false,online=false,id=0,name='',crowd=null,latest=null
 let retry=0,retryTimer=null,timeout=null,flushTimer=null,waveAt=-Infinity
 let sentAt=-Infinity,lastA,lastB,lastC,blockedAt=0
 const data=new DataView(new ArrayBuffer(10))
 const status=(state,message)=>onStatus({state,message,name,count:online?1+peers.size:0})
 const waveProgress=now=>clamp(0,1,(now-waveAt)/WAVE_MS)
 function send(){
  if(!online||socket?.readyState!==1||!latest)return
  const now=performance.now()
  if(flushTimer)return
  // Coalesce bursts of input. Keep the trailing tick even when drawing
  // stops, so other players always see the final resting pose.
  const wait=sentAt+STEP-now
  if(wait>.5||socket.bufferedAmount>8192){
   if(socket.bufferedAmount>8192){
    if(blockedAt&&now-blockedAt>5000){socket.close(4000);return}
    blockedAt||=now
   }
   flushTimer=setTimeout(()=>{flushTimer=null;send()},wait>.5?Math.ceil(wait):150)
   return
  }
  blockedAt=0
  pack(latest,waveProgress(now)<1,data)
  const a=data.getUint32(0),b=data.getUint32(4),c=data.getUint16(8)
  if(a===lastA&&b===lastB&&c===lastC)return
  socket.send(data.buffer)
  lastA=a;lastB=b;lastC=c;sentAt=now
 }
 function clear(){
  clearTimeout(timeout);clearTimeout(flushTimer);flushTimer=null
  session=null;socket=null;online=false;id=0;name='';peers.clear()
  waveAt=sentAt=-Infinity;blockedAt=0;lastA=lastB=lastC=undefined
  if(crowd){crowd.dispose();crowd=null}
  request()
 }
 function stop(state,message){
  active=false;latest=null;clearTimeout(retryTimer)
  window.removeEventListener('pagehide',leave)
  const ws=socket
  clear()
  if(ws&&ws.readyState<2)ws.close(1000)
  status(state,message)
 }
 function register(p){
  if(!Number.isInteger(p.id)||p.id===id||p.id<1||p.id>100)return
  peers.set(p.id,{id:p.id,name:String(p.name).slice(0,10),ready:false,visible:false})
 }
 function receive(payload){
  if(typeof payload==='string'){
   const msg=JSON.parse(payload)
   if(msg.type==='full'){stop('full','校园已满 100 人，请稍后再试');return}
   if(msg.type==='welcome'&&!online){
    if(!Number.isInteger(msg.id)||msg.id<1||msg.id>100||!Array.isArray(msg.players))throw Error('welcome')
    session={id:msg.id,token:msg.token}
    id=msg.id;name=String(msg.name).slice(0,10);online=true;retry=0
    clearTimeout(timeout)
    for(const p of msg.players)register(p)
    status('online','已进入校园')
    send();request()
   }else if(online&&(msg.type==='join'||msg.type==='leave')){
    if(msg.type==='join')register(msg)
    else if(peers.delete(msg.id))request()
    status('online','')
   }
   return
  }
  if(!online||payload.byteLength%11||payload.byteLength>1100)return
  const data=new DataView(payload),now=performance.now()
  let redraw=false
  for(let i=0;i<data.byteLength;i+=11){
   const p=peers.get(data.getUint8(i))
   if(!p)continue
   unpack(p,data,i+1,now)
   // Distant/off-screen packets should not wake a stationary campus.
   if(p.visible||!crowd||crowd.inView(p.tx,p.ty,p.tz))redraw=true
  }
  if(redraw)request()
 }
 function connect(){
  if(!active)return
  const protocol=location.protocol==='https:'?'wss:':'ws:'
  let ws
  try{ws=hosted?publicRoom(deviceKey()):new WebSocket(protocol+'//'+location.host+'/campus',['campus-v2',deviceKey()])}
  catch{stop('error','浏览器无法建立校园连接');return}
  socket=ws
  ws.binaryType='arraybuffer'
  timeout=setTimeout(()=>{if(socket===ws)ws.close(4000)},9000)
  ws.onmessage=e=>{
   if(socket!==ws)return
   try{receive(e.data)}catch{stop('error','联机协议不匹配，请刷新网页')}
  }
  ws.onclose=e=>{
   if(socket!==ws)return
   if(e.code===1013){stop('full','校园已满 100 人，请稍后再试');return}
   if(!active||retry>=4||e.code===1008){
    stop('error',hosted?'连接中断，点「加入校园」重试':'未连接，请确认已启动校园联机服务');return
   }
   clear()
   const delay=700*2**retry+Math.random()*400
   retry++
   status('reconnecting','连接中断，正在重试 '+retry+'/4')
   retryTimer=setTimeout(connect,delay)
  }
 }
 function join(){
  if(active)return
  if(!['http:','https:'].includes(location.protocol)){
   status('error','请通过校园联机服务地址打开本页');return
  }
  active=true;retry=0
  window.addEventListener('pagehide',leave)
  status('connecting','正在连接校园')
  connect();request()
 }
 function leave(){
  if(active||socket)stop('offline','已离开联机校园')
 }
 function wave(){
  const now=performance.now()
  if(!online||now-waveAt<WAVE_MS+150)return false
  waveAt=now;send();request();return true
 }
 function update(camera,eye,now){
  if(!active)return 0
  latest=eye
  if(!online)return 0
  let visible=0
  send()
  let animate=waveProgress(now)<1
  if(peers.size||crowd){
   crowd??=createCrowd(scene)
   crowd.begin(camera)
   for(const p of peers.values()){
    if(!p.ready)continue
    const moving=sample(p,now)
    p.visible=crowd.inView(p.x,p.y,p.z)
    if(!p.visible){
     if(moving&&crowd.inView(p.tx,p.ty,p.tz))animate=true
     continue
    }
    const elapsed=now-p.at
    const wave=(p.flags&64)?clamp(0,1,(now-p.waveAt)/WAVE_MS):1
    const flip=(p.flags&8)?clamp(0,1,(now-p.flipAt)/670):0
    // A paused tab can stop sending while its last movement flag was set.
    const stride=(p.flags&1)&&elapsed<420
    if(moving||wave<1||flip>0&&flip<1||stride)animate=true
    if(crowd.draw(p,now,stride,flip,wave))visible++
   }
   crowd.end()
  }
  if(animate)request()
  return visible
 }
 return {join,leave,wave,waveProgress,update,social}
}
