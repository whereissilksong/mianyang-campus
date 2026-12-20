// Original sleeve art and typeset pages drawn directly into the book textures.
export const optionRect=i=>[38+241*(i%2),215+73*Math.floor(i/2),222,59]
const ink='#172b43',blue='#1649b7'
const letter=i=>'ABCD'[i]
function paint(c){
 function block(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath()
  if(r)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
  c.fill()
 }
 function text(s,x,y,px,color=ink,weight=400,align='left',w=520){
  c.font=weight+' '+px+'px "Microsoft YaHei","PingFang SC",Arial,sans-serif'
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  c.fillText(s,x,y,w)
 }
 function lines(s,x,y,px,step,width,color=ink,weight=400){
  text('',0,0,px,color,weight)
  const measure=t=>c.measureText(t).width
  if(measure(s)<=width){text(s,x,y,px,color,weight);return}
  // Keep a formula together and prefer a break after a Chinese comma.
  let cut=1,best=Infinity
  for(let i=1;i<s.length;i++){
   const a=s.slice(0,i).trimEnd(),b=s.slice(i).trimStart()
   if(/[（({[〈]/.test(a.at(-1))||/^[，。、！？）)}\]²³]/.test(b))continue
   const u=measure(a),v=measure(b)
   const score=Math.abs(u-v)+Math.max(0,Math.max(u,v)-width)*20+
    (/，$/.test(a)?0:/[一-龥]$/.test(a)||/^[一-龥]/.test(b)?150:400)
   if(score<best){cut=i;best=score}
  }
  text(s.slice(0,cut).trimEnd(),x,y,px,color,weight,'left',width)
  text(s.slice(cut).trimStart(),x,y+step,px,color,weight,'left',width)
 }
 function stroke(points,color,weight=1){
  c.lineWidth=weight;c.strokeStyle=color;c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.stroke()
 }
 function shade(x,w,left,right){
  const g=c.createLinearGradient(x,0,x+w,0)
  g.addColorStop(0,left);g.addColorStop(1,right)
  block(x,0,w,546,g)
 }
 return {block,text,lines,stroke,shade}
}
export function drawCover(c,b,index){
 const {block,text,stroke,shade}=paint(c),{title,mark,base,color,accent,tag}=b
 const g=c.createLinearGradient(0,40,300,440)
 g.addColorStop(0,color);g.addColorStop(1,base)
 block(0,0,300,546,g)
 for(let i=0;i<560;i+=22){
  block(i,0,1,546,'#ffffff0c');block(0,i,300,1,'#ffffff0c')
 }
 block(23,24,4,18,accent)
 text('高中数学   /   '+tag,36,34,15,'white',600)
 block(23,66,245,1,'#ffffff75')
 if(!index){
  text('绵阳中学',22,109,37,'white',800)
  text('数学模拟试卷',22,158,32,accent,700)
 }else{
  text(title,22,115,title.length>6?30:39,'white',800,'left',252)
  text('数学  ·  专项练习',24,166,21,accent,700)
 }
 // A different geometric construction for each subject.
 c.save()
 c.translate(152,306)
 for(let j=0;j<=20;j++){
  const a=j*Math.PI/10
  if(index===0||index===3){
   stroke([[Math.sin(a)*111,Math.cos(a)*111],[Math.sin(3*a)*111,Math.cos(3*a)*111]],'#ffffff55',1.2)
  }else if(index===1){
   stroke([[-119+j*12,-100],[-119,107-j*10]],'#ffffff66')
   stroke([[119-j*12,104],[119,-106+j*10]],'#ffffff66')
  }else{
   c.beginPath();c.ellipse(0,0,113,50,a/2,0,Math.PI*2)
   c.strokeStyle='#ffffff46';c.stroke()
  }
 }
 c.restore()
 text(mark,151,302,index===3?71:87,accent,900,'center',194)
 block(0,444,300,102,'#f9f5eb')
 text(index?'数学':'单项选择题',146,474,24,base,800,'center')
 text('原创练习    /    0'+b.questions.length+' 题',146,510,15,color,600,'center')
 shade(272,28,'#00000000','#120d2a55')
 shade(0,9,'#ffffff38','#ffffff00')
}
export function drawSheet(c,b,page,picked){
 const {block,text,lines,stroke,shade}=paint(c)
 const {title,color,questions}=b
 const [q,opts,answer,why]=questions[page]
 const number=String(page+1).padStart(2,'0')
 block(0,0,550,546,'#fffdf6')
 shade(0,28,'#50361944','#65451c00')
 block(36,29,6,23,color)
 text(title,52,41,22,color,700)
 text('数学     /     '+number+' / 0'+questions.length,500,42,17,color,600,'right')
 block(37,69,464,2,color)
 text('单项选择题',38,95,16,'#797673',600)
 text(questions.length===8?'连对加分':'每题 5 分',504,95,15,'#797673',400,'right')
 lines(number+'.  '+q,39,139,23,34,465,ink,600)
 for(let i=0;i<4;i++){
  const [x,y,w,h]=optionRect(i),selected=i===picked,correct=picked!=null&&answer===i
  const fill=correct?'#dcf2e3':selected?'#fbe4df':'#f1f1ed'
  block(x,y,w,h,fill,6)
  text(letter(i),x+31,y+30,21,selected?blue:ink,700,'center')
  text(opts[i],x+60,y+30,22,ink,500,'left',151)
  if(selected){
   c.strokeStyle=blue;c.lineWidth=2.5;c.beginPath()
   c.ellipse(x+31,y+30,19,17,-.53,.1,Math.PI*2+.35);c.stroke()
  }
  if(correct)stroke([[x+w-22,y+14],[x+w-15,y+19],[x+w-5,y+6]],'#1d8461',3)
 }
 for(let i=0;i<3;i++)block(38,403+i*36,463,1,'#cbd1d2')
 if(picked==null){
  text('答题区',39,388,17,'#899297',500)
  text('（      ）',105,387,21,'#899297')
  text('请从四个选项中选出正确答案。',40,424,17,'#687882')
 }else{
  const ok=picked===answer
  text('作答  '+letter(picked),39,386,20,blue,700)
  text(ok?'正确':'订正为 '+letter(answer),137,386,20,ok?'#187860':'#be392c',700)
  lines(why,39,423,19,36,462,ink,500)
 }
 text('绵中校园   ·   原创练习',38,512,15,'#787b80')
 text('—  '+number+'  —',472,513,16,color,700,'right')
}
