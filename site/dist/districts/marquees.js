// No new footprints. Fit these bays flush to the existing building edge.
import * as T from 'three';
import {venues,matchFront} from './downtown.js';
import {face,wood,cream,brass,iron,ink,blade,planter,strand} from './streets.js';
import {shop} from './streetlife.js';
import {poster} from './reel.js';
const {sin,cos,PI}=Math;
const garnet=0x7f243a,peacock=0x166369,silver=0xdce0da;
function attendant(k,d){
  const [x,z]=d.door;
  k.stalls.push({x,z,y:0,kind:d.kind,title:d.title,store:d})
}
function playbill(k,p,u,y,v,w,h,i){
  p.box(u,y,v,w+.148,h+.164,.113,brass);
  k.sign('달극장 포스터 '+i,...p.point(u,y,v+.067),w,h,PI-.0079,null,null,false,
    (g,W,H)=>poster(g,W,H,i))
}
function theatre(k,p,w){
  p.shade(0,w,1.04);
  p.shade(0,14.12,2.59);
  p.box(0,3.75,.006,w,7.52,.139,garnet);
  p.box(0,1.79,.097,w-.4,3.59,.158,ink);
  for(let i=-3;i<=3;i++){
    const u=i*1.19;
    p.box(u,1.529,.205,1.123,3.04,.085,0x984135);
    p.box(u,1.782,.267,.952,2.185,.088,i%3?0xffbe7a:0xffe1a6,0,0,0,true);
    for(const y of [.587,2.975])p.box(u,y,.317,1.198,.077,.098,brass);
    p.box(u+.414,1.225,.351,.035,.671,.065,brass)
  }
  for(const s of [-1,1]){
    p.box(s*5.21,1.666,.43,1.98,3.33,.795,garnet);
    p.box(s*5.21,1.768,.866,1.69,1.39,.118,0xffc276,0,0,0,true);
    p.box(s*5.21,1.005,.956,1.86,.101,.433,brass);
    p.sign(s>0?'매표소':'상영 안내',s*5.21,2.886,.897,1.89,.514,'#512233','#ffdda4',true);
    for(const a of [-1,1])p.box(s*5.21+a*.57,1.748,.958,.058,1.413,.069,wood);
    for(let j=0;j<2;j++)playbill(k,p,s*(7.914+j*2.695),1.88,.215,2.062,2.87,j+(s===1?0:2));
    for(let j=0;j<8;j++){
      const u=s*(7.683+j*.602);
      p.box(u,5.484,.156,.312,3.83-.195*j,.378,j%2?brass:garnet);
      p.box(u,5.383,.359,.063,3.22-.18*j,.037,0xffbc67,0,0,0,true)
    }
    p.glow(4.86*s,3.43,2.49,4.09,0xff8354);
    planter(p,s*6.57,.68,.5,0xffbc83)
  }
  p.box(0,4.032,1.251,14.37,1.29,2.62,ink);
  p.sign('오늘 상영     •     달을 따라가는 전차',0,4.033,2.584,13.99,.955,'#ffdc99','#632331');
  const chase=Array.from({length:3},()=>new T.MeshBasicMaterial());
  k.tick(t=>chase.forEach((m,i)=>m.color.setHex(i===Math.floor(t*5)%3?0xff8e4b:0xfff6c9)));
  for(const s of [-1,1]){
    p.box(0,4.042+s*.652,1.292,14.62,.172,2.67,brass);
    for(let i=-23;i<=23;i++)p.cyl(i*.303,4.037+s*.629,2.677,.085,.131,0xffffff,.085,chase[(i*s+24)%3]);
    for(let j=0;j<8;j++)p.ball(7.325*s,4.704,.297*j+.312,.071,.078,.071,cream,true)
  }
  p.box(0,6.104,.593,12.58,3.001,1.04,garnet);
  p.sign('종 로   달 극 장',0,6.128,1.129,11.77,2.568,'#87263a','#ffe6a1',true);
  for(const s of [-1,1]){
    p.box(0,6.117+s*1.398,1.16,12.32,.077,.049,0xffbd5e,0,0,0,true);
    p.box(s*6.988,7.281,.829,.452,8.623,1.646,ink);
    for(const side of [-1,1])p.sign('달\n극\n장',s*6.988+.246*side,7.292,.86,1.529,7.932,'#95253e','#ffd669',true,side*PI/2);
    p.box(s*6.99,7.29,1.681,.138,8.316,.08,0xff6989,0,0,0,true);
    const [x,,z]=p.point(3.99*s,0,1.978);k.pool(x,z,0,14,10,0xff8c48)
  }
  // Gold sunburst and crescent above the marquee.
  for(let i=0;i<29;i++){
    const a=PI*i/28;
    p.rod([1.69*cos(a),7.577+1.69*sin(a),.259],[3.11*cos(a),7.577+3.11*sin(a),.259],.048,0xffae67,true)
  }
  for(let i=0;i<25;i++){
    const a=.99+i*.178,r=.056+.287*sin(PI*i/24);
    p.ball(.89*cos(a)+.27,8.634+.89*sin(a),.52,r,r,.1,0xffe58a,true)
  }
  attendant(k,venues[0])
}

