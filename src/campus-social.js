import {icon,$} from './ui.js'
import {books} from './exercises.js'
import {newRecord,change,publicStats,chatTTL} from '../social.mjs'

const delay=t=>new Promise(resolve=>setTimeout(resolve,t))
const localKey='my-campus.revision.v2'
const read=storage=>{
 try{return {...newRecord(),...JSON.parse(storage?.getItem(localKey)||'{}')}}catch{return newRecord()}
}
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
export function socialPanel({menu,dialog,peers,journal,storage,toast}){
 let local=read(storage),online=false,self='',timer,polling=false,cycle=0,after=0,history=[],unread=false,muted=false
 let snapshot,run,version=0
 const busy=new Set(),chatButton=$('#campusChat')
 const view=()=>menu.open?menu.dataset.view:''
 const hint=text=>{const el=menu.querySelector('.socialHint');if(el)el.textContent=text}
 const save=()=>{try{storage?.setItem(localKey,JSON.stringify(local))}catch{}}
 function onlineStatus(net){
  const next=net.state==='online'
  if(next===online){if(next)schedule(200);return}
  online=next;cycle++;clearTimeout(timer);polling=false
  snapshot=null;self=net.name;after=0;history=[];unread=false
  chatButton.hidden=!online
  chatButton.classList.remove('new')
  if(online)poll()
  else if(view()==='chat')hint('已断开校园连接')
  if(view()==='rank')drawBoard()
 }
 function schedule(ms){
  clearTimeout(timer)
  if(online)timer=setTimeout(poll,ms)
 }
 async function poll(){
  if(!online||polling)return
  polling=true
  const c=cycle,v=version
  const data=await peers.social({op:'poll',after})
  if(c!==cycle)return
  polling=false
  if(!data.error){
   if(v===version||!snapshot)snapshot=data
   const fresh=data.chat||[]
   if(fresh.length){
    if(snapshot&&view()!=='chat'&&!muted&&fresh.some(m=>m.name!==self))unread=true
    after=fresh.at(-1).id
    history=history.concat(fresh).slice(-40)
   }
   history=history.filter(m=>m.at>=(data.now||Date.now())-chatTTL)
   chatButton.classList.toggle('new',unread&&!muted)
   if(view()==='chat')drawChat()
   if(view()==='rank')drawBoard()
  }else hint(data.error)
  schedule(document.hidden?10000:view()==='chat'?1200:view()==='rank'?4000:5400)
 }
 function drawChat(){
  const list=$('#campusMessages')
  if(!list)return
  const bottom=list.scrollHeight-list.clientHeight-list.scrollTop<36
  const stamp=after+':'+history.length+':'+muted+':'+online
  if(list.dataset.stamp===stamp)return
  list.dataset.stamp=stamp
  list.replaceChildren()
  if(!history.length||muted)list.append(node('p',muted?'已静音，点击右上方恢复消息。':'还没有消息，和同学打个招呼吧。'))
  else for(const m of history){
   const li=document.createElement('li')
   li.classList.toggle('mine',m.name===self)
   li.append(node('small',m.name+'　'+new Date(m.at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})),node('span',m.message))
   list.append(li)
  }
  if(bottom||history.at(-1)?.name===self)list.scrollTop=list.scrollHeight
 }
 function chat(){
  if(!online)return false
  dialog('chat','校园公共频道','<div class="chatIntro"><span></span><button id="muteChat"></button></div>'+
   '<ul id="campusMessages" aria-live="polite"></ul><form id="postMessage"><input type="text" placeholder="和大家说点什么…" aria-label="公共消息" autocomplete="off" maxlength="80"><button>'+icon('Send',17)+'发送</button></form>'+
   '<small class="socialHint">所有在线同学可见，请勿发送个人信息。</small>')
  unread=false;chatButton.classList.remove('new')
  menu.querySelector('.chatIntro span').textContent=self+' · 近 30 分钟'
  const form=$('#postMessage'),input=form.querySelector('input'),mute=$('#muteChat')
  function updateMute(){
   mute.textContent=muted?'恢复消息':'静音'
   input.disabled=form.querySelector('button').disabled=muted
   drawChat()
  }
  mute.onclick=()=>{muted=!muted;updateMute()}
  updateMute();poll()
  input.focus()
  form.onsubmit=async e=>{
   e.preventDefault()
   const text=input.value.trim()
   if(!text||muted||form.dataset.busy)return
   form.dataset.busy=1
   const r=await peers.social({op:'chat',text})
   delete form.dataset.busy
   if(!form.isConnected)return
   if(!r.error){
    if(input.value.trim()===text)input.value=''
    hint('所有在线同学可见，请勿发送个人信息。')
    if(polling)schedule(300);else poll()
   }else hint(r.error)
   input.focus()
  }
  return true
 }
 const score=k=>online?snapshot?.me?.[k]:k==='meal'?journal.scores.meal||null:local.quiz
 function drawBoard(){
  const list=$('#campusRanks')
  if(!list)return
  const k=list.dataset.kind,current=score(k)
  const rows=online?snapshot?.[k]||[]:current==null?[]:[{name:'我',score:current}]
  list.replaceChildren()
  const scope=online?'联机榜 · 前五名':'单人纪录'
  menu.querySelector('.rankScope').textContent=scope
  for(const [i,p] of rows.entries()){
   const row=document.createElement('li')
   row.classList.toggle('mine',p.name===self)
   row.append(node('i',i+1),node('span',p.name),node('b',p.score+' 分'))
   list.append(row)
  }
  if(!rows.length)list.append(node('p',online&&!snapshot?'正在同步校园榜单…':'还没有成绩，来争第一名吧。'))
  menu.querySelector('.rankMe').textContent=(online?self:'我的成绩')+'　'+(current==null?'未上榜':current+' 分')
  hint(online?'':'加入校园后参与联机排名，单人分数单独保存。')
 }
 function rank(kind){
  const quiz=kind==='quiz'
  dialog('rank',quiz?'内卷榜':'干饭榜',
   '<div class="rankTabs"><button data-go="mealRank" class="'+(!quiz?'chosen':'')+'">干饭</button>'+
   '<button data-go="quiz" class="'+(quiz?'chosen':'')+'">内卷</button></div>'+
   '<div class="rankMeta">'+icon('Trophy',18)+'<b class="rankScope"></b><span class="rankMe"></span></div>'+
   '<ol id="campusRanks" data-kind="'+kind+'"></ol>'+
   '<p class="rankInfo">'+(quiz?'漫游时按 E 做题。每题每天首次作答计入累计成绩，次日零点恢复。':'从铭志楼 202 跑到远航楼，取餐、入座并吃完。用时越短分数越高，只保留个人最好成绩。')+'</p>'+
   '<small class="socialHint"></small>')
  drawBoard();poll()
 }
 async function answerStudy(book,page,pick,p){
  const key=book*6+page
  if(busy.has(key))return
  if(!p.grounded){toast('BookOpen','请落地后再作答');return}
  const point={x:p.x,y:p.y,z:p.z}
  const a={op:'study',book,page,pick,point}
  busy.add(key)
  const c=cycle,now=Date.now()
  let result
  if(online){
   for(let i=0;i<3;i++){
    result=await peers.social(a)
    if(c!==cycle||result.error!=='请站稳后再答题')break
    await delay(280)
   }
   if(c===cycle&&result.me){
    version++
    if(snapshot)snapshot.me=result.me
   }
  }else{
   local=read(storage)
   result=change(local,a,point,now)
   result.me=publicStats(local,now)
  }
  busy.delete(key)
  if(c!==cycle)return
  if(result.error){toast('BookOpen',result.error);return}
  if(books[book].questions[page][2]===pick){
   local.correct=(local.correct||0)|(1<<key)
   const won=local.correct.toString(2).replaceAll('0','').length
   if(won>=6)journal.finish('quiz',{success:true,won,score:0})
  }
  save()
  toast('BookOpen',online?'已计入内卷榜':'已记录本次作答','按 N 翻页 · Q 换本')
 }
 function startMeal(){
  run=null
  if(!online)return
  const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('')
  const r=run={id,step:0,last:0,pending:true,cycle}
  r.job=peers.social({op:'start',run:id}).then(res=>{r.pending=false;r.error=res.error})
 }
 function checkpoint(eye,now){
  const r=run
  if(!r||r.cycle!==cycle||r.error||r.pending||r.step>=3||now-r.last<650)return
  if(r.step===1&&(eye.x>127||eye.feet>9)||r.step===2&&eye.x>-23)return
  r.last=now;r.pending=true
  r.job=peers.social({op:'checkpoint',run:r.id}).then(res=>{r.pending=false;r.step=res.step??r.step})
 }
 async function finishMeal(elapsedMs){
  const r=run
  if(!r)return '单人纪录'
  await r.job
  if(r.cycle!==cycle||r.error)return '联机中断，本局仅保存在本机'
  const reply=await peers.social({op:'finish',run:r.id,elapsedMs})
  if(!reply.error){version++;if(snapshot)snapshot.me=reply.me;poll()}
  return reply.error||'已提交干饭榜'
 }
 chatButton.onclick=chat
 return {onlineStatus,chat,rank,answerStudy,startMeal,checkpoint,finishMeal,score}
}
