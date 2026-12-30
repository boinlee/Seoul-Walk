// Original souvenir designs. Paper colours and inventory keys stay independent
// of the game's clock, the order of visits and the player's album storage.
export const prints=[
  ['은행잎 전차','#165657','#6bbfc1','#ffd78a','#e78b2e'],
  ['노을 전차','#963c3c','#d05c69','#ffcf81','#eb6544'],
  ['달빛 전차','#283b65','#171e51','#937cb2','#56819d']
];
const valid=i=>Number.isInteger(i)&&i>=0&&i<prints.length;
export const passes=d=>Array.isArray(d.tramPasses)?d.tramPasses.filter(p=>p&&valid(p.ink)&&typeof p.stamped==='boolean'):[];
export const currentPass=d=>passes(d).find(p=>p.ink===d.tramInk);
export function filePass(d,ink,punch,save){
  if(!valid(ink))return false;
  const old=passes(d),found=old.find(p=>p.ink===ink);
  if(punch&&(!found||d.tramInk!==ink))return false;
  if(found&&d.tramInk===ink&&(!punch||found.stamped))return true;
  const previous=[d.tramPasses,d.tramInk,d.collection];
  d.tramPasses=[...old.filter(p=>p.ink!==ink),{ink,stamped:punch||!!found?.stamped}];
  d.tramInk=ink;
  const label=prints[ink][0]+(punch?' · 381호 검표 도장':' · 돈의문 기념 승차권');
  if(!d.collection.includes(label))d.collection=[...d.collection,label];
  if(save())return true;
  for(const [i,key] of ['tramPasses','tramInk','collection'].entries()){
    if(previous[i]===undefined)delete d[key];else d[key]=previous[i]
  }
  return false
}

const cream='#fff0ce',ink='#302c42',gold='#ffce59';
function box(g,x,y,w,h,c,r=0){
  g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function dot(g,x,y,r,c,ry=r){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.fill()
}
function type(g,t,x,y,size,c,align='center'){
  g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px "Noto Sans CJK KR",sans-serif';g.fillText(t,x,y)
}
function stroke(g,c,width,...pts){
  g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...pts[0]);
  for(const p of pts.slice(1))g.lineTo(...p);
  g.stroke()
}
export function streetPrint(g,w,h,i){
  g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.scale(w/900,h/442);
  const [,deep,top,bottom,tone]=prints[i],sky=g.createLinearGradient(0,0,0,362);
  sky.addColorStop(0,top);sky.addColorStop(1,bottom);box(g,0,0,900,442,sky);
  const moon=i===2,day=i===0;
  dot(g,day?228:689,119,79,moon?cream:'#fff2ac');
  if(moon){
    for(let j=0;j<48;j++)dot(g,j*67%900,j*41%208,j%3+1,cream);
    dot(g,663,88,65,'#323464')
  }
  for(let j=0;j<3;j++){
    g.fillStyle=[day?'#83b7a0':moon?'#54517d':'#ce7970',day?'#38747e':moon?'#3f385e':'#9b505c',deep][j];
    g.beginPath();g.moveTo(0,442);
    for(let x=0;x<=930;x+=18)g.lineTo(x,178+j*54+29*Math.sin(x*.014+i+j)+28*Math.sin(.025*x+j*3));
    g.lineTo(930,442);g.fill()
  }
  for(let j=0;j<33;j++){
    const x=j*28,y=234+47*Math.sin(j*21.4+i);
    box(g,x,y,28,151,ink);
    for(let m=0;m<3;m++)for(let n=0;n<2;n++)if((j+n+m)%3)box(g,x+4+n*12,y+m*21+9,6,12,bottom)
  }
  if(day||moon){
    const x=day?637:234;
    for(let j=0;j<2;j++){
      const y=195+j*45;
      box(g,x-57,y,114,54,'#ae4941');
      for(let m=-2;m<3;m++)box(g,x+m*20-6,y+9,12,24,cream);
      stroke(g,ink,12,[x-97,y-9],[x-81,y],[x+81,y],[x+97,y-9]);
      g.beginPath();g.moveTo(x-87,y);g.lineTo(x-28,y-29);g.lineTo(x+28,y-29);g.lineTo(x+87,y);g.fillStyle='#15505a';g.fill()
    }
  }else{
    box(g,227,99,16,160,ink);box(g,205,94,59,26,ink);box(g,211,102,47,6,cream);box(g,232,23,6,73,ink)
  }
  // Framing trees, traction wires and track reflections.
  for(const side of [-1,1]){
    const x=450+side*408;box(g,x-10,128,17,254,ink);
    stroke(g,ink,9,[x,195],[x-side*61,124],[x-side*92,95]);
    for(let j=0;j<26;j++){
      const t=1+j*.511;
      dot(g,x+79*Math.sin(t)+side*20,85+52*Math.cos(t*.67),21+j%5*5,j%3?tone:day?gold:moon?'#939ada':'#ffab58')
    }
  }
  box(g,0,372,900,70,deep);box(g,0,397,900,8,ink);box(g,0,388,900,4,cream);
  for(let j=0;j<20;j++)box(g,53*j,415+j%4*3,35,3,bottom);
  stroke(g,ink,4,[-1,32],[412,84],[903,48]);
  stroke(g,ink,6,[376,190],[312,146],[386,91],[515,91],[454,146],[498,190],[376,190]);
  for(const x of [246,525]){
    dot(g,x,356,35,ink);dot(g,x,356,17,'#a76d48');dot(g,x,356,9,cream)
  }
  box(g,155,194,478,166,tone,17);box(g,155,197,478,96,cream,9);
  box(g,144,183,498,22,ink,11);box(g,172,169,441,15,deep,7);
  box(g,155,286,478,9,'#a33937');box(g,152,348,481,12,ink);
  for(let j=0;j<10;j++){
    const x=167+j*46;
    box(g,x,212,38,67,ink,5);box(g,x+4,216,30,58,j%3?'#ffcf77':'#ffecb1',3);
    if(j%3){dot(g,x+18,248,8,deep);dot(g,x+19,265,13,deep,9)}
    box(g,x,227,38,4,deep)
  }
  box(g,312,302,158,39,cream,6);type(g,'서 울   381',391,322,25,ink);
  dot(g,610,319,15,ink);dot(g,610,319,10,cream);
  for(let j=0;j<13;j++)dot(g,85+(j*63)%762,65+(j*69)%296,4,j%2?cream:gold,2);
  g.restore()
}