function press(k,p,w){
  p.shade(0,w,1.38);p.box(0,2.006,.038,w,4.009,.127,peacock);
  for(let j=-2;j<=2;j++){
    const u=j*1.18;
    p.box(u,1.494,.112,1.111,2.823,.173,wood);
    p.box(u,1.551,.234,1.032,j?2.04:2.491,.101,0xffce7e,0,0,0,true);
    p.box(u,2.197,.309,1.103,.083,.127,iron);
    if(j)for(let i=0;i<6;i++){
      const c=[0x2a6768,0xcc4837,0xf2ac36,0xffefd0,0x556883,0x805486][(i+j+6)%6];
      p.box(u,.624+i*.161,.477,1.031-.106*(i%3),.127,.424,c);
      p.box(u,.66+i*.161,.692,.788,.02,.024,cream)
    }
  }
  p.box(0,2.97,.74,w,.132,1.382,peacock);
  p.box(0,3.619,.261,w-.113,1.012,.29,brass);
  p.sign('을 지  활 판 소',0,3.626,.418,w-.22,.931,'#1d5253','#ffeabe',true);
  blade(p,'인\n쇄',2.724,4.423,.922,2.37,'#a02f33','#ffe2a1');
  for(let j=-2;j<=2;j++){
    p.cyl(j*1.174,2.813,1.222,.165,.189,brass,.115);
    p.ball(j*1.174,2.711,1.222,.11,.079,.11,cream,true)
  }
  p.box(-2.409,.574,.983,.86,1.151,.116,wood,0,-.116);
  p.sign('서울 엽서\n한 장 인쇄',-2.409,.602,1.101,.764,.899,'#17565c','#ffedb3');
  const [x,,z]=p.point(0,0,1.8);k.pool(x,z,0,10,8);
  attendant(k,venues[1])
}

const items=[
  [/시계|반지|보석|인장/,'clock','시계','금속 세공'],[/다방|다실|찻집|국수/,'coffee','다방','따뜻한 한 잔'],
  [/필름|카메라|인화|현상|사진/,'camera','사진','필름 인화'],[/양복|양장|수선/,'dress','수선','맞춤 양장',7],
  [/라디오|전파|스피커|공구/,'radio','전파','수리 접수'],[/전구|조명|유리등/,'light','조명','오늘의 전구'],
  [/꽃집|화원/,'flower','꽃집','꽃 한 다발',8],[/책|서점|문고|서림/,'book','책방','이달의 책',4],
  [/재즈/,'print','전시','저녁 공연',10],[/.*/,'paper','문구','종이와 잉크']
];
export function oldFront(k,f,s,nx,nz,angle,owns,occupied){
  if(s.x<7500||s.x>8050||s.z<2080||s.z>2680)return false;
  const row=matchFront(f.id,s);
  if(!row)return false;
  const n=row.names.length,w=s.l/n-.084;
  for(const [j,name] of row.names.entries()){
    const t=(j+.5)/n,x=s.x+t*s.dx+nx*.086,z=s.z+t*s.dz+nz*.086;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle);
    if(name==='cinema')theatre(k,p,w);
    else if(name==='활판소')press(k,p,w);
    else{
      const [,item,blade,caption,stock]=items.find(([re])=>re.test(name));
      const seed=Math.floor(x*.873+z*3.4+j*5);
      shop(k,x,z,angle,w,seed%12,5,true,{item,name,blade,caption,n:stock,seed});
      const tint=[0x85ddd3,0xff9485,0xffd36a][seed%3];
      p.box(0,3.538,.293,w,.111,.658,iron);
      p.box(0,3.517,.635,w-.094,.048,.046,tint,0,0,0,true);
      if(seed%3===1)strand(k,p.point(-w*.475,2.34,1),p.point(w*.475,2.34,1),.269,11,[0xff9957,cream,tint],.051);
      if(f.h>6.8&&seed%2===0){
        p.box(0,4.011,.073,w-.117,.678,.176,wood);
        p.sign(caption,0,4.023,.167,Math.min(4.32,w-.242),.611,'#54354a','#ffd794')
      }
    }
    occupied.push([x,z])
  }
  return true
}
