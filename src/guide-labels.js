// The printed red labels have their own coordinates, independent of the
// projected models (the hand drawing uses a different perspective).
export const guidePoints=[
 ['stand2',388,64,'第二田径场看台'],['hillparking',138,135],['track2',442,165,'第二田径场'],
 ['canteen',199,176],['yiqing',634,219],['zhonghua',516,294],['yiyuan',613,298],
 ['staff',138,353,'教师公寓'],['yixin',593,381],['zhuoli',520,389],['shijie',528,427],
 ['xiang',500,456],['gym',229,533],['annex',715,546],
 ['dorm6',188,705],['northgate',111,737,'绵中中门'],['service',452,766],['dorm5',288,787,'惠风园'],
 ['dorm4',483,840],['dorm3',269,889],['dorm1',531,1002],['dorm2',326,1042],
 ['ming',681,1164],['mianzhou',516,1169],['art',390,1180],
 ['ship',355,1404],['hui',712,1411],['road',442,1478],['yifu',692,1544,'逸夫楼'],
 ['pool',329,1624],['track1',533,1668,'第一田径场'],['yuanzhi',760,1671],
 ['stand1',640,1749,'第一田径场看台'],['gate',289,1764],['parking',251,1856]
]
export const guideNames=Object.fromEntries(guidePoints.map(([id,,,label])=>[id,label]))
export const otherNames={
 stand1:'第一运动场看台 操场看台 观礼台 第一操场主席台 演讲台',stand2:'第二运动场看台 操场看台 观礼台 第二操场主席台 高三主席台 演讲台',
 xiang:'高三教室 高三校区教学楼 远翔楼教室 高三教学楼',
 northgate:'绵中中门（高三校区） 高三校区中门 高三园区中门',staff:'家属区 教职工公寓',canteen:'高三食堂',
 dorm5:'航空宿舍 惠风园',annex:'通用教室',service:'校园服务中心',hillparking:'高三校区停车场 高三园区停车场',
 yiqing:'高三宿舍 高三生活区',yiyuan:'高三宿舍 高三生活区',yixin:'高三宿舍 高三生活区'
}
export function guideHotspots(byId){
 return guidePoints.map(([id,x,y,alias])=>{
   const label=alias||byId[id].name
   const vertical=id==='road'
   const width=vertical?36:id.startsWith('dorm')&&id.length===5?74:Math.max(67,label.length*18+19)
   const height=vertical?105:id==='northgate'||/^dorm[1-4]$/.test(id)?48:33
   return '<button data-place="'+id+'" title="'+label+'" aria-label="'+label+'" style="left:'+x/8.64+'%;top:'+y/20.5+'%;width:'+width/8.64+'%;height:'+height/20.5+'%"></button>'
 }).join('')
}

