import {change,newRecord,unpackPose,publicStats,chatTTL,isDevice,nameFor} from './social.mjs'
// Single public campus. D1's batch runs in one transaction. Slot selection,
// expiry and insertion must never be split across separate network requests.
const LEASE=25000, KEEPALIVE=5000, MIN_GAP=90, HEADER=37
const recent=new Map()
const reserve=`INSERT INTO campus_students(id,token,seen_ms,device)
 SELECT candidate,?,?,? FROM (
   SELECT 1 AS candidate UNION ALL SELECT id+1 FROM campus_students WHERE id<100
 ) AS slots LEFT JOIN campus_students AS p ON p.id=slots.candidate
 WHERE p.id IS NULL ORDER BY candidate LIMIT 1 RETURNING id`
const move=`UPDATE campus_students SET pose=?,seen_ms=?,move_ms=?
 WHERE id=? AND token=? AND seen_ms>? AND (move_ms IS NULL OR move_ms<=?)
 AND (pose IS NOT ? OR seen_ms<=?) RETURNING id`
const beat=`UPDATE campus_students SET seen_ms=?
 WHERE id=? AND token=? AND seen_ms>? AND seen_ms<=?`
// Keep the requesting slot even if it has not posted a position yet, to
// distinguish an empty room from an expired or invalid bearer credential.
const visible=`SELECT p.id,p.pose,CASE WHEN p.id=me.id THEN p.move_ms END AS moved
 FROM campus_students AS me CROSS JOIN campus_students AS p
 WHERE me.id=? AND me.token=? AND me.seen_ms>? AND p.seen_ms>?
 AND (p.pose IS NOT NULL OR me.id=p.id)`
const remove=`DELETE FROM campus_students WHERE id=? AND token=? AND seen_ms>? RETURNING id`

function reply(status,body=null,type='application/octet-stream'){
 return new Response(body,{status,headers:{'content-type':type,'cache-control':'no-store',
  'x-content-type-options':'nosniff','cross-origin-resource-policy':'same-origin'}})
}

async function read(request,limit){
 const length=request.headers.get('content-length')
 if(length!==null&&(!/^\d+$/.test(length)||Number(length)>limit))return null
 const buf=new Uint8Array(limit)
 let n=0
 if(request.body){
  const reader=request.body.getReader()
  try{
   for(;;){
    const {value,done}=await reader.read()
    if(done)break
    if(n+value.length>limit){reader.cancel().catch(()=>{});return null}
    buf.set(value,n);n+=value.length
   }
  }finally{reader.releaseLock()}
 }
 if(length!==null&&Number(length)!==n)return null
 return buf.subarray(0,n)
}

// Packet layout matches net.mjs: position in 1/32 m, yaw in hundredths
// of a degree, motion flags, and vertical view angle with a 90° offset.
function validPose(bytes){
 const view=new DataView(bytes),y=view.getInt16(2,true)
 return Math.abs(view.getInt16(0,true))<=225*32&&y>=-4*32&&y<=100*32&&
  Math.abs(view.getInt16(4,true))<=500*32&&Math.abs(view.getInt16(6,true))<=18000&&
  view.getUint8(8)<128&&view.getUint8(9)<=180
}

