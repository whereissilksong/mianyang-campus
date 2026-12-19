import * as T from 'three'
import {texture} from './shapes.js'

// The residential paths and promenade meet at these two grade changes.
// Guide coordinates are in pixels. Widths and the six-tile repeat are metres.
export const westMouth=[315,1106],westWidth=5.3
export const eastMouth=[558,1108],eastTurn=[572,1120],eastWidth=6.04
export const eastAngle=Math.atan2(eastTurn[1]-eastMouth[1],eastTurn[0]-eastMouth[0])

let material
export function walkwayMaterial(){
  if(material)return material
  const map=texture(384,384,(c,w)=>{
    c.fillStyle='#bdb3a4';c.fillRect(0,0,w,w)
    const stone=['#e4dfd2','#e9e2d5','#ebe6da','#e4ded2']
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=i*64,y=j*64
      c.fillStyle=stone[(i+j*3+i*j)%4]
      c.fillRect(x+1,y+1,63,63)
      c.fillStyle='#f6f0e3';c.fillRect(x+1,y+1,63,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  material=new T.MeshLambertMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  material.name='pedestrianPaving'
  return material
}

// Project from the actual world vertices, not path length or strip width.
// Even oblique joins share identical tile courses and grout lines.
export function projectPaving(geometry,repeat=5.4,frame){
  const pos=geometry.attributes.position,uv=new Float32Array(pos.count*2)
  const point=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i)
    if(frame)point.applyMatrix4(frame)
    uv[i*2]=point.x/repeat
    uv[i*2+1]=point.z/repeat
  }
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
}

// Extrude the two long edges and both ends from the exact sampled road
// vertices. The base stays below the terrain even beside the stair cutouts.
// Batch all foundations into one mesh so they do not add a draw per path.
export function pathFoundations(){
  const positions=[]
  const panel=(a,b,c,d)=>positions.push(...a,...b,...c,...b,...d,...c)
  function add(geometry,cols){
    const p=geometry.attributes.position,at=i=>[p.getX(i),p.getY(i),p.getZ(i)]
    const base=i=>[p.getX(i),p.getY(i)-1.05,p.getZ(i)]
    const stride=cols+1
    for(let i=0;i<p.count-stride;i+=stride){
      const a=i,b=i+cols,c=i+stride,d=c+cols
      panel(at(a),base(a),at(c),base(c))
      panel(at(d),base(d),at(b),base(b))
      panel(base(c),base(d),base(a),base(b))
    }
    for(const row of [0,p.count-stride])for(let j=0;j<cols;j++){
      const a=row+j,b=a+1
      panel(at(a),at(b),base(a),base(b))
    }
  }
  function mesh(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.computeVertexNormals()
    const result=new T.Mesh(geometry,new T.MeshLambertMaterial({color:'#c4b7a4',side:T.DoubleSide}))
    result.name='walkwayFoundations'
    result.receiveShadow=true
    return result
  }
  return {add,mesh}
}
