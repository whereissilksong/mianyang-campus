import {gymStations,gymDoor} from './gym-route.js'
import {bends,roadGrade,legs,cross,BASE,RISE,clamp} from './hill.js'

const lower=legs[0].length+legs[1].length
const traverse=Math.hypot(cross[1][0]-cross[0][0],cross[1][1]-cross[0][1])*.46
const start=lower+traverse,total=start+gymStations.at(-1).dist
const entry=gymStations.find(p=>Math.abs(p.y-gymDoor.level)<1e-6)
export const doorProgress=(start+entry.dist+6.2)/total
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const line=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
// Use travelled distance rather than control point index. The camera slows
// its rotation on either side of the level section outside the upper doors.
export function gymDrive(t){
 const d=clamp(t)*total
 let u,v,y
 if(d<lower){
  const i=d<legs[0].length?0:1,f=(d-(i?legs[0].length:0))/legs[i].length
  ;[u,v]=line(bends[i],bends[i+1],f)
  y=BASE+RISE*roadGrade(i,f)+.5
 }else if(d<start){
  const f=(d-lower)/traverse
  ;[u,v]=line(cross[1],cross[0],f)
  y=BASE+RISE/2+.5
 }else{
  const along=d-start
  const i=Math.max(1,gymStations.findIndex(p=>p.dist>=Math.min(along,gymStations.at(-1).dist)))
  const a=gymStations[i-1],b=gymStations[i]
  const f=clamp((along-a.dist)/(b.dist-a.dist))
  u=a.u+(b.u-a.u)*f;v=a.v+(b.v-a.v)*f;y=a.y+(b.y-a.y)*f
 }
 const turn=smooth((d-lower-7)/88),top=smooth((d-start-67)/82)
 return {u,v,y,yaw:21+122*turn-113*top,pitch:38+13*turn-10*top,span:120-47*turn+34*top}
}
