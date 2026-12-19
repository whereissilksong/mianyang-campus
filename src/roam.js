import {WALK_SPEED,RUN_SPEED} from './walk-speeds.js'
import {books} from './exercises.js'
import {walkStarts} from './walk-starts.js'
import {X,Z,rad,unit} from './places.js'
import {$,icon} from './ui.js'
import guide from '../assets/guide.jpg'

const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const keys=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space','KeyR','KeyF','KeyV','KeyE','KeyQ','KeyN','Digit1','Digit2','Digit3','Digit4','Numpad1','Numpad2','Numpad3','Numpad4']
const hints=[['WASD','移动'],['Shift','疾走'],['Space','跳跃'],['R','复位']]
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
   <label>切换起点<select id="roamStart" aria-label="切换漫游起点">${walkStarts.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')}</select></label>
   <button id="roamReset" aria-label="回到起点" title="回到起点 (R)">${icon('RotateCcw',17)}</button>
  </div>
  <button class="glass" id="roamExit" title="退出自由行走 (F)">${icon('X',17)}退出漫游<kbd>F</kbd></button>
  <div class="roamModes glass">
   <button id="roamView" title="切换视角 (V)">${icon('Eye',17)}<span>第一人称</span><kbd>V</kbd></button>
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
 let active=false,world,p,start,head,yaw,pitch,last=0,jump=false
 let third=false,reading=false,reset=true,phase=0,opened=0,book=0,returnLock=false
 const pages=books.map(()=>0),answers=books.map(()=>[])
 const bar=$('#studyBar'),viewBtn=$('#roamView'),studyBtn=$('#roamStudy')
 const heightLabel=$('#roamHeight'),stateLabel=$('#roamState')
 let lastMap=-Infinity,lastX,lastZ,lastYaw
 let pointer=null,stickId=null,stickX=0,stickZ=0,run=false,locked=false,mouseFailed=false
 const touch=()=>matchMedia('(pointer:coarse)').matches
 function updateMap(now=performance.now(),force=true){
  if(!active||!p)return
  const height=p.y.toFixed(1)+' m'
  const state=!p.grounded?(p.vy>0?'跳跃':'下落'):run||held.has('ShiftLeft')||held.has('ShiftRight')?'疾走':'步行'
  if(heightLabel.textContent!==height)heightLabel.textContent=height
  if(stateLabel.textContent!==state)stateLabel.textContent=state
  if(!force&&now-lastMap<66||lastX===p.x&&lastZ===p.z&&lastYaw===yaw)return
  lastMap=now;lastX=p.x;lastZ=p.z;lastYaw=yaw
  const u=p.x/unit+432,v=p.z/unit+1025
  ctx.fillStyle='#d7e9ce';ctx.fillRect(0,0,288,260)
  if(map.naturalWidth)ctx.drawImage(map,144-u,130-v,864,2050)
  ctx.save()
  ctx.translate(144,130);ctx.rotate(-yaw*rad)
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
 }
 function nextBook(){book=(book+1)%books.length;modes()}
 function nextPage(){pages[book]=(pages[book]+1)%books[book].questions.length;modes()}
 viewBtn.onclick=changeView;studyBtn.onclick=toggleStudy
 $('#studyNext').onclick=nextPage;$('#studyBook').onclick=nextBook
 function clearInput(){
  jump=false;held.clear();last=0;pointer=null;stickId=null;stickX=stickZ=0;run=false
  knob.style.transform='';$('#roamRun').classList.remove('on')
 }
 function relocate(s){
  const feet=world.spawn(X(s.u),Z(s.v),s.y)
  if(!feet)return false
  clearInput();p=feet;start=s;head=p.y;yaw=s.yaw;pitch=s.pitch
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
  const d=(sprint?RUN_SPEED:WALK_SPEED)*dt/Math.max(1,Math.hypot(r,f))
  const was=p.grounded,x=p.x,z=p.z
  world.step(p,(r*c-f*s)*d,(-f*c-r*s)*d,dt,jump)
  jump=false
  // Soften the camera's vertical step without floating the collision body.
  head=was&&p.grounded?p.y+clamp((head-p.y)*Math.exp(-17*dt),-.19,.19):p.y
  if(!Number.isFinite(head)||p.y< -4)relocate(start)
  const speed=dt?Math.min(6,Math.hypot(p.x-x,p.z-z)/dt*3/WALK_SPEED):0
  if(p.grounded)phase=(phase+speed*dt*(sprint?2.4:3.6))%(2*Math.PI)
  const moving=!!(f||r||!p.grounded||Math.abs(head-p.y)>.001)
  updateMap(now,reset||!moving)
  if(moving)model.request()
  else last=0
  const page=pages[book]
  const eye={x:p.x,y:head+1.64,z:p.z,feet:p.y,yaw,pitch,third:third&&!reading,phase,speed,
   dt,moving,reset,grounded:p.grounded,vy:p.vy,strafe:r,forward:f,
   study:reading?{opened,book,page,pick:answers[book][page],phase,speed}:null}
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
  if(!active||reading||touch()||document.pointerLockElement)return
  const failed=()=>{mouseFailed=true;describeMouse()}
  if(!canvas.requestPointerLock){failed();return}
  try{canvas.requestPointerLock()?.catch(failed)}catch{failed()}
 }
 function begin(){
  if(active)return
  const place=prepare()
  active=true;mouseFailed=false
  document.activeElement?.blur()
  document.body.classList.add('roaming');hud.hidden=false
  third=false;reading=false;returnLock=false;modes()
  world=model.startFree(place.leaves,animate)
  if(!relocate(nearestStart(place.target))&&!relocate(walkStarts[0])){exit();return}
  describeMouse();lock()
 }
 function exit(){
  if(!active)return
  active=false;clearInput();reading=false;bar.hidden=true;hud.classList.remove('reading')
  if(document.pointerLockElement===canvas)document.exitPointerLock()
  locked=false;hud.hidden=true;document.body.classList.remove('roaming')
  model.endFree()
  finish()
 }
 function key(e){
  const down=e.type==='keydown'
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
    if(reading)toggleStudy()
    else if(locked)document.exitPointerLock()
    else exit()
   }
   return
  }
  if(!keys.includes(e.code))return
  e.preventDefault()
  if(down&&e.repeat)return
  if(down&&e.code==='KeyF'){exit();return}
  if(down&&e.code==='KeyV'){changeView();return}
  if(down&&e.code==='KeyE'){toggleStudy();return}
  if(reading&&down){
   if(e.code==='KeyQ'){nextBook();return}
   if(e.code==='KeyN'){nextPage();return}
   if(/^(Digit|Numpad)[1-4]$/.test(e.code)){chooseAnswer(+e.code.at(-1)-1);return}
  }
  if(down&&e.code==='KeyR'){relocate(start);return}
  if(down&&e.code==='Space'&&p.grounded)jump=true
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
  if(locked&&reading){document.exitPointerLock();return}
  if(!locked&&!reading){clearInput();wake()}
  describeMouse()
 })
 document.addEventListener('mousemove',e=>{
  if(active&&locked)look(e.movementX,e.movementY)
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
 $('#roamJump').onpointerdown=()=>{if(p.grounded)jump=true;wake()}
 $('#roamRun').onclick=()=>{run=!run;$('#roamRun').classList.toggle('on',run);wake()}
 $('#roamExit').onclick=exit
 $('#roamReset').onclick=()=>{relocate(start);$('#roamReset').blur()}
 select.onchange=()=>relocate(walkStarts.find(s=>s.id===select.value))
 window.addEventListener('hashchange',exit)
 return {begin,exit}
}
