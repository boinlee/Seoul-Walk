// One ticket per filling. Punching a ticket is independent of album storage
// and of previous train pictures taken before this visit to the bakery.
export const flavours=[['단팥빵','#933029','#faac61'],['밤빵','#79411f','#efb658'],['딸기빵','#aa3556','#fc8294']];
export const ticketIndex=i=>Number.isInteger(i)&&i>=0&&i<flavours.length;
export const tickets=diary=>[...new Set(Array.isArray(diary.breadPasses)?diary.breadPasses.filter(ticketIndex):[])];
export const punched=(diary,i)=>tickets(diary).includes(i)&&Array.isArray(diary.breadPunches)&&diary.breadPunches.includes(i);
export function punch(diary){
  const i=diary.breadOrder;
  if(!tickets(diary).includes(i)||punched(diary,i))return false;
  diary.breadPunches=[...tickets(diary).filter(n=>punched(diary,n)),i];
  return true
}
export function ticket(canvas,i,stamp){
  const [name,dark,light]=flavours[i],blue='#173e4a',cream='#fff2d0';
  canvas.width=1200;canvas.height=600;canvas.setAttribute('aria-label',name+' 승차권 · '+(stamp?'남영역 도장':'발권'));
  const g=canvas.getContext('2d');
  function box(x,y,w,h,color,r=0){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function disk(x,y,r,color,v=r){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,v,0,0,Math.PI*2);g.fill()
  }
  function words(t,x,y,size,fill,align='left'){
    g.textAlign=align;g.fillStyle=fill;g.font='bold '+size+'px "Noto Sans CJK KR",sans-serif';g.fillText(t,x,y)
  }
  box(0,0,1200,600,cream);box(0,0,1200,100,blue);box(0,538,1200,62,blue);
  words('남영 빵열차',48,69,51,cream);words('NAMYEONG     •     SEOUL WALK',830,65,25,cream,'right');
  words('기념 승차권',1040,64,35,cream,'center');
  words('빵 집',92,205,51,blue);words('남 영 역',489,205,51,blue);
  box(261,183,175,5,dark);
  g.beginPath();g.moveTo(449,185);g.lineTo(421,170);g.lineTo(421,200);g.fillStyle=dark;g.fill();
  g.save();g.beginPath();g.rect(0,100,878,380);g.clip();
  disk(719,350,116,'#ffae66');
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,480);
    for(let x=0;x<=880;x+=4)g.lineTo(x,310+j*58+28*Math.sin(x/85+j)-47*Math.cos(x/71+j*.7));
    g.lineTo(880,480);g.closePath();g.fillStyle=['#e6ce98','#9fab82','#628f78'][j];g.fill()
  }
  g.restore();
  for(let j=0;j<38;j++)box(7+23*j,487,14,13,'#99623c');
  box(0,475,880,13,blue);
  for(let j=0;j<3;j++){
    const x=139+j*157,y=351;
    disk(x,y,63,light,50);
    if(i===0){
      disk(x,y-36,25,dark,12);
      for(let k=-2;k<=2;k++)disk(x+k*17,y+Math.sin(k*4)*7,3,cream,7)
    }else if(i===1){
      disk(x,y-18,46,'#cb6e37',42);disk(x,y+21,60,dark,25);
      for(let k=-1;k<=1;k++)box(x+k*19-3,y-37,6,22,cream,3)
    }else{
      disk(x,y+8,63,'#f49648',40);disk(x,y-8,65,'#fffced',29);
      for(let k=-1;k<=1;k++){disk(x+k*35,y-32,18,'#ee4750',23);disk(x+k*35,y-50,14,'#528757',6)}
    }
    box(x-75,390,150,48,j%2?dark:blue,6);box(x-75,389,150,9,'#ffcb55');
    for(const d of [-1,1]){disk(x+43*d,451,24,blue);disk(x+43*d,451,13,cream)}
  }
  box(529,382,278,52,dark,9);box(540,272,97,113,blue,8);
  box(528,256,121,23,dark,6);box(555,289,67,51,'#ffd281',4);
  box(711,267,33,80,dark);box(700,257,55,19,blue,6);
  box(625,323,154,67,blue,13);
  for(const x of [650,747,768])box(x,322,9,69,'#ffcb55');
  disk(781,351,17,'#ffdb75');
  for(const x of [582,672,753]){disk(x,437,38,blue);disk(x,437,24,'#ffcc6b');disk(x,437,9,dark)}
  box(580,432,174,9,cream,4);
  words('한강대로77길     /     한 장에 한 가지 맛',49,580,25,cream);
  words('NY  00'+(i+1),1040,581,26,cream,'center');
  for(let j=0;j<30;j++)disk(880,10+20*j,4,j<5||j>26?cream:blue);
  words(name,1040,185,49,dark,'center');words('남영역 철길',1040,237,28,blue,'center');
  g.save();g.translate(1040,382);g.rotate(stamp?-.175:0);
  if(!stamp)g.setLineDash([9,9]);
  g.strokeStyle=stamp?dark:'#bb9c78';g.lineWidth=7;g.beginPath();g.arc(0,0,108,0,Math.PI*2);g.stroke();
  if(stamp){
    g.lineWidth=3;g.beginPath();g.arc(0,0,95,0,Math.PI*2);g.stroke();
    words('남영역',0,16,47,dark,'center');words('★',0,-42,32,dark,'center');
    words('승차 완료',0,60,24,dark,'center')
  }else{
    words('전동차',0,-7,32,'#a08063','center');words('사진 도장',0,37,28,'#a08063','center')
  }
  g.restore()
}
