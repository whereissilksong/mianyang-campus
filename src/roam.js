import {domePoint} from './observatory-sky.js'
import {createSkyAtlas} from './sky-atlas.js'
import {createCampusPlay} from './campus-play.js'
import {WALK_SPEED,RUN_SPEED} from './walk-speeds.js'
import {books} from './exercises.js'
import {speakerStarts} from './rostrum.js'
import {walkStarts} from './walk-starts.js'
import {roomKind,roomIds,artRooms} from './interiors.js'
import {X,Z,rad,unit,byId} from './places.js'
import {$,icon} from './ui.js'
import {locate,roomPreset,entrancePreset,drawWing,cardAt} from './school-floors.js'
import guide from '../assets/guide.jpg'

const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const keys=['KeyT','KeyM','KeyG','KeyH','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space','KeyR','KeyC','KeyF','KeyV','KeyE','KeyQ','KeyN','Digit1','Digit2','Digit3','Digit4','Numpad1','Numpad2','Numpad3','Numpad4']
const hints=[['WASD','移动'],['Shift','疾走'],['Space','跳跃 · 再按后空翻'],['R','复位']]
// On the actual dining room floor. Keep outdoor spawns separate from room presets.
const dining={id:'room-ship',u:385.104,v:1427.719,y:6.196,yaw:77,pitch:-6}
function nearestStart(place){
 if(!place)return walkStarts[0]
 const exact=walkStarts.find(s=>s.id===place.id)
 if(exact)return exact
 const distance=s=>s.id==='garage'?Infinity:Math.hypot(s.u-place.u,s.v-place.v)
 return walkStarts.reduce((a,b)=>distance(a)<distance(b)?a:b)
}

