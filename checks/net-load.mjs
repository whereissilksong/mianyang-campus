// npm run test:net — real WebSocket connections, in one Node process on
// loopback. The rates below are payload bytes, not Ethernet/TCP/TLS traffic.
// No render loop, browser, LAN listener or external services are involved.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {get} from 'node:http'
import {setTimeout as delay} from 'node:timers/promises'
import WebSocket from 'ws'
import {createCampusServer} from '../serve.mjs'

const server=createCampusServer()
server.listen(0,'127.0.0.1')
await once(server,'listening')
const address='127.0.0.1:'+server.address().port
const origin='http://'+address,endpoint='ws://'+address+'/campus'
const sockets=new Set(),errors=[],sentAt=[],lag=[]
let measuring=false,bytes=0,records=0,messages=0

async function until(condition,description,limit=7000){
 const start=performance.now()
 while(!condition()){
  assert.deepEqual(errors,[])
  assert(performance.now()-start<limit,'Timeout: '+description)
  await delay(8)
 }
}

async function join(){
 const socket=new WebSocket(endpoint,{origin})
 sockets.add(socket)
 const c={socket,id:null,roster:new Map(),last:new Map(),fromOne:0}
 socket.on('error',e=>errors.push(e.message))
 socket.on('close',code=>{c.closed=code;sockets.delete(socket)})
 socket.on('message',(data,binary)=>{
  if(!binary){
   const m=JSON.parse(data)
   if(m.type==='full'){c.full=true;return}
   if(m.type==='welcome'){
    c.id=m.id;c.name=m.name
    c.roster=new Map(m.players.map(p=>[p.id,p.name]))
    if(m.limit!==100||c.roster.size!==m.count-1)errors.push('Invalid welcome')
   }else if(m.type==='join')c.roster.set(m.id,m.name)
   else if(m.type==='leave'){c.roster.delete(m.id);c.last.delete(m.id)}
   else errors.push('Unknown event')
   if(c.roster.size!==m.count-1)errors.push('Roster mismatch')
   return
  }
  if(!data.length||data.length%11||data.length>11*99)errors.push('Malformed batch')
  if(measuring){bytes+=data.length;records+=data.length/11;messages++}
  for(let i=0;i<data.length;i+=11){
   const id=data[i]
   if(!c.roster.has(id)||id===c.id)errors.push('Unknown or echoed peer')
   // The test embeds its sequence number in the yaw of a walking avatar.
   const seq=data.readInt16LE(i+7)
   let value=c.last.get(id)
   if(!value){value={};c.last.set(id,value)}
   value.seq=seq;value.flags=data[i+9];value.x=data.readInt16LE(i+1)
   if(id===1){
    c.fromOne++
    if(measuring&&sentAt[seq])lag.push(performance.now()-sentAt[seq])
   }
  }
 })
 await until(()=>c.id||c.full,'welcome')
 return c
}

function pose(c,seq=0,z=303,flags=1){
 const p=Buffer.alloc(10)
 p.writeInt16LE(-1920+c.id*5+seq*2,0)
 p.writeInt16LE(17,2)
 p.writeInt16LE(Math.round((z+(c.id%10)*.4)*32),4)
 p.writeInt16LE(seq,6)
 p[8]=flags;p[9]=90
 return p
}
async function denied(url,from){
 const ws=new WebSocket(url,{origin:from})
 sockets.add(ws)
 ws.on('error',e=>{ws.refusal=e.message})
 ws.on('open',()=>ws.close())
 ws.on('close',()=>sockets.delete(ws))
 await until(()=>ws.readyState===WebSocket.CLOSED,'handshake rejection')
 assert.match(ws.refusal||'',/403/)
}
function httpStatus(path){
 return new Promise((resolve,reject)=>{
  get(origin+path,res=>{res.resume();resolve(res.statusCode)}).on('error',reject)
 })
}

