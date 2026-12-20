import * as T from 'three'
import {elbow,offset,ridgeBase} from './academic-layout.js'
import {X,Z,rad} from './places.js'
import {shiftDome} from './observatory.js'

export const domeY=ridgeBase+21.74
const [u,v]=offset(elbow,0,.85),a=elbow[2]*rad,c=Math.cos(a),s=Math.sin(a)
export function domePoint(p){
 const x=p.x-X(u),z=p.z-Z(v)
 return {x:c*x+s*z,z:-s*x+c*z,y:p.y-domeY}
}
export function observationSky(scene){
 // Centred on the observer, the stars keep their celestial directions
 // while the observer walks under the open shutter. No stars below ground.
 const amber=new T.PointLight('#ffd3a0',12,8,1.5)
 amber.position.set(X(u)-1.4,domeY+3.45,Z(v)+.5)
 const blue=new T.PointLight('#81baff',9,7,1.5)
 blue.position.set(X(u)+1,domeY+3.7,Z(v)-1.65)
 scene.add(amber,blue)
 let stars
 function makeSky(){
  let seed=712
  function rnd(){seed=1664525*seed+1013904223>>>0;return seed/4294967296}
  const count=7000,position=[],mags=[],colors=[]
  const cool=new T.Color('#c6deff'),warm=new T.Color('#ffd6a5')
  for(let i=0;i<count;i++){
   const theta=rnd()*Math.PI*2,y=rnd(),r=Math.sqrt(1-y*y)
   position.push(r*Math.cos(theta),y,r*Math.sin(theta))
   const m=rnd()**5
   mags.push(1+m*3.3)
   const color=rnd()>.25?cool:warm
   const light=.2+.78*rnd()
   colors.push(color.r*light,color.g*light,color.b*light)
  }
  const geo=new T.BufferGeometry()
  for(const [key,list,width] of [['position',position,3],['magnitude',mags,1],['tint',colors,3]])
   geo.setAttribute(key,new T.Float32BufferAttribute(list,width))
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute float magnitude;attribute vec3 tint;varying vec3 colorV;
    void main(){colorV=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=magnitude;}`,
   fragmentShader:`varying vec3 colorV;
    void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(colorV,1.-smoothstep(.06,.5,r));}`
  })
  stars=new T.Points(geo,mat);stars.scale.setScalar(1175);stars.frustumCulled=false;scene.add(stars)
 }
 let night=false
 function light(on){
  night=on;shiftDome(on)
  amber.visible=blue.visible=on
  if(stars)stars.visible=false
 }
 light(false)
 return {light,draw(cam){
  if(!night)return
  if(!cam){if(stars)stars.visible=false;return}
  if(!stars)makeSky()
  stars.visible=true;stars.position.copy(cam.position)
 }}
}
