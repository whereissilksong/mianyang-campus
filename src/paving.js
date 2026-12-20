import * as T from 'three'
import {texture} from './shapes.js'
import {approach} from './hill.js'
import {X,Z} from './places.js'

// The residential paths and promenade meet at these two grade changes.
// Guide coordinates are in pixels. Widths and the six-tile repeat are metres.
export const westMouth=[315,1106],westWidth=5.3
export const eastMouth=[558,1108],eastTurn=[572,1120],eastWidth=6.04
export const eastAngle=Math.atan2(eastTurn[1]-eastMouth[1],eastTurn[0]-eastMouth[0])

// Grey-pink granite, fine transverse grooves and dark inlays seen at the
// dining hall and at Fenghua. One course = 0.90 m in the model. The avenue
// uses a wider strip of the same pattern, so its width can vary independently.
export const pavingRepeat=5.4
const pixels=96, courses=6
export function granitePaving(columns=courses,inlay){
  const map=texture(columns*pixels,courses*pixels,(c,w,h)=>{
    const tones=['#d1ccc7','#cfc8c3','#d5ceca','#cec9c4','#d6d0ca','#d2ccc6']
    if(inlay){
      inlay(c,w,h)
      c.globalCompositeOperation='source-atop'
    }else{
      c.fillStyle='#948a84'
      c.fillRect(0,0,w,h)
      for(let i=0;i<columns;i++)for(let j=0;j<courses;j++){
        const x=i*pixels,y=j*pixels
        c.fillStyle=tones[(i*5+j*11+i*j)%tones.length]
        c.fillRect(x+.6,y+.6,pixels-1.2,pixels-1.2)
        c.fillStyle='#fff8ed7d'
        c.fillRect(x+1,y+1,pixels-2,.8)
      }
    }
    // The saw cuts continue through the red stone. Fine parallel grooves
    // resolve at eye level and fade together through the texture mipmaps.
    for(let y=0;y<h;y+=pixels/3){
      c.fillStyle='#5849494f'
      c.fillRect(0,y+.7,w,.85)
      c.fillRect(0,y+2.55,w,.85)
      c.fillStyle='#fff9f055'
      c.fillRect(0,y+3.43,w,.62)
    }
    // Seeded mineral flecks leave placement of the trees independent of
    // whether the canvas is painted in browser or stubbed for walk tests.
    const image=c.getImageData?.(0,0,w,h)
    if(!image?.data)return
    const data=image.data
    let seed=8491
    for(let i=0;i<data.length;i+=4){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      if(!data[i+3])continue
      const grain=((seed>>>24)-127.5)*.152
      data[i]+=grain
      data[i+1]+=grain
      data[i+2]+=grain
    }
    c.putImageData(image,0,0)
  })
  map.wrapT=T.RepeatWrapping
  map.wrapS=inlay?T.ClampToEdgeWrapping:T.RepeatWrapping
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:inlay?-2:-1,
    polygonOffsetUnits:inlay?-3:-1,transparent:!!inlay,depthWrite:!inlay,alphaTest:inlay ? .035 : 0})
}

let material
export function walkwayMaterial(){
  if(!material){
    material=granitePaving()
    material.name='pedestrianPaving'
  }
  return material
}

// Set out the whole tiled forecourt on the Yuanhang straight. All adjoining
// strips use this grid, even when the inlay turns towards the entrance.
// Non-paving textures retain their own world grid.
const origin=new T.Vector2(X(approach[4][0]),Z(approach[4][1]))
const axis=new T.Vector2(...approach[5]).sub(new T.Vector2(...approach[3])).normalize()
export function projectPaving(geometry,repeat=pavingRepeat,frame){
  const pos=geometry.attributes.position,uv=new Float32Array(pos.count*2)
  const point=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i)
    if(frame)point.applyMatrix4(frame)
    if(repeat===pavingRepeat){
      const x=point.x-origin.x,z=point.z-origin.y
      uv[i*2]=(-x*axis.y+z*axis.x)/repeat
      uv[i*2+1]=(x*axis.x+z*axis.y)/repeat
    }else{
      uv[i*2]=point.x/repeat
      uv[i*2+1]=point.z/repeat
    }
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
