// Synthetic same-origin requests directly into the production route.
// There is no HTTP listener or external connection. D1 is an in-memory DB.
import assert from 'node:assert/strict'
import {room} from '../online-room.mjs'
import {db,store} from './room-db.mjs'
import {books} from '../src/exercises.js'
import {treeSeats} from '../src/study-zones.js'
import {X,Z,rad} from '../src/places.js'

const origin='https://campus.test'
const realClock=Date.now
let now=Date.UTC(2026,11,19,4)
Date.now=()=>now
async function send(path,body,status=200){
 const response=await room(new Request(origin+'/api/'+path,{method:'POST',headers:{origin},body}),db)
 assert.equal(response.status,status,path)
 assert.equal(response.headers.get('cache-control'),'no-store')
 if(status===200&&path!=='sync')return response.json()
}
const join=device=>send('join',device)
const packet=({id,token},data=[])=>new Uint8Array([id,...Buffer.from(token,'ascii'),...data])
function sync(user,{x,y,z},air=false){
 const pose=Buffer.alloc(10)
 for(const [i,n] of [x,y,z].entries())pose.writeInt16LE(Math.round(n*32),i*2)
 pose[8]=air?4:0
 pose[9]=90
 return send('sync',packet(user,pose))
}
const social=({id,token},op,fields={},status)=>send('social',JSON.stringify({id,token,op,...fields}),status)
const poll=(user,after=0)=>social(user,'poll',{after})
const device=i=>i.toString(16).padStart(32,'0')
const reject=async p=>assert((await p).error,'expected a rejection')
const point=(u,v,y)=>({x:X(u),z:Z(v),y})
const gate=point(307,1714,.514),road=point(363,698.5,15.1)
const tree=treeSeats[0],a=tree.angle*rad
const branch={x:X(tree.u)+1.95*Math.cos(a),z:Z(tree.v)+1.95*Math.sin(a),y:tree.ground+tree.limbs[0].top}
const room202={x:142.12,y:14.12,z:133.16},court=point(653,1414,5.94),table={x:-45.63,y:6.19,z:177.3}
async function answer(user,point,page=0,book=0,pick=books[book].questions[page][2]){
 const data=await social(user,'study',{point,page,book,pick,score:999999})
 for(const key of ['delta','zone','multiplier'])assert(!(key in data)&&!(key in (data.me??{})),key+' should be hidden')
 return data
}
try{
 await send('join','x'.repeat(32),400)
 let student=await join(device(1))
 const friend=await join(device(2))
 assert.notEqual(student.name,friend.name)
 await social({...student,token:friend.token},'poll',{},401)
 await send('social','{',400)
 await send('social',' '.repeat(1201),400)
 const initial=await poll(student)
 assert.deepEqual(initial.people.map(p=>p.name).sort(),[student.name,friend.name].sort())
 assert.deepEqual(initial.chat,[])
 assert.deepEqual(initial.meal,[])
 assert.deepEqual(initial.quiz,[])
 await reject(social(student,'chat',{text:'   '}))
 await reject(social(student,'chat',{text:'字'.repeat(81)}))
 await social(student,'chat',{name:'匿名',text:'  你好，\u200b同学！ '})
 await reject(social(student,'chat',{text:'重复'}))
 const chat=(await poll(friend)).chat
 assert.equal(chat.length,1)
 assert.equal(chat[0].name,student.name)
 assert.equal(chat[0].message,'你好，同学！')
 await social(friend,'chat',{text:'一起去跑步吧 😃'})
 const tail=await poll(student,chat[0].id)
 assert.equal(tail.chat.length,1)
 assert.equal(tail.chat[0].name,friend.name)
 assert.equal(tail.chat[0].message,'一起去跑步吧 😃')
 assert(!JSON.stringify(tail).includes(student.token))
 assert(!JSON.stringify(tail).includes(device(1)))

 await reject(answer(student,gate))
 await sync(student,gate,true)
 await reject(answer(student,gate))
 now+=150
 await sync(student,gate)
 await reject(answer(student,branch))
 await reject(social(student,'study',{book:1,page:21,pick:1,point:gate}))
 const pair=await Promise.all([answer(student,gate),answer(student,gate)])
 assert.equal(pair.filter(data=>!!data.error).length,1,'parallel submission must commit only once')
 assert.equal((await poll(student)).me.quiz,150)
 await reject(answer(student,gate))
 const wrong=(books[0].questions[1][2]+1)%4
 assert.equal((await answer(student,gate,1,0,wrong)).me.quiz,150)
 await reject(answer(student,gate,1))
 now+=150
 await sync(student,road)
 assert.equal((await answer(student,road,2)).me.quiz,50)
 now+=150
 await sync(student,branch)
 assert.equal((await answer(student,branch,3)).me.quiz,2050)
 const previous=student
 await send('leave',packet(student),204)
 student=await join(device(1))
 assert.equal(student.name,previous.name)
 assert.notEqual(student.token,previous.token)
 await social(previous,'poll',{},401)
 assert.equal((await poll(student)).me.quiz,2050)
 await sync(student,gate)
 await reject(answer(student,gate))

 // Six valid scores, including opposite orderings on the two boards.
 const users=[student,friend]
 for(let i=3;i<=6;i++)users.push(await join(device(i)))
 const quizzes=[2050]
 for(let i=1;i<users.length;i++){
  await sync(users[i],gate)
  for(let j=0;j<i;j++)assert.equal((await answer(users[i],gate,j)).me.quiz,(j+1)*150)
  quizzes.push(i*150)
 }
 const board=await poll(friend)
 assert.deepEqual(board.quiz,[0,5,4,3,2].map(i=>({name:users[i].name,score:quizzes[i]})))
 assert.deepEqual(board.meal,[])
 const runs=users.map((_,i)=>(i+1).toString(16).padStart(16,'0'))
 const call=(i,op,fields={})=>social(users[i],op,{run:runs[i],...fields})
 const all=fn=>Promise.all(users.map(fn))
 await reject(call(0,'start',{run:'bad'}))
 await reject(call(0,'finish',{elapsedMs:23000}))
 now+=300
 await all(user=>sync(user,room202))
 const began=now
 await all((_,i)=>call(i,'start'))
 await reject(call(0,'checkpoint',{run:runs[1]}))
 for(const result of await all((_,i)=>call(i,'checkpoint')))assert.equal(result.step,1)
 assert.equal((await call(0,'checkpoint')).step,1)
 now+=300
 await sync(student,table)
 assert.equal((await call(0,'checkpoint')).step,1)
 await reject(call(0,'finish',{elapsedMs:20000}))
 assert.equal((await poll(student)).me.meal,null)
 now=began+10500
 await all(user=>sync(user,court))
 for(const result of await all((_,i)=>call(i,'checkpoint')))assert.equal(result.step,2)
 now=began+19700
 await all(user=>sync(user,table))
 for(const result of await all((_,i)=>call(i,'checkpoint')))assert.equal(result.step,3)
 await reject(call(0,'finish',{elapsedMs:1000}))
 await reject(call(0,'finish',{elapsedMs:145000}))
 const meals=[]
 for(let i=0;i<users.length;i++){
  const elapsedMs=24400+i*849
  now=began+elapsedMs
  const result=await call(i,'finish',{elapsedMs,score:999999})
  const score=1000+Math.floor((150000-elapsedMs)/20)
  assert.equal(result.me.meal,score)
  meals.push({name:users[i].name,score})
  await reject(call(i,'finish',{elapsedMs}))
 }
 const summary=await poll(friend)
 assert.deepEqual(summary.meal,meals.slice(0,5))
 assert.deepEqual(summary.quiz,board.quiz)

 // Visits on the next Beijing date retain the identity and best marks,
 // but no previous day's answer mask or expired chat is returned.
 now=Date.UTC(2026,11,19,16,1)
 await social(student,'poll',{},401)
 const tomorrow=await join(device(1))
 assert.equal(tomorrow.name,student.name)
 const fresh=await poll(tomorrow)
 assert.deepEqual(fresh.chat,[])
 assert.deepEqual(fresh.meal,summary.meal)
 assert.deepEqual(fresh.quiz,summary.quiz)
 assert.equal(fresh.me.attempts,0)
 await sync(tomorrow,room202)
 assert.equal((await answer(tomorrow,room202)).me.quiz,2150)
 console.log('PASS local social API, six devices, reconnect, chat, hidden scoring, daily replay, ordered course, two top-five boards')
}finally{
 Date.now=realClock
 store.close()
}
