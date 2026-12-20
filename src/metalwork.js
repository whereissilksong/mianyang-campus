// Three double-sided workbenches. A single fixture definition keeps
// the jaw spacing, crank and pedestal identical at all 30 stations.
import * as T from 'three'
export function metalwork({box,trim,lamp,scene,shadow,surface,barrier}){
 const green='#307952',iron='#89949c',steel='#cbd0cf',ash='#ecd09d'
 const cylinders=[]
 const tube=(color,x,y,z,r,h,axis='y')=>cylinders.push({color,x,y,z,r,h,axis})
 function fixture(x,z,s){
  const a=x-s*.215
  // Green rotary base, two clamping lugs and bright anchor bolts.
  tube(green,a,.943,z,.144,.066)
  tube('#204f40',a,.977,z,.128,.013)
  trim(green,a,.938,z,.162,.049,.379)
  for(const t of [-1,1]){
   tube(steel,a,.962,z+t*.17,.021,.022)
   trim('#808d8e',a,.974,z+t*.17,.023,.005,.006)
  }
  // Fixed jaw, sliding jaw, hardened plates and dovetail.
  trim(iron,a,1.005,z,.413,.065,.173)
  trim('#5d6769',a-.01*s,1.042,z,.285,.018,.084)
  for(const t of [-1,1]){
   trim(steel,a,1.047,z+t*.066,.332,.021,.028)
   const u=a+t*s*.09
   trim(iron,u,1.089,z,.094,.106,.193)
   trim(steel,u-s*t*.05,1.122,z,.017,.052,.204)
   trim('#687478',u,1.066,z+t*.098,.054,.023,.007)
  }
  tube('#52595f',a+s*.222,1.022,z,.032,.173,'x')
  tube(steel,a+s*.316,1.022,z,.041,.063,'x')
  tube(steel,a+s*.324,1.022,z,.01,.222,'z')
  for(const t of [-1,1])tube('#6a7478',a+s*.324,1.022,z+.113*t,.019,.022,'z')
 }
 for(const x of [-3.6,0,3.6]){
  for(const z of [-3.24,0,3.24])lamp(x,z,3.365,1.8)
  const center=-.41
  shadow(x,center,1.57,6.14,.29)
  box(ash,x,.848,center,1.53,.117,6.163)
  for(let j=0;j<6;j++)trim(['#f5daaa','#ebcc96','#eed3a5'][j%3],x+(j-2.5)*.253,.908,center,.251,.007,6.13)
  for(const s of [-1,1]){
   trim('#c2945e',x+s*.768,.813,center,.017,.031,6.15)
   trim('#d7ac72',x+s*.615,.712,center,.093,.157,5.87)
   for(const z of [-3.18,-.41,2.36])box('#dbb17d',x+s*.591,.386,z,.115,.775,.117)
   for(let j=0;j<5;j++){
    const z=center+(j-2)*1.199
    fixture(x+s*.625,z,s)
    const u=x+s*1.044
    tube('#deb67d',u,.483,z,.224,.067)
    tube('#f5dba7',u,.518,z,.219,.011)
    barrier(u,.262,z,.392,.53,.392)
    trim('#596d67',u,.233,z,.073,.442,.068)
    for(const t of [-1,1])trim('#526865',u+t*.128,.222,z,.047,.426,.051)
    trim('#556664',u,.155,z,.28,.05,.057)
    trim('#506260',u,.026,z,.326,.05,.246)
    shadow(u,z,.43,.383,.27)
   }
  }
 }
 const obj=new T.Object3D(),hardware=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16),new T.MeshLambertMaterial(),cylinders.length)
 cylinders.forEach(({color,x,y,z,r,h,axis},i)=>{
  obj.position.set(x,y,z);obj.scale.set(r,h,r)
  obj.rotation.set(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);obj.updateMatrix()
  hardware.setMatrixAt(i,obj.matrix);hardware.setColorAt(i,new T.Color(color))
 })
 scene.add(hardware)
 // Tool wall opposite the door.
 box('#536763',0,1.911,-4.85,6.57,2.142,.117)
 surface(0,2.53,-4.783,5.46,.555,0,(c,w,h)=>{
  c.fillStyle='#354c48';c.fillRect(0,0,w,h)
  c.textAlign='center';c.fillStyle='#f0eed8';c.font='bold 76px Microsoft YaHei'
  c.fillText('金 工 实 训     /     工 具 存 放 区',w/2,93)
 },0,1152,136)
 for(let j=-10;j<=10;j++){
  const x=.288*j
  trim('#b1bebb',x,1.76,-4.762,.054,.547,.044)
  trim(steel,x,2.017,-4.74,j%3?.151:.235,.095,.077)
  trim(j%3?'#c98d4d':'#346852',x,1.492,-4.745,.087,.202,.065)
 }
 for(const s of [-1,1]){
  box('#637a77',4.4*s,1.08,-4.55,1.61,2.16,.63)
  for(const t of [-1,1]){
   trim('#a1b0ab',4.4*s+.39*t,1.09,-4.226,.754,2.083,.036)
   trim('#495e5f',4.4*s+.137*t,1.16,-4.181,.061,.183,.069)
  }
 }
 return {w:12,d:10,x:0,z:4.2,yaw:0,pitch:-12}
}