async function test(){
 assert.equal(await httpStatus('/package.json'),404)
 assert.equal(await httpStatus('/net.mjs'),404)
 await denied(endpoint,'https://different.invalid')
 await denied(endpoint+'/other',origin)
 const clients=await Promise.all(Array.from({length:100},join))
 clients.sort((a,b)=>a.id-b.id)
 assert.deepEqual(clients.map(c=>c.id),Array.from({length:100},(_,i)=>i+1))
 assert.equal(new Set(clients.map(c=>c.name)).size,100)
 await until(()=>clients.every(c=>c.roster.size===99),'100-player roster')
 const full=await join()
 assert(full.full)
 await until(()=>full.closed,'101st socket closed')
 assert.equal(full.closed,1013)

 for(const c of clients)c.socket.send(pose(c))
 await until(()=>clients.every(c=>c.last.size===99),'initial player snapshot')
 for(const c of clients)for(const [id,v] of c.last)assert.equal(v.x,-1920+5*id)
 console.log('PASS: 100 players each see 99 peers, #101 receives full and 1013')
 const frames=72,interval=1000/12,start=performance.now()
 measuring=true
 for(let f=1;f<=frames;f++){
  sentAt[f]=performance.now()
  for(const c of clients)c.socket.send(pose(c,f))
  await delay(Math.max(0,start+interval*f-performance.now()))
 }
 await until(()=>clients.every(c=>[...c.last.values()].every(v=>v.seq===frames)),'latest movement')
 const seconds=(performance.now()-start)/1000
 measuring=false
 assert(lag.length>=99)
 lag.sort((a,b)=>a-b)
 const quantile=q=>Number(lag[Math.floor((lag.length-1)*q)].toFixed(2))
 console.log('100 moving peers in one area, 12 updates/s each, localhost, Node only')
 console.log({seconds:+seconds.toFixed(2),clientSends:frames*100,deliveredRecords:records,serverBatches:messages,
  downKiBpsPerClient:+(bytes/1024/seconds/100).toFixed(2),
  sampledDeliveries:lag.length,sendToPeerMsP50:quantile(.5),sendToPeerMsP95:quantile(.95),
  sendToPeerMsMax:quantile(1)})
 const [source,near,mid,far]=clients
 const before=near.fromOne
 for(const c of clients)c.socket.send(pose(c,frames))
 await delay(320)
 assert.equal(near.fromOne,before,'Unchanged pose retransmitted')
 mid.socket.send(pose(mid,0,141))
 far.socket.send(pose(far,0,-50))
 await until(()=>near.last.get(mid.id)?.seq===0&&near.last.get(far.id)?.seq===0,'spread across campus')
 near.fromOne=mid.fromOne=far.fromOne=0
 for(let i=1;i<=30;i++){
  source.socket.send(pose(source,100+i))
  await delay(73)
 }
 await until(()=>far.last.get(1)?.seq===130,'last far pose')
 assert(near.fromOne>mid.fromOne&&mid.fromOne>far.fromOne&&far.fromOne>0)
 console.log('PASS: duplicate suppressed, LOD near/middle/far deliveries',near.fromOne,mid.fromOne,far.fromOne)
 for(const flag of [3,4,8,16,32,64,0]){
  source.socket.send(pose(source,131,303,flag))
  await until(()=>clients.slice(1).every(c=>c.last.get(1)?.flags===flag),'action '+flag)
 }

 source.socket.close(1000)
 await until(()=>source.closed&&clients.slice(1).every(c=>!c.roster.has(1)&&!c.last.has(1)),'departure')
 const replacement=await join()
 assert.equal(replacement.id,1)
 replacement.socket.send(pose(replacement,0,303,0))
 await until(()=>replacement.last.size===99&&clients.slice(1).every(c=>c.last.get(1)?.seq===0),'slot reuse')
 replacement.socket.send('not a pose')
 await until(()=>replacement.closed,'text pose rejection')
 assert.equal(replacement.closed,1008)
 const invalid=await join()
 invalid.socket.send(pose(invalid,1,505))
 await until(()=>invalid.closed,'bounds rejection')
 assert.equal(invalid.closed,1008)
 const rate=await join()
 for(let n=0;n<55;n++)rate.socket.send(pose(rate,n))
 await until(()=>rate.closed,'rate limit')
 assert.equal(rate.closed,1008)
 assert.deepEqual(errors,[])
 console.log('PASS: action flags, disconnect, ID reuse, static whitelist, origins, payload and rate checks')
}

try{
 await test()
}finally{
 for(const ws of sockets)ws.terminate()
 await new Promise(resolve=>server.close(resolve))
}
