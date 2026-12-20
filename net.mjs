import {webcrypto,randomUUID} from 'node:crypto'
import {newRecord,nameFor,isDevice,change,chatTTL,publicStats,unpackPose} from './social.mjs'
import {WebSocket,WebSocketServer} from 'ws'

const LIMIT=100, SCALE=32, RECORD=11
const names=['松柏','银杏','青竹','梧桐','春风','朝阳','云杉','桂花','书香','星河']
const open=ws=>ws.readyState===WebSocket.OPEN
const identity=({id,name})=>({id,name})

// Browser -> server: ten bytes, little-endian. Positions in 1/32 metres,
// yaw in 1/100 degrees, flags (move/run/jump/flip/study/meal/wave), pitch+90.
// The client never selects a sender ID or supplies text for display.
function valid(data){
 if(data.length!==10)return false
 const y=data.readInt16LE(2)
 return Math.abs(data.readInt16LE(0))<=225*SCALE&&y>=-4*SCALE&&y<=100*SCALE&&
  Math.abs(data.readInt16LE(4))<=500*SCALE&&Math.abs(data.readInt16LE(6))<=18000&&
  data[8]<128&&data[9]<=180
}

function acceptPose(player,data,binary){
 const {ws,pose}=player
 if(!open(ws))return
 const now=performance.now()
 player.tokens=Math.min(40,player.tokens+(now-player.lastInput)*.03)
 player.lastInput=now
 if(player.tokens<1)return ws.close(1008,'Rate exceeded')
 player.tokens--
 if(!binary||!valid(data))return ws.close(1008,'Invalid pose')
 if(player.revision&&pose.compare(data,0,10,1,11)===0)return
 player.revision=(player.revision+1)>>>0||1
 if(pose[9]!==data[8])player.action=player.revision
 data.copy(pose,1)
 player.x=data.readInt16LE(0)/SCALE
 player.y=data.readInt16LE(2)/SCALE
 player.z=data.readInt16LE(4)/SCALE
}

// Only the most recent revision per player is retained. A delayed connection
// skips frames without advancing the recipient's cursor. The next successful
// send is still relative to the last actually queued pose.
function flush(viewer,players,tick,now){
 const {ws,sent}=viewer
 if(!open(ws))return
 if(ws.bufferedAmount>16384){
  if(!viewer.slowSince)viewer.slowSince=now
  if(ws.bufferedAmount>65536||now-viewer.slowSince>3000)ws.terminate()
  return
 }
 viewer.slowSince=0
 let packet,length=0
 for(const other of players.values()){
  const {id,revision}=other
  if(viewer===other||!revision||sent[id]===revision)continue
  if(sent[id]&&sent[id]>=other.action){
   const d2=(other.x-viewer.x)**2+(other.y-viewer.y)**2+(other.z-viewer.z)**2
   const period=d2>250**2?9:d2>120**2?3:1
   if((tick+id)%period)continue
  }
  // Send one packed message per recipient, never a separate send per pair.
  packet??=Buffer.allocUnsafe((players.size-1)*RECORD)
  other.pose.copy(packet,length)
  length+=RECORD
  sent[id]=revision
 }
 if(length)ws.send(packet.subarray(0,length),{binary:true})
}

// LAN records last for the server lifetime. The key lives in browser storage.
export function attachCampus(server){
 const players=new Map(),profiles=new Map()
 let messages=[],sequence=0
 async function social(req,res){
  const send=(status,obj)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(obj))}
  if(req.method!=='POST'||!['http://'+req.headers.host,'https://'+req.headers.host].includes(req.headers.origin))return send(403,{})
  try{
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>1200)return send(400,{})}
   const msg=JSON.parse(body),p=players.get(msg.id)
   if(!p||p.token!==msg.token)return send(401,{})
   const now=Date.now(),record=p.record
   messages=messages.filter(m=>m.at>=now-chatTTL)
   if(msg.op==='poll'){
    const top=key=>Array.from(profiles.values()).filter(v=>v[key]!=null)
     .map(v=>({name:v.name,score:v[key]})).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,5)
    return send(200,{now,me:publicStats(record,now),people:Array.from(players.values(),identity),chat:messages.filter(m=>m.id>msg.after).slice(-40),quiz:top('quiz'),meal:top('meal')})
   }
   const result=change(record,msg,p.revision?unpackPose(p.pose.subarray(1)):null,now)
   if(result.message){
    messages.push({name:p.name,at:now,id:++sequence,message:result.message})
    if(messages.length>60)messages.shift()
   }
   if(msg.op==='study'&&!result.error)return send(200,{me:publicStats(record,now)})
   send(200,{...result,me:publicStats(record,now)})
  }catch{send(400,{})}
 }

 const wss=new WebSocketServer({noServer:true,maxPayload:64,perMessageDeflate:false})
 function broadcast(event,except){
  const text=JSON.stringify(event)
  for(const {ws} of players.values()){
   if(ws!==except&&open(ws))ws.send(text)
  }
 }
 function join(ws,key,fixedName){
  ws.on('error',()=>ws.terminate())
  if(players.size>=LIMIT){
   ws.send('{"type":"full"}')
   ws.close(1013,'Campus full')
   return
  }
  let id=1
  while(players.has(id))id++
  const token=randomUUID()
  const name=fixedName||names[Math.floor(Math.random()*names.length)]+String(id).padStart(2,'0')
  const now=performance.now()
  const record=profiles.get(key)||{...newRecord(),name}
  if(key)profiles.set(key,record)
  const player={ws,id,name,token,record,pose:Buffer.alloc(RECORD),revision:0,action:0,x:0,y:0,z:0,
   sent:new Uint32Array(LIMIT+1),lastInput:now,tokens:40,lastPong:now,slowSince:0}
  player.pose[0]=id
  const roster=Array.from(players.values(),identity)
  players.set(id,player)
  ws.on('message',(data,binary)=>acceptPose(player,data,binary))
  ws.on('pong',()=>{player.lastPong=performance.now()})
  ws.on('close',()=>{
   players.delete(id)
   for(const other of players.values())other.sent[id]=0
   broadcast({type:'leave',id,name,count:players.size})
  })
  ws.send(JSON.stringify({type:'welcome',id,name,token,count:players.size,limit:LIMIT,players:roster}))
  broadcast({type:'join',id,name,count:players.size},ws)
 }
 server.on('upgrade',(req,socket,head)=>{
  const {origin,host}=req.headers
  if(req.url!=='/campus'||!host||!(origin==='http://'+host||origin==='https://'+host)){
   socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
   return
  }
  const key=req.headers['sec-websocket-protocol']?.split(',')[1]?.trim()
  if(!isDevice(key))wss.handleUpgrade(req,socket,head,join)
  else nameFor(key,webcrypto).then(name=>{if(!socket.destroyed)wss.handleUpgrade(req,socket,head,ws=>join(ws,key,name))}).catch(()=>socket.destroy())
 })
 let tick=0
 const updates=setInterval(()=>{
  ++tick
  if(players.size<2)return
  const now=performance.now()
  for(const p of players.values())flush(p,players,tick,now)
 },1000/15)
 const heartbeats=setInterval(()=>{
  const now=performance.now()
  for(const p of players.values()){
   if(now-p.lastPong>40000)p.ws.terminate()
   else if(open(p.ws))p.ws.ping()
  }
 },15000)
 updates.unref()
 heartbeats.unref()
 server.once('close',()=>{
  clearInterval(updates)
  clearInterval(heartbeats)
  wss.close()
 })
 return social
}
