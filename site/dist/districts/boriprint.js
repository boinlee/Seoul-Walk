import {bookTitle,storyShops,inkCount} from './pildong.js';

// A printed scene uses the same drawing on a shop window, the paper carried
// by the walker, the preview and the six-frame sheet. Only six picks are saved.
const ink='#412c3a',paper='#fff3d8',brass='#ffca68',red='#d7453b',sea='#22697a';
const skies=[
 ['#95d8ed','#ffe9ad','#578392'],['#78b9d5','#ffcd95','#446d82'],
 ['#feb478','#ffe3ae','#b55c46'],['#c76a8e','#ffd59e','#693f66'],
 ['#685da0','#ffab84','#3e3c67'],['#233058','#ad7392','#302c52']
];
function brush(g){
  const paint=(c,o,r=4)=>{g.fillStyle=c;g.fill();if(o){g.strokeStyle=o;g.lineWidth=r;g.stroke()}};
  const path=(d,c,o,r=4)=>{
    const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}
    if(o){g.lineWidth=r;g.strokeStyle=o;g.stroke(p)}
  };
  const rect=(x,y,w,h,c,r=0,o,n)=>{g.beginPath();g.roundRect(x,y,w,h,r);paint(c,o,n)};
  const dot=(x,y,w,c,h=w,o,n)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);paint(c,o,n)};
  const text=(v,x,y,size,c,w=574,align='center')=>{
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
    g.font='800 '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';g.fillText(v,x,y,w)
  };
  const star=(x,y,r,c)=>{g.save();g.translate(x,y);g.scale(r/10,r/10);path('M0 -14 Q1 -1 10 0 Q1 1 0 14 Q-1 1 -10 0 Q-1 -1 0 -14',c);g.restore()};
  const at=(x,y,size,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(size,size);fn();g.restore()};
  return {rect,dot,text,star,path,at}
}
export function sceneArt(g,w,h,i,picks){
  g.save();g.scale(w/600,h/370);g.beginPath();g.rect(0,0,600,370);g.clip();g.lineJoin='round';g.lineCap='round';
  const {rect,dot,star,path,at}=brush(g),alt=picks[i]===1;
  const [top,end,town]=skies[i],sky=g.createLinearGradient(0,0,0,342);
  sky.addColorStop(0,top);sky.addColorStop(1,end);rect(0,0,600,370,sky);
  const envelope=picks[0]===1?'#6ad5e5':'#ffa64a',petal=picks[4]===1?'#ff7395':'#ffcf36';
  dot(445-i*46,88+i*10,65,paper);
  for(let j=0;j<12;j++){
    const x=(j*193+41*i)%629,y=(j*71+14*i)%134+17;
    if(i<3)dot(x,y,23+(j%4)*13,'#fff6db8f',6+j%3*3);
    else star(x,y,4+j%5,paper)
  }
  path('M0 221 L62 169 L107 191 L196 147 L232 161 L393 94 L537 172 L575 150 L600 163 V370 H0Z',town+'73');
  for(let j=0;j<16;j++){
    const y=212+42*Math.sin(j*1.393+i*2),x=j*40-7;
    rect(x,y,38,194,town,2);rect(x+12,y-9,17,12,town);
    for(let m=0;m<4;m++)for(let k=0;k<2;k++)if((j+m+k)%3)rect(x+6+16*k,y+8+16*m,9,8,brass)
  }
  if(i===3&&alt){
    rect(0,254,600,116,'#397b9c');
    for(let j=0;j<30;j++)rect((j*97)%580,260+(j*53)%110,8+j%5*6,3,j%3?'#7ae1d6':paper);
    for(let j=0;j<=4;j++)path('M'+j*150+' 288 q75 -140 150 0',null,paper,10);
    rect(0,244,600,15,ink);rect(0,245,600,4,brass)
  }else{
    const x=447;
    rect(x-5,61,10,151,ink);rect(x-1,22,3,58,red);
    rect(x-19,72,38,23,ink,6);rect(x-23,76,46,9,paper,3);rect(x-13,49,26,17,ink,3);
    rect(0,298,600,72,i<3?'#904e43':'#322c50');rect(0,298,600,8,brass);
    for(let j=0;j<32;j++)rect(j*21,320+j%4*14,15,3,'#fca87077')
  }
  function stamp(x,y,r){
    rect(x-r,y-r,r*2,r*2,paper,4,ink,2);
    rect(x-r*.82,y-r*.82,1.64*r,1.64*r,sea,3);
    if(picks[1]===1)star(x,y,r*.52,brass);
    else{dot(x,y,r*.56,brass);dot(x+r*.23,y-r*.24,r*.47,sea)}
  }
  function letter(){
    rect(-85,-53,170,106,envelope,8,ink,6);
    path('M-80 -47 L0 11 L80 -47 M-80 47 L-27 0 M80 47 L27 0',null,ink,4);
    dot(0,10,14,red,14,ink,3);star(0,10,7,paper);
    if(i>0&&picks[1]!==null)stamp(59,-30,17)
  }
  function flower(){
    path('M0 6 Q7 40 -5 93',null,'#145748',8);
    path('M1 57 Q-48 54 -41 25 Q-7 25 1 57 M1 71 Q11 28 45 32 Q40 61 1 71','#6eb273',ink,3);
    if(picks[4]===1)path('M-36 -41 L-12 -22 L1 -47 L16 -23 L37 -40 Q43 23 0 22 Q-44 22 -36 -41',petal,ink,5);
    else{
      for(let j=0;j<5;j++)dot(Math.sin(j*1.256)*23,Math.cos(j*1.256)*22,19,petal,21,ink,3);
      dot(0,0,15,'#ff8a33')
    }
  }
  function sparrow(){
    path('M-53 31 Q-119 47 -154 15 Q-169 32 -121 64 L-149 71 Q-123 94 -55 74','#965042',ink,6);
    dot(-4,13,105,'#b36d4d',99,ink,6);dot(16,40,77,paper,66);
    dot(18,-48,93,'#995235',76,ink,6);
    path('M-62 -44 Q-41 -78 10 -54 Q52 -85 98 -54 Q122 13 26 22 Q-58 28 -62 -44',paper);
    dot(-44,-17,20,'#754136',16);dot(76,-17,16,'#754136',14);
    for(const x of [-13,55]){dot(x,-32,10,ink,14);dot(x+3,-37,3.9,'#fff')}
    dot(-25,-7,12,'#fa9785',6);dot(63,-7,10,'#fa9785',6);
    path('M10 -18 L46 -16 L26 0 Z',brass,ink,3);
    path('M-76 -88 Q-77 -144 18 -147 Q90 -148 94 -97 Z',red,ink,6);
    path('M-71 -99 Q15 -92 116 -108 Q123 -87 65 -84 L-66 -79Z','#633347',ink,5);
    rect(-14,-131,43,27,brass,5,ink,3);path('M-12 -128 L8 -113 L27 -128',null,ink,3);
    path('M50 18 Q31 48 -60 89',null,ink,19);path('M50 18 Q31 48 -60 89',null,'#318891',11);
    rect(-91,54,100,63,sea,13,ink,5);rect(-90,52,99,35,'#4cabb0',10,ink,4);rect(-51,78,19,19,brass,4,ink,3);
    path('M-51 21 Q-171 -90 -157 -32 Q-147 11 -127 20 Q-149 29 -122 48 Q-82 71 -51 21','#ce8254',ink,6);
    path('M-122 6 Q-97 33 -83 29',null,'#ffe2a5',8);
    path('M14 107 l8 22 l24 -3 M-26 113 l-6 18 l23 1',null,ink,7)
  }
  const birdX=[190,185,205,209,168,140][i];
  at(birdX,i===5?203:185,i===5?.81:.99,[.025,-.12,.099,-.18,.089,0][i],sparrow);
  if(i===0)at(397,218,1.2,-.17,letter);
  if(i===1){at(401,244,1.02,.14,letter);at(428,118,1,-.11,()=>stamp(0,0,58))}
  if(i===2){
    if(alt)path('M374 209 Q310 107 459 112 Q574 120 514 214 L511 284 H375Z','#ffdc8e','#9c4d27',14);
    else{dot(443,219,105,'#ec9645',73,ink,6);dot(421,194,56,'#ffbb5a',32);for(let j=0;j<11;j++)dot(433+35*Math.sin(j*5),185+15*Math.cos(j*2),4,ink,2)}
    at(275,244,.55,-.12,letter)
  }
  if(i===3){at(297,245,.7,.13,letter);rect(12,11,576,348,'#0000',0,ink,12);for(let j=0;j<17;j++)for(const y of [12,344])rect(19+j*34,y,18,12,paper,2)}
  if(i===4){at(288,248,.71,.14,letter);for(let j=0;j<3;j++)at(392+56*j,202-(j%2)*51,1.11,(j-1)*.35,flower)}
  if(i===5){
    if(!alt)path('M474 247 C638 302 607 60 521 84 Q453 106 514 158 Q559 185 465 202','#db7c45',ink,7);
    for(const s of [-1,1]){
      if(alt)path(s<0?'M356 182 L358 82 L429 143Z':'M439 143 L512 82 L514 182Z','#ffbf7c',ink,6);
      else dot(431+54*s,127,25,'#b06343',30,ink,5)
    }
    dot(435,252,75,'#c97542',82,ink,6);dot(435,184,88,alt?'#ffbf7c':'#d8894f',72,ink,6);
    dot(435,214,49,paper,34);for(const x of [400,470])dot(x,179,9,ink,13);
    dot(435,199,10,ink,7);path('M420 216 Q435 231 450 216',null,ink,4);
    if(picks[4]!==null)at(495,140,.52,.25,flower);
    at(298,254,.848,-.13,letter)
  }
  for(const [x,y] of [[62,36],[335,68],[537,202],[322,161]])star(x,y,10,paper);
  g.restore()
}
export function page(canvas,picks){
  canvas.width=1380;canvas.height=1824;
  const g=canvas.getContext('2d'),{rect,text,dot,star}=brush(g);
  rect(0,0,1380,1824,paper);rect(0,0,1380,17,red);
  text('을지로에서 필동까지     /     서울 산책 그림책',73,77,31,sea,1138,'left');
  text(bookTitle,70,168,93,ink,982,'left');
  dot(1214,130,81,red);star(1214,76,10,paper);text(inkCount(picks)+' / 6',1214,142,41,paper);
  for(const [i,b] of storyShops.entries()){
    const x=66+(i%2)*636,y=257+Math.floor(i/2)*493,v=picks[i];
    rect(x-4,y-4,620,476,ink,12);rect(x,y,612,468,'#fffaf0',8);
    if(v!==null){
      g.save();g.translate(x+6,y+6);sceneArt(g,600,370,i,picks);g.restore();
      text(b.goods.dialog[v+3][1],x+306,y+440,26,ink,579)
    }else{
      rect(x+6,y+6,600,370,'#eddcc7',4);text('다음 장면을 기다려요',x+306,y+201,31,'#956b59');
      text(b.title+'에서 이야기를 골라 주세요.',x+306,y+440,25,ink,570)
    }
    text('0'+(i+1)+'    '+b.title,x+306,y+400,23,sea,527)
  }
  text('서울 산책     ◆     내가 기억하고 싶은 서울',690,1768,31,sea)
}
