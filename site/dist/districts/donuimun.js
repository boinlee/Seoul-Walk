// The named wall segments come from the Seoul pack. Shop goods, window
// paintings and period signage are original scenery for the walk.
import * as T from 'three';
import {face,blade,cream,iron,wood,brass,ink,planter,strand} from './streets.js';
import {shopGlass,ricePanel} from './oldshops.js';
import {tramFront} from './tramfront.js';
import {poster} from './reel.js';
import {studio} from './saemunan.js';
const maroon=0x8b3034,jade=0x236060,blue=0x294766,mustard=0xd58b39;
const colors=[maroon,jade,blue,mustard],bulbs=[0xffc46b,0xffe8ab,0xff9565];
const fronts=new Map([
  [7488800,[[6085.4,2351.8,'건축의 시간'],[6050.1,2364.6,'서울도시건축센터']]],
  [7488900,[[6048.2,2346.8,'골목 산책 안내'],[6052.9,2357.1,'돈의문 마을안내소']]],
  [7817000,[[6091.2,2347.3,'골목 다방']]],
  [7817300,[[6100.3,2346.6,'삼대가옥']]],
  [7817400,[[6107.2,2345.8,'달력 가게']]],
  [14739400,[[6099.4,2352.7,'돈의문구락부']]],
  [14739800,[[6111.3,2344.9,'막걸리 홍보관']]],
  [14739900,[[6114.3,2337,'서대문여관']]],
  [14740000,[[6105.2,2331.7,'새문안 만화방']]],
  [14740500,[[6114.6,2332.5,'별빛 문방구']]],
  [14740800,[[6125.3,2337,'서울 시계점'],[6132.8,2341.9,'생활사전시관']]],
  [14740900,[[6121.8,2330.2,'새문안극장'],[6128.6,2335,'오늘 상영']]],
  [14741000,[[6144,2323,'삼거리이용원']]],
  [14741200,[[6137.4,2329.2,studio.title]]],
  [5969300,[[6171.3,2305.6,'옛 서울의 하루']]]
]);
export function matchDonuimun(id,s){
  return fronts.get(id)?.find(([x,z])=>x===s.x&&z===s.z)?.[2]
}