// The same buttons and exact 3D anchors serve the orbit camera and the
// full guide. Leaders are separate so their hit boxes never cover a road.
const ns='http://www.w3.org/2000/svg'
export function makeLeader(svg,color){
 const g=document.createElementNS(ns,'g')
 const line=document.createElementNS(ns,'polyline'),dot=document.createElementNS(ns,'circle')
 dot.setAttribute('fill',color);dot.setAttribute('r','4.6')
 g.append(line,dot);svg.appendChild(g);g.style.display='none'
 return {g,line,dot}
}
function draw(a,x,y,elbow){
 const {button:b,wire:{g,line,dot},ax,ay,w,h}=a
 x=Math.round(x);y=Math.round(y)
 b.hidden=false;b.style.transform='translate('+x+'px,'+y+'px)'
 g.style.display=''
 let px=x+w/2,py=y+h/2
 if(elbow?.horizontal&&(ax<x||ax>x+w))px=ax<x?x:x+w
 else py=ay<py?y:y+h
 const knee=elbow?.y===undefined?'':px+','+elbow.y+' '
 line.setAttribute('points',px+','+py+' '+knee+ax+','+ay)
 dot.setAttribute('cx',ax);dot.setAttribute('cy',ay)
}
// Earliest and latest legal positions for a sequence of labels. Move
// neighbouring labels by as little as possible, keeping their map order.
function pack(sequence,key,low,high,gap){
 let next=high
 for(let i=sequence.length-1;i>=0;i--){
  const p=sequence[i]
  p.limit=next;next-=gap(p,sequence[i-1])
 }
 let pos=low
 sequence.forEach((p,i)=>{
  p.center=Math.min(p.limit,Math.max(pos,p[key]))
  pos=p.center+gap(p,sequence[i+1])
 })
}
// The curved edge of the hill can project underneath a phone label.
// Assign an ordered set of slots that avoids every projected marker.
function phoneLabels(group,points,W,H,left){
 const slots=Math.floor((H-44)/4)+1
 let costs=new Float64Array(slots)
 const link=[]
 const chipX=p=>left?9:W-9-p.w
 for(let i=0;i<group.length;i++){
  let best=Infinity,last=-1
  const p=group[i],x=chipX(p),next=new Float64Array(slots),prev=new Int16Array(slots)
  const nearby=points.filter(q=>q.ax>x-10&&q.ax<x+p.w+10)
  for(let j=0;j<slots;j++){
   if(j>=10&&costs[j-10]<best){last=j-10;best=costs[last]}
   const y=22+4*j
   next[j]=(i?best:0)+(y-p.ay)**2+(nearby.some(q=>Math.abs(q.ay-y)<26)?1e8:0)
   prev[j]=last
  }
  link.push(prev);costs=next
 }
 let j=costs.indexOf(Math.min(...costs))
 for(let i=group.length-1;i>=0;i--){
  const p=group[i]
  draw(p,chipX(p),22+j*4-p.h/2,{horizontal:true})
  j=link[i][j]
 }
}
// Removing intersecting leader pairs also reduces total leader length.
function straighten(group,y){
 for(let k=0;k<group.length;k++){
  let changed=false
  for(let i=0;i<group.length;i++)for(let j=0;j<i;j++){
   const a=group[i],b=group[j],depth=Math.min(Math.abs(a.ay-y),Math.abs(b.ay-y))
   const at=p=>p.center+(p.ax-p.center)*depth/Math.abs(p.ay-y)
   if((a.center-b.center)*(at(a)-at(b))<-.01){
    const t=a.center;a.center=b.center;b.center=t;changed=true
   }
  }
  if(!changed)break
 }
 group.sort((a,b)=>a.center-b.center)
}
const west=new Set('parking gate pool ship road art dorm2 dorm3 dorm5 northgate dorm6 gym xiang staff canteen hillparking stand2'.split(' '))
export function fullGuide(points,W,H){
 const vertical=W<1120
 for(const side of [true,false]){
  const group=points.filter(p=>west.has(p.id)===side)
  if(vertical){
   group.sort((a,b)=>a.ay-b.ay)
   phoneLabels(group,points,W,H,side)
  }else{
   group.sort((a,b)=>a.ax-b.ax)
   const half=Math.max(...group.map(p=>p.w))/2+10
   const space=Math.min((W-half*2)/(group.length-1),80)
   pack(group,'ax',half,W-half,()=>space)
   const inset=Math.max(24,Math.min(H*.14-58,74))
   const knee=side?inset+95:H-inset-95
   straighten(group,knee)
   group.forEach((p,i)=>{
    const row=inset+(i%2)*54
    draw(p,p.center-p.w/2,side?row:H-row-p.h,{y:knee})
   })
  }
 }
}
const candidates=[[0,0],[0,1],[-1,null],[1,null],[0,-1],[-.59,0],[.59,0],[-.59,1],[.59,1],[-.59,-1],[.59,-1],[0,-2],[0,2],[-1,0],[1,0],[-1,1],[1,1],[-1,-1],[1,-1],[-1.35,0],[1.35,0],[-1.35,1],[1.35,1]]
function overlaps(a,b,pad=7){
 return a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y
}
export function ordinaryGuide(points,W,H,panel,mobile,far){
 const taken=[],dots=[],leaders=[]
 // Keep nearby anchors free even when a higher-priority label is placed first.
 const reserved=far?[]:points.filter(p=>p.reserve).map(p=>({x:p.ax-5,y:p.ay-5,w:10,h:10}))
 const obstacles=[{x:0,y:0,w:mobile?W:Math.min(W-80,552),h:mobile?58:72},
  {x:W-(mobile?60:82),y:0,w:85,h:mobile?325:404}]
 if(panel)obstacles.push(mobile?{x:0,y:H-panel-112,w:W,h:panel+112}:{x:0,y:0,w:panel,h:H})
 if(mobile||W<881)obstacles.push({x:0,y:H-150,w:W,h:150})
 else obstacles.push({x:0,y:H-170,w:145,h:170},{x:W/2-396,y:H-115,w:792,h:115},{x:W-148,y:H-72,w:148,h:72})
 for(const p of points){
  const {ax,ay,w,h}=p
  const dot={x:ax-5,y:ay-5,w:10,h:10}
  if(ax<6||ax>W-6||ay<6||ay>H-6||obstacles.some(r=>overlaps(dot,r,1))||taken.some(r=>overlaps(dot,r,3))||dots.some(r=>overlaps(dot,r,6)))continue
  for(const [dx,dy] of candidates){
   if(far&&(dx||Math.abs(dy)>1))continue
   const lateral=dy===null
   const x=lateral?ax+(dx<0?-w-17:17):Math.round(ax-w/2+dx*w)
   const y=Math.round(ay+(lateral?-h/2:dy>0?17+(dy-1)*(h+10):-h-17+dy*(h+10)))
   const box={x,y,w,h}
   if(x<9||x+w>W-9||y<8||y+h>H-8||obstacles.some(r=>overlaps(box,r)))continue
   if(taken.some(r=>overlaps(box,r,far?13:8))||dots.some(r=>overlaps(box,r,4))||reserved.some(r=>overlaps(box,r,4)))continue
   const lead=lateral?{x:Math.min(ax,ax+dx*17),y:ay,w:17,h:1}:{x:Math.min(ax,x+w/2),y:Math.min(ay,dy>0?y:y+h),w:Math.abs(ax-x-w/2),h:Math.abs(ay-(dy>0?y:y+h))}
   if(taken.some(r=>overlaps(lead,r,1))||leaders.some(r=>overlaps(box,r,1)))continue
   draw(p,x,y,lateral?{horizontal:true}:undefined);taken.push(box);dots.push(dot);leaders.push(lead);break
  }
 }
}
