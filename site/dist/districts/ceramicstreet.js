import {face,ink,wood,cream,brass,planter,strand,storefront,display} from './streets.js';
import {lantern} from './streetlife.js';
import {craftWindow} from './northshops.js';
import {wheel,teahouse,exhibition,galleryId,fronts,potId} from './ceramics.js';
import {pottery} from './porcelain.js';
import {diary} from '../journey.js';

const pine=0x204d49,red=0x932e40,navy=0x243d5b,clay=0xa1573e,light=0xffad6f;
function tiles(p,w,h){
  const n=Math.floor(w/.196);
  for(let j=0;j<=n;j++){
    const u=j/n-.5,x=w*u,up=.35*(u*2)**6;
    p.rod([x,h+.348+up,.006],[x,h+up,1.11],.117,j%3?ink:0x49465c);
    p.ball(x,h+up,1.13,.087,.089,.071,0x888294);
    if(!(j%4))p.box(x,h-.148+up,.668,.126,.128,.897,wood,0,.19)
  }
  p.box(0,h-.224,.552,w,.182,.726,wood);
  p.shade(0,w,1.18)
}
function porcelainShop(k,x,z,a,w,label,j,main=false){
  const p=face(k,x,z,a),tea=main&&label===teahouse.title,bg=tea?'#873b44':main?'#15395c':['#46586a','#2f594e','#9b483a','#603540'][j%4];
  const frame=tea?0x63342c:main?0x473136:wood,trim=tea?red:main?navy:[ink,pine,clay,red][j%4];
  p.box(0,1.76,.006,w,3.527,.158,frame);
  storefront(p,frame,0xffc77e);
  for(const d of [-1,1]){
    const sw=(w-1.878)*.5,u=(.839+sw*.5)*d;
    display(p,u,sw,frame,0xffbe79);
    craftWindow(p,u,sw,j%6,d,j);
    p.box(d*(w/2-.126),1.74,.193,.229,3.459,.28,frame);
    for(const y of [.234,2.456,3.246])p.box(d*(w/2-.126),y,.19,.257,.095,.311,brass);
    if(main){
      const v=d*(w/2-.713);
      p.box(v,1.588,.507,.706,2.02,.221,trim);
      p.sign(tea?(d<0?'꽃\n차':'다\n과'):(d<0?'물\n레':'백\n자'),v,1.598,.633,.633,1.856,bg,'#ffecb2',true);
      planter(p,v,.892,.45,tea?0xf06b8e:0xffe8ac);
      lantern(p,d*(w*.5-.359),2.692,1.063,tea?0xff7c6a:0xffd87b);
      const q=p.point(d*1.469,.904,.551);
      const o=pottery(k.group,...q,.737,potId(tea?2:0,d<0?0:2,tea?2:d===1?1:0,10));
      o.pot.rotation.y=a
    }
  }
  p.box(0,2.954,.112,w-.23,.97,.315,trim);
  p.sign(label,0,2.952,.295,Math.min(w-.55,main?5.48:4.293),.766,bg,'#ffebbe',true);
  tiles(p,w,3.72);
  if(main){
    for(let i=-4;i<=4;i++){
      const u=i*.206;p.box(u,2.245,.771,.198,.48,.029,trim);
      p.box(u,2.054,.787,.198,.026,.012,cream);
      p.box(u,2.273,.79,.09,.09,.009,brass,0,0,.785)
    }
    p.box(0,4.929,.06,w*.916,2.22,.373,ink);
    for(let i=-4;i<=4;i++){
      const u=i*w*.099;
      p.box(u,4.895,.27,w*.093,1.85,.073,0xffc681,0,0,0,true);
      p.box(u,4.893,.32,.047,1.835,.05,frame);
      for(const y of [4.29,5.5])p.box(u,y,.321,w*.097,.056,.053,frame)
    }
    tiles(p,w,6.19);
    for(let i=-5;i<=5;i++)p.cyl(i*w*.077,4.12,.61,.042,.632,frame);
    p.box(0,4.47,.61,w*.81,.116,.121,frame);
    strand(k,p.point(-w*.475,5.65,.93),p.point(w*.475,5.65,.93),.88,12,[light,cream,0xff8891],.095)
  }else lantern(p,w*.36,2.77,1.011,light);
  k.pool(x,z,a,w*1.73,6.14,0xffae63)
}
function floweringBranch(p,x,y,v,d,s){
  const at=(u,h,t=0)=>[x+d*u*s,y+h*s,v+t*s];
  function spray(u,h,r){
    for(let j=0;j<6;j++){
      const a=j*2.4,q=u+Math.cos(a)*r*.924,b=h+Math.sin(a)*r*.723;
      for(let k=0;k<5;k++){
        const a=k*1.257;
        p.ball(...at(q+Math.cos(a)*r*.285,b+Math.sin(a)*r*.285,j*.04),r*.234*s,r*.212*s,.084*s,j%2?0xff8794:0xffb6a4,true)
      }
      p.ball(...at(q,b,.29),r*.128*s,r*.128*s,.089*s,0xffdc78,true)
    }
  }
  for(const [u,h,a,b,r] of [[0,0,.8,1.38,.133],[.8,1.38,.58,2.286,.105],[.58,2.286,1.47,3.363,.075],[1.47,3.363,3.071,3.59,.045],[.8,1.38,2.05,1.722,.082],[2.05,1.722,2.828,2.485,.048],[.58,2.286,-.51,3.835,.074],[-.51,3.835,.563,4.821,.038],[1.47,3.363,1.81,4.3,.054]]){
    p.rod(at(u,h),at(a,b),r*s,0x51313c);
    if(r<.076)spray(a,b,.389)
  }
}
function moonGate(k,x,z,a){
  const p=face(k,x,z,a);
  p.box(0,4.791,.134,15.93,9.539,.41,0x493043);
  for(let j=-7;j<=7;j++){
    p.box(j,4.554,.372,.966,8.46,.093,j%2?0x173254:0x1f3956);
    for(let b=0;b<5;b++){
      const n=(j+7)*27+b*133;
      p.ball(j+.297*Math.sin(n),1.263+7.318*(.5+.497*Math.cos(n*34)),.489,.043,.043,.036,cream,true)
    }
  }
  p.rod([0,5.201,.419],[0,5.201,.61],3.55,0xffc75d,true);
  p.rod([0,5.201,.614],[0,5.201,.667],3.43,0xffebb2,true);
  for(let j=-2;j<=2;j++)for(const d of [-1,1]){
    const u=d*(5.2+j*.352),y=1.92+j*.41;
    p.box(u,y,.708,4.157,.108,.077,0x448283);
    for(let i=-2;i<=2;i++)p.ball(u+i*.623,y+.164,.727,.652,.367+.162*Math.sin(j+i*4),.134,0x499e9d)
  }
  tiles(p,16.38,9.83);
  for(const d of [-1,1]){
    const u=d*7.396;
    p.cyl(u,4.68,.824,.23,9.36,red);
    for(const y of [.56,.811,8.51,8.74])p.cyl(u,y,.824,.265,.171,brass);
    for(const h of [4.33,5.18,6.03,6.88,7.73])lantern(p,d*6.57,h,.999,h<6?0xff7b74:0xffd77c);
    floweringBranch(p,5.87*d,.65,1.271,-d,1.32)
  }
  p.box(0,.377,.761,15.31,.754,1.546,ink);
  p.box(0,.779,.761,15.49,.085,1.687,brass);

  p.sign(exhibition.title,0,8.841,1.04,5.656,.896,'#5b2341','#ffda94',true);
  for(const [y,r,h,c] of [[.34,3.271,.668,ink],[.712,3.193,.073,brass],[.935,2.956,.361,red],[1.163,3.021,.104,brass],[1.279,2.737,.141,ink]]){
    p.cyl(0,y,3.09,r,h,c)
  }

  const jar=pottery(k.group,...p.point(0,1.358,3.098),5.78,galleryId(diary),true);
  const glaze=jar.pot.material;
  glaze.emissiveMap=glaze.map;glaze.emissive.setHex(0xfff4e0);
  let prev,inventory;
  k.tick((t,night)=>{
    if(inventory!==diary.pottery||prev!==diary.displayPot){
      inventory=diary.pottery;prev=diary.displayPot;jar.change(galleryId(diary))
    }
    glaze.emissiveIntensity=.078+.418*night;
    jar.pot.rotation.y=a+.193*Math.sin(t*.74)
  });
  k.pool(x,z,a,17,21,0xffb26c)
}
export function ceramicFront(k,f,s,a,owns,occupied){
  if(f.cx<7470||f.cx>7970||f.cz<810||f.cz>1790)return false;
  const match=fronts.find(v=>v[0]===f.id&&v[1]===s.x&&v[2]===s.z);
  if(!match){
    if(!(f.id===12705400&&s.x===7659.4||f.id===14524200&&s.x===7894.1))return false;
    const x=s.x+s.dx*.5+Math.sin(a)*.148,z=s.z+s.dz*.5+Math.cos(a)*.148;
    if(owns(x,z)){
      const p=face(k,x,z,a);
      p.box(0,1.579,0,s.l-.126,3.069,.107,navy);
      for(let j=-5;j<=5;j++){
        const u=j*.549;
        for(let i=0;i<4;i++){
          const c=hues[(j+8+i*3)%5],y=.568+i*.661;
          p.box(u,y,.086,.513,.622,.068,c);
          p.box(u,y,.129,.302,.302,.049,hues[(j+i+12)%5],0,0,.7854);
          p.box(u,y,.162,.193,.193,.051,cream,0,0,.7854)
        }
      }
      p.sign(f.id===12705400?'계동 조각보':'익선 매듭길',0,1.625,.216,3.241,.795,'#243249','#ffe5b2',true);
      p.shade(0,s.l,.422);occupied.push([x,z])
    }
    return true
  }
  const names=match[3],center=names[Math.floor(names.length/2)],main=typeof center==='object';
  const w=main?(s.l-(center===exhibition?16.42:center===wheel?7.51:6.842))/(names.length-1):s.l/names.length;
  const mid=main?s.l-w*(names.length-1):w;
  let u=0;
  for(const [i,v] of names.entries()){
    const width=typeof v==='string'?w:mid,t=(u+width*.5)/s.l;
    const x=s.x+t*s.dx+Math.sin(a)*.119,z=s.z+t*s.dz+Math.cos(a)*.119;
    u+=width;
    if(!owns(x,z))continue;
    if(v===exhibition)moonGate(k,x,z,a);
    else porcelainShop(k,x,z,a,width-.083,v.title||v,(i+f.id/100)%6,typeof v!=='string');
    if(v.kind){
      const [dx,dz]=v.door;
      k.stalls.push({x:dx,z:dz,y:0,kind:v.kind,title:v.title,store:v})
    }
    occupied.push([x,z])
  }
  return true
}

