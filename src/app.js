import {hosted,publicPath} from './public-room.js'
import badgeImage from '../assets/crest.png'
import {loadSchoolSeal} from './rostrum.js'
import {roomKind,artRooms} from './interiors.js'
import {installRoam} from './roam.js'
import {gymDrive} from './gym-drive.js'
import {passageWalk} from './qixin-walk.js'
import {APRON,GARAGE_FLOOR} from './sports-levels.js'
import {photos,angles} from './viewpoints.js'
import {section} from './deck.js'
import {layout,$,$$,icon,btn} from './ui.js'
import {createScene,views} from './scene.js'
import {places,byId,categories,references,priority} from './places.js'
import {elevation,RISE,BASE,approach,stairGrade,stairLink,slopeWalk} from './hill.js'
import {simulate,parseSnapshot,exampleText} from './telemetry.js'
import {guidePoints,guideNames,otherNames,guideHotspots,makeLeader,ordinaryGuide,fullGuide} from './guide-labels.js'
import guide from '../assets/guide.jpg'
layout()
const panorama='https://www.720yun.com/t/5y77eenzogh233wjhw?pano_id=W4LLgcZGQut5S3kh'
const side=$('#side'),floating=$('#floating'),popup=$('#popup'),walk=$('#walk')
const state={tab:'home',view:'overview',selected:null,atlas:false,night:false,labels:true,leaves:true,back:true,filter:'all',hour:14,data:simulate(14)}
const tag=(str,extra='')=>'<span class="tag '+extra+'">'+str+'</span>'
const heading=(name,back=false)=>'<div class="heading">'+(back?btn('previous','ArrowLeft','返回'):'')+'<h2>'+name+'</h2>'+btn('close','X','关闭')+'</div>'
const badge=p=>'<i class="badge" style="--color:'+categories[p.type][1]+'">'+icon(categories[p.type][2])+'</i>'
const row=(p,detail='',value='')=>'<button data-place="'+p.id+'" class="row '+(state.selected===p?'selected':'')+'">'+badge(p)+'<div>'+p.name+'<small>'+(detail||p.zone+' · '+categories[p.type][0])+'</small></div>'+(value?'<strong>'+value+'</strong>':icon('ChevronRight',16))+'</button>'
const link=(href,name)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+name+icon('ArrowUpRight',16)+'</a>'
let notifyTimer,model,tourTimer,route,progress=0,playing=false
let cut=false,firstPerson=false
function showUnderground(on){
 cut=on;section(on);model.request();$('#garage').classList.toggle('engaged',on);$('#garage').lastChild.textContent=on?'返回地面':'地下车库'
}
const pins={}
const ranks=['track1','xiang','fountain','track2','ship','ming','gate','staff','steps','yuanzhi','gym','pavilion']
function toast(t){
 clearTimeout(notifyTimer);$('#toast').textContent=t;$('#toast').classList.add('visible')
 notifyTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2600)
}
function clock(){
 const date=new Date()
 $('#time').innerHTML=date.toLocaleTimeString('zh-CN',{hour12:false})+'<small>'+date.toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'}).replaceAll('/','.')+'</small>'
}
clock();setInterval(clock,1000)
const leads=document.createElementNS('http://www.w3.org/2000/svg','svg')
leads.id='leads';leads.setAttribute('aria-hidden','true');$('#markers').appendChild(leads)
const atlasIds=guidePoints.map(([id])=>id)
$('#atlasBar span').textContent=atlasIds.length+' 处'
for(const p of places){
 const button=document.createElement('button'),color=categories[p.type][1]
 button.className='pin';button.style.setProperty('--color',color)
 button.dataset.place=p.id;button.hidden=true
 $('#markers').appendChild(button)
 pins[p.id]={id:p.id,button,wire:makeLeader(leads,color)}
}
let measure=true
function refreshPins(){
 for(const p of places){
  const b=pins[p.id].button,r=state.tab==='monitor'&&state.data.readings.find(r=>r.id===p.id)
  const name=state.atlas?(guideNames[p.id]||p.name):p.id==='fountain'&&state.view==='overview'?'风华苑':p.name
  const glyph=['steps','shortcut','fieldstairs','passage'].includes(p.id)?'Footprints':['slope','gymroad'].includes(p.id)?'Route':categories[p.type][2]
  b.innerHTML='<i>'+icon(glyph,15)+'</i>'+name+(r?'<strong>'+r.kw+' kW</strong>':'')
  b.classList.toggle('active',state.selected===p)
 }
 measure=true;model?.request()
}
const primary=[...new Set([...ranks,'yiqing','yiyuan','yixin','canteen','dorm1','dorm2','dorm3','dorm4',...atlasIds,...priority])].filter(k=>k!=='northres')
const upperNames=new Set(['yiqing','yiyuan','yixin','zhonghua','zhuoli','shijie','canteen','xiang','track2'])
const upperOrder=[...new Set([...upperNames,...primary])]
function pinsOnScreen(pose,project,W,H,isFlat){
 $('#dial').style.transform='rotate('+-pose.yaw+'deg)'
 $('#flat').textContent=isFlat?'3D':'2D'
 const mobile=W<=650,monitor=state.tab==='monitor'
 const order=state.atlas?atlasIds:cut?['garage','gate']:monitor?state.data.readings.slice().sort((a,b)=>b.kw-a.kw).map(r=>r.id):state.view==='xiang'?upperOrder:primary
 const panel=side.hidden?0:mobile?side.offsetHeight:side.offsetWidth+28
 const all=Object.values(pins)
 if(measure){
  // Batch layout reads. No text measurements in the orbit/zoom loop.
  for(const p of all)p.button.hidden=false
  for(const p of all){p.w=p.button.offsetWidth;p.h=p.button.offsetHeight}
  measure=false
 }
 const closeup=state.selected&&!monitor&&!cut&&angles[state.selected.id]?.length>=3&&pose.span<380
 const visible=state.atlas||state.labels&&walk.hidden&&!closeup
 const points=[]
 if(visible){
  for(const id of new Set([state.selected?.id,...order])){
   if(!id||monitor&&!order.includes(id))continue
   const [x,y]=project(byId[id].point),p=pins[id]
   p.reserve=state.view==='xiang'&&upperNames.has(id)
   p.ax=Math.round(x);p.ay=Math.round(y);points.push(p)
  }
 }
 for(const p of all){p.button.hidden=true;p.wire.g.style.display='none'}
 if(state.atlas)fullGuide(points,W,H)
 else ordinaryGuide(points,W,H,panel,mobile,pose.span>600)
 if(!window.ready){
  window.ready=true
  $('#load').remove()
  if(hosted)window.campusNotify?.('campus:ready')
 }
}
function atlas(on){
 if(state.atlas===on)return
 if(on){cancelAuto();exitWalk();closePanel();resetShots('');$('#search').blur()}
 state.atlas=on
 document.body.classList.toggle('atlas',on)
 $('#stage').scrollTop=0
 model.resize()
 if(on)model.view('atlas',0)
 refreshPins()
}
function openAtlas(){atlas(true)}
function leaveAtlas(){atlas(false);go('overview')}
refreshPins()
try{model=createScene($('#scene'),{draw:pinsOnScreen,cancel:cancelAuto,pick:p=>{hidePop();if(p)choose(p);else if(state.selected)closePanel()}})}
catch(e){
 window.campusRecovery?.(/WebGL/i.test(e.message)?'webgl':'init',guide)
 throw e
}
loadSchoolSeal(badgeImage,model.request)
function hidePop() {floating.hidden=true;$('#layers').classList.remove('on')}
function tab(t){
 state.tab=t;$$('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));refreshPins()
}
function closePanel(){
 showUnderground(false)
 state.selected=null;side.hidden=true;model.select(null);tab('home');hidePop()
}
function resetShots(id){
 state.view=id;$$('.shot').forEach(b=>b.classList.toggle('active',b.dataset.view===id))
}
function go(id,auto=false){
 atlas(false)
 if(!auto)stopTour()
 exitWalk();closePanel();resetShots(id);$('#search').value=''
 model.view(id);refreshPins()
}
function framePlace(p,mode){
 if(innerWidth>650)return model.focus(p,-(side.offsetWidth+28),mode)
 // Leave the subject between the search controls and the scrollable sheet.
 const top=$('.finders').getBoundingClientRect().bottom+8
 const bottom=side.getBoundingClientRect().top-8
 model.focus(p,0,mode,{height:Math.max(142,bottom-top),offset:innerHeight-bottom-(top-$('#stage').getBoundingClientRect().top)})
}
function choose(p,focus=true){
 if(popup.open)popup.close()
 atlas(false)
 cancelAuto();exitWalk();hidePop();$('#search').blur();$('#search').value='';resetShots('')
 showUnderground(p.id==='garage');state.selected=p;side.hidden=false;model.select(p)
 if(state.tab==='monitor'&&state.data.readings.some(r=>r.id===p.id))monitor()
 else{
  if(state.tab==='monitor')tab('directory')
  const grade=['tracklink','track1','courts'].includes(p.id)?APRON:p.id==='garage'?GARAGE_FLOOR:p.base??elevation(p.u,p.v)
  const details=p.id==='ship'?'主楼与两翼':p.parts.length>1?'建筑组团':p.parts.length?'建筑':'校园地标'
  const levels={passage:[0,1].map(t=>passageWalk(t).height.toFixed(1)).join(' 至 '),fieldstairs:'3.5 至 5.9',gymroad:'26.9 至 42.5',gardensteps:'5.8 至 8.9',artsteps:'6.5 至 8.9',road:'0 至 6.5',steps:BASE+' 至 '+(BASE+RISE),slope:slopeWalk(0).y.toFixed(1)+' 至 '+slopeWalk(1).y.toFixed(1),shortcut:stairLink(0,0)+' 至 '+stairLink(1,1)}
  const meta=p.id==='gymroad'?'山地交通 · 校内公路':p.id==='steps'||p.id==='slope'||p.id==='shortcut'?'跨园区 · 山地步行系统':p.zone+' · '+details
  const hike=p.id==='steps'||p.id==='slope'
  side.innerHTML=heading(p.name,state.tab==='directory')+'<div class="padded">'+tag(categories[p.type][0])+'　<span class="muted">'+meta+'</span><p class="desc">'+(guideNames[p.id]&&guideNames[p.id]!==p.name?'手绘图标为“'+guideNames[p.id]+'”。':'')+p.desc+'</p><hr><div class="subhead">模型相对高程'+tag((levels[p.id]??Math.round(grade*10)/10)+' m')+'</div><p class="muted">以正门为零点，高程为示意值。</p>'+
  (p.source>=0?'<p class="muted">'+link(references[p.source][1],references[p.source][0])+'</p>':'')+
  '<div class="foot">'+(hike?'<button data-walk="stairs" class="primary">走长阶</button><button data-walk="bends">坡道接窄梯</button>':'<button id="refocus">'+icon('LocateFixed',16)+'重新定位</button>'+(simulate(0).readings.some(r=>r.id===p.id)?'<button id="read" class="primary">监测数据</button>':'<button id="showMap">手绘图</button>'))+'</div></div>'
  const foot=side.querySelector('.foot')
  if(p.id==='art')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="walkIn" class="primary">'+icon('Footprints',16)+'从楼下进入</button><button id="openHistory">校史馆</button></div>')
 if(p.id==='yuanzhi')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="climbTower">天文台楼下</button><button id="starVisit" class="primary">'+icon('Moon',16)+'夜间观星</button></div>')
 if(p.id==='ship')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="roomVisit" class="primary">'+icon('Footprints',16)+'进入一层食堂</button></div>')
  const stand=p.id==='stand1'||p.id==='stand2'
  if(stand){
   foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="shipfront">主席台近景</button><button id="speak" class="primary">'+icon('Footprints',16)+'走上主席台</button></div>')
   foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="shiproof">俯视全貌</button></div>')
  }
  if(p.id==='track1'||p.id==='track2')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-place="'+(p.id==='track1'?'stand1':'stand2')+'">看台与主席台</button></div>')
  if(p.id==='xiang')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="walkIn" class="primary">'+icon('Footprints',16)+'从正面门厅进入</button></div><div class="foot"><button id="roomVisit">左翼高三教室</button><button id="rightClass">右翼高三教室</button></div>')
  else if(roomKind(p.id))foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="walkIn" class="primary">'+icon('Footprints',16)+'从楼下进入</button><button id="roomVisit">二层'+roomKind(p.id)+'</button></div>')
  if(hike||p.id==='shortcut')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-walk="shortcut" class="'+(hike?'':'primary')+'">走折返路窄梯</button><button data-place="'+(hike?'shortcut':'xiang')+'">'+(hike?'查看窄梯':'远翔楼')+'</button></div>')
  if(hike||p.id==='staff')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-place="gymroad">体育馆上山公路</button><button data-walk="gymup">沿公路上山</button></div>')
  if(['dorm5','dorm6','service'].includes(p.id))foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-place="passage">露天连廊</button><button data-walk="passage">走连廊</button></div>')
  if(p.id==='passage')foot.innerHTML='<button data-walk="passage" class="primary">走连廊</button><button data-place="slope">上山公路</button>'
  if(p.id==='gymroad')foot.innerHTML='<button data-walk="gymup" class="primary">沿公路上山</button><button data-walk="gymdown">沿公路下山</button>'
  if(['courts','track1','ship','relief'].includes(p.id))foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-place="tracklink">球场连接处</button><button data-place="fieldstairs">远航楼旁台阶</button></div>')
  if(p.id==='track1')foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="cutview">'+icon('SquareParking',16)+'查看场下车库</button></div>')
  if(['road','gate','art','artsteps'].includes(p.id))foot.innerHTML='<button data-walk="approach" class="primary">沿毓才路上行</button><button id="refocus">重新定位</button>'
  const related={stand1:['track1','逸夫楼','yifu'],stand2:['track2','菜根鲜','canteen'],mianzhou:['pavilion','六艺苑','art'],yiqing:['yiyuan','第二田径场','track2'],yiyuan:['yiqing','逸馨楼','yixin'],yixin:['yiyuan','远翔楼','xiang'],zhonghua:['northcourt','卓立苑','zhuoli'],zhuoli:['zhonghua','世界苑','shijie'],shijie:['zhuoli','远翔楼','xiang'],hillparking:['canteen','第二田径场','track2'],passage:['dorm5','憩心园','dorm6'],gym:['gymentry','高层入口','gymroad'],gymentry:['gymroad','后校门','northgate'],gymroad:['gym','校外家属区','staff'],tracklink:['courts','远航楼旁台阶','fieldstairs'],fieldstairs:['track1','远航楼','ship'],pavilion:['gardensteps','综合球场','courts'],gardensteps:['pavilion','综合球场','courts'],courts:['gardensteps','通慧楼','hui'],track2:['staff','远翔楼','xiang'],staff:['track2','菜根鲜','canteen'],relief:['gate','远航楼','ship'],road:['relief','子云亭','pavilion'],gate:['guard','地下车库','garage'],northgate:['northguard','憩心园','dorm6'],guard:['gate','地下车库','garage'],northguard:['northgate','登山长阶','steps']}
  if(p.id==='northres')foot.insertAdjacentHTML('beforebegin','<div class="foot">'+['yiqing','yiyuan','yixin'].map(id=>'<button data-place="'+id+'">'+byId[id].name+'</button>').join('')+'</div>')
  if(p.id==='fountain')foot.insertAdjacentHTML('beforebegin','<div class="foot">'+[1,2,3,4].map(n=>'<button data-place="dorm'+n+'">'+n+' 号</button>').join('')+'</div>')
  if(related[p.id]){
   const [a,name,b]=related[p.id]
   foot.insertAdjacentHTML('beforebegin','<div class="foot"><button data-place="'+a+'">'+byId[a].name+'</button><button data-place="'+b+'">'+name+'</button></div>')
  }
  if(photos[p.id])foot.insertAdjacentHTML('beforebegin','<div class="muted scenes">'+photos[p.id].map(([key,title])=>link(panorama.split('=')[0]+'='+key,'720 云 · '+title)).join('')+'</div>')
  if(!stand&&angles[p.id]?.length>=3){
    const label={hui:'双梯与杂物间',hillshop:'卷帘门店面',clinic:'小卖部与校医院',dorm1:'静以修身浮雕',dorm2:'俭以养德浮雕',dorm3:'弧梯与斜柱',dorm4:'弧梯与斜柱',passage:'蓝栏连廊近景',dorm5:'航空班入口',dorm6:'憩心园正面',slope:'回头弯与林坡',gymentry:'底层入口近景',gym:'底层入口近景',tracklink:'逸夫楼侧台阶',fieldstairs:'下行梯近景',gymroad:'体育馆高层入口',shortcut:'窄梯休息平台',ming:'圆洞门厅',xiang:'弧形门厅',relief:'浮雕近景',pavilion:'假山近景',fountain:'内院近景',courts:'球场正面',track1:'观礼台方向',track2:'观礼台方向'}[p.id]||'正立面'
    foot.insertAdjacentHTML('beforebegin','<div class="foot"><button id="shipfront">'+label+'</button><button id="shiproof">'+(p.type==='sport'||p.type==='garden'?'俯视全貌':'屋顶俯视')+'</button></div>')
  }
 }
 side.scrollTop=0
 if(p.id==='garage')model.carPark(true)
 else if(focus)framePlace(p)
 refreshPins()
}
function directory(){
 atlas(false)
 showUnderground(false)
 cancelAuto();exitWalk();hidePop();state.selected=null;tab('directory');model.select(null)
 side.hidden=false
 side.innerHTML=heading('校园名录')+'<div class="chips">'+Object.entries({all:['全部'],...categories}).map(([key,c])=>'<button class="chip '+(key===state.filter?'active':'')+'" data-filter="'+key+'">'+c[0]+'</button>').join('')+'</div><div class="list">'+places.filter(p=>state.filter==='all'||state.filter===p.type).map(p=>row(p)).join('')+'</div>'
 side.scrollTop=0
}
function find(){
 const q=$('#search').value.trim().toLowerCase().replace('航空宿舍','航空班宿舍').replace(/蓝色?栏杆(?:连廊)?|蓝栏连廊/,'露天连廊').replace('风华园','风华苑').replace('田径场','运动场').replace('高三校区','高三园区').replace(/六[一艺]楼/,'六艺苑').replace('逸夫楼','逸夫图书楼').replace('后门','后校门').replace('正校门','正大门').replace('保安室','门卫室').replace('岗亭','门卫室').replace('风华苑喷泉','中庭喷泉').replace('文化墙','浮雕墙').replace('文化长廊','浮雕墙').replace('篮球场','综合球场').replace('高三操场','第二运动场').replace(/体育馆低层入口|底层公路|体育馆直路|体育馆下门|体育馆下层入口/,'体育馆底层入口').replace(/家属区旁公路|家属区公路|体育馆高层入口|体育馆公路|上下山公路/,'体育馆上山公路').replace(/操场台阶|远航楼台阶|远航楼旁台阶|操场楼梯/,'远航楼旁下行台阶').replace('球场连接处','运动场与球场连通处').replace(/小楼梯|小台阶|窄台阶|窄楼梯|近道|捷径/,'窄梯')
 const arr=q==='风华苑'?[byId.fountain,...[1,2,3,4].map(i=>byId['dorm'+i])]:q?places.slice().sort((a,b)=>(b.name===q)-(a.name===q)||Number(b.name.includes(q))-Number(a.name.includes(q))).filter(p=>(p.name+p.zone+categories[p.type][0]+p.id+p.desc+(guideNames[p.id]||'')+(otherNames[p.id]||'')).toLowerCase().includes(q)):['yuanzhi','ming','fountain','xiang','gate','guard','northgate','passage','relief','pavilion','courts','staff','ship','track1','steps','slope','shortcut','tracklink','fieldstairs','gymroad','gymentry'].map(k=>byId[k])
 floating.hidden=false;floating.className='glass'
 floating.innerHTML='<div class="muted" style="padding:6px 10px">'+(q?arr.length+' 个匹配地点':'常用地点')+'</div>'+arr.map(p=>row(p)).join('')
}
function layers(){
 if(!floating.hidden&&floating.classList.contains('layerPanel')){hidePop();return}
 floating.hidden=false;floating.className='glass layerPanel';$('#layers').classList.add('on')
 floating.innerHTML=[['labels','地标名称'],['leaves','校园植被'],['back','周边建筑']].map(([key,name])=>'<button class="sw '+(state[key]?'on':'')+'" data-layer="'+key+'">'+name+'<i></i></button>').join('')
}
function toggleLayer(key){
 state[key]=!state[key]
 if(key==='labels'){$('#labels').classList.toggle('on',state.labels);model.request()}
 else model.layer(key,state[key])
}
function monitor(){
 cancelAuto();exitWalk();hidePop();side.hidden=false;tab('monitor')
 const {timestamp,readings}=state.data,sim=!timestamp
 const total=readings.reduce((acc,r)=>acc+r.kw,0).toFixed(1)
 const hour=String(state.hour).padStart(2,'0')
 const sums=Array.from({length:24},(_,h)=>simulate(h).readings.reduce((sum,r)=>sum+r.kw,0))
 const bars=sums.map((val,h)=>'<button aria-label="'+h+' 时" data-hour="'+h+'" title="'+h+' 时 · '+val.toFixed(1)+' kW" class="'+(state.hour===h?'active':'')+'" style="height:'+val/Math.max(...sums)*100+'%"></button>').join('')
 side.innerHTML=heading('运行监测')+'<div class="padded"><div class="subhead">'+tag(sim?'模拟数据':'本地快照','demo')+'<span>'+(sim?hour+':00':timestamp)+'</span></div>'+
 '<p class="muted">'+readings.length+' 个点位 · 有功功率合计</p><h2 style="font:600 27px Segoe UI;color:#1c5acf">'+total+' kW</h2>'+
 (sim?'<div class="bars">'+bars+'</div><input id="hour" type="range" min="0" max="23" value="'+state.hour+'" aria-label="切换模拟时刻"><div class="heading muted" style="padding:0"><span>00:00</span><span>12:00</span><span>23:00</span></div>':'<button id="demo" class="lightBtn">恢复分时模拟</button>')+
 '<div class="foot"><button id="import">'+icon('Upload',15)+'导入快照</button><button id="example">'+icon('Download',15)+'示例 JSON</button></div></div><div class="list">'+readings.slice().sort((a,b)=>(b.id===state.selected?.id)-(a.id===state.selected?.id)||b.kw-a.kw).map(r=>row(byId[r.id],r.temp+' ℃　·　'+r.rh+' % RH',r.kw+' kW')).join('')+'</div>'
 side.scrollTop=0;refreshPins()
}
function setHour(h){state.hour=h;state.data=simulate(h);monitor()}

function showPopup(which){
 cancelAuto();hidePop()
 popup.className=which
 const about='<p>四川省绵阳中学创办于 1957 年。模型呈现剑门路西段 26 号本部的主园区和高三园区。</p><h3>建模依据与范围</h3><p>建筑布局以手绘图为底，结合用户提供的 720 云校园实景和公开图文绘制。从正门沿毓才路上行约 6.5 米，经六艺苑前台阶上升 2.4 米，经过风华苑前 1.5 米的宽石阶，再从山脚登高 '+RISE+' 米到达高三园区。第一运动场下设车库，入口在校门旁。子云亭花园高于综合球场约 3.1 米，校外家属区比第二运动场低约 12 米。窄梯从下方回头弯起，沿林坡经过休息平台，接到远翔楼下方的道路。另有一条上山公路途经体育馆高层入口和家属区旁的蓝色栏杆，通往远翔楼。第一运动场与综合球场在同一平台上，靠远航楼设下行台阶。高程、建筑尺寸、梯段数量与车库布局均为估算，不用于测量或导航。校徽采用用户提供的红色圆形图样。</p><p>本地模拟及导入快照仅用于可视化，未接入校方设备。页面不上传文件。</p><h3>参考资料</h3>'+link(panorama,'720 云 · 绵阳中学校园实景 VR')+[['CbhoF2wFugfSTL5i','正门与运动场'],['458XlZb9sP7QLwU3','风华苑鸟瞰'],['xzLtU8RXEW9g7guz','高三园区鸟瞰'],['XjLk5GeQbY6VC5ns','远翔楼'],['rBzs6SRJRtxVvuG5','六艺苑']].map(([id,t])=>link(panorama.split('=')[0]+'='+id,'720 云 · '+t)).join('')+references.map(([name,url])=>link(url,name)).join('')
 const help='<h3>天文台观星</h3><p>在远志楼详情里选择「天文台楼下」，进门左转，沿折返楼梯登顶。也可以选择「夜间观星」直接到观测室。白天按 T 切换夜景，走近目镜后按 T 观测。拖动寻星，滚轮或双指缩放，按 1–5 切换目标，H 隐藏操作栏，Esc 退出观测。</p><h3>自由行走</h3><p>点击「自由行走」或按 F，从当前地标附近进入校园。在全校鸟瞰中进入会从正门内出发。</p><p>WASD 移动（6 米/秒），按住 Shift 疾走（12 米/秒），空格跳跃，离地后再按一次空格后空翻。第三人称可看到完整翻转，第一人称保持视野平稳。鼠标环视。按 V 切换第一、第三人称。按 Esc 释放鼠标，可在左上角切换起点。R 回到当前起点，F 返回三维地图。无法锁定鼠标时可按住拖动。手机使用左侧摇杆，右侧滑动环视。</p><h3>室内参观</h3><p>沿楼梯到达各层，穿过走廊直接进出房间。楼栋详情可从楼下进入，起点菜单也可直接定位房间。六艺苑一层为校史馆和排练室，二层为画室和书法室，三层为音乐教室，四层为科技馆和金工教室。寝室窗后右侧是洗漱台，再往里靠近刷卡机按 C 或点击刷卡，再刷停水。楼层布局和设备尺寸根据视频与口述估算。</p><h3>随身练习</h3><p>按 E 拿出笔和试卷，按 Q 换本，按 N 翻到下一题。直接点击纸上选项或按数字键 1 至 4 作答。做题中可继续行走，拖动画面环视。再按 E 收起并返回之前的视角。题目与封面为本项目原创。</p><h3>地图操作</h3><p>「全部标注」在三维全景上显示手绘图中的 '+atlasIds.length+' 个地点。点击标签，或直接点手绘地图上的红色地名，可定位到对应位置。</p><p>按住鼠标左键拖动旋转和俯仰，右键拖动平移，滚轮缩放。触屏可单指旋转、双指缩放，2D 模式下单指平移。</p><p>选择地标或楼体查看详情。按 / 搜索，按 Esc 收起面板。右侧方向标的红色端对应手绘图上方，点击可对齐。</p><p>底部视角可快速定位，巡游可自动切换。登山步道视角下可选择长阶、坡道接窄梯、窄梯和体育馆公路。沿体育馆公路可经过高层入口和家属区旁的弯道，支持双向漫游。</p><p>运行监测可切换模拟时刻，也可下载示例并导入带时间戳的温度、相对湿度和功率快照。</p>'
 popup.innerHTML=heading(which==='guide'?'绵阳中学手绘地图':which==='help'?'操作指南':'项目与资料来源')+(which==='guide'?'<div class="paperMap"><img alt="用户提供的绵阳中学手绘图" src="'+guide+'">'+guideHotspots(byId)+'</div>':'<div class="padded">'+(which==='help'?help:about)+'</div>')
 popup.showModal();popup.scrollTop=0
}
function stopTour(){
 clearInterval(tourTimer);tourTimer=null;$('#tour').innerHTML='<i>'+icon('Play',17)+'</i><span>巡游</span>'
}
function cancelAuto(){stopTour();if(playing)pauseWalk()}
function tour(){
 if(tourTimer){stopTour();return}
 let i=Math.max(0,views.findIndex(v=>v[0]===state.view))
 const advance=()=>{i=(i+1)%views.length;go(views[i][0],true);if(i===0)stopTour()}
 tourTimer=setInterval(advance,5200);$('#tour').innerHTML='<i>'+icon('Pause',17)+'</i><span>暂停</span>';advance()
}
let frame
function pauseWalk(){
 playing=false;cancelAnimationFrame(frame)
 if($('#playWalk'))$('#playWalk').innerHTML=icon('Play')
}
function exitWalk(){
 pauseWalk();model.stopHike();firstPerson=false;walk.hidden=true
 document.body.classList.remove('walking','eyeLevel')
}
function switchWalk(){
 if(route==='passage'){
  firstPerson=!firstPerson
  document.body.classList.toggle('eyeLevel',firstPerson)
  $('#switchWalk').textContent=firstPerson?'俯视跟随':'行人视角'
  drawWalk()
  return
 }
 climb(({stairs:'bends',bends:'approach',approach:'shortcut',shortcut:'gymup',gymup:'gymdown'})[route]||'stairs')
}
function drawWalk(){
 $('#walkProgress').value=Math.round(progress*1000)
 const pt=progress*(approach.length-1),j=Math.min(approach.length-2,Math.floor(pt))
 const at=route==='passage'?passageWalk(progress).height:route==='gymup'||route==='gymdown'?gymDrive(route==='gymup'?progress:1-progress).y:route==='bends'?slopeWalk(progress).y:route==='shortcut'?stairLink(progress>.5?1:0,progress>.5?2*progress-1:progress*2):route==='approach'?elevation(...approach[j].map((c,k)=>c+(approach[j+1][k]-c)*(pt-j))):BASE+(route==='stairs'?stairGrade(progress):progress)*RISE
 $('#alt').textContent=(route==='gymup'||route==='gymdown'||route==='bends'?'路面高程 ':'示意高程 ')+at.toFixed(1)+' m'
 model.hike(route,progress,firstPerson)
}
function startWalk(){
 if(playing){pauseWalk();return}
 if(progress>=1)progress=0
 playing=true;$('#playWalk').innerHTML=icon('Pause')
 // The first frame may have started before the click handler. Keep
 // elapsed time in the frame clock to avoid negative segment indices.
 let last
 function tick(now){
   const dt=Math.min(350,Math.max(0,now-(last??now)))
   progress=Math.min(1,progress+dt/(route==='passage'?17000:route==='gymup'||route==='gymdown'?32000:route==='shortcut'?12500:route==='stairs'?15000:24000));last=now;drawWalk()
   if(progress>=1){pauseWalk();toast(route==='passage'?'已到达上山公路':route==='gymdown'?'已到达山脚':route==='approach'?'已到达风华苑入口':'已到达高三园区')}else frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function climb(mode){
 cancelAuto();closePanel();resetShots('steps');route=mode;progress=0;walk.hidden=false;document.body.classList.add('walking')
 walk.innerHTML='<div class="subhead"><h3>'+ (mode==='passage'?'憩心园露天连廊':mode==='gymup'?'体育馆公路上行':mode==='gymdown'?'体育馆公路下行':mode==='shortcut'?'折返路窄梯':mode==='approach'?'毓才路缓坡':mode==='stairs'?'登山长阶':'坡道接窄梯')+'</h3><span id="alt"></span><button id="switchWalk" class="chip">切换路线</button><button id="finishWalk" aria-label="结束登山">'+icon('X')+'</button></div><div class="walkbar"><button id="playWalk" aria-label="播放或暂停">'+icon('Play')+'</button><input type="range" min="0" max="1000" value="0" id="walkProgress" aria-label="登山进度"></div>'
 if(mode==='passage')$('#switchWalk').textContent='行人视角'
 drawWalk();startWalk()
}
function importSample(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([exampleText()],{type:'application/json'}))
 a.href=url;a.download='绵阳中学-模拟快照.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>100000)throw Error('请选择小于 100 KB 的快照。')
  state.data=parseSnapshot(await file.text())
  state.selected=null;model.select(null);monitor();toast('已载入 '+state.data.readings.length+' 个点位')
 }catch(err){toast(err.message)}finally{e.target.value=''}
}
const roaming=installRoam(model,()=>{
 if(state.atlas)leaveAtlas()
 const target=state.selected||byId[!walk.hidden?({passage:'passage',stairs:'steps',bends:'slope',shortcut:'shortcut',gymup:'gymroad',gymdown:'xiang',approach:'gate'})[route]:state.view]
 cancelAuto();exitWalk();closePanel();$('#search').blur()
 return {target,leaves:state.leaves}
},()=>{model.request();refreshPins()})
const actions={
 atlas:openAtlas,leaveAtlas,
 climbTower:()=>roaming.begin('tower'),starVisit:()=>roaming.begin('stargaze',false),
 roam:roaming.begin,speak:()=>roaming.begin('speech'),rightClass:()=>roaming.begin('right'),roomVisit:()=>roaming.begin(true),openHistory:()=>roaming.begin('history'),walkIn:()=>roaming.begin('entry'),
 shipfront:()=>framePlace(state.selected,'front'),shiproof:()=>framePlace(state.selected,'roof'),
 cutview:()=>choose(byId.garage),garage(){if(cut)go('track1');else choose(byId.garage)},
 close(){if(popup.open)popup.close();else closePanel()},
 previous:directory,about:()=>showPopup('about'),guide:()=>showPopup('guide'),showMap:()=>showPopup('guide'),help:()=>showPopup('help'),
 layers,labels:()=>toggleLayer('labels'),read:monitor,import:()=>$('#file').click(),example:importSample,demo:()=>setHour(state.hour),
 refocus:()=>choose(state.selected),tour,reset:()=>go('overview'),
 in:()=>model.zoom(.76),out:()=>model.zoom(1/.76),flat:()=>model.flat(state.view==='overview'&&!state.selected),align:()=>model.align(),
 night(){
   state.night=!state.night;document.body.classList.toggle('dark',state.night);model.night(state.night)
   $('#night').innerHTML=icon(state.night?'Sun':'Moon',20);$('#night').title=state.night?'切换日景':'切换夜景';$('#night').setAttribute('aria-label',$('#night').title)
 },
 async full(){
   try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}
   catch{toast('当前浏览器未开放全屏功能，可使用 F11')}
 },
 playWalk:startWalk,finishWalk:()=>route==='passage'?choose(byId.passage):go('steps'),switchWalk
}
document.onfullscreenchange=()=>{$('#full').innerHTML=icon(document.fullscreenElement?'Minimize':'Maximize',20)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}
 if(!e.target.closest('#floating,.finders'))hidePop()
 if(!b)return
 const d=b.dataset
 if(d.tab&&state.atlas)leaveAtlas()
 if(b.id!=='tour'&&b.id!=='playWalk'&&b.id!=='switchWalk')cancelAuto()
 if(d.tab==='directory')directory()
 else if(d.tab==='monitor'){closePanel();resetShots('overview');model.view('overview');monitor()}
 else if(d.tab==='home')go('overview')
 else if(d.place)choose(byId[d.place])
 else if(d.view){go(d.view);if(d.view==='steps')hikeOptions();b.scrollIntoView({block:'nearest',inline:'nearest'})}
 else if(d.filter){state.filter=d.filter;directory()}
 else if(d.layer){toggleLayer(d.layer);b.classList.toggle('on',state[d.layer])}
 else if(d.hour)setHour(+d.hour)
 else if(d.walk)climb(d.walk)
 else if(actions[b.id])actions[b.id]()
})
function hikeOptions(){
 side.hidden=false;side.innerHTML=heading('登山步道')+'<div class="padded"><p class="muted">主园区至高三园区 · 模型高差 '+RISE+' 米</p><div class="foot"><button class="primary" data-walk="stairs">'+icon('Footprints',16)+'走长阶</button><button data-walk="bends">'+icon('Route',16)+'坡道接窄梯</button></div><div class="foot"><button data-walk="shortcut">走折返路窄梯</button><button data-walk="approach">毓才路缓坡</button></div><div class="foot"><button data-place="gymroad">体育馆上山公路</button><button data-walk="gymup">沿公路上山</button></div><div class="foot"><button data-place="passage">憩心园露天连廊</button><button data-walk="passage">走连廊</button></div></div>'
}
document.addEventListener('input',e=>{
 if(e.target.id==='walkProgress'){pauseWalk();progress=e.target.value/1000;drawWalk()}
})
document.addEventListener('change',e=>{if(e.target.id==='hour')setHour(Number(e.target.value))})
$('#search').oninput=find;$('#search').onfocus=find;$('#search').onclick=find
document.addEventListener('keydown',e=>{
 if(popup.open||$('#campusPlay')?.open||$('#skyAtlas')?.open)return
 if(state.atlas&&['Escape','/'].includes(e.key)){leaveAtlas();if(e.key==='Escape')return}
 if(e.key==='Escape'){
  cancelAuto()
  if(!walk.hidden)actions.finishWalk()
  else if(!floating.hidden){hidePop();$('#search').blur()}else closePanel()
 }
 if(e.key==='/'&&document.activeElement!==$('#search')){e.preventDefault();$('#search').focus()}
 if(e.key==='Enter'&&document.activeElement===$('#search'))$('#floating [data-place]')?.click()
})
window.addEventListener('resize',()=>{
 measure=true;model.resize(state.view==='overview'&&!state.selected)
 if(state.atlas)model.view('atlas',0)
})

