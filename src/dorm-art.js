import {texture} from './shapes.js'

// Draw the two different pierced metal wall ornaments in the local elevation.
// Coordinates are traced by motif, independent of the panorama's perspective.
export function wallArt(right){
 return texture(768,1792,c=>{
  if(typeof Path2D==='undefined')return
  c.scale(2,2);c.lineJoin='round';c.lineCap='round'
  const metal=c.createLinearGradient(70,370,268,853)
  for(const [t,color] of [[0,'#b8d6f8'],[.16,'#f6f9fd'],[.36,'#8fafd6'],[.5,'#e7f1fa'],[.59,'#fffffb'],[.62,'#a5bbd4'],[.76,'#fff1dd'],[1,'#a1afc5']])metal.addColorStop(t,color)
  const dark='#48343c'
  function cast(draw){
   c.save();c.translate(3,4);c.fillStyle='#612a24';c.strokeStyle='#612a24';draw()
   c.restore();c.fillStyle=metal;c.strokeStyle=metal;draw()
  }
  c.textAlign='center';c.textBaseline='middle';c.font='bold 95px KaiTi, STKaiti, serif'
  for(const [i,ch] of [...right?'静以修身':'俭以养德'].entries()){
   cast(()=>c.fillText(ch,192,59+i*94))
  }
  function shape(d,fill=metal){
   const p=new Path2D(d)
   c.fillStyle=fill;c.fill(p);c.strokeStyle=dark;c.lineWidth=1.45;c.stroke(p)
  }
  function line(d,w=5,fill=metal){
   const p=new Path2D(d)
   c.lineWidth=w+2.7;c.strokeStyle=dark;c.stroke(p)
   c.lineWidth=w;c.strokeStyle=fill;c.stroke(p)
  }
  function disk(x,y,r,fill=metal){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
   c.strokeStyle=dark;c.lineWidth=1.5;c.stroke()
  }
  function bird(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   shape('M-51 -10 Q-29 -13 -4 4 Q13 -8 49 0 Q20 -1 3 13 L-8 13 Q-21 -2 -51 -10Z')
   c.restore()
  }
  bird(100,423,1.03);bird(274,398,.64)
  if(right){
   for(let i=0;i<18;i++){
    c.save();c.translate(99,529);c.rotate(i*Math.PI/9)
    shape('M-4 -52 Q-10 -72 2 -89 Q-1 -71 6 -54Z');c.restore()
   }
   disk(99,529,49)
   for(let i=0;i<3;i++)line('M'+(96+i*7)+' 534l'+(43+i*6)+' 111',4)
   // Figure reaching towards the sun, windblown hair and a patterned robe.
   shape('M263 542 Q248 509 272 503 Q311 494 315 540 Q317 573 336 585 Q321 589 304 572 L294 535 L289 566 L270 557 L270 549 L262 547Z')
   shape('M281 553 Q269 590 226 606 L180 556 L158 546 L176 569 L215 626 L268 611 L277 642 Q244 659 211 639 Q165 606 114 652 Q158 634 191 676 Q237 715 312 701 C357 676 323 614 300 582Z')
   line('M274 583 Q218 605 161 538 L148 526',12)
   for(const [x,y,r] of [[287,606,9],[302,623,11],[288,668,19],[315,653,7],[247,672,10],[291,692,5],[232,650,6],[207,657,5]])disk(x,y,r,'#978994')
   shape('M57 644 Q147 600 183 683 Q186 713 165 731 Q177 672 57 644Z')
   line('M45 757 Q103 714 162 726 Q90 746 45 734',6)
   for(const [x,y] of [[101,705],[145,783],[234,731]]){
    for(let i=0;i<4;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/4);line('M0 -24V24',7);c.restore()}
   }
   disk(264,795,45);disk(264,795,34,dark);disk(264,795,25)
   line('M264 775V796L279 802',4,dark)
   for(let i=0;i<3;i++)disk(263,455-i*26,10)
   line('M24 628 L62 620 L100 665 L87 688 L48 703',3)
   for(const a of [[24,628],[62,620],[100,665],[87,688],[48,703]])disk(...a,6)
  }else{
   disk(182,533,81);disk(182,533,64,'#78413f')
   shape('M149 453 L148 533 Q149 564 175 557 Q205 545 198 479 L218 473 Q232 541 201 567 L204 625 L169 634 L167 575 Q123 561 130 466Z')
   line('M141 489 L194 478 L186 535 L161 538',5)
   for(let i=0;i<3;i++)line('M'+(105-i*8)+' 490 q-51 92 47 140',4)
   for(let i=0;i<3;i++)line('M48 '+(737+i*13)+' Q129 '+(582+i*12)+' 299 '+(635+i*11),6)
   for(const [x,y] of [[61,619],[309,559],[132,812]]){
    c.save();c.translate(x,y);c.rotate(-.23)
    line('M0 0V-37H32V-3 M0 -24H31',4);disk(-6,2,8);disk(26,-2,8);c.restore()
   }
   // Curved bouts, f holes, bridge, strings and pegs.
   shape('M251 631 C209 629 207 659 219 688 Q242 714 207 729 C173 778 230 811 261 804 C319 803 321 752 289 721 Q265 696 286 684 Q303 631 251 631Z')
   line('M236 574 L261 800',15);line('M236 578 L261 798',3,dark)
   line('M238 679 Q221 677 230 702 Q236 722 218 717 M267 679 Q278 676 273 699 Q266 714 283 715',4,dark)
   for(const y of [567,583,597])line('M229 '+y+'l21 -3',4)
   line('M226 728 L283 721 M309 684 Q365 664 354 605',5)
   for(let j=0;j<4;j++){c.save();c.translate(315+j*12,673-j*12);c.rotate(j*.21);shape('M0 0 Q-28 -9 -22 -31Q-2 -24 0 0Z');c.restore()}
   for(const [x,y] of [[57,755],[89,773],[111,737],[138,719]]){
    for(let i=0;i<6;i++)disk(x+13*Math.cos(i*Math.PI/3),y+13*Math.sin(i*Math.PI/3),8)
    disk(x,y,8,dark)
   }
   bird(170,848,.94)
  }
 })
}

export function poster(right){
 return texture(1536,260,(c,W,H)=>{
  if(typeof Path2D==='undefined')return
  c.fillStyle='#85402c';c.fillRect(0,0,W,H)
  for(let i=0;i<4;i++){
   const color=(right?['#529c50','#33a8bc','#c44046','#6a9d58']:['#3680a6','#3697b2','#7b9936','#87a14c'])[i]
   c.save();c.translate(i*384+5,5);c.fillStyle='#fffdf5';c.fillRect(0,0,374,250)
   c.fillStyle=color;c.globalAlpha=.17;c.fillRect(0,0,374,56);c.fillRect(0,232,374,18)
   c.globalAlpha=1;c.font='bold 25px Microsoft YaHei';c.textAlign='center'
   c.fillText(['幸福生活','心灵驿站','健康指南','心理健康'][i],187,38)
   for(let j=0;j<2;j++)for(let n=0;n<2;n++){
    const x=11+180*n,y=66+j*83
    c.fillStyle=color;c.fillRect(x,y,68,6)
    c.fillStyle='#898d86'
    for(let k=0;k<7;k++)c.fillRect(x,y+14+8*k,k===6?82:158-(k*11+j*7+n*23)%18,2.8)
   }
   c.restore()
  }
 })
}