export function ticketArt(canvas,pass){
  const {ink:i,stamped}=pass,[name,deep]=prints[i];
  canvas.width=1350;canvas.height=660;canvas.classList.add('tramTicket');
  canvas.setAttribute('aria-label',name+' 기념 승차권 · '+(stamped?'381호 검표 완료':'검표 전'));
  const g=canvas.getContext('2d');
  box(g,0,0,1350,660,cream,26);box(g,15,15,1320,630,deep,19);box(g,24,24,1302,612,cream,11);
  box(g,24,24,1302,93,deep);
  type(g,'돈의문   ∙   서울 전차',55,66,46,cream,'left');type(g,'SEOUL    381',981,70,30,cream,'right');
  type(g,'기념 승차권',1177,69,36,cream);
  g.save();g.translate(47,134);streetPrint(g,938,408,i);g.restore();
  type(g,'돈의문',63,587,42,deep,'left');type(g,'흥화문',461,587,34,deep);
  type(g,'서울역사박물관',964,587,42,deep,'right');
  for(const x of [220,565]){
    stroke(g,deep,4,[x,584],[x+95,584]);stroke(g,deep,5,[x+78,571],[x+97,584],[x+78,597])
  }
  for(let y=28;y<641;y+=21)box(g,1012,y,3,10,'#b47e57');
  for(const y of [0,660]){g.globalCompositeOperation='destination-out';dot(g,1014,y,22,'black');g.globalCompositeOperation='source-over'}
  type(g,name,1173,192,41,deep);
  type(g,'제 0381–0'+(i+1)+' 호',1173,569,26,deep);
  g.save();g.translate(1170,376);g.rotate(-.195);
  const stamp=stamped?'#be342e':'#b69469';
  for(const r of [115,101]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=stamp;g.lineWidth=r===115?7:3;g.stroke()}
  type(g,stamped?'검표 완료':'검표 전',0,53,28,stamp);
  type(g,'381',0,-9,70,stamp);type(g,'서 울 전 차',0,-65,18,stamp);
  if(stamped)for(const x of [-83,83]){g.globalCompositeOperation='destination-out';dot(g,x,0,12,'black');g.globalCompositeOperation='source-over'}
  g.restore()
}
