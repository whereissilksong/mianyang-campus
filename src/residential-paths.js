import * as T from 'three'
import {root,shape,box,round,onMap,anchor,tree} from './shapes.js'
import {X,Z,unit,rad} from './places.js'
import {elevation,stairs,bends,BASE,roadLevels} from './hill.js'
import {fromGate,gateProfile,gateRise,crestD} from './back-slope.js'
import {markings} from './hill-markings.js'
import {roadTexture} from './switchbacks.js'
import {accessSections} from './gym-access.js'
import {qixinWalk,walkTop,roadMouth} from './qixin-walk.js'
import {fromCourt,fromQixin,passageHalfWidth} from './residence-layout.js'
import {clinicGable,clinicDepth,clinicLength,offset} from './academic-layout.js'
import {projectPaving,walkwayMaterial,westMouth,westWidth,eastMouth,eastWidth,eastAngle} from './paving.js'

// Each cross-section contains the two kerb edges in guide pixels and an
// optional height above the main terrace. Branches reuse the parent edge.
const section=(a,b,h=.095)=>[a,b,h]
function lane(u,v,width,angle,h){
  const r=width/(2*unit),dx=r*Math.sin(angle*rad),dz=-r*Math.cos(angle*rad)
  return section([u+dx,v+dz],[u-dx,v-dz],h)
}

// Adjacent strips have identical vertices at their joints. Use one texture
// coordinate system across the pedestrian network so paving courses line up.
function network(){
  const surfaces=new Map()
  const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])*unit
  function face(tone,a,b,c,d){
    if(!surfaces.has(tone))surfaces.set(tone,[])
    const out=surfaces.get(tone)
    // At a pivot one edge stays fixed. Emit only the non-zero triangle.
    if(a[0]!==c[0]||a[1]!==c[1]||a[2]!==c[2])out.push(...a,...b,...c)
    if(b[0]!==d[0]||b[1]!==d[1]||b[2]!==d[2])out.push(...c,...b,...d)
  }
  function strip(path,{road=false,open=[],plain=false,skipDashes=0,depth=road?-5.8:-1.08}={}){
    const cap=f=>face('#b9b1a2',f(0),f(f.width),f(0,depth),f(f.width,depth))
    const kerb=(i,k)=>!plain&&i>=0&&i<path.length-1&&!open.some(([j,e])=>j===i&&k===e)
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],n=Math.max(1,Math.ceil(Math.max(distance(a[0],b[0]),distance(a[1],b[1]))/1.6))
      function row(t){
        const left=mid(a[0],b[0],t),right=mid(a[1],b[1],t),w=distance(left,right)
        const h=(q,f)=>Array.isArray(q[2])?q[2][0]*(1-f)+q[2][1]*f:q[2]
        const point=(m,raise=0)=>{
          const [u,v]=mid(left,right,m/w)
          const height=BASE+(1-t)*h(a,m/w)+t*h(b,m/w)
          return [X(u),Math.max(height,elevation(u,v,true)+.055)+raise,Z(v)]
        }
        point.width=w
        return point
      }
      let p=row(0)
      if(i===0)cap(p)
      for(let j=1;j<=n;j++){
        const q=row(j/n)
        face(road?'asphalt':'tile',p(0),p(p.width),q(0),q(q.width))
        face('#b9b1a2',p(0,depth),p(p.width,depth),q(0,depth),q(q.width,depth))
        for(let k=0;k<2;k++){
          const edge=(f,m,h)=>f(k?f.width-m:m,h)
          const band=(tone,x,y,h=0,H=h)=>face(tone,edge(p,x,h),edge(p,y,H),edge(q,x,h),edge(q,y,H))
          // Opening the kerb at a branch must not remove its foundation.
          band('#b9b1a2',0,0,depth,0)
          if(!kerb(i,k))continue
          const close=f=>face('#d3c5b0',edge(f,0,0),edge(f,.22,0),edge(f,0,.125),edge(f,.22,.125))
          if(j===1&&!kerb(i-1,k))close(p)
          if(j===n&&!kerb(i+1,k))close(q)
          band('#d3c5b0',0,0,0,.125)
          band('#f4eddb',0,.22,.125)
          band('#c6bcae',.22,.22,.125,0)
          band(road?'#f6efe0':'#a47d6c',.38,.46,.012)
        }
        if(road&&!plain&&i>=skipDashes&&j%3!==0){
          const c1=p.width/2,c2=q.width/2
          face('#f6d58c',p(c1-.045,.02),p(c1+.045,.02),q(c2-.045,.02),q(c2+.045,.02))
        }
        p=q
      }
      if(i===path.length-2)cap(p)
    }
  }
  function finish(){
    for(const [tone,coords] of surfaces){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
      const material=tone==='tile'?walkwayMaterial():new T.MeshLambertMaterial({side:T.DoubleSide,color:tone==='asphalt'?'white':tone})
      if(tone==='tile')projectPaving(geo)
      if(tone==='asphalt'){
        projectPaving(geo,7)
        material.map=roadTexture()
      }
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,material)
      if(tone==='asphalt')mesh.name='residentialRoad'
      if(tone==='tile')mesh.name='residentialWalk'
      if(tone==='#b9b1a2')mesh.name='residentialFoundations'
      mesh.receiveShadow=true;root.add(mesh)
    }
  }
  return {strip,finish}
}

