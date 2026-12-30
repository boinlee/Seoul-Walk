import {storyWalls,storyPicks} from './pildong.js';
import {sceneArt} from './boriprint.js';
import {diary} from '../journey.js';
import {paintedModel} from './waterfront.js';
import {shop} from './streetlife.js';
import {face,ink,cream,brass,iron,wood,strand} from './streets.js';

const stock={
 p:['paper','인쇄','한 장 인쇄'],a:['print','화랑','그림 전시',10],b:['bread','제과','갓 구운 빵',3],
 m:['camera','사진','오늘 인화'],c:['coffee','커피','원두 판매'],f:['flower','꽃집','오늘의 꽃',8],
 l:['light','전구','조명 제작'],r:['radio','수리','전축 수리'],t:['dress','수선','옷 수선',7],
 k:['book','책방','새로 온 책',4]
};
const red=0xcf4035,teal=0x246475,dark=0x322235;
const colors=[teal,0x89354e,0x9d4731,0x353651,0x296257,0x62384a];
function postBird(k,p,b){
  const bird=paintedModel(q=>{
    q.oval(0,-.154,0,.583,.588,.451,0x9a5230);
    q.oval(0,-.211,.24,.463,.482,.302,cream,true);
    q.oval(0,.201,0,.647,.553,.514,0x995339);
    q.oval(0,.107,.244,.579,.397,.298,0xffe6b6,true);
    for(const s of [-1,1]){
      q.oval(s*.231,.171,.524,.062,.087,.033,dark,true);
      q.oval(s*.217,.202,.555,.018,.023,.013,0xffffff,true);
      q.oval(s*.43,.018,.46,.071,.038,.027,0xef8869,true);
      q.oval(s*.522,.051,.317,.076,.113,.074,0x783337);
      q.tube([s*.154,-.636,.103],[s*.181,-.755,.195],.031,brass,true);
      q.oval(s*.182,-.748,.258,.084,.035,.143,brass,true)
    }
    q.tube([0,.054,.525],[0,.006,.706],.104,brass,true,.018);
    q.oval(0,.648,-.023,.609,.276,.538,red,true);
    q.oval(0,.544,.066,.644,.076,.63,dark);
    q.oval(0,.525,.369,.48,.049,.347,0x72283a);
    q.box(0,.69,.513,.28,.174,.044,cream,true);
    for(const s of [-1,1])q.tube([s*.133,.752,.54],[0,.669,.546],.012,red,true);
    q.tube([.273,-.247,.497],[-.353,-.533,.481],.049,teal,true);
    q.box(-.275,-.528,.466,.449,.315,.168,teal);
    q.box(-.275,-.466,.561,.473,.166,.033,0x40acb4,true);
    q.box(-.275,-.537,.591,.07,.059,.028,brass,true)
  });
  bird.rotation.order='YXZ';bird.rotation.y=b.angle;
  bird.position.set(...p.point(0,4.613,.918));k.group.add(bird);
  const wings=[-1,1].map(s=>{
    const wing=paintedModel(q=>{
      q.oval(.323*s,0,0,.43,.238,.154,0xc67140);
      q.oval(.606*s,.058,0,.239,.114,.112,0xffbe7d,true);
      q.oval(.374*s,-.105,.11,.23,.063,.056,0xe89156,true)
    });
    wing.position.set(s*.415,-.133,.158);bird.add(wing);return wing
  });
  k.tick(t=>{
    const phase=t*2.17+b.scene;
    bird.position.y=4.61+.078*Math.sin(phase);
    bird.rotation.y=b.angle+.177*Math.sin(phase*.72);
    for(const [i,wing] of wings.entries())wing.rotation.z=(i?1:-1)*(.265+.543*Math.sin(phase*2))
  })
}
function chapter(k,p,b,w){
  const {scene:i,title,angle,door:[x,z],kind,goods}=b,tone=colors[i];
  k.stalls.push({x,z,y:0,title,kind,goods,chapter:b,station:b});
  k.shadow(x,.026,z,1.46,.86,angle);
  k.pool(x,z,angle,7.78,6.23,0xffb976);
  p.box(0,4.578,.077,w,2.391,.174,tone);
  for(const s of [-1,1]){
    const u=(w-.371)*s*.5;
    p.box(0,4.591+s*1.125,.228,w,.062,.199,brass);
    p.box(u,4.591,.214,.068,2.251,.19,brass);
    for(let j=0;j<5;j++){
      const v=(j*.164+.142)*s;
      p.box(u-v,5.465,.216,.117,.252,.089,j%2?cream:red,0,0,-.335,true)
    }
    const side=(w/2+1.81/2)*s/2,width=(w-1.81)/2-.111,artW=Math.min(width-.128,2.38);
    const option=s===1?1:0,picks=Array(6).fill(option);
    p.box(side,1.395,.209,width,1.769,.051,wood);
    p.box(side,1.45,.267,artW+.1,artW*.6167+.1,.047,cream);
    k.sign('보리 창가 '+i+' '+option,...p.point(side,1.45,.296),artW,artW*.6167,angle,null,null,true,
      (g,a,h)=>sceneArt(g,a,h,i,picks));
    p.box(side,.533,.34,width+.054,.107,.505,tone);
    p.box(side,.59,.346,width+.077,.048,.533,brass);
    p.sign(goods.dialog[3+option][0],side,.321,.228,width*.819,.328,'#392e41','#ffecc1',true);
    const d=s*(w*.5-.745);
    for(let j=0;j<3;j++){
      const a=3.922+j*.431;
      if(i===3)p.box(d,a,.232,.482,.244,.083,cream,0,0,0,true);
      else{
        p.ball(d,a,.241,.103,.103,.073,j===1?0xff9770:cream,true);
        p.box(d,a,.254,.051,.382,.063,cream,0,0,0,true)
      }
    }
    p.glow(d,4.291,.393,2.257,0xff9f81)
  }
  p.rod([0,4.61,.187],[0,4.61,.262],1.023,brass);
  p.rod([0,4.61,.269],[0,4.61,.296],.937,0xffcf7b,true);
  p.sign('0'+(i+1),-w*.278,4.69,.349,.72,.786,'#482938','#ffeab7',true);
  p.sign('보리',w*.273,4.69,.349,.936,.588,'#482938','#ffeab7',true);
  postBird(k,p,b)
}
function transom(k,p,w,n,zone){
  const tint=colors[zone],count=w>7.68?4:3;
  p.box(0,4.475,.026,w+.028,2.211,.094,tint);
  for(let j=0;j<count;j++){
    const u=w*((j+.5)/count-.5),a=w/count-.188;
    p.box(u,4.516,.104,a,1.719,.059,(n+j)%4?0xffc786:0x705965,0,0,0,true);
    p.box(u,4.91,.148,a,.069,.059,iron);
    p.box(u,4.516,.151,.059,1.74,.067,iron)
  }
  p.box(0,5.629,.124,w+.045,.136,.433,iron);
  if(zone===3){
    for(let j=0;j<Math.floor(w/.36);j++)p.box(j*.36-w*.5+.211,5.463,.212,.225,.168,.049,cream,0,0,0,true)
  }else if(n%2===0){
    strand(k,p.point(-w*.455,5.584,.443),p.point(w*.455,5.584,.443),.425,13,[0xffc372,0xffeeaa,0xff9d87],.063)
  }else if(zone>3){
    for(const d of [-1,1]){
      p.box(d*w*.301,3.773,.352,w*.328,.279,.465,wood);
      for(let j=-3;j<=3;j++){
        const u=d*w*.301+j*w*.043,h=4.053+.056*Math.sin(j*1.42);
        k.bud(...p.point(u,h,.339),.223,.207,.235,j%2?0x65945a:0x42774d);
        k.bud(...p.point(u,h+.037,.527),.083,.093,.081,j%2?0xf79474:0xffc57e,true)
      }
    }
  }
}
export function storyFront(k,f,s,angle,owns,occupied){
  if(s.x<8238||s.x>8520||s.z<2730||s.z>3464)return false;
  const row=storyWalls.get([f.id,s.x,s.z].join(':'));if(!row)return false;
  const w=row.w-.078,zone=s.z<2818?0:s.z<2900?1:s.z<3000?2:s.z<3170?3:s.z<3340?4:5;
  for(const [j,b] of row.bays.entries()){
    const {x,z,trade,title}=b;if(!owns(x,z))continue;
    const p=face(k,x,z,angle),seed=Math.floor(f.id/100)+j*7,n=seed%12,host=b.scene!==undefined;
    const [item,blade,caption,index]=stock[trade];
    shop(k,x,z,angle,w,n,zone<=2?5:8,!host&&f.h>5.4&&n%3!==0,
      {item,blade,caption,n:index,name:title,seed,illustrated:host});
    // The lens used to slip into the metre-wide gap across from the
    // stamp shop. Hang a light over the gap and keep it open to walkers.
    if(f.id===16768000){
      const lintel=face(k,8294.5,2881.9,1.28);
      lintel.box(0,3.211,.094,1.44,.128,.315,iron);
      lintel.box(0,3.131,.094,1.209,.065,.211,cream,0,0,0,true);
      lintel.shade(0,1.59,.248)
    }
    if(host)chapter(k,p,b,w);
    else if(f.h>5.7)transom(k,p,w,n,zone);
    occupied.push([x,z])
  }
  return true
}
export function boriGift(k,b,alt){
  const x=.417,y=.516,picks=storyPicks(diary);picks[b.scene]=+alt;
  k.box(x,y,.218,.524,.38,.074,0x7c3b3a);
  k.box(x,y,.259,.496,.357,.034,cream);
  k.sign('보리 그림 '+b.scene,x,y+.018,.279,.468,.289,0,null,null,true,(g,w,h)=>sceneArt(g,w,h,b.scene,picks));
  k.box(x,y-.146,.286,.272,.013,.01,red)
}

