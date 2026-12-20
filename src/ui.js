import {createElement,MessageCircle,Gamepad2,Trophy,Timer,Medal,Soup,Mic,Send,Users,Hand,MailOpen,Search,Box,Layers,School,ChartNoAxesCombined,Info,Maximize,Minimize,Sun,Moon,ChevronRight,Plus,Minus,SquareParking,MapPinned,Landmark,Coffee,GraduationCap,Volleyball,Trees,Navigation,Tags,Map,Scan,Mouse,MousePointer2,RotateCcw,Route,Play,Pause,X,LocateFixed,ChevronDown,ArrowUpRight,Check,Building2,Mountain,Upload,Download,Footprints,ArrowLeft,Clock3,ChevronUp,PanelRightClose,BookOpen,House,Eye,EyeOff,Compass,ListFilter,Ellipsis} from 'lucide'
import {views} from './scene.js'
import overview from '../assets/overview.webp'
import gate from '../assets/gate.webp'
import track1 from '../assets/track1.webp'
import fountain from '../assets/fountain.webp'
import steps from '../assets/steps.webp'
import xiang from '../assets/xiang.webp'
export const previews={overview,gate,track1,fountain,steps,xiang}
const glyphs={MessageCircle,Gamepad2,Trophy,Timer,Medal,Soup,Mic,Send,Users,Hand,MailOpen,Search,Box,Layers,School,ChartNoAxesCombined,Info,Maximize,Minimize,Sun,Moon,ChevronRight,Plus,Minus,SquareParking,MapPinned,Landmark,Coffee,GraduationCap,Volleyball,Trees,Navigation,Tags,Map,Scan,Mouse,MousePointer2,RotateCcw,Route,Play,Pause,X,LocateFixed,ChevronDown,ArrowUpRight,Check,Building2,Mountain,Upload,Download,Footprints,ArrowLeft,Clock3,ChevronUp,PanelRightClose,BookOpen,House,Eye,EyeOff,Compass,ListFilter,Ellipsis}
export const $=s=>document.querySelector(s)
export const $$=s=>Array.from(document.querySelectorAll(s))
export function icon(name,size=18){
 const el=createElement(glyphs[name.replace(/(^|-)(\w)/g,(_,a,b)=>b.toUpperCase())])
 el.setAttribute('width',size);el.setAttribute('height',size);el.setAttribute('aria-hidden','true')
 return el.outerHTML
}
export const btn=(id,ico,title,extra='')=>'<button id="'+id+'" class="tool '+extra+'" title="'+title+'" aria-label="'+title+'">'+icon(ico,20)+'</button>'
import badge from '../assets/crest.png'
// Preserve the original lettering. Complete the clipped outer rim concentrically.
const seal=`<svg xmlns="http://www.w3.org/2000/svg" class="crest" viewBox="-3 -3 472.5 472.5" aria-hidden="true">
 <circle cx="233.25" cy="233.25" r="233.25" fill="#9c2c1b"/>
 <image width="474" height="474" href="${badge}" style="clip-path:circle(233px at 233.25px 233.25px)"/>
 <circle cx="233.25" cy="233.25" r="230" stroke="#9e301e" fill="none" stroke-width="7"/>
</svg>`
export const crest=seal
const favicon=document.createElement('link')
favicon.rel='icon'
favicon.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(seal)
document.head.appendChild(favicon)
const compass=`<svg id="dial" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="#ffffffed" stroke="#ffffff" stroke-width="2"/>
<circle cx="40" cy="40" r="29" fill="none" stroke="#99abc2" stroke-width="2.8" stroke-dasharray="1 4.69"/>
<path fill="#f34c4c" d="M40 19 48 44 40 40 32 44Z"/><path fill="#244368" d="M40 61 32 36 40 40 48 36Z"/>
<path fill="#fff" opacity=".34" d="M40 19 48 44 40 40 40 61 32 36 40 40Z"/><circle cx="40" cy="40" r="2.2" fill="white"/></svg>`
export function layout(){
 $('#ui').innerHTML=`
 <header>
  <div class="brand">${crest}<div>四川省绵阳中学<small>校园数字孪生平台</small></div></div>
  <nav>${[['home','Box','三维校园'],['directory','Building2','校园名录'],['monitor','ChartNoAxesCombined','运行监测']].map(([key,i,t])=>'<button data-tab="'+key+'" class="'+(key==='home'?'active':'')+'">'+icon(i,19)+t+'</button>').join('')}</nav>
  <div class="headerRight"><time id="time"></time><span class="divider"></span>${btn('about','Info','项目与资料来源')}${btn('full','Maximize','全屏显示')}</div>
 </header>
 <div class="finders"><div class="searchBox glass">${icon('Search',20)}<input type="search" id="search" placeholder="搜索建筑、场馆或景点" autocomplete="off" aria-label="搜索地点"><kbd>/</kbd></div>
 <button class="glass layerBtn" id="layers">${icon('Layers')}<span>图层</span>${icon('ChevronDown',15)}</button>
 <button id="roam" class="glass" title="自由行走 (F)">${icon('Footprints',19)}自由行走</button>
 <button id="playDoor" class="glass" title="校园玩法 (M)" aria-label="校园玩法">${icon('Gamepad2',20)}<span>校园玩法</span></button></div>
 <aside id="floating" class="glass" hidden></aside>
 <aside id="side" class="glass" hidden></aside>
 <div class="tools">
  <button id="align" title="对齐手绘图上方" aria-label="对齐手绘图上方">${compass}</button>
  <section class="glass">${btn('reset','LocateFixed','返回全校鸟瞰')}<button class="tool" id="flat" title="切换俯视平面">2D</button>${btn('labels','Tags','显示或隐藏地标','on')}</section>
  <section class="glass">${btn('in','Plus','放大')}${btn('out','Minus','缩小')}</section>
  <section class="glass">${btn('night','Moon','切换夜景')}</section>
 </div>
 <div id="atlasBar"><strong>手绘地标<span></span></strong><button id="leaveAtlas">${icon('ArrowLeft',17)}返回三维校园</button></div>
 <div id="bottomLeft"><button id="atlas" class="glass" title="显示手绘图上的全部地点">${icon('MapPinned',19)}全部标注</button><button class="glass" id="garage"><i>${icon('SquareParking',19)}</i>地下车库</button><button id="guide" class="glass">${icon('Map',19)}手绘地图</button></div>
 <div class="dock glass"><div class="shots">${views.map(([id,name])=>'<button class="shot '+(id==='overview'?'active':'')+'" data-view="'+id+'"><img alt="" src="'+previews[id]+'"><span>'+name+'</span></button>').join('')}</div><button id="tour" title="自动巡游"><i>${icon('Play',17)}</i><span>巡游</span></button></div>
 <button id="help" class="glass">${icon('Mouse',17)}<span>操作指南</span></button>
 <div id="walk" class="glass" hidden></div>
 <dialog id="popup"></dialog><div id="toast" role="status"></div>
 <input id="file" type="file" accept=".json,application/json" hidden>
 <div id="load">${crest}正在构建绵中校园…</div>`
}
