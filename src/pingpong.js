// 720 云风华苑航拍 458XlZb9sP7QLwU3，六艺苑与风华苑之间能数出八张蓝桌。
// Vlog 可见浅灰色弧形支架和红网架。沿山墙等距布置，净空按模型估算。
import * as T from 'three'
import {anchor,box,round,onMap,shape,root} from './shapes.js'
import {projectPaving,walkwayMaterial} from './paving.js'

function table(g){
 const blue='#3977b9',steel='#778995',edge='#f9fafa'
 // Standard playing surface 2.74 × 1.525 m, 0.76 m to the top.
 box(g,'#284c77',0,.702,0,1.503,.068,2.724)
 box(g,blue,0,.747,0,1.525,.026,2.74)
 box(g,edge,0,.762,0,.006,.005,2.732)
 for(const side of [-1,1]){
  box(g,edge,.752*side,.761,0,.02,.005,2.74)
  box(g,edge,0,.761,1.36*side,1.525,.005,.02)
  box(g,steel,0,.611,.648*side,1.24,.08,.075)
  box(g,'#923b49',.811*side,.818,0,.039,.211,.043)
  box(g,'#923b49',.768*side,.713,0,.121,.047,.044)
  for(const x of [-.56,.56]){
   // Three tangent sections approximate the curved metal frame.
   const profile=[[.133,.642],[.621,.534],[.941,.298],[1.103,.039]]
   for(let j=1;j<profile.length;j++){
    const [a,b]=profile[j-1],[c,d]=profile[j]
    const angle=Math.atan2(b-d,c-a)*180/Math.PI
    box(g,steel,x,(b+d)/2,side*(a+c)/2,.059,.064,Math.hypot(c-a,b-d)+.021,0,'body',0,side*angle)
   }
   box(g,'#495869',x,.03,side*1.103,.13,.06,.126)
   box(g,steel,x,.585,side*.648,.063,.18,.064)
  }
 }
 box(g,'#634254',0,.839,0,1.6,.142,.009)
 for(let j=0;j<4;j++)box(g,j?'#aa5060':'#d29399',0,.914-j*.041,0,1.625,.014,.021)
}

export function pingpong(art,northEnd){
 // Local +Z points from the end wall towards 风华苑. The distant paving
 // edge is tucked under the diagonal cross path and stops before its centre.
 const g=anchor(northEnd,.065,0,-90,art)
 const pts=[[-20.15,-.23],[13.94,-.23],[13.94,9.64],[1.8,7.07],[-20.15,5.62]]
 const apron=new T.ShapeGeometry(new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))))
 apron.rotateX(-Math.PI/2);apron.applyMatrix4(g);projectPaving(apron)
 const mesh=new T.Mesh(apron,walkwayMaterial())
 mesh.name='六艺苑 · 乒乓球场';mesh.receiveShadow=true;root.add(mesh)
 for(let i=0;i<8;i++)table(anchor((i-3.5)*2.97,0,2.89,0,g))
 // Tree wells follow the far side of the playing space, off the cross path.
 for(const [x,z] of [[-12.84,4.18],[-5.94,5.12],[0,5.49],[5.94,6.4],[12.48,7.12]]){
  const f=anchor(x,0,z,0,g)
  box(f,'#cec7bb',0,.013,0,1.16,.096,1.16)
  box(f,'#647842',0,.068,0,1.04,.03,1.04,0,'leaves')
  round(f,'#745237',0,2.52,0,.245,5.01,.245,'leaves')
  round(f,'#e7e3d2',0,.61,0,.259,1.11,.259,'leaves')
  shape(f,'crown','#4a8252',0,5.91,0,4.19,4.56,4.36,0,'leaves')
  shape(f,'shrub','#619350',.69,5.52,.73,3.22,3.66,3.82,28,'leaves')
 }
 // Vlog mainv 40–41. Short retaining curb and trimmed shrubs on the
 // opposite side of the cross route. Stop short of the dormitory stairs.
 const bed=onMap(388,1126,-2)
 box(bed,'#b2a18f',0,-.14,-.84,19.8,.91,2.14)
 box(bed,'#d7c8b0',0,.33,-.84,19.88,.11,2.2)
 box(bed,'#628549',0,.79,-1.1,18.72,.83,1.43,0,'leaves')
 for(let j=-8;j<=8;j++)shape(bed,'shrub',j%2?'#548347':'#658d48',j*1.08,1.11,-1.05,1.7,.91,1.57,0,'leaves')
}
