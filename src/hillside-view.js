import * as T from 'three'

// A shared, illustrative view for the dormitory balconies. All geometry
// belongs to this room. No terrain, leaves or walls enter the campus index.
const balcony=new T.Vector3(-1.09,0,-6.55)
const point=(a,r,y)=>new T.Vector3(r*Math.sin(a),y,-r*Math.cos(a))
const grade=(a,r)=>-1.43+.17*r+.44*Math.sin(4*a+.43*r)+.36*Math.cos(7*a-.25*r)+.09*Math.sin(21*a+.9*r)

function woodland(){
 let seed=137
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=colors=>colors[Math.floor(random()*colors.length)]
 const shadows=[],vertices=[],colors=[],sun=new T.Vector3(-.57,.77,.29).normalize()
 const n=new T.Vector3(),e=new T.Vector3(),mist=new T.Color('#d6ecf1')
 function grassLight(p){
  let light=1
  for(const [x,z,size] of shadows){
   const f=((p.x-x)**2+1.65*(p.z-z)**2)/(size*size)
   if(f<1)light=Math.min(light,.52+.48*f)
  }
  return light
 }
 function vertex(p,c,ground=false){
  if(ground)c=c.clone().multiplyScalar(grassLight(p))
  // Keep the CPU-side bounds within the railing. The vertex shader expands
  // the hillside for perspective projection, independently in each clone.
  vertices.push(balcony.x+p.x/128,1.5+p.y/128,balcony.z+p.z/128)
  colors.push(c.r,c.g,c.b)
 }
 function triangle(a,b,c,color,ground=false){
  n.subVectors(b,a).cross(e.subVectors(c,a)).normalize()
  const k=.72+.38*Math.max(-.35,n.dot(sun))+.16*n.y
  const haze=Math.min(.77,Math.max(0,(Math.hypot(a.x,a.z)-7)/68))
  const shade=new T.Color(color).multiplyScalar(k).lerp(mist,haze)
  vertex(a,shade,ground);vertex(b,shade,ground);vertex(c,shade,ground)
 }
 // One non-indexed draw for deciduous crowns, conifers, shrubs and rock.
 const crown=new T.IcosahedronGeometry(1,0)
 const trunk=new T.CylinderGeometry(.65,1,1,5,1,true).toNonIndexed()
 const spire=new T.ConeGeometry(1,1,7).toNonIndexed()
 const model=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 function tuft(type,color,p,sx,sy,sz,tilt=0){
  model.position.copy(p);model.scale.set(sx,sy,sz)
  model.rotation.set(0,random()*6.28,tilt,'YXZ');model.updateMatrix()
  const pos=type.attributes.position
  for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i).applyMatrix4(model.matrix)
   b.fromBufferAttribute(pos,i+1).applyMatrix4(model.matrix)
   c.fromBufferAttribute(pos,i+2).applyMatrix4(model.matrix)
   triangle(a,b,c,color)
  }
 }
 const grass=['#8db556','#81a957','#95bb64','#8cb15e','#769e53']
 const greens=['#418358','#77a644','#488b4a','#58914c','#83a644','#326d4e','#74a759']
 function tree(angle,r,h,pine=false){
  const y=grade(angle,r)-.23
  const at=t=>point(angle,r,y+h*t)
  const base=at(0)
  shadows.push([base.x+.28*h,base.z-.13*h,h*.56])
  const w=.032*h
  tuft(trunk,'#70543d',at(.36),w,.81*h,w)
  if(pine){
   for(let i=0;i<3;i++){
    const l=(.228-i*.048)*h
    tuft(spire,['#236248','#2a754e','#3d865a'][i],at(.46+.19*i),l,h*.46,l)
   }
  }else{
   const k=h*(.31+.11*random()),tint=pick(greens)
   tuft(crown,tint,at(.745),k,h*.374,k*.91,random()-.5)
   if(r<16)for(const j of [-1,1]){
    const p=at(.575+random()*.175)
    p.x+=j*.58*k;p.z+=k*.39
    tuft(crown,j===1?'#45864b':tint,p,k*.73,h*.236,k*.71,j*.56)
   }
  }
 }
 // Vary the density of the canopy in bands, leaving a view into the glade.
 for(const [r,num,h] of [[37,39,7.6],[23,27,6.3],[13.6,17,4.4],[8.3,10,3.35]]){
  for(let i=0;i<num;i++){
   const t=-1.75+3.5*(i+.74*random())/num
   if(r<18&&Math.abs(t)<.23)continue
   tree(t,r*(.87+.29*random()),h*(.72+random()*.54),random()<.28)
  }
 }
 for(const [t,r,h,pine] of [[-.88,3.9,5.4],[.94,4.32,4.83],[.58,6.5,4.5,true],[-.3,9.5,3.6],[-.52,7.38,5.5,true]])
  tree(t,r,h,pine)
 function ground(t,r){
  return point(t,r,grade(t,r))
 }
 const rings=[.96,1.72,2.45,3.4,4.22,5.4,6.3,7.81,9.35,11.1,13.3,16,19.6,23,28,34,41,50,64]
 for(let i=1;i<rings.length;i++)for(let j=-20;j<20;j++){
  const u=j*.09,v=u+.09,r=rings[i-1],q=rings[i]
  const p=ground(u,r),b=ground(v,r),c=ground(v,q),d=ground(u,q)
  triangle(p,b,c,pick(grass),true);triangle(p,c,d,pick(grass),true)
 }
 for(let i=0;i<82;i++){
  const angle=3.4*(random()-.5),r=1.94+random()*9.5
  const k=.33+random()*.59,p=ground(angle,r)
  if(i%6===0)tuft(crown,'#b5ad92',p,k,.55*k,k*.65,.4)
  else tuft(crown,pick(greens),p,k*1.29,k,k)
 }
 // Azalea clusters and grass blades below the rail, in the near foreground.
 for(let i=0;i<31;i++){
  const angle=3.3*(random()-.5),r=1.79+random()*3.18
  const k=.27+random()*.26,p=ground(angle,r)
  tuft(crown,pick(greens),p,k*1.19,k,k)
  const bloom=pick(['#fbdae2','#ea7290','#dd5376','#fff9ed','#f4aa89'])
  for(let j=0;j<5;j++){
   const off=(random()-.5)*1.4,q=p.clone()
   q.x+=off*k;q.y+=k*(.88-.28*off*off);q.z+=k*(random()-.5)*.9
   tuft(crown,bloom,q,.096,.077,.081)
  }
 }
 for(const [angle,r,k,pink] of [[-.39,6.52,.8,true],[-.235,6.05,.7,false],[.46,6.79,1.04,true],[.66,6.02,.9,true]]){
  const p=ground(angle,r)
  p.y+=k*.28
  tuft(crown,'#488242',p,k*1.27,k*1.23,k*1.03)
  for(let j=-2;j<=2;j++){
   const pos=p.clone()
   pos.x+=j*k*.36;pos.y+=k*(.78-j*j*.04+random()*.18);pos.z+=k*.42
   tuft(crown,'#62a448',pos,k*.47,k*.36,k*.51)
   for(let i=0;i<4;i++){
    const q=pos.clone()
    q.x+=k*(random()-.5)*.52;q.y+=k*(random()*.24+.05);q.z+=k*.29
    tuft(crown,pink?pick(['#f36979','#ee5983','#f7a8ad']):'#fff7de',q,.11,.096,.1)
   }
  }
 }
 for(let i=0;i<180;i++){
  const p=ground(3.6*(random()-.5),1.38+random()*4.8)
  const h=.19+random()*.36
  triangle(p,p.clone().add(new T.Vector3(.075,0,0)),p.clone().add(new T.Vector3(random()*.29-.12,h,.02)),pick(greens))
 }
 // Hazy ridge and sky, with light clouds high above the treetops.
 for(let i=0;i<12;i++){
  const t=3.5*(random()-.5)
  for(let j=0;j<3;j++)
   tuft(crown,'#fffefd',point(t+j*.075,69,31+9*Math.cos(t*4)+random()*2),9,2.75+2*random(),5)
 }
 const horizon=new T.Color('#eff6ea'),zenith=new T.Color('#7cbbee')
 const sky=new T.SphereGeometry(91,30,16).toNonIndexed()
 const pos=sky.attributes.position
 for(let i=0;i<pos.count;i++){
  a.fromBufferAttribute(pos,i)
  vertex(a,horizon.clone().lerp(zenith,Math.min(1,Math.max(0,a.y/70))))
 }
 for(const shape of [crown,trunk,spire,sky])shape.dispose()
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.boundingSphere=new T.Sphere(balcony.clone().setY(1.565),1.98)
 return geometry
}