export async function room(request,db){
 const url=new URL(request.url),path=url.pathname
 if(!['/api/join','/api/sync','/api/leave','/api/social'].includes(path))return reply(404)
 if(request.method!=='POST')return reply(405)
 if(request.headers.get('origin')!==url.origin)return reply(403)
 const social=path==='/api/social'
 const join=path==='/api/join',leave=path==='/api/leave'
 let body
 try{body=await read(request,social?1200:join?32:leave?HEADER:HEADER+10)}catch{return reply(400)}
 if(!body)return reply(400)
 const now=Date.now(),cut=now-LEASE
 if(social){
  let msg
  try{msg=JSON.parse(new TextDecoder().decode(body))}catch{return reply(400)}
  if(!msg||!Number.isInteger(msg.id)||typeof msg.token!=='string')return reply(400)
  return exchangeSocial(db,msg,now,cut)
 }
 if(join){
  const token=crypto.randomUUID()
  const device=body.length?new TextDecoder().decode(body):crypto.randomUUID().replaceAll('-','')
  if(!isDevice(device))return reply(400)
  const name=await nameFor(device,crypto)
  const [,slot]=await db.batch([
   db.prepare('DELETE FROM campus_students WHERE seen_ms<=?').bind(cut),
   db.prepare(reserve).bind(token,now,device),
   db.prepare('INSERT OR IGNORE INTO campus_profiles(device,name,data) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM campus_students WHERE token=?)').bind(device,name,JSON.stringify(newRecord()),token)
  ])
  if(!slot.results.length)return reply(409)
  const id=slot.results[0].id
  recent.delete(id)
  return reply(200,JSON.stringify({id,token,name}),'application/json')
 }
 if(body.length!==HEADER&&body.length!==HEADER+10)return reply(400)
 const id=body[0]
 if(!id||id>100)return reply(400)
 const token=String.fromCharCode(...body.subarray(1,HEADER))
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(token))return reply(401)
 if(leave){
  const slot=await db.prepare(remove).bind(id,token,cut).first()
  if(!slot)return reply(401)
  recent.delete(id)
  return reply(204)
 }
 const pose=body.length===HEADER?null:body.slice(HEADER).buffer
 if(pose&&!validPose(pose))return reply(400)
 // Fast path for repeated polls within an isolate. The database also
 // enforces a minimum interval between position changes across isolates.
 const last=recent.get(id)
 if(last&&last.token===token&&now>=last.at&&now-last.at<MIN_GAP)return reply(429)
 const patch=pose?db.prepare(move).bind(pose,now,now,id,token,cut,now-MIN_GAP,pose,now-KEEPALIVE):
  db.prepare(beat).bind(now,id,token,cut,now-KEEPALIVE)
 const [change,snapshot]=await db.batch([patch,db.prepare(visible).bind(id,token,cut,cut)])
 const rows=snapshot.results
 if(!rows.length)return reply(401)
 if(pose&&!change.results.length&&rows.some(r=>r.moved!=null&&r.moved>now-MIN_GAP))return reply(429)
 recent.set(id,{token,at:now})
 const output=new Uint8Array(rows.length*11)
 let n=0
 for(const p of rows){
  if(p.pose===null)continue
  output[n++]=p.id
  output.set(p.pose instanceof ArrayBuffer?new Uint8Array(p.pose):p.pose,n);n+=10
 }
 return reply(200,output.subarray(0,n))
}


async function exchangeSocial(db,msg,now,cut){
 const json=obj=>reply(200,JSON.stringify(obj),'application/json')
 const query=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
 const row=await query(`SELECT p.*,s.pose FROM campus_students s JOIN campus_profiles p
  ON s.device=p.device WHERE s.id=? AND s.token=? AND s.seen_ms>?`,msg.id,msg.token,cut).first()
 if(!row)return reply(401)
 const data=JSON.parse(row.data)
 if(msg.op!=='poll'){
  const effect=change(data,msg,unpackPose(row.pose),now)
  if(effect.error)return json(effect)
  // One successful write per revision, even if a tab is duplicated.
  const changed=await query('UPDATE campus_profiles SET data=?,quiz=?,meal=?,rev=rev+1 WHERE device=? AND rev=? RETURNING rev',
   JSON.stringify(data),data.quiz,data.meal,row.device,row.rev).first()
  if(!changed)return json({error:'记录刚刚更新，请重试'})
  if(effect.message)await db.batch([
   query('INSERT INTO campus_chat(at,name,message) VALUES (?,?,?)',now,row.name,effect.message),
   query('DELETE FROM campus_chat WHERE at<? OR id<=(SELECT max(id)-60 FROM campus_chat)',now-chatTTL)
  ])
  if(msg.op==='study')return json({me:publicStats(data,now)})
  return json({...effect,me:publicStats(data,now)})
 }
 const board=key=>query('SELECT name,'+key+' AS score FROM campus_profiles WHERE '+key+' IS NOT NULL ORDER BY '+key+' DESC,name LIMIT 5')
 const [people,chat,quiz,meal]=await db.batch([
  query('SELECT s.id,p.name FROM campus_students s JOIN campus_profiles p ON p.device=s.device WHERE s.seen_ms>?',cut),
  query('SELECT id,at,name,message FROM campus_chat WHERE at>=? AND id>? ORDER BY id DESC LIMIT 40',now-chatTTL,Number.isSafeInteger(msg.after)?msg.after:0),
  board('quiz'),board('meal')
 ])
 return json({now,people:people.results,chat:chat.results.reverse(),quiz:quiz.results,meal:meal.results,me:publicStats(data,now)})
}
