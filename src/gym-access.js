import {gymAngle} from './gym-route.js'
const a=gymAngle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
export const lowerLevel=14.50
export const gymLocal=(u,v)=>[.46*((u-207)*c+(v-554)*s),.46*((v-554)*c-(u-207)*s)]
export const gymMap=(x,z)=>[207+(x*c-z*s)/.46,554+(x*s+z*c)/.46]
// The kerb opening is shared with sections 2–3 in backApproach. Both
// edges are different lengths. Their midpoints are strictly collinear.
export const threshold=[gymMap(2.65,21.55),gymMap(15.35,21.55)]
export const middle=(a,b)=>a.map((x,i)=>(x+b[i])/2)
export function accessSections(left,right){
 const a=middle(left,right),b=middle(...threshold)
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/d,nz=(a[0]-b[0])/d
 const stations=[[left,right,[.32,.27]]]
 for(const f of [.2,.73]){
  const pt=s=>[a[0]+(b[0]-a[0])*f+s*nx*3.19/.46,a[1]+(b[1]-a[1])*f+s*nz*3.19/.46]
  stations.push([pt(1),pt(-1),.295+f*3.805])
 }
 stations.push([...threshold,4.1])
 return stations
}
