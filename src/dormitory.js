import {bath} from './bath.js'
// BV1Px4y1N7hz — white steel bunks with aqua panels, bedding,
// wash counter, long mirror and towels. The connection is estimated.
export function dormitory({box,trim,surface,shadow,floor,lamp,barrier}){
 const w=4.36,d=8.42,h=3.13,white='#eeeede',ice='#d5e1e0',blue='#8ebec9',steel='#929e9c'
 floor(w,d)
 for(const z of [-3.17,-.42,2.47])lamp(0,z,2.715,1.19)
 const quilt=['#9eb9d4','#829ac2','#ccabb6','#a5c8c8','#90b2c4','#b4bfd6','#c1cedb','#8fbea8']
 // Wall-side bunks leave a clear passage between the ladder rails.
 for(const side of [-1,1])for(let j=0;j<2;j++){
  const x=side*1.565,z=-.655+2.067*j,edge=x-side*.49
  shadow(x,z,.99,2.08,.36)
  for(const a of [-1,1])for(const b of [-1,1])
   box(ice,x+a*.49,1.129,z+b*.994,.052,2.258,.059)
  for(let i=0;i<2;i++){
   const y=.388+1.342*i,k=(side+1)*2+2*j+i
   box(ice,x,y,z,1.01,.112,2)
   box('#efefea',x,y+.086,z,.949,.109,1.927)
   trim(quilt[(k+2)%8],x,y+.154,z,.946,.033,1.922)
   trim('#f4f2ef',x,y+.218,z+.706,.66,.124,.378)
   for(let f=0;f<3;f++){
    trim(quilt[k],x,y+.209+f*.079,z-.605,.766,.074,.554-f*.041)
    trim(quilt[(k+3)%8],x,y+.227+f*.079,z-.601,.77,.016,.558-f*.041)
   }
   if(i){
    box(ice,edge,y+.266,z-.256,.046,.048,1.405)
    box(blue,edge,y+.147,z-.261,.044,.206,1.339)
    box(ice,edge,y+.17,z+.457,.044,.282,.051)
   }
   box(ice,x,y+.212,z+.991,1.012,.068,.059)
  }
  for(let m=0;m<3;m++){
   box(m===1?blue:'#b7cccf',x,.175,z+(m-1)*.653,.94,.306,.61)
   trim('#5d787e',edge,.216,z+(m-1)*.653,.032,.063,.137)
  }
  for(const v of [.476,.914])box(ice,edge-side*.085,1.045,z+v,.044,2.083,.041)
  for(let m=0;m<6;m++)box(ice,edge-side*.092,.239+m*.293,z+.695,.041,.04,.475)
 }
 // Partial partition and open connection to the wash area.
 box(white,1.121,.534,-1.954,2.071,1.068,.14)
 for(const x of [.092,1.067,2.034])box('#b78f69',x,1.731,-1.954,.061,1.497,.115)
 box(white,0,2.775,-1.954,w,.708,.14)
 trim('#b78f69',1.091,1.061,-1.954,2.056,.055,.216)
 box(white,-1.776,1.234,-1.954,.7,2.468,.14)
 for(const s of [-1,1]){
  box('#d7d8cc',s*1.604,1.185,3.643,.955,2.37,.638)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const x=s*1.604+(j-.5)*.476,y=.61+i*1.176
   trim('#e4e6de',x,y,3.306,.458,1.135,.045)
   trim('#718889',x+.13,y+.079,3.266,.035,.146,.04)
   for(let k=0;k<3;k++)trim(steel,x,y+.356+k*.046,3.28,.231,.012,.013)
  }
 }
 barrier(1.091,1.731,-1.954,2.05,1.497,.066)
 bath({box,trim,shadow,surface})
 return {w,d,x:-.49,z:3.47,yaw:0,pitch:-9}
}
