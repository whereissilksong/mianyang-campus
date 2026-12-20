import {socialPanel} from './campus-social.js'
import {hosted} from './public-room.js'
import {icon,$} from './ui.js'
import {mealArt,quizArt} from './activity-art.js'
import {createLunch} from './lunch.js'
import {createPeers} from './peers.js'
import {createSchoolmates} from './schoolmates.js'
import {createTrail} from './paper-trail.js'
import {notebook,letters,stamps} from './challenges.js'
import {speakerStarts} from './rostrum.js'
import {X,Z} from './places.js'
import {walkStarts} from './walk-starts.js'

const titles={meal:'干饭模拟器',quiz:'内卷模拟器'}
const paperPlane=icon('Send',20)
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const safeText=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const btn=(key,text,c='')=>'<button class="'+c+'" data-go="'+key+'">'+text+'</button>'
const wing=(label,art,where,time,info,key,score)=>`<button class="playCover ${key}" data-go="${key}">
 <span class="coverTop"><b>${label}</b><small>${where}</small></span>${art}
 <span class="record">${time}${score!=null?' · '+score+' 分':''}</span>
 <span class="coverText">${info}</span>
 <span class="enterGame">${key==='quiz'?'查看排名':'开始挑战'} ${icon('ArrowUpRight',17)}</span>
</button>`

