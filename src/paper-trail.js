import * as T from 'three'
import {letters} from './challenges.js'

// Folded facets and a single brass ring. Keep the props outside campus
// colliders: the walk solver and the aerial overview stay unchanged.
function folded(){
 const geometry=new T.BufferGeometry()
 const vertices=[],colors=[]
 const tip=[0,.12,-.59],l=[-.52,.2,.43],r=[.52,.2,.43],keel=[0,-.16,.44]
 for(const s of [-1,1]){
  const edge=[s*.086,.1,.325],wing=s===1?r:l
  for(const [color,triangle] of [['#fff8d9',[tip,edge,wing]],['#e2912d',[tip,keel,edge]],['#fbc760',[tip,wing,[s*.44,.18,.41]]]]){
   const c=new T.Color(color)
   for(const vertex of triangle){vertices.push(...vertex);colors.push(c.r,c.g,c.b)}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const obj=new T.Group()
 const paper=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 paper.rotation.x=.29;obj.add(paper)
 const amber=new T.MeshBasicMaterial({color:'#ffad2c'})
 const circle=new T.Mesh(new T.TorusGeometry(.53,.019,6,48),amber)
 circle.rotation.x=Math.PI/2;circle.position.y=-.47;obj.add(circle)
 const star=new T.OctahedronGeometry(.062)
 for(let i=0;i<3;i++){
  const m=new T.Mesh(star,amber)
  m.scale.y=1.84;m.position.set((i-1)*.55,[.37,.67,.46][i],-.1)
  obj.add(m)
 }
 return obj
}
export function createTrail(scene,found){
 const model=folded()
 const items=letters.map(letter=>{
  const prop=model.clone()
  prop.visible=false;scene.add(prop)
  return {letter,prop}
 })
 return {
  clear(){for(const {prop} of items)prop.visible=false},
  nearby(eye,now){
   let candidate=null
   for(const {letter,prop} of items){
    const [x,y,z]=letter.at
    const dist=(x-eye.x)**2+(z-eye.z)**2
    prop.visible=!found.has(letter.start)&&dist<28**2&&Math.abs(eye.feet-y)<8
    if(!prop.visible)continue
    prop.position.set(x,y+1.06+.084*Math.sin(now*.003),z)
    prop.rotation.y=.6+now*.0014
    if(dist<2.85**2&&Math.abs(eye.feet-y)<1.4)candidate=letter
   }
   return candidate
  }
 }
}