export function installRoam(model,prepare,finish){
 const canvas=$('#scene'),hud=document.createElement('section')
 hud.id='roamHud';hud.hidden=true
 hud.innerHTML=`
  <div class="roamPick glass">
   <span class="roamMark">${icon('Footprints',19)}</span>
   <label>切换起点<select id="roamStart" aria-label="切换漫游起点">${walkStarts.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')}<optgroup label="看台演讲位"><option value="speaker-stand1">第一运动场 · 主席台</option><option value="speaker-stand2">第二运动场 · 主席台</option></optgroup><optgroup label="从楼下进入"><option value="entry-art">六艺苑 · 入口</option>${roomIds.map(id=>'<option value="entry-'+id+'">'+byId[id].name+' · 入口</option>').join('')}</optgroup><optgroup label="楼内起点"><option value="room-ship">远航楼 · 一层食堂</option>${roomIds.map(id=>id==='xiang'?'<option value="room-xiang">远翔楼 · 左翼高三教室</option><option value="room-xiang-right">远翔楼 · 右翼高三教室</option>':'<option value="room-'+id+'">'+byId[id].name+' · 二层'+roomKind(id)+'</option>').join('')}</optgroup><optgroup label="六艺苑">${Object.entries(artRooms).map(([key,name],i)=>'<option value="room-'+key+'">'+[1,1,2,2,3,4,4][i]+'F · '+name+'</option>').join('')}</optgroup></select></label>
   <button id="roamReset" aria-label="回到起点" title="回到起点 (R)">${icon('RotateCcw',17)}</button>
  </div>
  <button class="glass" id="roamExit" title="退出自由行走 (F)">${icon('X',17)}退出漫游<kbd>F</kbd></button>
  <div class="roamModes glass">
   <button id="playGames" title="校园玩法 (M)">${icon('Gamepad2',19)}<span>玩法</span><kbd>M</kbd></button>
   <button id="roamView"  title="切换视角 (V)">${icon('Eye',17)}<span>第一人称</span><kbd>V</kbd></button>
   <button id="roamStudy" title="拿出或收起练习册 (E)">${icon('BookOpen',17)}<span>做题</span><kbd>E</kbd></button>
  </div>
  <div id="studyBar" class="glass" hidden>
   <button id="studyBook" title="切换资料 (Q)">${icon('BookOpen',18)}换本<kbd>Q</kbd></button>
   <span id="studyPrompt" aria-live="polite"></span>
   <button id="studyNext" title="下一题 (N)">下一题<kbd>N</kbd>${icon('ChevronRight',15)}</button>
  </div>
  <div class="roamMap glass">
   <canvas width="288" height="260" id="roamPlan" aria-label="当前地点和朝向"></canvas>
   <div>${icon('Mountain',14)}<span id="roamHeight"></span><b id="roamState"></b></div>
  </div>
  <div id="domeBar" hidden>
   <button id="switchSky" title="切换昼夜"></button><button id="useScope" hidden><kbd>T</kbd>望远镜观星</button>
   <span id="scopeHint">走近望远镜的目镜</span>
  </div>
  <button id="showerCard" class="glass" hidden><kbd>C</kbd><span></span></button>
  <div class="roamDot"></div>
  <div class="roamHelp glass">
   ${hints.map(([code,t])=>'<span><kbd>'+code+'</kbd>'+t+'</span>').join('')}
   <span>${icon('Mouse',16)}<em id="roamMouse"></em></span>
   <span id="roamEsc"></span>
  </div>
  <div id="roamStick"><span></span></div>
  <div class="roamTouch"><button id="roamRun">疾走</button><button id="roamJump">跳跃</button></div>`
 document.body.append(hud)
 const select=$('#roamStart'),plan=$('#roamPlan'),ctx=plan.getContext('2d')
 const stick=$('#roamStick'),knob=stick.firstElementChild
 const map=new Image()
 const held=new Set()
 let active=false,world,p,start,head,yaw,bodyYaw,pitch,last=0,jump=0
 let indoor,reader,flow,inTower=false
 const atlas=createSkyAtlas(()=>{clearInput();wake()})
 const domeBar=$('#domeBar'),useScope=$('#useScope'),switchSky=$('#switchSky'),scopeHint=$('#scopeHint')
 const dark=()=>document.body.classList.contains('dark')
 function showScope(){
  const q=domePoint(p)
  inTower=q.y>=-22&&q.y<=6&&Math.abs(q.x)<4.85&&Math.abs(q.z)<9.4
  domeBar.hidden=reading||!!play.mode()||Math.abs(q.y)>.24||!p.grounded||q.x*q.x+q.z*q.z>21.5
  if(domeBar.hidden)return
  const night=dark(),near=Math.hypot(q.x,q.z-1.05)<1.85&&q.z>.18
  if(switchSky.dataset.night!==String(night)){
   switchSky.dataset.night=night
   switchSky.innerHTML=icon(night?'Sun':'Moon',17)+(night?'返回白天':'切换夜晚 <kbd>T</kbd>')
  }
  useScope.hidden=!near||!night
  scopeHint.hidden=!useScope.hidden
  const tip=near?'夜间可观星':'走近望远镜的目镜'
  if(scopeHint.textContent!==tip)scopeHint.textContent=tip
 }
 switchSky.onclick=()=>{$('#night').click();switchSky.blur();showScope();wake()}
 function observe(){
  if(domeBar.hidden||play.modal()||atlas.active)return
  if(!dark()){switchSky.click();return}
  if(useScope.hidden)return
  clearInput()
  if(document.pointerLockElement)document.exitPointerLock()
  atlas.open()
 }
 useScope.onclick=observe
 const card=$('#showerCard')
 let third=false,reading=false,reset=true,phase=0,opened=0,book=0,returnLock=false
 const pages=books.map(()=>0),answers=books.map(()=>[])
 const bar=$('#studyBar'),viewBtn=$('#roamView'),studyBtn=$('#roamStudy')
 const heightLabel=$('#roamHeight'),stateLabel=$('#roamState')
 let lastMap=-Infinity,lastX,lastZ,lastYaw
 let pointer=null,stickId=null,stickX=0,stickZ=0,run=false,locked=false,mouseFailed=false
 const touch=()=>matchMedia('(pointer:coarse)').matches
 function updateMap(now=performance.now(),force=true){
  if(!active||!p)return
  indoor=locate(p)
  showScope()
  reader=cardAt(indoor,p)
  if(flow&&now>flow.end)flow=null
  card.hidden=!reader
  if(reader){
   const message=reader===flow?.room?'再次刷卡 · 停水':'刷卡淋浴'
   if(card.lastElementChild.textContent!==message)card.lastElementChild.textContent=message
  }
  const height=(indoor?(indoor.j+1)+'F · ':'')+p.y.toFixed(1)+' m'
  const state=!p.grounded?(p.jumps===2&&p.flip<1?'后空翻':p.vy>0?'跳跃':'下落'):run||held.has('ShiftLeft')||held.has('ShiftRight')?'疾走':'步行'
  if(heightLabel.textContent!==height)heightLabel.textContent=height
  if(stateLabel.textContent!==state){
   stateLabel.textContent=state
   $('#roamJump').textContent=p.jumps===1?'后空翻':'跳跃'
   hud.dataset.jump=String(p.jumps)
  }
  if(!force&&now-lastMap<66||lastX===p.x&&lastZ===p.z&&lastYaw===yaw)return
  lastMap=now;lastX=p.x;lastZ=p.z;lastYaw=yaw
  const u=p.x/unit+432,v=p.z/unit+1025
  let marker=[144,130]
  if(indoor)marker=drawWing(ctx,indoor)
  else{
   ctx.fillStyle='#d7e9ce';ctx.fillRect(0,0,288,260)
   if(map.naturalWidth)ctx.drawImage(map,144-u,130-v,864,2050)
  }
  ctx.save()
  ctx.translate(...marker);ctx.rotate(-yaw*rad-(indoor?.wing.angle||0))
  if(indoor)ctx.scale(.65,.65)
  ctx.fillStyle='#1362ef44';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,85,-2.26,-.88);ctx.fill()
  ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(15,15);ctx.lineTo(0,9);ctx.lineTo(-15,15);ctx.closePath()
  ctx.fillStyle='#145cde';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.stroke();ctx.fill()
  ctx.restore()
 }
 map.onload=()=>{lastX=undefined;updateMap()};map.src=guide
 function modes(){
  const following=third&&!reading
  hud.dataset.view=following?'third':'first'
  viewBtn.querySelector('span').textContent=following?'第三人称':'第一人称'
  viewBtn.setAttribute('aria-pressed',String(following))
  studyBtn.querySelector('span').textContent=reading?'收起':'做题'
  studyBtn.setAttribute('aria-pressed',String(reading))
  hud.classList.toggle('reading',reading)
  bar.hidden=!reading
  if(reading){
   const b=books[book],page=pages[book],pick=answers[book][page]
   bar.dataset.book=book;bar.dataset.page=page;bar.dataset.answer='ABCD'[pick]||''
   const prompt=$('#studyPrompt')
   const [question,choices,answer,reason]=b.questions[page]
   prompt.setAttribute('aria-label',b.title+' '+question+' '+choices.map((v,k)=>'ABCD'[k]+' '+v).join('，')+
    (pick==null?'，数字键 1 至 4 作答':'，正确选项 '+'ABCD'[answer]+'。'+reason))
   prompt.textContent=pick==null?(touch()?'轻触选项作答':'点击选项或按 1 – 4 作答'):(pick===b.questions[page][2]?'回答正确':'再想一想')+'  ·  '+(page+1)+' / '+b.questions.length
   prompt.title=b.title+' · '+b.tag
  }
  model.request()
 }
 const play=model.attachPlay((scene,request)=>createCampusPlay({
  scene,request,hud,active:()=>active,begin,clearInput,isReading:()=>reading,
  quitReading(){reading=false;returnLock=false;third=false;modes()},
  place:relocate
 }))
 function changeView(){
  if(reading){third=true;toggleStudy()}
  else{third=!third;modes()}
  viewBtn.blur()
 }
 function toggleStudy(){
  reading=!reading
  if(reading){
   opened=performance.now()
   returnLock=locked||document.pointerLockElement===canvas
   if(returnLock)document.exitPointerLock()
  }else if(returnLock)lock()
  studyBtn.blur();modes()
 }
 function chooseAnswer(i){
  if(!reading||i<0||i>3)return
  answers[book][pages[book]]=i;modes()
  play.answerStudy(book,pages[book],i,p)
 }
 function nextBook(){book=(book+1)%books.length;modes()}
 function nextPage(){pages[book]=(pages[book]+1)%books[book].questions.length;modes()}
 viewBtn.onclick=changeView;studyBtn.onclick=toggleStudy
 $('#studyNext').onclick=nextPage;$('#studyBook').onclick=nextBook
 function clearInput(){
  jump=0;held.clear();last=0;pointer=null;stickId=null;stickX=stickZ=0;run=false
  knob.style.transform='';$('#roamRun').classList.remove('on')
 }
 function enterRoom(id){
  if(id==='ship')relocate(dining)
  else if(id==='xiang-right')relocate(roomPreset('xiang','right'))
  else if(roomKind(id)||artRooms[id])relocate(roomPreset(id))
 }
 function swipe(){
  if(!reader||reading)return
  flow=reader===flow?.room?null:{room:reader,end:performance.now()+18000}
  card.blur();wake()
 }
 card.onclick=swipe
 function restart(){if(play.mode())play.restart();else relocate(start)}
 function relocate(s){
  flow=null
  lastX=undefined
  const feet=world.spawn(X(s.u),Z(s.v),s.y)
  if(!feet)return false
  clearInput();p=feet;start=s;head=p.y;bodyYaw=yaw=s.yaw;pitch=s.pitch
  select.value=s.id;select.blur();reset=true;phase=0;updateMap();model.request()
  return true
 }
 function animate(now){
  const dt=last?Math.min(.12,Math.max(0,(now-last)/1000)):0
  last=now
  const a=yaw*rad,c=Math.cos(a),s=Math.sin(a)
  const f=Number(held.has('KeyW'))-Number(held.has('KeyS'))+stickZ
  const r=Number(held.has('KeyD'))-Number(held.has('KeyA'))+stickX
  const sprint=run||held.has('ShiftLeft')||held.has('ShiftRight')
  const d=(indoor||inTower?(sprint?5.7:2.85):sprint?RUN_SPEED:WALK_SPEED)*dt/Math.max(1,Math.hypot(r,f))
  const was=p.grounded,x=p.x,z=p.z
  world.step(p,(r*c-f*s)*d,(-f*c-r*s)*d,dt,jump>0)
  if(jump)jump--
  // Soften the camera's vertical step without floating the collision body.
  head=was&&p.grounded?p.y+clamp((head-p.y)*Math.exp(-17*dt),-.19,.19):p.y
  if(!Number.isFinite(head)||p.y< -4)restart()
  const speed=dt?Math.min(6,Math.hypot(p.x-x,p.z-z)/dt*3/WALK_SPEED):0
  // The camera orbits independently. Facing follows actual horizontal travel,
  // including diagonal motion and sliding along walls, never an idle mouse.
  if(!third)bodyYaw=yaw
  else if(speed>.04&&(f||r)){
   const target=Math.atan2(x-p.x,z-p.z)/rad
   const delta=((target-bodyYaw)%360+540)%360-180
   bodyYaw=(bodyYaw+delta*(1-Math.exp(-23*dt)))%360
  }
  if(p.grounded)phase=(phase+speed*dt*(sprint?2.4:3.6))%(2*Math.PI)
  const moving=!!(f||r||!p.grounded||Math.abs(head-p.y)>.001)
  updateMap(now,reset||!moving)
  // On a direct room URL, the first frame can still be retiring the
  // overview's instanced geometry. Refresh once even if the user stays still.
  if(moving||flow||reset)model.request()
  else last=0
  const page=pages[book]
  const eye={flow,x:p.x,y:head+1.64,z:p.z,feet:p.y,yaw,pitch,bodyYaw,bodyPitch:third?0:pitch,third:third&&!reading,phase,speed,
   dt,moving,sprint,reset,grounded:p.grounded,vy:p.vy,flip:p.flip,strafe:third?0:r,forward:third?Math.hypot(r,f):f,
   study:(reading?{opened,book,page,pick:answers[book][page],phase,speed}:null)}
  reset=false
  return eye
 }
 function wake(){
  if(!active)return
  if(!last)last=performance.now()
  model.request()
 }
 function look(dx,dy){
  yaw=(yaw-dx*.145)%360
  pitch=clamp(pitch-dy*.145,-85,85)
  model.request()
 }
 function describeMouse(){
  $('#roamMouse').textContent=locked?'鼠标环视':mouseFailed?'拖动环视':'点击锁定鼠标 · 拖动环视'
  $('#roamEsc').innerHTML='<kbd>Esc</kbd>'+(locked?'释放鼠标':'退出')
 }
 function lock(){
  if(!active||reading||play.modal()||atlas.active||touch()||document.pointerLockElement)return
  const failed=()=>{mouseFailed=true;describeMouse()}
  if(!canvas.requestPointerLock){failed();return}
  try{canvas.requestPointerLock()?.catch(failed)}catch{failed()}
 }
 function begin(interior=false,autoLock=true){
  if(active)return
  const place=prepare()
  active=true;mouseFailed=false
  document.activeElement?.blur()
  document.body.classList.add('roaming');hud.hidden=false
  third=false;reading=false;returnLock=false;modes()
  world=model.startFree(place.leaves,animate)
  if(!relocate(nearestStart(place.target))&&!relocate(walkStarts[0])){exit();return}
  if((interior==='speech'||!interior)&&speakerStarts[place.target?.id])relocate(speakerStarts[place.target.id])
  if(['tower','dome','stargaze'].includes(interior)){
   if(interior==='stargaze'&&!dark())$('#night').click()
   relocate(walkStarts.find(s=>s.id===(interior==='tower'?'tower':'dome')))
  }
  if(interior==='right'&&place.target?.id==='xiang')enterRoom('xiang-right')
  if(interior===true)enterRoom(place.target?.id)
  if(typeof interior==='string'&&Object.hasOwn(artRooms,interior))enterRoom(interior)
  if(interior==='entry')relocate(entrancePreset(place.target.id))
  describeMouse();if(autoLock)lock()
 }
 function exit(){
  if(!active)return
  if(atlas.active)atlas.close()
  indoor=reader=flow=lastX=undefined;card.hidden=domeBar.hidden=true
  active=false;clearInput();reading=false;bar.hidden=true;hud.classList.remove('reading')
  if(document.pointerLockElement===canvas)document.exitPointerLock()
  locked=false;hud.hidden=true;document.body.classList.remove('roaming')
  play.leave();model.endFree()
  finish()
 }
 function key(e){
  const down=e.type==='keydown'
  if(play.modal()||atlas.active)return
  if(down&&e.code==='KeyM'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!$('#popup').open&&
   (active||!e.target.closest?.('input,select,textarea,dialog,[contenteditable]'))){
   e.preventDefault();e.stopPropagation();play.home();return
  }
  if(!active){
   if(down&&e.code==='KeyF'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&
    !e.target.closest?.('input,select,textarea,dialog,[contenteditable]')&&!$('#popup').open){
    e.preventDefault();begin()
   }
   return
  }
  if(down&&(e.ctrlKey||e.altKey||e.metaKey))return
  e.stopPropagation()
  if(e.target===select&&e.code!=='Escape'&&!keys.includes(e.code))return
  if(e.code==='Escape'){
   if(down&&!e.repeat){
    if(locked)document.exitPointerLock()
    else if(play.mode())play.home()
    else if(reading)toggleStudy()
    else exit()
   }
   return
  }
  if(down&&e.code==='Enter'&&!e.repeat&&play.chat()){
   e.preventDefault();return
  }
  if(!keys.includes(e.code))return
  e.preventDefault()
  if(down&&e.repeat)return
  if(down&&e.code==='KeyF'){exit();return}
  if(down&&e.code==='KeyT'){observe();return}
  if(down&&e.code==='KeyH'){play.wave();return}
  if(down&&e.code==='KeyG'&&!reading){play.act();return}
  if(play.mode()&&e.code==='KeyE')return
  if(down&&e.code==='KeyV'){changeView();return}
  if(down&&e.code==='KeyE'){toggleStudy();return}
  if(reading&&down){
   if(e.code==='KeyQ'){nextBook();return}
   if(e.code==='KeyN'){nextPage();return}
   if(/^(Digit|Numpad)[1-4]$/.test(e.code)){chooseAnswer(+e.code.at(-1)-1);return}
  }
  if(down&&e.code==='KeyC'&&!reading){swipe();return}
  if(down&&e.code==='KeyR'){restart();return}
  if(down&&e.code==='Space'&&!held.has('Space'))queueJump()
  if(down)held.add(e.code);else held.delete(e.code)
  wake()
 }
 window.addEventListener('keydown',key,true)
 window.addEventListener('keyup',key,true)
 window.addEventListener('blur',()=>{if(active){clearInput();wake()}})
 document.addEventListener('visibilitychange',()=>{if(active){clearInput();wake()}})
 document.addEventListener('pointerlockchange',()=>{
  locked=document.pointerLockElement===canvas
  if(!active){if(locked)document.exitPointerLock();return}
  if(locked&&(reading||atlas.active)){document.exitPointerLock();return}
  if(!locked&&!reading){clearInput();wake()}
  describeMouse()
 })
 document.addEventListener('mousemove',e=>{
  if(active&&locked&&!atlas.active)look(e.movementX,e.movementY)
 })
 canvas.addEventListener('pointerdown',e=>{
  if(!active||locked||pointer)return
  canvas.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0}
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active||locked||pointer?.id!==e.pointerId)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  pointer.x=e.clientX;pointer.y=e.clientY;pointer.dist+=Math.abs(dx)+Math.abs(dy)
  look(dx,dy)
 })
 canvas.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return
  if(pointer.dist<6){
   if(reading)chooseAnswer(model.studyHit(e.clientX/canvas.clientWidth,e.clientY/canvas.clientHeight))
   else if(e.pointerType==='mouse')lock()
  }
  pointer=null
 })
 canvas.addEventListener('pointercancel',()=>{pointer=null})
 function steer(e){
  if(e.pointerId!==stickId)return
  const box=stick.getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dz=box.top+box.height/2-e.clientY
  const denom=Math.max(34,Math.hypot(dx,dz))
  stickX=dx/denom;stickZ=dz/denom
  knob.style.transform='translate('+stickX*32+'px,'+-stickZ*32+'px)'
  wake()
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;steer(e)}
 stick.onpointermove=steer
 stick.onlostpointercapture=()=>{stickX=stickZ=0;stickId=null;knob.style.transform='';wake()}
 function queueJump(){
  if(p.grounded||p.jumps===1)jump=Math.min(2-p.jumps,jump+1)
  wake()
 }
 $('#roamJump').onpointerdown=queueJump
 $('#roamRun').onclick=()=>{run=!run;$('#roamRun').classList.toggle('on',run);wake()}
 $('#roamExit').onclick=exit
 $('#roamReset').onclick=()=>{restart();$('#roamReset').blur()}
 select.onchange=()=>{
  if(play.mode())return
  const value=select.value
  if(value.startsWith('room-'))enterRoom(value.slice(5))
  else if(value.startsWith('speaker-'))relocate(speakerStarts[value.slice(8)])
  else if(value.startsWith('entry-'))relocate(entrancePreset(value.slice(6)))
  else relocate(walkStarts.find(s=>s.id===value))
 }
 window.addEventListener('hashchange',exit)
 return {begin,exit,join:play.join}
}
