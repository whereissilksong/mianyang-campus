import {box,shape} from './shapes.js'
import {UPPER_RAISE} from './hill.js'
import {rad} from './places.js'

// Distances run from the centre of the open hall towards the track (-Z).
// Two flights are an estimate from the recollection of 20–30 steps.
export function rearCourt(g){
 const low=.84,high=UPPER_RAISE+.104,mid=(low+high)/2
 const tread=.33,n=12,rise=(mid-low)/n,run=tread*n
 const foot=10.84,rest=foot+run,second=rest+1.45,head=second+run
 const half=4.78
 // Bring every tread, the rest landing and the side cheeks into the soil.
 function block(x,w,a,b,h,c){
  box(g,c,x,(h-.48)/2,-(a+b)/2,w,h+.48,b-a)
 }
 function landing(a,b,h){
  block(0,half*2,a,b,h,'#d5c8b9')
  for(let i=-3;i<=3;i++)box(g,'#b4a898',i*1.32,h+.002,-(a+b)/2,.017,.004,b-a)
  for(let z=a+.68;z<b-.1;z+=.68)box(g,'#baac9c',0,h+.002,-z,half*2,.004,.017)
 }
 landing(8.8,foot,low)
 landing(rest,second,mid)
 landing(head,23.78,high)
 for(const [start,level] of [[foot,low],[second,mid]]){
  for(let j=0;j<n;j++){
   const a=start+j*tread,y=level+(j+1)*rise
   block(0,half*2,a,a+tread,y,'#bba998')
   box(g,'#e2d5c4',0,y-.019,-a-tread/2,half*2,.045,tread+.014)
   box(g,'#978d80',0,y+.006,-a-.051,half*2,.01,.038)
  }
 }
 for(const side of [-1,1]){
  const x=(half+.185)*side
  // Coping and steel rails share the endpoints of the flights and flats.
  const stations=[[9.34,low],[foot,low],[rest,mid],[second,mid],[head,high],[22.8,high]]
  for(let i=1;i<stations.length;i++){
   const [a,h]=stations[i-1],[b,k]=stations[i],dz=b-a,dy=k-h
   const pitch=Math.atan2(dy,dz)/rad,length=Math.hypot(dz,dy)
   const pieces=dy?n:1,m=Math.ceil(dz/1.42)
   for(let j=0;j<pieces;j++){
    const y=h+dy*(j+.5)/pieces
    block(x,.37,a+dz*j/pieces,a+dz*(j+1)/pieces,y+.22,'#b4a28e')
   }
   const beam=(color,offset,w,t)=>box(g,color,x,(h+k)/2+offset,-(a+b)/2,w,t,length+.035,0,'body',0,pitch)
   beam('#e4d8c8',.255,.445,.184)
   beam('#8097a2',.665,.046,.055)
   beam('#627e8b',1.14,.085,.08)
   for(let j=i===1?0:1;j<=m;j++){
    const y=h+dy*j/m,z=-a-dz*j/m
    box(g,'#76909b',x,y+.72,z,.073,.85,.073)
    box(g,'#627782',x,y+.352,z,.152,.079,.152)
   }
  }
  // Stepped planting pockets retain the exposed flanks of the upper pad.
  for(let i=0;i<6;i++){
   const a=foot+i*1.56,y=low+(high-low)*(i+.74)/6
   const x=side*(half+1.04)
   block(x,1.34,a,a+1.56,y-.25,'#b79e87')
   box(g,'#dfd0bb',x,y-.223,-a-.78,1.42,.118,1.56)
   box(g,'#795e44',x,y-.151,-a-.78,1.18,.04,1.36)
   for(const sign of [-1,1]){
    shape(g,'shrub',i%3===1?'#577d43':'#779e49',x+sign*.266,y+.072,-a-.78+sign*.3,1.02,.78,1.16,0,'leaves')
   }
  }
 }
}
