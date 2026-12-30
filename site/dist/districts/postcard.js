import {offices} from './airmail.js';
import {diary,save,collect,btn,el,textInput} from '../journey.js';

const inks=[
  ['단풍','#983333','#d34a39','#f59278','#fbc56f'],
  ['별밤','#263251','#446295','#8479ac','#f1a980'],
  ['솔숲','#1f4944','#26847b','#75b6a0','#ffe2a8']
];
const origin=m=>offices[m.from].name;
export const destination=m=>offices[1-m.from].name;
function stamp(g,x,y,i){
  const [,dark,ink]=inks[i];
  g.save();g.translate(x,y);
  const dot=(u,v,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill()};
  g.fillStyle='#fff4d5';g.fillRect(-76,-82,152,164);
  for(let j=-4;j<=4;j++)for(const s of [-1,1]){
    dot(s*76,j*18,6,'#fff4d5');dot(j*16,s*82,6,'#fff4d5')
  }
  g.fillStyle=ink;g.fillRect(-68,-74,136,148);
  g.fillStyle='#fff5d9';g.beginPath();
  if(i===0){
    for(const [a,b] of [[-2,32],[-49,7],[-33,1],[-44,-29],[-14,-16],[0,-59],[14,-16],[44,-29],[33,1],[49,7],[2,32],[0,39]])g.lineTo(a,b)
  }else if(i===1)for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=j%2?21:46;g.lineTo(Math.sin(a)*r,-12-Math.cos(a)*r)
  }else for(let j=0;j<3;j++){
    const y=j*24-62,w=j*9+25;g.moveTo(0,y);g.lineTo(w,y+43);g.lineTo(-w,y+43);g.closePath()
  }
  g.fill();g.textAlign='center';g.font='bold 19px sans-serif';g.fillText('서 울   0 2',0,61);
  g.translate(-78,35);g.rotate(-.29);g.strokeStyle=dark;g.lineWidth=3.8;g.globalAlpha=.69;
  for(const r of [55,48]){g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()}
  for(let j=-1;j<=1;j++){g.beginPath();g.moveTo(-47,j*15);g.bezierCurveTo(-92,j*15-32,-134,j*15+28,-181,j*15);g.stroke()}
  g.fillStyle=dark;g.font='bold 28px serif';g.fillText('뚝섬',0,8);g.restore()
}
function illustration(m){
  const canvas=el('canvas'),g=canvas.getContext('2d');
  canvas.width=1320;canvas.height=860;
  const [,dark,ink,mid,pale]=inks[m.color],paper='#ffefd0',red='#d93c36',navy='#273247';
  const oval=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const line=(x,y,u,v,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
  const text=(msg,x,y,font,c,width=650)=>{g.font=font;g.fillStyle=c;g.fillText(msg,x,y,width)};
  g.fillStyle=paper;g.fillRect(0,0,1320,860);
  for(let i=0;i<35;i++)for(const y of [0,843])line(i*42-12,y+21,i*42+12,y-3,17,i%2?navy:red);
  g.save();g.beginPath();g.roundRect(32,39,554,782,17);g.clip();
  const sky=g.createLinearGradient(0,39,0,807);
  sky.addColorStop(0,dark);sky.addColorStop(.51,mid);sky.addColorStop(.84,pale);
  g.fillStyle=sky;g.fillRect(32,39,554,782);
  oval(427,443,127,127,'#ffe49c');
  for(let j=0;j<56;j++)oval(32+(j*163)%562,42+(j*113)%381,1+j%3,1+j%3,paper);
  for(const [x,y] of [[449,174],[137,502],[510,535],[75,228]]){
    g.globalAlpha=.66;
    for(let i=-3;i<=3;i++)oval(x+i*29,y,58,38-9*Math.abs(i),paper)
  }
  g.globalAlpha=1;
  for(let i=0;i<15;i++){
    const x=8+i*42,y=581+Math.cos(i*8.55)*79;
    g.fillStyle=i%2?ink:dark;g.fillRect(x,y,50,300);
    for(let j=0;j<16;j++)if(j%3!==i%4){g.fillStyle=pale;g.fillRect(x+7+(j%2)*18,y+11+Math.floor(j/2)*18,9,9)}
  }
  line(111,672,111,351,5,navy);line(111,666,111,423,17,navy);
  oval(111,424,33,12,navy);oval(111,410,30,8,paper);oval(111,402,34,7,navy);
  g.save();g.translate(310,333);g.rotate(-.207);g.lineCap='round';
  for(let s of [-1,1]){
    line(s*43,36,s*43+10,78,9,navy);
    oval(s*43+10,81,22,22,navy);oval(s*43+10,81,12,12,paper)
  }
  oval(-146,-20,30,63,red,-.39);oval(-151,-26,6,38,paper,-.39);
  oval(-21,6,175,49,red);oval(94,3,31,48,paper);oval(123,1,22,46,navy);
  oval(155,2,11,86,navy,.14);oval(158,0,18,16,'#fba947');
  oval(-43,-45,29,30,'#ec9b47');oval(-59,-68,8,15,'#ec9b47');oval(-27,-68,8,15,'#ec9b47');
  oval(-36,-38,23,15,paper);oval(-17,-44,5,4,navy);line(-66,-50,-20,-50,8,navy);
  oval(-38,-50,12,11,navy);oval(-36,-52,5,4,'#bae4e4');
  line(-58,-22,-154,-68,15,'#ffbb3d');
  for(const x of [3,69])line(x,-88,x-23,27,7,navy);
  for(const y of [-89,24]){
    line(-47,y,136,y,23,red);line(79,y,92,y,22,paper);line(110,y,112,y,22,pale)
  }
  g.restore();g.fillStyle=navy;g.fillRect(32,676,563,182);
  text('뚝섬 밤우편',74,752,'bold 55px serif',paper);text('S E O U L   •   N I G H T   M A I L',78,791,'bold 20px sans-serif',pale);
  g.restore();text('나에게,',643,155,'bold 58px serif',dark);stamp(g,1178,146,m.color);
  const lines=[];let row='';
  g.font='36px sans-serif';
  for(const c of m.body){
    if(g.measureText(row+c).width>591){lines.push(row);row=''}
    row+=c
  }
  lines.push(row);
  for(let i=0;i<4;i++){
    const y=321+i*79;
    line(644,y+23,1258,y+23,2,'#d8bba1');
    text(lines[i]||'',647,y,'36px sans-serif',navy,595)
  }
  text(origin(m)+'  →  '+destination(m),646,685,'bold 35px sans-serif',dark,600);
  text(m.date,647,760,'bold 25px sans-serif',ink);
  text(m.air?'날개 소인   •   항공편':'발자국 소인   •   도보편',934,760,'bold 26px sans-serif',ink,315);
  canvas.setAttribute('aria-label',origin(m)+'에서 온 편지. '+m.body);
  return canvas
}
export function openPostcard({modal},m,back){
  const panel=modal('도착한 밤우편','card nightMail',destination(m)+'  ·  '+(m.air?'날개 소인':'발자국 소인'));
  const card=illustration(m);panel.append(card);
  const row=el('div','','row');panel.append(row);
  const link=el('a','엽서 저장','main');link.download='서울산책-뚝섬-밤우편.jpg';
  link.href=card.toDataURL('image/jpeg',.95);row.append(link);
  btn('돌아가기',back,row)
}

export function mailDesk(ctx,office,panel,intro){
  const from=offices.indexOf(office),m=diary.mailbag;
  if(m){
    if(m.from===from){
      panel.append(el('p',destination(m)+'에서 편지를 열 수 있어요. '+(m.air?'날개 소인이 찍혔어요.':'뚝섬역에서 비행기를 타면 날개 소인이 찍혀요.')));
      btn('산책 계속하기',ctx.close,panel,'main')
    }else{
      panel.append(el('p',origin(m)+'에서 '+inks[m.color][0]+' 우표를 붙인 편지가 왔어요.'));
      btn('편지 열기',()=>{
        if(diary.mailbag!==m)return;
        delete diary.mailbag;
        diary.letters.unshift({date:'뚝섬 밤우편  ·  '+m.date,body:m.body,post:m});
        diary.letters=diary.letters.slice(0,80);
        collect(m.air?'뚝섬 밤우편 · 날개 소인':'뚝섬 밤우편 · 발자국 소인');
        openPostcard(ctx,m,ctx.close)
      },panel,'main')
    }
    return
  }
  panel.append(el('p',intro));
  const field=textInput(panel,'다음 골목의 나에게 한 줄','',52);
  const row=el('div','','row');panel.append(row);
  let color=0;
  const choices=inks.map(([name],i)=>btn(name+' 우표',()=>{
    color=i;choices.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  },row,'mini'));
  choices[0].click();
  const hint=el('small','편지는 이 브라우저에만 보관해요.');panel.append(hint);
  field.oninput=()=>{hint.textContent='편지는 이 브라우저에만 보관해요.'};
  btn('우체통에 넣기',()=>{
    const body=field.value.trim().replace(/\s+/gu,' ');
    if(!body){hint.textContent='간직하고 싶은 말을 한 줄 적어 주세요.';field.focus();return}
    const note={from,body,color,air:false,date:new Date().toLocaleDateString('ko-KR')};
    diary.mailbag=note;
    if(!save()){delete diary.mailbag;hint.textContent='저장 공간을 확인해 주세요.';return}
    ctx.close();ctx.toast(destination(note)+'에서 편지를 받아 보세요.',3100)
  },panel,'main')
}
