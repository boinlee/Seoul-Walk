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

// Two-colour art prints drying above the paper stock. Draw the silhouettes
// once per motif into the existing street atlas, including their paper border.
function printSheet(g,W,H,i){
  g.save();g.scale(W/160,H/200);
  const paper='#fff1cb',ink=['#244954','#692b4b','#304568','#105351'][i];
  g.fillStyle=paper;g.fillRect(0,0,160,200);
  g.fillStyle=['#f58b57','#ec6979','#6697ab','#e7ad52'][i];g.fillRect(10,10,140,158);
  g.fillStyle=paper;g.beginPath();g.arc(53+i*17,56,30,0,7);g.fill();
  g.fillStyle=ink;
  for(let x=10;x<150;x+=10){
    const h=25+Math.floor(19*(1+sin(x*3.1+i*.94)));
    g.fillRect(x,168-h,10,h)
  }
  if(i%2===0){
    g.fillRect(93,54,7,87);g.fillRect(94,19,4,44);
    g.fillRect(81,47,31,20);g.fillRect(88,39,17,9);
    g.fillStyle=paper;g.fillRect(82,51,29,4)
  }else{
    g.fillRect(10,115,140,53);g.fillStyle=paper;g.fillRect(10,130,140,2);
    for(let j=0;j<11;j++)g.fillRect(31+((27*j)%91),138+2.4*j,18,1.8)
  }
  g.fillStyle=ink;g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('S E O U L   /   0'+(i+1),80,189);
  g.restore()
}
function press(k,p,w,angle){
  p.shade(0,w,1.38);p.box(0,2.006,.038,w,4.009,.127,peacock);
  for(let j=-2;j<=2;j++){
    const u=j*1.18;
    p.box(u,1.494,.112,1.111,2.823,.173,wood);
    k.rainSources?.push([...p.point(u,1.523,.234),1.03,2.1,0xffc57d,angle]);
    p.box(u,1.551,.234,1.032,j?2.04:2.491,.101,0xffce7e,0,0,0,true);
    p.box(u,2.197,.309,1.103,.083,.127,iron);
    if(j)for(let i=0;i<6;i++){
      const c=[0x2a6768,0xcc4837,0xf2ac36,0xffefd0,0x556883,0x805486][(i+j+6)%6];
      p.box(u,.624+i*.161,.477,1.031-.106*(i%3),.127,.424,c);
      p.box(u,.66+i*.161,.692,.788,.02,.024,cream)
    }
  }
  // The second-floor bindery stays visible above the awning from the
  // opposite pavement. Brass frames pick up the last light of the day.
  p.box(0,5.162,.084,w-.12,2.236,.187,0x713c35);
  for(let i=-2;i<=2;i++){
    const u=i*1.18;
    p.box(u,5.173,.215,1.109,1.59,.104,ink);
    for(const side of [-1,1]){
      p.box(u+side*.258,5.164,.279,.448,1.415,.053,i%2?0xfead62:0xffd28b,0,0,0,true);
      p.box(u+side*.258,5.503,.321,.496,.06,.048,wood)
    }
    p.box(u,4.453,.393,1.2,.112,.56,brass);
    if(!i)continue;
    const n=i<0?i+2:i+1;
    p.box(u,2.42,.359,.041,.394,.044,brass);
    p.box(u,1.892,.371,.565,.69,.045,wood);
    k.sign('을지 활판소 판화 '+n,...p.point(u,1.892,.398),.526,.651,angle,null,null,false,
      (g,W,H)=>printSheet(g,W,H,n));
    p.box(u,2.224,.422,.079,.112,.063,brass);
    if(Math.abs(i)===1)planter(p,u,1,.307,i<0?0xe95454:0xfbb54e)
  }
  for(const y of [4.189,6.25])p.box(0,y,.224,w,.169,.476,peacock);
  p.box(0,6.223,.491,w,.047,.064,0xffbf62,0,0,0,true);
  p.box(0,2.97,.74,w,.132,1.382,peacock);
  p.box(0,3.619,.261,w-.113,1.012,.29,brass);
  p.box(0,3.62,.392,w-.218,.929,.065,0x1d5253);
  p.sign('을지 활판소',0,3.626,.431,3.615,.859,'#1d5253','#ffeabe',true);
  for(const side of [-1,1]){
    p.box(side*.417,1.361,.349,.043,.611,.074,brass);
    p.box(side*(w*.5-.127),1.483,.243,.121,2.96,.352,brass)
  }
  p.sign('영업 중',0,2.051,.345,.624,.256,'#a32f36','#ffedbe');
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

// Suspend the lanterns from the bindery wall, without adding columns in
// the narrow approach. Each face reads left to right from its own end.
function printingLane(k,p,j,angle){
  const label=j===1?'을지활판골목':j===7?'엽서인쇄':'';
  const gold=0xffce78,apricot=0xffac83,lagoon=0x77e0db;
  p.box(0,6.11,.14,.287,2.97,.36,iron);
  p.box(0,5.116,3.84,.119,.143,7.693,ink);
  for(const z of [3.36,7.589]){
    p.rod([0,7.55,.16],[0,5.12,z],.032,iron);
    p.box(0,5.12,z,.18,.196,.148,brass)
  }
  if(j!==7)strand(k,p.point(.074,5.091,7.59),p.point(20.48,5.091,7.59),.812,26,[gold,apricot,cream,lagoon],.071);
  const count=label.length||5,step=j===7?.998:.912;
  const inks=['#205767','#923d4a','#b65737','#18575b','#703953','#334f69'];
  for(let i=0;i<count;i++){
    const a=i-(count-1)*.5,v=4.427+step*a,h=4.196+.042*a*a;
    p.rod([0,h,v],[0,5.115,v],.02,brass);
    if(label){
      const w=j===7?.887:.801;
      p.box(0,h,v,.155,w+.04,w+.022,iron);
      for(const side of [-1,1]){
        const n=side===-1?i:count-1-i;
        p.sign(label[n],side*.084,h,v,w-.056,w-.041,inks[n],'#ffeabb',true,side*PI*.5)
      }
      p.box(0,h-w/2-.03,v,.164,.04,w*.79,gold,0,0,0,true);
      p.ball(0,h-w/2-.115,v,.055,.069,.055,i%2?lagoon:apricot,true)
    }else{
      // Prints clipped to opposite sides of a string, with a small gold peg.
      p.box(0,h,v,.052,.91,.731,wood);
      for(const side of [-1,1]){
        const n=i%4;
        k.sign('을지 활판소 판화 '+n,...p.point(side*.034,h,v),.696,.866,angle+side*PI*.5,null,null,false,
          (g,W,H)=>printSheet(g,W,H,n))
      }
      p.box(0,h+.446,v,.15,.184,.093,brass)
    }
  }
  for(const v of [1.404,7.44]){
    p.rod([0,5.12,v],[0,4.68,v],.027,iron);
    p.cyl(0,4.32,v,.245,.681,apricot,.247,true);
    for(const s of [-1,1])p.cyl(0,4.324+.335*s,v,.267,.065,ink);
    p.cyl(0,3.84,v,.037,.276,gold,.06,true);p.glow(0,4.254,v,1.84,gold)
  }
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
    if(f.id===2062400&&[1,4,7].includes(j))printingLane(k,p,j,angle);
    if(name==='cinema')theatre(k,p,w);
    else if(name==='활판소')press(k,p,w,angle);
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
