import assert from 'node:assert/strict'
import {room} from '../online-room.mjs'
import {db,store} from './room-db.mjs'
const origin='https://campus.test'
const realClock=Date.now
let now=1700000000000
Date.now=()=>now
const req=(path='join',body,options={})=>new Request(origin+'/api/'+path,{
 method:'POST',headers:{origin},body,...options
})
const send=(...args)=>room(req(...args),db)
async function ok(response,status=200){
 const result=await response
 assert.equal(result.status,status)
 assert.equal(result.headers.get('cache-control'),'no-store')
 return result
}
const join=async()=>await (await ok(send())).json()
const packet=({id,token},data=[])=>new Uint8Array([id,...Buffer.from(token,'ascii'),...data])
const pose=n=>{
 const p=Buffer.alloc(10)
 p.writeInt16LE(n*5-259,0);p.writeInt16LE(14*32,2)
 p.writeInt16LE(2200-n,4);p.writeInt16LE(-800,6)
 p[8]=n%128;p[9]=66
 return p
}
const sync=(user,body)=>send('sync',packet(user,body))
const leave=user=>send('leave',packet(user))
async function list(response){
 const result=await ok(response)
 assert.equal(result.headers.get('content-type'),'application/octet-stream')
 const data=new Uint8Array(await result.arrayBuffer()),records=new Map()
 assert.equal(data.length%11,0)
 for(let i=0;i<data.length;i+=11){
  assert(!records.has(data[i]))
  records.set(data[i],Buffer.from(data.slice(i+1,i+11)))
 }
 return records
}
try{
 await ok(send('join',null,{headers:{origin:'https://other.test'}}),403)
 await ok(send('join',null,{headers:{}}),403)
 await ok(send('join',null,{method:'GET'}),405)
 await ok(send('unknown'),404)
 await ok(send('join','a'),400)
 await ok(send('sync',new Uint8Array(200)),400)
 await ok(send('sync',new Uint8Array(36)),400)
 await ok(send('sync',new Uint8Array(44)),400)
 const results=await Promise.all(Array.from({length:112},()=>send()))
 const users=await Promise.all(results.filter(r=>r.status===200).map(r=>r.json()))
 assert.equal(users.length,100)
 assert.equal(results.filter(r=>r.status===409).length,12)
 assert.equal(new Set(users.map(u=>u.token)).size,100)
 assert.deepEqual(users.map(u=>u.id).sort((a,b)=>a-b),Array.from({length:100},(_,i)=>i+1))
 const [a,b]=users
 await ok(sync({...a,id:101}),400)
 await ok(sync({...a,id:0}),400)
 await ok(sync({...a,token:b.token}),401)
 await ok(leave({...a,token:b.token}),401)
 await ok(sync({...a,token:'x'.repeat(36)}),401)
 await ok(send('leave',packet(a,pose(1))),400)
 assert.equal((await list(sync(a))).size,0)
 await ok(sync(a),429)
 now+=200
 for(const [offset,value] of [[0,7201],[2,-129],[2,3201],[4,16001],[6,-18001],[8,128],[9,181]]){
  const bad=pose(2)
  if(offset<8)bad.writeInt16LE(value,offset)
  else bad[offset]=value
  await ok(sync(a,bad),400)
 }
 const snapshots=await Promise.all(users.map(u=>list(sync(u,pose(u.id)))))
 const full=snapshots.find(s=>s.size===100)
 assert(full)
 for(const user of users)assert.deepEqual(full.get(user.id),pose(user.id))
 // Different isolates have no common in-memory throttle.
 const another=await import('../online-room.mjs?isolate=2')
 await ok(another.room(req('sync',packet(a,pose(92))),db),429)
 now+=200
 const updated=await list(sync(a,pose(119)))
 assert.deepEqual(updated.get(a.id),pose(119))
 now+=200
 const changes=await db.prepare('SELECT total_changes() AS n').first()
 const peers=await list(sync(a))
 assert.deepEqual(peers.get(a.id),pose(119))
 await ok(sync(b,pose(b.id)))
 assert.equal((await db.prepare('SELECT total_changes() AS n').first()).n,changes.n)
 await ok(leave(b),204)
 await ok(leave(b),401)
 const replacement=await join()
 assert.equal(replacement.id,b.id);assert.notEqual(replacement.token,b.token)
 await ok(sync(b),401)
 await ok(leave(b),401)
 const noGhost=await list(sync(replacement))
 assert(!noGhost.has(b.id))
 assert.equal(noGhost.size,99)
 now+=10000
 await ok(sync(a))
 now+=15000
 await ok(sync(replacement),401)
 const last=await list(sync(a))
 assert.equal(last.size,1)
 assert.deepEqual(last.get(a.id),pose(119))
 const fresh=await join()
 assert.notEqual(fresh.id,a.id)
 const count=()=>db.prepare('SELECT COUNT(*) AS n FROM campus_students').first()
 assert.equal((await count()).n,2)
 now+=25000
 await ok(sync(a),401)
 await ok(leave(fresh),401)
 const empty=await join()
 assert.equal((await count()).n,1)
 await ok(leave(empty),204)
 assert.equal((await count()).n,0)
 console.log('PASS:','temporary SQLite','112 concurrent joins, 100 slots, packed updates, no idle rewrite, expiry, ID reuse, rate and origin checks')
}finally{Date.now=realClock;store.close()}