// Each ray must exit through the curved railing, with its foot and ceiling
// masked out. Write the scene's perspective depth into a thin layer behind
// the arc, preserving the depth order between trees. The outside campus can
// still occlude the view on the window ledge and the steel mesh in front.
export function hillsideView(scene){
 const material=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   varying vec3 tint, eye, destination;
   varying vec2 originZW, targetZW;
   const vec3 centre=vec3(-1.09,0.,-6.55);
   void main(){
    vec3 pos=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    eye=pos-centre;
    if(abs(pos.x)>2.18 || pos.y<0. || pos.y>3.13 || pos.z>4.23 ||
       (eye.z<0. && length(eye.xz)>1.11)){
     gl_Position=vec4(2.,2.,2.,1.);
     return;
    }
    destination=(position-centre-vec3(0.,1.5,0.))*128.;
    tint=color;
    originZW=projectionMatrix[3].zw;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(centre+destination,1.);
    targetZW=gl_Position.zw;
   }`,
  fragmentShader:`
   varying vec3 tint, eye, destination;
   varying vec2 originZW, targetZW;
   void main(){
    vec3 ray=destination-eye;
    float a=dot(ray.xz,ray.xz);
    float b=dot(eye.xz,ray.xz);
    float d=b*b-a*(dot(eye.xz,eye.xz)-1.155*1.155);
    if(d<=0. || a<.0001)discard;
    float t=(sqrt(d)-b)/a;
    vec3 hit=eye+ray*t;
    if(t<0. || t>1. || hit.y<.18 || hit.y>3.13 || hit.z>.012)discard;
    vec2 zw=mix(originZW,targetZW,t+.0025*(1.-t));
    gl_FragDepth=.5+.5*zw.x/zw.y;
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 })
 const hillside=new T.Mesh(woodland(),material)
 hillside.name='宿舍阳台 · 后山'
 hillside.userData.noWalk=true
 scene.add(hillside)
}