function backApproach(strip){
  // Continuous asphalt through the barrier and up to the gym junction.
  // The original gate slab rose for 13 m and descended again. These
  // sections share one grade with the terrain, white bars and side walk.
  const toe=lane(...fromGate(0,26),7.15,-26,gateRise(26))
  const crest=lane(212,688.6,6.45,-25,gateRise(crestD))
  const sectionAt=d=>{
    if(d<=26)return lane(...fromGate(0,d),7.15,-26,gateRise(d))
    const t=(d-26)/(crestD-26)
    const at=k=>toe[k].map((x,i)=>x+(crest[k][i]-x)*t)
    return section(at(0),at(1),gateRise(d))
  }
  const [[startU,startV],[x,z]]=stairs,angle=Math.atan2(z-startV,x-startU)
  const u=startU-.6*Math.cos(angle)/unit,v=startV-.6*Math.sin(angle)/unit
  const dx=-6.5*Math.sin(angle)/unit,dz=6.5*Math.cos(angle)/unit
  const [U,V]=bends[0],r=4.8/unit
  const north=[
    toe,crest,lane(237,674.8,5.65,-20,.32),
    section([u-dx,v-dz],[246,675.6],.27),section([u+dx,v+dz],[268.4,692.3],.27),
    section([290,687.5],[285,700.5],11.56-BASE),section([313,693.7],[311,707.65],13.64-BASE),
    section([323,693.7],roadMouth[0],walkTop-BASE),section([332,692.96],roadMouth[1],walkTop-BASE),
    section([341,691.9],[341,705.8],15.09-BASE)
  ]
  const rows=gateProfile.map(([d])=>sectionAt(d))
  const shift=rows.length-2
  strip([...rows,...north.slice(2)],{road:true,skipDashes:shift+1,open:[
   [gateProfile.findIndex(([d])=>d===26),1],[shift+2,0],[shift+3,0],[shift+7,1]
  ]})
  const ink=markings()
  const at=(d,x)=>{
    const [a,b]=sectionAt(d)
    const t=.5+x/(unit*Math.hypot(b[0]-a[0],b[1]-a[1]))
    return [X(a[0]+t*(b[0]-a[0])),BASE+gateRise(d),Z(a[1]+t*(b[1]-a[1]))]
  }
  for(let i=1;i<gateProfile.length;i++){
    const a=gateProfile[i-1][0],b=gateProfile[i][0]
    if(b>5.8)ink.dashed(at,Math.max(5.8,a),b,-6.1)
  }
  // Yellow keep-clear rectangles on either side of the gate. Split each
  // crossed line at the vertical transitions so the entire paint lies flat.
  function hatch(start,end,half,gap){
   const color='#e7bc63'
   const band=(a,b,f)=>{
    const stops=[a,...gateProfile.map(p=>p[0]).filter(d=>d>a&&d<b),b]
    for(let i=1;i<stops.length;i++)
     ink.stroke((d,x)=>at(d,x+f(d)),stops[i-1],stops[i],-.066,.066,color)
   }
   for(const side of [-1,1]){
    const d=side===1?end:start
    ink.stroke(at,d-.054,d+.054,-half,half,color)
    band(start,end,()=>side*half)
    for(let i=-Math.floor((end-start+half)/gap);i*gap<half;i++){
     const first=start+Math.max(0,-half-i*gap),last=start+Math.min(end-start,half-i*gap)
     if(last>first)band(first,last,d=>side*(i*gap+d-start))
    }
   }
  }
  hatch(1.75,5.66,2.83,1.97)
  hatch(-12.6,-5.32,5.37,2.14)
  ink.grate(at,-1.74)
  ink.grate(at,10.21)
  // The vlog shows a long run of white braking bars just uphill of the drain.
  for(let j=0;j<17;j++){
    const d=11.4+j*.78
    ink.stroke(at,d,d+.179,-3.07,3.07,'#f3f1e9')
  }
  ink.finish()
  // The uphill road carries a low parapet, interrupted across the full
  // width of the pedestrian landing. Its beams follow the road grade.
  for(let i=5;i<north.length-1;i++)for(const k of [0,1]){
    if(i===7&&k===1)continue
    const [a,b]=north[i][k],[c,d]=north[i+1][k]
    const h=north[i][2],dh=north[i+1][2]-h,len=unit*Math.hypot(c-a,d-b)
    const g=anchor(X(a),BASE+h,Z(b),Math.atan2(d-b,c-a)/rad)
    const count=Math.ceil(len/1.75),z=k?-.115:.115
    for(let j=0;j<=count;j++)box(g,'#795f48',j*len/count,.53+dh*j/count,z,.09,.97,.09)
    for(const y of [.61,1.033])box(g,'#715843',len/2,y+dh/2,z,Math.hypot(len,dh),.085,.085,0,'body',Math.atan2(dh,len)/rad)
  }
  strip(accessSections(north[2][0],north[3][0]),{road:true})
  // The inclined stair cheeks project into the approach. Continue the
  // paving to the first tread only between the three concrete cheeks.
  const lip=(x,z)=>[startU+(Math.cos(angle)*x-Math.sin(angle)*z)/unit,
    startV+(Math.sin(angle)*x+Math.cos(angle)*z)/unit]
  for(const [lo,hi] of [[-5.90,-.17],[.17,5.90]]){
    const edge=x=>section(lip(x,lo),lip(x,hi),.27)
    strip([edge(-.6),edge(-.015)],{plain:true})
  }
  // Fit the west quadrant of the 96-sided round landing.
  for(let i=-12;i<12;i++){
    const arc=j=>[U-r*Math.cos(j*Math.PI/48),V+r*Math.sin(j*Math.PI/48)]
    const line=j=>[341,691.9+(j+12)*13.9/24]
    const open=[]
    if(i>-12)open.push([0,0])
    if(i<11)open.push([0,1])
    strip([section(line(i),line(i+1),15.09-BASE),section(arc(i),arc(i+1),roadLevels[0]-BASE)],{road:true,plain:true,open})
  }
  return north
}