function jumpToPlace(){
 const [id,mode]=location.hash.slice(1).split('/')
 if(id==='atlas'){openAtlas();return}
 if(Object.hasOwn(byId,id)){
   choose(byId[id])
   if(mode==='front'||mode==='roof')side.querySelector('#ship'+mode)?.click()
   const room=mode==='inside'&&(id==='ship'||roomKind(id))
   const entrance=mode==='entry'&&(roomKind(id)||id==='art')
   const preset=(id==='yuanzhi'&&['tower','dome','stargaze'].includes(mode))||(id==='art'&&Object.hasOwn(artRooms,mode))||
    (id==='xiang'&&mode==='right')||(['stand1','stand2'].includes(id)&&mode==='speech')
   if(room||entrance||preset){
     // Let the initial map frame finish before switching to the walk renderer.
     const path=location.hash
     const enter=()=>{if(location.hash!==path)return
      if(window.ready)roaming.begin(room?true:mode,false)
      else requestAnimationFrame(enter)
     }
     requestAnimationFrame(enter)
    }
 }
 else if(id==='overview')go('overview')
}
window.addEventListener('hashchange',jumpToPlace)
jumpToPlace()
// Shared invitations enter the gate. Specific building deep links retain
// their own destination and can still join through the activities menu.
if(hosted&&!location.hash&&[publicPath,publicPath+'/', '/'].includes(location.pathname)){
 const enterShared=()=>{
  if(!window.ready)return requestAnimationFrame(enterShared)
  roaming.join()
 }
 requestAnimationFrame(enterShared)
}