export function createCampusPlay({scene,request,hud,active,begin,place,quitReading,clearInput,isReading}){
 const menu=document.createElement('dialog')
 menu.id='campusPlay';menu.setAttribute('aria-label','校园玩法')
 const banner=document.createElement('div')
 banner.id='playToast';banner.hidden=true;banner.setAttribute('role','status')
 document.body.append(menu,banner)
 hud.insertAdjacentHTML('beforeend',`
  <div id="challenge" hidden><div class="challengeLine"><strong></strong><span></span><b></b></div>
   <div class="playDetail"></div><div class="playTrack"><i></i></div>
  </div>
  <button id="playAction" hidden></button>
  <div id="onlineStrip" hidden><button id="who"></button><button id="campusChat" title="公共频道 (Enter)" hidden>${icon("MessageCircle",17)}聊天</button><button id="wave" title="向同学挥手 (H)">${icon('Hand',17)}挥手<kbd>H</kbd></button></div>`)
 const action=$('#playAction'),task=$('#challenge'),strip=$('#onlineStrip')
 const taskTitle=task.querySelector('strong'),taskClock=task.querySelector('b'),taskScore=task.querySelector('span')
 const detail=task.querySelector('.playDetail'),progress=task.querySelector('i')
 const queue=[]
 let toastTimer,showing=false
 function showNext(){
  if(menu.open||showing||mode||!queue.length)return
  const [glyph,title,desc]=queue.shift()
  banner.innerHTML=icon(glyph,23)+'<div><b></b><span></span></div>'
  banner.querySelector('b').textContent=title;banner.querySelector('span').textContent=desc
  banner.hidden=false;showing=true
  toastTimer=setTimeout(()=>{banner.hidden=true;showing=false;showNext()},2450)
 }
 function toast(glyph,title,desc=''){queue.push([glyph,title,desc]);showNext()}
 let storage
 try{storage=localStorage}catch{}
 let awards=null
 const journal=notebook(storage,([,name,,symbol])=>{
  if(awards)awards.push(name)
  else toast(symbol,'解锁成就 · '+name,'已收进成就手册')
 })
 let npcs=true
 try{npcs=storage?.getItem('my-campus.npc')!=='off'}catch{}
 let mode='',near,meal,lastResult,report,net={state:'offline',count:0},netReady=false
 const trail=createTrail(scene,journal.found)
 const mates=createSchoolmates(scene,request)
 const peers=createPeers({scene,request,onStatus})
 const isWeb=/^https?:$/.test(location.protocol)
 // The static GitHub Pages build uses the existing public room, while
 // a self-hosted LAN server still accepts WebSocket connections here.
 const pages=!hosted&&location.hostname==='whereissilksong.github.io'&&location.pathname.startsWith('/mianyang-campus/')
 const social=socialPanel({menu,dialog,peers,journal,storage,toast})
 function onStatus(state){
  if(!netReady&&state.state==='online')toast('Users','校园昵称 · '+state.name,'已自动认领 · Enter 聊天 · H 挥手')
  net=state;netReady=state.state==='online'
  social.onlineStatus(state)
  if(netReady){
   safeText($('#who'),state.name+' · '+state.count+'/100')
   if(state.count>=2)journal.unlock('friends')
  }else safeText($('#who'),({connecting:'连接中…',reconnecting:'正在重连…'})[state.state]||'单人模式')
  strip.hidden=!['online','connecting','reconnecting'].includes(state.state)
  $('#wave').hidden=!netReady
  if(state.state==='full'||state.state==='error')toast('Users',state.state==='full'?'校园已满员':'暂时无法联机',state.message||'可继续单人漫游')
  if(menu.open&&menu.dataset.view==='home')networkRow()
  request()
 }
 function networkRow(){
  const panel=menu.querySelector('.netRow')
  if(!panel)return
  const connecting=['connecting','reconnecting'].includes(net.state)
  const text=pages?'进入公网校园，与同学一起从正门出发':netReady?net.name+'　'+net.count+' / 100 人在线':connecting?'正在连接同一校园…':net.state==='full'?'已满 100 人，请稍后重试':net.state==='error'?net.message||'暂未连接':isWeb?'同一服务内可见彼此，最多 100 人':'本地文件为单人模式，联机需启动服务'
  panel.innerHTML=icon('Users',22)+'<div><b>多人联机</b><small></small></div>'+
   btn(netReady||connecting?'leave':isWeb?'join':'how',netReady?'断开联机':connecting?'取消连接':isWeb?'加入校园':'联机方法','netBtn')
  panel.querySelector('small').textContent=text
 }
 function dialog(view,title,html){
  clearInput()
  if(document.pointerLockElement)document.exitPointerLock()
  clearTimeout(toastTimer);showing=false;banner.hidden=true
  menu.dataset.view=view
  menu.innerHTML=`<div class="playHeading">${view==='home'||view==='round'?'':btn('home',icon('ArrowLeft',19),'backPlay')}
   <h2>${title}</h2>${btn('close',icon('X',21),'closePlay')}</div><div class="playBody">${html}</div>`
  menu.querySelector('.closePlay').setAttribute('aria-label','关闭')
  if(!menu.open)menu.showModal()
  menu.scrollTop=0
  menu.querySelector('.closePlay').focus({preventScroll:true})
 }
 function home(){
  if(mode){
   dialog('round','正在挑战 · '+titles[mode],'<p>本局仍在计时。重新开始会重置本局分数。</p><div class="playChoices">'+btn('close','继续','launch')+btn('restart','重新开始')+btn('abandon','结束本局')+'</div>')
   return
  }
  const {found,earned}=journal
  dialog('home','校园玩法',`
   <div class="playCovers">
    ${wing(titles.meal,mealArt,'铭志楼 → 远航楼','限时 150 秒','从 202 教室冲到食堂，取餐、入座、吃完。','meal',social.score('meal'))}
    ${wing(titles.quiz,quizArt,'随处做题','累计得分','漫游时按 E 答题。每道题每天计分一次。','quiz',social.score('quiz'))}
   </div>
   <div class="playCollection rankLinks">
    ${btn('mealRank',icon('Trophy',18)+'干饭榜 · 前五名'+icon('ChevronRight',16))}
    ${btn('quizRank',icon('Trophy',18)+'内卷榜 · 前五名'+icon('ChevronRight',16))}
   </div>
   <div class="playCollection">
   ${btn('letters',paperPlane+'校园彩蛋 <b>'+found.size+' / 5</b>'+icon('ChevronRight',16))}
   ${btn('stamps',icon('Trophy',20)+'成就手册 <b>'+earned.size+' / '+stamps.length+'</b>'+icon('ChevronRight',16))}
   </div>
   <div class="netRow"></div>
   <small class="onlineNote">首次联机自动认领一个昵称，本浏览器沿用。按 Enter 打开公共频道。</small>
   ${hosted?'<div class="inviteRow"><span>分享同一个校园</span>'+btn('invite','复制联机链接','netBtn')+'</div>':''}
   <div class="playPrefs"><label><input id="npcToggle" type="checkbox" ${npcs?'checked':''}>校园学生 · 30 人</label><span>${journal.saved?'成就保存在当前浏览器':'浏览器未开放存储，仅本次有效'}</span></div>`)
  networkRow()
  $('#npcToggle').onchange=e=>{
   npcs=e.target.checked
   if(!npcs)mates.clear()
   try{storage?.setItem('my-campus.npc',npcs?'on':'off')}catch{}
   request()
  }
 }
 function album(){
  dialog('stamps','成就手册　'+journal.earned.size+' / '+stamps.length,
   '<div class="stampList">'+stamps.map(([id,name,desc,glyph])=>'<div class="'+(journal.earned.has(id)?'inked':'')+'"><i>'+icon(glyph,23)+'</i><div><b>'+name+'</b><small>'+desc+'</small></div></div>').join('')+'</div>')
 }
 function clues(){
  dialog('letters','校园彩蛋　'+journal.found.size+' / 5',
   '<p>五架纸飞机落在校园里。到附近出发，走近金色纸飞机，按 G 或点击拾取。</p><div class="playLetters">'+letters.map(l=>{
    const got=journal.found.has(l.start)
    return '<div>'+icon(got?'MailOpen':'Send',22)+'<div><b>'+l.place+(got?' · '+l.name:'')+'</b><small>'+(got?l.text:l.hint)+'</small></div>'+btn('letter-'+l.start,got?'再访':'去附近')+'</div>'
   }).join('')+'</div>')
 }
 function close(){
  if(menu.open)menu.close()
  action.blur();showNext()
 }
 function start(kind){
  close()
  if(!active())begin(false,false)
  if(!active())return
  clearTimeout(toastTimer);showing=false;banner.hidden=true
  quitReading();clearInput()
  if(document.pointerLockElement)document.exitPointerLock()
  mode=kind;lastResult=null;near=null;trail.clear();action.hidden=true
  hud.dataset.activity=kind
  meal??=createLunch({scene,request})
  place(meal.start())
  $('#roamStart').disabled=true
  social.startMeal()
  request()
 }
 function stop(){
  $('#roamStart').disabled=false
  if(mode==='meal')meal.stop()
  mode='';report=null;near=null
  task.hidden=action.hidden=true
  delete hud.dataset.activity
  clearInput();request()
 }
 function finish(result){
  lastResult=mode
  awards=[]
  const best=result.success&&journal.finish(mode,result)
  const unlocked=awards.join('、')
  awards=null
  stop()
  const info=result.success?'用时 '+(result.elapsedMs/1000).toFixed(2)+' 秒。':result.invalid?'起点发生变化，请重新开始。':'时间到了，完成 '+result.progress+' / '+result.total+' 步。'
  dialog('round',titles[lastResult],`<div class="playResult">
    ${icon(result.success?'Trophy':'Timer',39)}<b>${result.success?'挑战成功':'再接再厉'}</b>
    <strong>${result.score} <small>分</small></strong><span>${best?'个人新纪录！ ':''}${info}</span>
    ${result.success?'<span id="mealStatus">正在保存…</span>':''}
    ${unlocked?'<span class="unlocked">解锁成就 · '+unlocked+'</span>':''}</div>
    <div class="playChoices">${btn('restart','再来一局','launch')}${btn('mealRank','干饭榜')}${btn('close','继续漫游')}</div>`)
  if(result.success){
   const status=$('#mealStatus')
   social.finishMeal(result.elapsedMs).then(text=>status.textContent=text)
  }
 }
 function act(){
  if(mode==='meal')meal.act()
  else if(near){
   const l=near;near=null;journal.take(l)
   toast('MailOpen',l.name,l.text)
  }
  action.blur();request()
 }
 function wave(){
  if(netReady&&peers.wave()){
   toast('Hand','你挥了挥手','附近的同学可以看到')
   if(net.count>=2)journal.unlock('hello')
  }
  $('#wave').blur()
 }
 function command(key){
  if(key==='home')home()
  else if(key==='close')close()
  else if(key==='restart'){const k=mode||lastResult;stop();start(k)}
  else if(key==='abandon'){stop();home()}
  else if(key==='letters')clues()
  else if(key==='stamps')album()
  else if(key==='meal')start(key)
  else if(key==='quiz'||key==='quizRank'||key==='mealRank')social.rank(key==='mealRank'?'meal':'quiz')
  else if(key==='how')dialog('how','和同学一起逛校园','<p>请在同一可信局域网使用。主机安装 Node.js 后，解压完整联机包，双击「启动校园联机.cmd」。如果是源码目录，先安装依赖，再启动服务。</p><pre>npm ci --omit=dev\nnpm run lan</pre><p>把终端显示的局域网网址发给同学，大家打开同一个网址，点击「校园玩法」里的「加入校园」。只分享游戏地址，不需要注册。</p><p>自动认领固定昵称，可发公共消息，按成绩参与前五名排名。进入漫游后按 H 挥手，退出漫游就会断开联机。单人纪录不上传。</p>')
  else if(key==='invite'){
   const link='https://url.asia/himianyangzhongxue'
   const b=menu.querySelector('[data-go="invite"]')
   navigator.clipboard?.writeText(link).then(()=>{b.textContent='已复制'}).catch(()=>prompt('复制校园链接',link))
   if(!navigator.clipboard)prompt('复制校园链接',link)
  }
  else if(key==='join'){
   if(pages){location.assign('/mianyang-campus/himianyangzhongxue/');return}
   close()
   if(!active())begin(false,false)
   if(active())peers.join()
  }else if(key==='leave'){peers.leave();networkRow()}
  else if(key.startsWith('letter-')){
   close()
   if(!active())begin(false,false)
   quitReading()
   const spawn=walkStarts.find(s=>s.id===key.slice(7))
   if(active()&&spawn)place(spawn)
  }
 }
 menu.onclick=e=>{
  const button=e.target.closest('button[data-go]')
  if(button)command(button.dataset.go)
  else if(e.target===menu){
   const r=menu.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
 }
 menu.oncancel=e=>{e.preventDefault();close()}
 $('#playDoor').onclick=home;$('#playGames').onclick=home
 $('#who').onclick=home;$('#wave').onclick=wave;action.onclick=act
 function updateTask(v){
  if(v.done){finish(v);return}
  task.hidden=false
  safeText(taskTitle,v.title)
  safeText(taskClock,clock(v.seconds))
  taskClock.classList.toggle('ending',v.seconds<11)
  safeText(taskScore,v.score+' 分')
  safeText(detail,v.detail)
  progress.style.width=v.progress/v.total*100+'%'
  action.hidden=!v.canAct
  if(v.canAct)safeText(action,'G · '+v.action)
 }
 function frame(camera,eye,now,floor){
  journal.unlock('first')
  if(eye.flip>0)journal.unlock('flip')
  if(!journal.earned.has('speaker'))for(const [id,s] of Object.entries(speakerStarts)){
   if(Math.abs(eye.feet-s.y)<.18&&(eye.x-X(s.u))**2+(eye.z-Z(s.v))**2<1.17)journal.podium(id)
  }
  eye.meal=mode==='meal'
  const visiblePeers=peers.update(camera,eye,now)
  if(npcs)mates.update(camera,eye,now,visiblePeers,floor)
  if(mode==='meal'){
   report=meal.update(camera,eye,now,floor)
   social.checkpoint(eye,now)
   updateTask(report);request()
  }else{
   near=isReading()?null:trail.nearby(eye,now)
   if(isReading())trail.clear()
   action.hidden=!near
   if(near)safeText(action,'G · 拾起纸飞机')
  }
 }
 return {
  frame,home,act,wave,join:()=>command('join'),modal:()=>menu.open,mode:()=>mode,
  waveProgress:now=>peers.waveProgress(now),
  chat:social.chat,answerStudy:social.answerStudy,
  leave(){queue.length=0;stop();close();mates.clear();trail.clear();peers.leave();strip.hidden=true;clearTimeout(toastTimer);showing=false;banner.hidden=true},
  restart(){if(mode)command('restart')}
 }
}