function courtside(strip,north){
  const C=fromCourt,Q=fromQixin
  const across=(x,lo,hi)=>section(C(x,lo),C(x,hi))
  const along=(z,l,r)=>section(C(l,z),C(r,z))
  const rect=(l,r,lo,hi)=>strip([across(l,lo,hi),across(r,lo,hi)],{plain:true})
  // Level paths outside the two return wings. The street-side path
  // rejoins the lower, gate-side part of the road, before the incline.
  const cut=(t)=>north[0][1].map((x,i)=>x+t*(north[1][1][i]-x))
  const side=t=>gateRise(26+(crestD-26)*t)
  strip([section(cut(.015),cut(.277),[side(.015),side(.277)]),along(-133,-81,-76.4),
    along(-121,-80,-75.4),along(-101,-73.5,-68.9),along(-91,-69,-64.4),along(-60.85,-69,-64.4)],{depth:-6.2})
  // On the southbound runs lane() puts the positive-X edge first.
  // Keep that order through each handoff from the dormitory frame.
  strip([along(-54.5,-49.9,-55.2),along(-9,-50.9,-56.2),along(39,-50.9,-56.2),lane(...westMouth,westWidth,90)])
  // Turn across the dorm-side gable at right angles, then follow the
  // storefront. Keep the paving flush with the doors on the inside edge.
  const shop=(x,z)=>offset(clinicGable,x,z)
  const front=clinicDepth/2, width=6.15, run=clinicLength
  const crossing=z=>section(shop(0,z),shop(-width,z))
  const corner=[0,1,2,3,4].map(i=>section(shop(0,front),
    shop(-width*Math.cos(i*Math.PI/8),front+width*Math.sin(i*Math.PI/8))))
  // Match the exact terminal section of the path from 子云亭. Split on
  // the grade break at v=1106, which runs diagonally through this join.
  const [inside,outside]=lane(...eastMouth,eastWidth,eastAngle/rad)
  const crease=[eastMouth[0]+(eastMouth[1]-1106)/Math.tan(eastAngle),1106], outer=[548.76,1106]
  const approach=[along(-54.5,62.4,56.8),lane(510,898,5.6,70),lane(538.5,980,5.6,75),
    lane(...shop(-7.28,-10.24),5.88,90),lane(...shop(-4.17,-7.34),6.11,106),
    crossing(-5.1),crossing(-front)]
  const frontage=[...corner,
    section(shop(14.4,front),shop(14.4,front+width)),
    section(shop(18.2,front),shop(15.44,10.09)),
    section(shop(run,front),shop(16.4,10.49)),
    section(shop(run,7.42),shop(17.18,11.07))]
  strip([...approach,...frontage,
    section(shop(24.8,10.14),shop(20.86,14.71)),
    section(shop(31,16.15),shop(26.8,20.49)),
    section(shop(31.42,16.47),shop(28.4,21.7)),
    section(inside,outer)],{open:frontage.map((_,i)=>[approach.length-1+i,0])})
  strip([section(inside,outer),section(crease,outer),
    section(crease,outside,[.095,elevation(...outside)-BASE+.095])],{plain:true})
  rect(-69,62.4,-60.85,-54.5)
  // Continue the paving right through the dormitory. Both ends meet the
  // adjacent slabs at their exact elevation, without a kerb across the path.
  const a0=passageHalfWidth
  const portal=(z,w,h=.095)=>section(C(-w,z),C(w,z),h)
  strip([portal(-54.5,a0+1.25),portal(-51.5,a0),portal(-36.5,a0,.09)],{plain:true})
  // Follow the inside of the L behind the aviation building. The skew
  // end of the bottom landing shares both corners of the first tread.
  strip([across(-40.8,-87.71,-83.1),section(Q(2.4,42.2),C(-28.6363,-83.1)),
    section(Q(6.2,42.2),C(-25.0887,-83.1)),across(-3,-89.1,-83.1)],{plain:true})
  rect(-3,10,-89.1,-60.85)
  rect(10,18,-78.9,-74)
  rect(18,42,-79,-74)
  strip([along(-74,26.8,33.2),along(-60.85,26.8,33.2)])
  const [a,b]=[fromCourt(-8,59),fromCourt(8,59)]
  const endY=1133-2.7*9.5-.635/unit
  strip([section(b,a,.09),section([439+7.5/unit,endY],[439-7.5/unit,endY],.09)],{plain:true})
}

