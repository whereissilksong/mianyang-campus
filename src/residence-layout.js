// Local dimensions are estimated metres. The guide is 864 × 2050 pixels.
// 720yun 458XlZb9sP7QLwU3 (roof outlines), PqC9nERi0vQBtNiU (inner elevations).
const scale=.46
export const court=[396,978,-17], floor=3.4
// Half of the former 9.1 m entrance bay. The opening is estimated from the model.
export const passageHalfWidth=4.55
export function fromCourt(x,z){
  const a=court[2]*Math.PI/180
  return [court[0]+(x*Math.cos(a)-z*Math.sin(a))/scale, court[1]+(x*Math.sin(a)+z*Math.cos(a))/scale]
}
function part(x,z,w,d,angle=0,count=6){
  return [...fromCourt(x,z),w/scale,d/scale,angle+court[2],count,'dorm']
}
function entry(parts,size,desc,height=6*floor+3.6){
  const [[u,v]]=parts
  return {u,v,parts,size,desc,height}
}
function wing(side,end,desc){
  const blocks=[
    part(side*36.5,end*26.5,50,15,90),
    part(side*24,end*18,24,10,90,4)
  ]
  if(end>0)blocks.push(part(side*19.25,44,19.5,15,180,4))
  else blocks.push(part(side*14.5,-44,29,15))
  if(end>0 && side>0)blocks.push(part(48.5,28,14,9,90,5))
  return entry(blocks,125,desc)
}
// 720yun: 458XlZb9sP7QLwU3. The two roofs are separate Ls, with
// different axes. Only the street end extends into the space between them.
// Coordinates are metres in the Fenghua courtyard frame.
const qa=-21*Math.PI/180
export const qixinLocal=(x,z)=>[-46+x*Math.cos(qa)-z*Math.sin(qa),-126.25+x*Math.sin(qa)+z*Math.cos(qa)]
export const fromQixin=(x,z)=>fromCourt(...qixinLocal(x,z))
const qPart=(x,z,w,d)=>part(...qixinLocal(x,z),w,d,-21)
export const rearPlans={
 dorm5:[part(-31.5,-72.75,57,17.5),part(-51,-88.25,18,13.5)],
 dorm6:[qPart(0,0,51,16.4),qPart(-17.3,14.7,16.4,13)]
}
export const residenceLayout={
  dorm1:wing(1,1,'靠铭志楼一侧的入口楼，主翼转向院门，外侧还有一段短翼。从毓才路进院，右手边的“静以修身”人物与太阳浮雕面向通道。健康展板延伸到外侧弧廊，往院里走依次是卷帘门和蓝窗。'),
  dorm2:wing(-1,1,'靠校外道路的入口楼，横向短翼与一号楼相对。从毓才路进院，左手边的“俭以养德”乐器与花卉浮雕面向通道。下方是健康展板，向内接卷帘门和蓝窗。'),
  dorm3:wing(-1,-1,'靠校外道路的后排宿舍。两根白色斜柱自地面穿过弧形楼梯，在顶部合拢。北侧横楼的底层穿堂通向航空班宿舍。'),
  dorm4:wing(1,-1,'靠山林一侧的后排宿舍。弧形楼梯的白色斜柱在顶端交汇，与一号楼隔侧通道相望。'),
  dorm5:entry(rearPlans.dorm5,111,'长楼与风华苑横楼平行，靠街一端向后折出短翼。东侧山墙是宿舍入口，从入口绕到楼背后可登上蓝色栏杆连廊。'),
  dorm6:entry(rearPlans.dorm6,113,'靠近后校门，临街一翼折向航空班宿舍。金色楼名朝向露天连廊，外墙有窄窗、成组的网窗及深色百叶机罩。'),
  service:entry([part(30,-85,24,12,0,2)],65,'位于航空班宿舍入口旁的林地边缘。航拍中有树木遮挡，楼体、层数与门窗按手绘图和可用空间估计。',8.5),
  fountain:{u:court[0],v:court[1],parts:[],height:4.5,size:165,desc:'风华苑内院以圆形绿岛和小喷泉为中心。前方是斜向小径和两列行道树，后方的林荫步道通向宿舍横楼。'}
}
