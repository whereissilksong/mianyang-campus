import {anchor,box,shape} from './shapes.js'
import {X,Z} from './places.js'
import {treeSeats} from './study-zones.js'

// The existing grove's large camphors grow a low fork on the lawn side.
// Keep solid, horizontal bark at the top so the feet settle on a real mesh.
export function studyTrees(){
 for(const {u,v,angle,ground,limbs} of treeSeats){
  const tree=anchor(X(u),ground,Z(v),angle)
  for(const {bearing,length,width,top} of limbs){
   const g=anchor(0,0,0,bearing,tree)
   const h=width*.48,shade='#654b38'
   box(g,shade,length/2,top-h/2,0,length,h,width,0,'leaves')
   for(const s of [-1,1])
    shape(g,'cylinder','#584232',length/2,top-h*.62,s*width*.42,h*.73,length,h*.73,0,'leaves',90)
   shape(g,'pedestal','#523b2b',length*.28,top-h*.6-.49,0,width*.85,
    Math.hypot(length*.56,.98),width*.88,0,'leaves',-Math.atan2(length*.56,.98)*180/Math.PI)
   shape(g,'cylinder','#ab8456',length+.006,top-h/2,0,h*.8,.018,h*.8,0,'leaves',90)
  }
 }
}