function beds(){
  const palette=['#3d834b','#66a044','#558746','#79ac50']
  let i=0
  for(const [u,v,a,L] of [
    ...[[-46,-62.42,19],[-18,-62.42,20],[-15,-53.04,17],[15,-53.04,17],
      [18,-70,9],[40,-70,10],[20,-63.6,9],[40,-63.6,10],[-11,-93,10]].map(([x,z,l])=>[...fromCourt(x,z),-17,l]),
    [247,927,73,15],[261,971,73,15],[273,1028,73,14],[286,1071,73,12],
    [483,866,73,13],[499,907,73,13],[515,950,73,13],
    [...offset(clinicGable,clinicLength/2,-6.26),clinicGable[2],11]
  ]){
    const g=onMap(u,v,a)
    box(g,'#eee4cf',0,.19,0,L,.42,1.74)
    box(g,'#588742',0,.52,0,L-.18,.31,1.51,0,'leaves')
    const count=Math.floor(L/1.05)
    for(let j=0;j<count;j++){
      const x=((j+.5)/count-.5)*(L-.35)
      shape(g,'shrub',palette[(i+j)%4],x,.79,0,1.33,1.04,1.43,j*32,'leaves')
      if(j%3===1)shape(g,'shrub',i%2?'#e8a693':'#fff2c1',x,.92,.54,.61,.54,.58,17,'leaves')
    }
    for(const s of [-1,1]){
      const x=s*L*.295
      round(g,'#77563d',x,2.09,0,.29,3.6,.29,'leaves')
      shape(g,'shrub',palette[i%4],x,4.42,0,3.62,4.23,3.65,21*i,'leaves',13)
      shape(g,'shrub',palette[(i+1)%4],x+.72,4.06,.64,2.84,3.62,2.69,12*i,'leaves',19)
    }
    i++
  }
}

export function residentialPaths(){
  const {strip,finish}=network()
  const north=backApproach(strip)
  courtside(strip,north)
  finish()
  qixinWalk()
  beds()
  // Tree belt on the uphill side of the dorms. Keep the stair foot,
  // handrails, and the open lawn visible on both approaches.
  for(const [x,z,s] of [
    [13,27,1.03],[15,32,1.2],[20,28,1.14],[24,33,1.26],[30,31,1.18],
    [32,36,.97],[37,29,1.29],[41,33,.9],[44,29,1.14],[46,36,1.2],
    [48,25,1],[53,27,1.35],[58,31,.95],[60,37,1.22],[55,36,1.43],
    [-4,24,.82],[-5,30,.62],[-2,35,.83],[28,9,.9],[33,9,.88],[37,8,.89]
  ])tree(...fromQixin(x,z),s)
  for(const [x,z,s] of [
    [13,-97,1.1],[18,-99,1.31],[24,-104,1.25],[29,-105,1.54],[33,-98,1.03],
    [37,-105,1.06],[42,-100,1],[45,-108,1.36],[47,-95,.94],[53,-103,1.12],
    [50,-86,1.34],[49,-79,1.2],[53,-76,1.03],[51,-68,1.16],[58,-71,1.09],
    [13,-87,.81],[12,-66,.95],[-75,-95,.95],[-74,-89,1.15],[-75,-81,1.03],[-75,-71,1.19]
  ])tree(...fromCourt(x,z),s)
}
