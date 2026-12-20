// Local frame of the rear entrance. d points uphill, x to the right
// when entering. Levels are offsets from the Fenghua terrace in metres.
// Gate datum and grades estimated from CNb8MTfP408MDU0I and the downhill
// walk BV1cM411V7QK. Keep the guard booth flat while the lane rises.
const unit=.46,angle=64*Math.PI/180,s=Math.sin(angle),c=Math.cos(angle)
export const fromGate=(x,d)=>[117+(x*c+d*s)/unit,738+(x*s-d*c)/unit]
export const toGate=(u,v)=>[unit*((u-117)*c+(v-738)*s),unit*((u-117)*s-(v-738)*c)]
export const gatePad=-5.55
export const [crestX,crestD]=toGate(212,688.6)
export const gateProfile=[
 [-4.4,-5.42],[2,-5.42],[4,-5.35],[6,-5.15],[8,-4.85],
 [26,-2.06],[39,-.325],[45,.14],[crestD,.245]
]
export function gateRise(d){
 let i=1
 while(i<gateProfile.length-1&&gateProfile[i][0]<d)i++
 const [a,h]=gateProfile[i-1],[b,k]=gateProfile[i]
 return h+(k-h)*Math.min(1,Math.max(0,(d-a)/(b-a)))
}
const fade=x=>x<0?0:x>1?1:x*x*(3-2*x)
export function gateGround(u,v,base,original){
 if(u<0||u>241||v<625||v>841)return original
 const [x,d]=toGate(u,v)
 if(d>crestD+2||d< -39)return original
 const shoulder=1-fade((d-2.2)/7.6)
 const radius=8.25+shoulder*(d<0?12:8.8)
 const edge=fade((Math.abs(x)-radius)/5.2)
 const weight=(1-edge)*fade((d+39)/16)
 // Lower the roadbed by an extra margin at changes of grade. This keeps
 // the coarse landscape triangles clear of the finished driving surface.
 let level=gateRise(d)-.13-.105*fade((d-2)/2)
 if(x>4&&x<12&&d<7)level=gatePad
 if(x>5&&d>4.9)level*=1-fade((x-5)/6.3)*fade((d-4.9)/4.7)
 if(d< -21)level*=1-fade((-d-21)/3.2)
 return original+Math.min(0,base+level-original)*weight
}