export function cameraBox(p,u,y,v,size=1){
  const lens=v+.235*size;
  p.box(u,y,v,.79*size,.557*size,.42*size,ink);
  p.box(u,y+.19*size,v,.81*size,.132*size,.436*size,cream);
  p.box(u,y+.316*size,v,.32*size,.114*size,.352*size,iron);
  p.box(u+.247*size,y+.19*size,lens,.101*size,.066*size,.014*size,ink);
  for(const [r,c,d] of [[.234,brass,.076],[.199,ink,.143],[.143,0x33516c,.151],[.092,0x242437,.162]])
    p.rod([u,y,lens],[u,y,lens+d*size],r*size,c);
  p.ball(u-.046*size,y+.071*size,lens+.164*size,.035*size,.034*size,.01,cream,true)
}
function playbill(k,p,a,u,y,v,w,h,i){
  p.box(u,y,v,w+.129,h+.14,.043,brass);
  k.sign('새문안 포스터 '+i,...p.point(u,y,v+.026),w,h,a,null,null,true,(g,W,H)=>poster(g,W,H,i))
}
function theatre(k,p,a,w,name){
  const main=name==='새문안극장';
  p.box(0,3.26,.043,w,6.52,.117,0x76283b);
  p.box(0,1.54,.121,w-.21,2.99,.071,0x402938);
  if(main){
    for(let j=-1;j<=1;j++){
      p.box(j*.844,1.318,.182,.797,2.602,.089,wood);
      p.box(j*.844,1.45,.238,.656,1.856,.05,0xffba69,0,0,0,true);
      p.box(j*.844+.294,1.149,.28,.051,.647,.053,brass)
    }
    for(const s of [-1,1]){
      playbill(k,p,a,2.59*s,1.48,.189,1.61,2.18,s>0?0:1);
      for(let i=0;i<4;i++)p.box(s*(2.65+.32*i),4.89,.193,.141,2.88-i*.31,.193,brass)
    }
    p.box(0,4.893,.311,5.69,1.68,.369,ink);
    p.sign('새 문 안 극 장',0,4.893,.506,5.47,1.456,'#812a39','#ffdfa2',true);
    blade(p,'극\n장',3.61,4.54,.84,2.25,'#ad3243','#fff3bc')
  }else{
    for(const s of [-1,1])playbill(k,p,a,1.088*s,1.46,.192,1.59,2.269,s>0?2:3);
    p.sign('오늘 상영',0,4.97,.118,w-.306,.943,'#682333','#ffd99b',true)
  }
  p.shade(0,w,.917);
  p.box(0,3.321,.461,w,.836,.921,ink);
  p.sign(main?'오늘의 영화  ·  달을 따라가는 전차':'매 표 소',0,3.329,.937,w-.177,.593,'#ffdea1','#562536');
  for(const s of [-1,1]){
    p.box(0,3.32+s*.443,.482,w+.04,.093,1,brass);
    for(let j=-12;j<=12;j++)p.ball(.038*w*j,3.32+s*.443,.994,.066,.066,.055,0xffe090,true)
  }
  const [x,,z]=p.point(0,0,1.26);
  k.pool(x,z,a,w,6.32,0xff9b52)
}
function barber(k,p){
  const x=2.88;
  p.box(x,2.73,.478,.069,.064,.841,iron);
  // The stripes rotate on one cylinder. Its geometry and texture belong
  // to the same streamed block as the front window.
  const paper=document.createElement('canvas');paper.width=paper.height=128;
  const g=paper.getContext('2d');
  for(let i=-5;i<6;i++){
    g.fillStyle=['#f9e3bd','#b62932','#fff5dc','#255b99'][(i+8)%4];g.beginPath();
    g.moveTo(0,i*32);g.lineTo(128,128+i*32);g.lineTo(128,161+i*32);g.lineTo(0,32*i+33);g.fill()
  }
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
  const pole=new T.Mesh(new T.CylinderGeometry(.15,.15,1.21,18),new T.MeshBasicMaterial({map}));
  pole.position.set(...p.point(x,2.038,.869));k.group.add(pole);k.tick(t=>{pole.rotation.y=-t*1.67});
  for(const s of [-1,1])p.cyl(x,2.05+s*.637,.869,.182,.143,iron);
  p.ball(x,2.846,.869,.173,.184,.173,cream,true);p.glow(x,2.847,.869,1.75,0xffba64)
}
function windowRow(k,p,a,name,width,seed){
  const c=colors[seed%4],small=width<5,studioFront=name===studio.title,barberFront=name==='삼거리이용원';
  const w=width-.03,u=w*.327;
  p.box(0,1.631,.049,w,3.262,.092,c);
  p.box(0,1.33,.122,w-.27,2.398,.079,wood);
  for(const side of [-1,1]){
    const mid=(w+1.051)*.25*side,span=(w-1.57)*.5;
    p.box(mid,1.449,.173,span,1.859,.051,barberFront?0x8ebfc0:0xffc47b,0,0,0,true);
    p.box(mid,2.168,.212,span,.058,.044,wood);
    for(let i=-1;i<=1;i++)p.box(mid+i*span*.268,2.277,.212,.043,.293,.043,wood);
    p.box(mid,.531,.247,span+.11,.092,.248,wood);
    if(studioFront){
      cameraBox(p,mid,1.089,.29,1.26);
      for(const s of [-1,1])p.box(mid+s*.815,1.319,.237,.53,1.526,.146,maroon);
      p.sign(side<0?'증명사진':'가족사진',mid,1.848,.226,1.292,.332,'#322a31','#fff2ce')
    }else if(barberFront){
      p.box(mid,1.566,.216,1.469,1.168,.047,brass);
      p.box(mid,1.572,.244,1.365,1.061,.023,0x4f6d79);
      p.box(mid,1.08,.285,1.354,.625,.158,maroon);
      p.box(mid,1.406,.287,.76,.238,.207,maroon);
      for(const s of [-1,1])p.ball(mid+s*.865,1.882,.259,.083,.088,.083,cream,true)
    }else if(!shopGlass(k,p,a,name,mid,span,side)){
      for(let j=0;j<2;j++){
        const y=.632+.67*j;
        p.box(mid,y,.236,span,.069,.161,wood);
        const n=Math.floor(span/.202);
        for(let i=0;i<n;i++){
          const h=.296+.179*Math.cos(i*17.33+j+seed),x=mid+(i-(n-1)/2)*span/n;
          const color=[0x8e3743,0xe89f52,0xffe5af,0x355364,0x427165][(i+seed+j)%5];
          if(seed%2){
            p.box(x,y+h/2,.261,.155,h,.106,color);
            p.box(x,y+h*.715,.324,.123,.04,.019,cream)
          }else{
            p.cyl(x,y+h/2,.261,.076,h,color,.052);
            p.cyl(x,y+h,.261,.032,.091,cream)
          }
        }
      }
    }
  }
  p.box(0,1.272,.189,1.156,2.544,.132,ink);
  p.box(0,1.39,.267,.934,1.879,.053,0xffca80,0,0,0,true);
  for(const y of [.443,1.218,1.967])p.box(0,y,.314,1,.062,.045,wood);
  p.box(.323,1.229,.344,.04,.56,.088,brass);
  p.box(0,2.927,.173,w,.779,.304,cream);
  p.sign(name,0,2.927,.337,w-.148,.668,c,cream,true);
  p.box(0,2.497,.303,w,.109,.619,iron);
  for(const s of [-1,1]){
    p.box(s*w*.46,1.238,.211,.091,2.47,.192,c);
    p.glow(s*u,2.309,.334,1.41,0xffbe7b)
  }
  if(studioFront){
    blade(p,'사\n진\n관',-3.144,3.001,.802,2.606,'#1c4e55','#ffe9b0');
    for(let i=-6;i<=6;i++)p.ball(.512*i,2.478,.617,.062,.061,.064,0xffde8b,true);
    const [x,z]=studio.door;
    k.stalls.push({x,z,y:0,kind:studio.kind,title:name,store:studio});
    for(const s of [-1,1])planter(p,s*3.141,.516,.32,0xe77067)
  }
  if(barberFront)barber(k,p);
  if(!small&&!barberFront&&!studioFront&&seed%2)blade(p,name.slice(-2).split('').join('\n'),w*.389,3.351,.585,1.489,'#8a3544','#ffe1a2');
  p.shade(0,w,.427)
}
function exhibition(k,p,a,w,i){
  p.box(0,1.673,.018,w,3.339,.05,0x6f3c38);
  for(let j=-3;j<=3;j++)p.box(0,1.653+j*.449,.053,w,.031,.026,0xc28569);
  const width=Math.min(w-.43,3.17);
  p.box(0,1.544,.079,width+.18,2.131,.066,wood);
  k.sign('돈의문 골목 판화 '+i,...p.point(0,1.539,.118),width,1.956,a,null,null,true,(g,W,H)=>{
    g.save();g.scale(W/500,H/300);
    const sky=['#ecac75','#d16b65','#639597','#546382','#9d6560','#d89c6e','#70a39d'][i%7];
    g.fillStyle='#ffe9bd';g.fillRect(0,0,500,300);g.fillStyle=sky;g.fillRect(12,12,476,226);
    g.fillStyle='#ffe5a1';g.beginPath();g.arc(80+46*i,81,41,0,Math.PI*2);g.fill();
    for(let j=0;j<13;j++){
      const x=12+j*37,y=107+29*Math.sin(j*1.57+i*4.5);
      g.fillStyle='#40415a';g.fillRect(x,y,33,238-y);
      g.fillStyle='#edbe80';
      for(let v=y+9;v<225;v+=17)for(let u=0;u<2;u++)if((u+j+Math.round(v))%3)g.fillRect(x+6+u*13,v,7,10)
    }
    const x=49+21*i;g.fillStyle='#a63238';g.fillRect(x,141,209,79);g.fillStyle='#ffe4ae';g.fillRect(x+4,145,201,53);
    g.fillStyle='#293848';g.fillRect(x-5,137,219,9);
    for(let j=0;j<8;j++)g.fillRect(x+9+24*j,155,19,29);
    for(const j of [41,157]){g.beginPath();g.arc(x+j,220,11,0,2*Math.PI);g.fill()}
    g.font='bold 27px serif';g.textAlign='center';g.fillText(['서대문에서','전차를 타고','종로의 저녁','한강 너머','첫차의 기억','필름 속 서울','서울의 창'][i%7],250,278);
    g.restore()
  });
  p.box(0,2.823,.118,width+.143,.057,.144,0xffc17d,0,0,0,true)
}
export function historyFront(k,f,s,a,owns){
  const name=matchDonuimun(f.id,s);
  if(!name)return false;
  const gallery=s.l>25,n=gallery?Math.ceil(s.l/5.2):s.l>12?2:1;
  for(let i=0;i<n;i++){
    const u=(i+.5)/n,x=s.x+u*s.dx,z=s.z+u*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,a),w=s.l/n;
    if(f.id===7488800&&gallery)tramFront(k,p,a,w,i);
    else if(name==='새문안극장'||name==='오늘 상영')theatre(k,p,a,w,name);
    else if(gallery&&i%2===0)exhibition(k,p,a,w,i/2);
    else if(gallery||name==='막걸리 홍보관'){
      p.box(0,1.623,.021,w,3.256,.049,0x713d39);
      for(let j=-3;j<=3;j++)p.box(0,1.61+j*.443,.051,w,.031,.027,0xaa6752);
      if(name==='막걸리 홍보관'){ricePanel(k,p,a,w);continue}
      const label=['돌담을 걷다','서울의 시간','기억의 골목','달빛 산책'][Math.floor(i/2)%4];
      p.sign(label,0,1.66,.076,w-.62,.683,'#244c53','#ffde9c',true)
    }else windowRow(k,p,a,i?name==='서울도시건축센터'?'한옥 모형실':f.id===7488900?'마을 지도':'오래된 서가':name,w,Math.floor(f.id/100)+i)
  }
  return true
}
export function stringLights(k,owns){
  for(const [start,end] of [
    [[6053.1,4.36,2357.6],[6058,4.71,2361.7]],
    [[6063,4.77,2352.2],[6072.6,4.68,2356.8]],
    [[6083.8,4.78,2348.3],[6089,4.61,2359.2]],
    [[6093,3.46,2347.4],[6096,4.28,2353.9]],
    [[6103,4.62,2346.5],[6109.4,3.49,2346.5]],
    [[6114.3,4.67,2332.3],[6117.9,4.31,2339.5]],
    [[6124.4,4.69,2331.6],[6129.4,3.13,2339.9]],
    [[6139,3.3,2327.2],[6143.8,4.94,2330.1]],
    [[6149.4,3.32,2317.5],[6153.4,4.51,2321.1]]
  ])if(owns(start[0],start[2]))strand(k,start,end,.428,13,bulbs,.055)
}