// Wires terminate on opposite mapped walls. A single owner draws each
// crossing, including when the walls lie in different 48-metre blocks.
const ribbons=[
  [7507.35,789.61,7506.15,797.99,0],[7549.67,885.37,7544.13,884.87,1],
  [7527.09,933.14,7503.79,932.53,2],[7527.01,953,7503,952.67,2],
  [7531.02,967.75,7531.06,972.54,1],[7548.02,967.74,7548.06,972.38,0],
  [7559.2,996.36,7559.85,1013.25,1],[7578.06,992.48,7578.75,1010.2,0],
  [7667.95,1051.53,7661.92,1051.23,1],[7669.28,1127,7658,1127.3,0],
  [7666.5,1175.29,7657.7,1175.18,1],[7672.22,1259.95,7654.58,1260.39,1],
  [7672.3,1279.95,7658.05,1280.31,0],[7689.66,1279.97,7690.26,1312.1,2],
  [7705.66,1279.75,7706.26,1312.1,2],[7892.98,1503.27,7880.59,1503.09,0],
  [7917.24,1641.08,7915.53,1651.15,1],[7934.41,1675.47,7922.78,1678.86,1],
  [7863.01,1715.36,7855.15,1717.17,0],[7868.12,1745.15,7862.11,1745.7,1]
];
const hues=[0xff7958,0xffc564,0x4cbebb,0xff9099,0xffe5a1];
export function chimeWalk(k,owns){
  for(const [x,z,a,b,mode] of ribbons){
    if(!owns((x+a)/2,(z+b)/2))continue;
    const w=Math.hypot(a-x,b-z),p=face(k,x,z,Math.atan2(z-b,a-x)),n=Math.max(5,Math.round(w/1.41));
    const h=mode===2?6.95:5.18,sag=mode===2?1.41:.946;
    strand(k,[x,h,z],[a,h,b],sag,2*n,[cream,0xffc671],.082);
    for(let i=1;i<n;i++){
      const t=i/n,q=w*t,y=h-4*sag*t*(1-t),tone=hues[(i+mode)%5];
      p.cyl(q,y-.162,0,.018,.324,brass);
      if(mode===1||mode===2&&i%2){
        const height=.636+.164*Math.cos(i*2.776);
        p.box(q,y-.257-height/2,0,.579,height,.031,tone,0,0,.033,true);
        p.box(q,y-.257-height*.33,0,.561,.039,.037,cream);
        p.box(q,y-.257-height*.654,0,.169,.169,.04,cream,0,0,.785);
        p.box(q,y-.257-height*.654,0,.11,.11,.042,red,0,0,.785);
        p.box(q,y-.26,0,.67,.041,.035,ink)
      }else{
        p.ball(q,y-.476,0,.282,.312,.282,tone,true);
        for(const dy of [-.735,-.216])p.cyl(q,y+dy,0,.164,.071,ink);
        p.cyl(q,y-.865,0,.026,.246,brass);
        p.cyl(q,y-1.066,0,.047,.219,red,.017);
        p.glow(q,y-.474,0,2.128,tone)
      }
    }
  }
}
