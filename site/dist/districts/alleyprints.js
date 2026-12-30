// Small screen-print editions on the side walls facing the gaps between
// storefronts. One drawing per print, no downloads or per-frame canvas work.
import * as T from 'three';
import {face,ink,cream} from './streets.js';
import {printWalls} from './wausanfronts.js';

const editions=new Map(printWalls.map((row,i)=>[row.join(':'),i]));
const pigments=[
  ['#15374d','#ff91a4','#f8bd55','고양이 라디오','밤 열 시 공개 방송'],
  ['#963d53','#ffbf73','#86e0cf','첫 합주','와우산 소극장'],
  ['#313466','#9ee5e3','#fd92aa','심야 음반','한 장의 추억'],
  ['#753c60','#f9b661','#98dfc8','달빛 옥상','금요일 밤의 재즈'],
  ['#115262','#fba584','#f8dd6e','작은 무대','자유 공연'],
  ['#183a5a','#81dbd7','#ff9d9d','창문 너머','골목 사진 전시']
];
function draw(g,w,h,i){
  const [ink,pop,accent,title,sub]=pigments[i],cream='#fff0c9';
  g.scale(w/1000,h/600);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,c,angle=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,angle,0,2*Math.PI);g.fill()
  };
  const path=(c,...points)=>{
    g.fillStyle=c;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()
  };
  const stroke=(x,y,X,Y,r,c)=>{
    g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  };
  const star=(x,y,r,c)=>path(c,[x,y-r],[x+r*.22,y-r*.23],[x+r*.88,y],[x+r*.22,y+r*.23],[x,y+r],[x-r*.22,y+r*.23],[x-r*.88,y],[x-r*.22,y-r*.23]);
  rect(0,0,1000,600,cream);rect(10,10,980,580,ink);
  g.save();g.beginPath();g.rect(11,11,978,578);g.clip();
  if(i%2){g.translate(1000,0);g.scale(-1,1)}
  // A rising LP over a jagged roof line, with a paper label and groove rings.
  oval(247,256,209,209,accent);
  for(let j=0;j<15;j++){
    const r=200-9*j;oval(247,256,r,r,ink);oval(247,256,r-2,r-2,j%3===0?pop:ink)
  }
  oval(247,256,88,88,accent);oval(247,256,24,24,ink);
  for(let j=0;j<17;j++){
    const x=j*63-18,y=391+Math.sin(j*2.37+i)*66;
    rect(x,y,64,252,pop);rect(x+7,y+6,58,251,ink);
    for(let n=0;n<4;n++)rect(x+15+20*(n%2),y+13+23*(n>>1),12,13,n%3?accent:pop)
  }
  for(let j=0;j<11;j++)star(50+89*j,43+Math.sin(j*9+i)*21,8+5*(j%3),cream);
  const dark='#271f39';
  if(i===1||i===4){
    // The microphone and guitar posters hang on opposite short end walls.
    g.translate(242,306);g.rotate(i===1?.307:-.19);
    if(i===1){
      oval(0,116,132,125,cream);oval(0,19,104,86,cream);
      oval(0,116,119,112,pop);oval(0,19,93,72,pop);
      rect(-21,-182,42,227,dark);rect(-31,-234,62,82,pop);
      for(let q=0;q<5;q++)rect(-22,-149+28*q,44,4,cream);
      oval(0,69,58,58,cream);oval(0,69,48,48,dark);rect(-60,163,120,17,dark);
      for(let q=-2;q<=2;q++)stroke(q*5,-201,q*9,167,2.4,cream)
    }else{
      rect(-11,65,22,208,cream);rect(-85,243,170,19,accent);
      oval(0,-103,116,108,cream);oval(0,22,116,108,cream);rect(-116,-103,232,128,cream);
      for(let j=-4;j<=4;j++){
        const b=91-Math.max(0,Math.abs(j)-2)**2*8;
        rect(-b,-56+28*j,b*2,14,dark)
      }
      stroke(-135,-28,-135,31,17,accent);stroke(135,-28,135,31,17,accent);
      g.strokeStyle=accent;g.lineWidth=17;g.beginPath();g.arc(0,31,135,0,Math.PI);g.stroke()
    }
  }else if(i===3){
    // Tower, moon and two gondolas crossing the ridge.
    oval(262,216,163,163,cream);oval(218,189,147,147,ink);
    path(dark,[-20,553],[184,362],[316,329],[459,433],[571,605],[-13,605]);
    path(cream,[267,358],[282,131],[298,131],[313,349]);
    rect(272,168,38,16,pop);rect(255,104,67,53,cream);rect(241,96,99,16,accent);
    rect(250,113,81,17,dark);rect(286,27,9,75,pop);oval(290,32,8,8,cream);
    stroke(-15,273,476,430,5,cream);
    for(const x of [81,375]){
      const y=278+x*.32;stroke(x,y,x,y+38,9,cream);rect(x-50,y+35,100,78,accent);
      rect(x-42,y+43,84,44,ink);rect(x-4,y+44,8,45,cream)
    }
    for(let q=0;q<9;q++)star(32+53*q,97+48*Math.sin(q*2.1),12,pop)
  }else if(i===2){
    // A cassette with translucent reels.
    g.translate(253,333);g.rotate(-.18);rect(-214,-149,428,298,cream);rect(-203,-138,406,276,dark);
    rect(-184,-117,368,163,pop);rect(-160,-96,320,29,cream);rect(-116,-46,232,76,dark);
    for(const x of [-102,102]){
      oval(x,-8,51,51,dark);oval(x,-8,38,38,cream);oval(x,-8,24,24,ink);
      for(let j=0;j<6;j++)oval(x+Math.cos(j*1.047)*25,-8+Math.sin(j*1.047)*25,6,6,cream)
    }
    path(pop,[-132,137],[-109,70],[109,70],[132,137]);for(const x of [-88,88])oval(x,107,12,12,ink)
  }else{
    // A cat in headphones. The pale paper outline separates its ears
    // and whiskers from the grooves at an oblique viewing angle.
    g.translate(304,352);g.rotate(i%3===0?-.116:.099);
    oval(0,226,133,169,cream);oval(0,228,123,166,dark);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      path(cream,[25,-74],[135,-170],[159,16],[69,8]);
      path(dark,[21,-54],[128,-148],[148,14],[69,8]);
      path(pop,[65,-62],[119,-119],[128,-39]);
      g.restore()
    }
    oval(0,0,151,108,dark);
    for(const d of [-1,1]){
      oval(58*d,1,36,40,cream);oval(57*d+9,-5,17,28,dark);
      oval(57*d+4,-21,6,7,cream);oval(83*d,43,22,9,pop);
      oval(151*d,10,27,54,accent);oval(168*d,9,11,38,pop);
      for(let n=0;n<3;n++)stroke(103*d,33+14*n,190*d,20+35*n,4,cream);
      stroke(0,39,18*d,53,4,cream);stroke(18*d,53,33*d,45,4,cream)
    }
    path(pop,[-13,24],[13,24],[0,40]);rect(-87,114,174,25,pop);
    oval(0,150,21,21,accent);
    if(i%3===0){
      stroke(178,114,178,286,12,cream);oval(178,108,42,60,cream);
      for(let j=-2;j<=2;j++)rect(155,105+13*j,46,5,ink);
      oval(154,195,32,25,pop)
    }else{
      rect(-68,157,153,103,accent);rect(-44,143,48,21,pop);
      oval(10,208,45,45,cream);oval(10,208,34,34,ink);oval(19,196,10,10,pop);
      oval(-75,211,32,29,cream);oval(88,211,32,29,cream)
    }
  }
  g.restore();
  const x=i%2?256:744;
  function text(t,c,sz,y){
    g.fillStyle=c;g.font='900 '+sz+'px sans-serif';g.textAlign='center';g.fillText(t,x,y,428)
  }
  text('WAUSAN   /   0'+(i+1),accent,29,120);
  text(title,cream,102,241);
  rect(x-173,271,346,55,pop);text(sub,ink,35,311);
  for(let j=0;j<5;j++)star(x-144+j*72,370,11+5*(j%2),accent);
  rect(x-210,452,423,94,ink);
  for(let j=0;j<30;j++)rect(x-200+j*13.5,472+10*Math.sin(j*.75),7,44+25*Math.cos(j*.62),j%4?pop:cream)
}
export function alleyPrint(k,f,s,angle,owns,occupied){
  if(s.x<2270||s.x>2293||s.z<3782||s.z>3831)return false;
  const i=editions.get([f.id,s.x,s.z].join(':'));
  if(i===undefined)return false;
  const x=s.x+s.dx*.5,z=s.z+s.dz*.5;
  if(!owns(x,z))return true;
  const p=face(k,x,z,angle),w=Math.min(9.64,s.l-.37),h=Math.min(f.h-.75,w*.645),y=h/2+.52;
  p.box(0,y,.063,w+.18,h+.19,.124,ink);
  const canvas=document.createElement('canvas');canvas.width=w<5?512:1024;canvas.height=canvas.width*.6;
  draw(canvas.getContext('2d'),canvas.width,canvas.height,i);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  m.position.set(...p.point(0,y,.138));m.rotation.y=angle;k.group.add(m);
  const tint=new T.Color(pigments[i][2]).getHex();
  for(const a of [-1,1]){
    const u=a*w*.326;
    p.rod([u,y+h*.5+.125,.022],[u,y+h*.5+.125,.441],.036,ink);
    p.box(u,y+h*.5+.094,.392,.477,.18,.231,ink);
    p.box(u,y+h*.5-.006,.392,.404,.036,.209,cream,0,0,0,true);
    p.glow(u,y+h*.5-.04,.471,1.82,tint)
  }
  p.box(0,.321,.126,w+.19,.048,.04,tint,0,0,0,true);
  occupied.push([x,z]);return true
}