// Endpoints on either side of the lane. The wire is owned once, even if
// each end sits in a different street cell. The paper lights cast no walls.
const cables=[
  [8308.3,2833,8311.4,2840.3,6.14],
  [8299.9,2866.6,8304.1,2872,6.1],
  [8416.7,3086,8420.4,3101.3,7.55],
  [8413.3,3100.3,8420.4,3101.3,6.23],
  [8410.3,3126.7,8415.4,3133.4,6.19],
  [8478.2,3177.4,8486.3,3171,6.48],
  [8473,3203.2,8486.9,3186.4,7.13],
  [8479.8,3282.9,8501.7,3316.4,8.6],
  [8481.4,3295.9,8501.7,3316.4,7.38],
  [8479.6,3305,8501.7,3316.4,7.3],
  [8487.6,3429.7,8508.9,3408.7,7.82],
  [8486.4,3439.7,8508.9,3408.7,8.7]
];
export function postalLights(k,owns){
  for(const [j,[x,z,a,b,y]] of cables.entries()){
    if(!owns((x+a)/2,(z+b)/2))continue;
    const angle=Math.atan2(z-b,a-x),len=Math.hypot(a-x,b-z),sag=.41+.05*len;
    const count=Math.floor(len/1.72)|1;
    strand(k,[x,y,z],[a,y,b],sag,count*2,[0xffb071,0xffe2a2,0x82e8db,0xff9963],.079);
    for(let i=0;i<count;i+=2){
      const t=(i+.5)/count,p=face(k,x+(a-x)*t,z+(b-z)*t,angle);
      const top=y-4*sag*t*(1-t),h=top-.607-.182*Math.cos(j+i);
      const c=[0xf39165,0xfce6af,0x65b5bc,0xffb338][(j+(i>>1))%4];
      p.rod([0,top,0],[0,h,0],.012,ink);p.box(0,h,0,.813,.507,.07,c,0,0,0,true);
      for(const side of [-1,1]){
        for(const dx of [-1,1])p.rod([dx*.387,h+.23,side*.046],[0,h-.04,side*.046],.019,ink);
        p.ball(0,h-.052,side*.061,.071,.073,.043,red,true)
      }
    }
  }
}
