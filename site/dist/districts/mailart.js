import * as T from 'three';
import {paperArt,validPaper} from './cloudstamps.js';
import {diary} from '../journey.js';
import {makeKit} from './kit.js';
import {face,strand,brass,cream,ink,wood,canopy,planter} from './streets.js';
import {displays,stampGarden,airfield,flight} from './airmail.js';

const red=0xd83231,ruby=0x92273a,teal=0x185452,lemon=0xffda7c,gold=0xffb343;
function envelope(p,x,y,z,w){
  p.box(x,y,z,w,w*.609,.13,cream);
  for(const s of [-1,1]){
    p.rod([x+s*w*.47,y+w*.27,z+.074],[x,y-.04*w,z+.08],w*.018,ruby);
    p.rod([x+s*w*.47,y-w*.28,z+.074],[x+s*w*.14,y+.027*w,z+.074],w*.01,brass)
  }
  p.rod([x,y-w*.038,z+.077],[x,y-w*.038,z+.147],w*.081,red)
}

function squirrel(p,x,y,z){
  const cinnamon=0xb55a2e;
  for(let i=0;i<17;i++){
    const a=i*.31,r=1.19-.049*i;
    p.ball(x+1.64+r*Math.sin(a),y+.95-r*Math.cos(a),z-.39,.49,.49,.38,cinnamon);
    p.ball(x+1.64+r*Math.sin(a),y+1.09-r*Math.cos(a),z-.18,.29,.29,.215,0xe78f40)
  }
  p.ball(x,y+.64,z,.913,1.03,.697,cinnamon);p.ball(x,y+.55,z+.27,.672,.83,.485,cream);
  p.ball(x,y+1.958,z,1.15,1,.882,0xd77632);
  for(const s of [-1,1]){
    p.ball(x+s*.835,y+2.695,z,.282,.555,.278,cinnamon);
    p.ball(x+s*.835,y+2.725,z+.158,.179,.382,.123,0xffbd98);
    p.ball(x+s*.336,y+1.633,z+.61,.621,.45,.291,cream);
    p.ball(x+s*.398,y+2.01,z+.817,.105,.154,.083,ink);
    p.ball(x+s*.37,y+2.068,z+.892,.038,.042,.029,cream,true);
    p.ball(x+s*.69,y+1.74,z+.815,.134,.067,.051,0xfb8b70);
    p.ball(x+s*.64,y+.643,z+.801,.235,.27,.222,cinnamon)
  }
  p.ball(x,y+1.764,z+.903,.136,.094,.065,ink);
  p.cyl(x,y+2.761,z,.856,.391,teal,1.006);p.ball(x,y+2.61,z+.52,.81,.078,.618,teal);
  p.rod([x,y+2.824,z+.84],[x,y+2.824,z+.953],.148,lemon,true);
  envelope(p,x,y+.63,z+.755,1.151)
}

function postOffice(k,p,e){
  const forest=e.index===34,paint=forest?teal:ruby,brick=forest?0xc57542:0xad5240;
  p.box(0,2.07,0,10.14,4.13,5.36,brick);
  for(const s of [-1,1]){
    p.box(s*4.97,2.05,0,.22,4.1,5.48,paint);
    p.box(s*2.579,1.88,2.711,4.234,2.921,.1,paint);
    for(let i=0;i<4;i++){
      const u=s*(1.068+.993*i);
      p.box(u,1.925,2.793,.917,2.396,.082,i%2?0xffb96a:0xffdc96,0,0,0,true);
      p.box(u,2.496,2.862,.952,.073,.083,wood);
      for(let r=0;r<3;r++){
        const h=.246+((r+i)%3)*.055;
        p.box(u,.901+r*.512,2.944,.887,.064,.285,paint);
        p.box(u,.94+r*.512+h/2,2.943,.68,h,.306,[0xb78453,0xf5d9a5,0xd78942][(i+r)%3]);
        p.box(u,1.087+r*.512,3.106,.072,h,.026,red)
      }
    }
    for(let j=0;j<5;j++){
      p.box(s*5.083,1.538,-1.89+j*.937,.045,2.41,.812,paint);
      p.box(s*5.112,1.551,-1.89+j*.937,.036,2.191,.644,0xffbf78,0,0,0,true)
    }
    p.box(s*5.212,3.306,0,.096,.83,4.838,paint);
    p.sign(forest?'숲 우체국':'편지창고',s*5.282,3.317,0,4.367,.739,'#1e4145','#ffedb6',true,s*Math.PI/2);
    p.rod([s*4.696,3.39,3.61],[s*4.696,2.729,3.61],.039,brass);
    p.ball(s*4.696,2.54,3.61,.268,.347,.268,lemon,true);p.glow(s*4.696,2.54,3.83,2.5);
    p.box(s*2.652,4.613,0,5.962,.26,6.26,paint,0,0,-s*.223);
    for(let j=-5;j<=5;j++)p.rod([0,5.372,j*.592],[s*5.56,4.118,j*.592],.052,brass);
    planter(p,s*4.789,3.279,.41,s>0?0xff817b:0xf8e08b)
  }
  p.box(0,4.086,0,10.92,.238,6,paint);
  p.box(0,4.732,0,5.58,.776,5.4,brick);
  canopy(p,0,3.453,2.771,9.413,forest?red:teal,1.04,21);
  p.box(0,3.836,3.097,7.657,1.032,.37,brass);
  p.sign(e.title,0,3.845,3.297,7.51,.927,forest?'#9e302c':'#204842','#ffefbe',true);
  for(let i=-8;i<=8;i++)p.ball(i*.442,4.426,3.251,.064,.072,.065,lemon,true);
  const u=-3.12;
  p.cyl(u,.838,3.795,.507,1.631,red);p.ball(u,1.65,3.795,.543,.332,.543,red);
  p.cyl(u,1.568,3.795,.569,.095,brass);p.cyl(u,.116,3.795,.57,.217,ink);
  p.box(u,1.288,4.272,.636,.155,.095,ink);p.sign('우 편',u,.887,4.32,.628,.33,'#b52423','#fff1b4');
  p.shade(0,10.5,4.336);
  if(forest)squirrel(p,-.69,5.404,.68);
  else{
    p.cyl(-3.79,5.387,-.85,.488,3.6,brick);
    for(let j=0;j<3;j++)p.cyl(-3.79,6.335+j*.436,-.85,.537,.198,cream);
    envelope(p,0,6.396,.22,4.37);
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const a=2.34+.11*j,b=6.65-j*.337;
      p.rod([s*a,b,.27],[s*(4.76-j*.414),b+.575,.27],.121,lemon,true)
    }
  }
  const [x,z]=e.door;
  k.pool(x,z,e.angle,11,7);
  k.stalls.push({x,z,y:0,kind:e.index,title:e.title,post:e})
}

// The fuselage runs along local +X. All curved parts use the same shared
// geometry as the street, including the spinning wood propeller.
function biplane(k,e){
  const plane=makeKit(new T.Group()),p=plane,prop=makeKit(new T.Group());
  k.group.add(plane.group);plane.group.add(prop.group);
  p.ball(-.475,2.023,0,3.962,.917,.927,red);
  p.ball(-.717,1.859,0,3.655,.681,.951,ruby);
  p.ball(-.925,2.809,0,.904,.171,.717,brass);
  p.ball(-.925,2.87,0,.808,.153,.592,ink);
  p.ball(-.135,2.971,0,.121,.421,.49,0x80cecf);
  p.rod([2.239,2.047,0],[2.868,2.047,0],.884,cream);
  p.rod([2.856,2.047,0],[3.066,2.047,0],.839,ink);
  p.rod([3.054,2.047,0],[3.166,2.047,0],.721,brass);
  for(let i=0;i<12;i++){
    const y=2.047+.546*Math.cos(i*Math.PI/6),z=.546*Math.sin(i*Math.PI/6);
    p.rod([3.154,y,z],[3.193,y,z],.113,ink)
  }
  for(const [y,w,x] of [[1.645,4.728,1.24],[4.068,5.262,1.519]]){
    p.box(x,y,0,1.862,.169,w*2,red);
    p.rod([x+.892,y,-w],[x+.892,y,w],.113,red);
    for(const s of [-1,1]){
      p.ball(x,y,s*w,.962,.094,.443,red);
      for(let j=0;j<2;j++)p.box(x,y,s*(w-.211-j*.464),1.873,.184,.208,j?gold:cream);
      for(let j=1;j<=6;j++)p.box(x,y,s*j*.576,1.743,.176,.032,0xff6949);
      p.ball(x,y,s*(w+.448),.125,.106,.117,s===1?0xff8141:0x6ff5e3,true)
    }
  }
  for(const s of [-1,1]){
    for(const a of [.63,1.939]){
      p.rod([a,1.671,3.463*s],[a+.295,4.025,3.867*s],.059,ink);
      p.rod([a,2.387,.583*s],[a+.295,4.025,1.129*s],.059,ink);
      p.rod([a,1.73,3.463*s],[a+.295,3.987,1.129*s],.015,brass);
      p.rod([a,1.73,.904*s],[a+.295,3.987,3.867*s],.015,brass);
      p.rod([a,1.671,.694*s],[1.237,.536,1.246*s],.079,ink)
    }
    for(const [r,d,c] of [[.481,.178,ink],[.311,.188,cream],[.174,.212,red]])
      p.rod([1.237,.49,1.246*s-d],[1.237,.49,1.246*s+d],r,c);
    p.rod([-3.81,2.26,s*.472],[-1.984,2.16,s*.889],.045,lemon);
    p.rod([-.865,2.069,s*.926],[-.865,2.069,s*.988],.422,cream);
    p.rod([-.865,2.069,s*.981],[-.865,2.069,s*1.019],.265,red);
    p.rod([-.865,2.069,s*1.015],[-.865,2.069,s*1.032],.119,lemon)
  }
  p.ball(-3.728,2.273,0,.852,.097,1.794,red);
  p.ball(-3.778,2.658,0,.746,.988,.136,red);
  for(let i=0;i<2;i++)p.box(-3.913+i*.239,2.96,0,.176,1.199,.272,i?lemon:cream,0,0,-.29);
  p.rod([-3.746,1.879,0],[-3.976,.222,0],.079,ink);
  p.rod([-3.976,.231,-.127],[-3.976,.231,.127],.224,ink);
  prop.group.position.set(3.297,2.047,0);
  for(const s of [-1,1]){
    prop.ball(0,s*.929,0,.092,.913,.161,wood);
    prop.ball(0,s*1.673,0,.093,.168,.103,lemon)
  }
  prop.ball(.086,0,0,.436,.326,.326,red);prop.finish();plane.finish();
  // Cabin light rides with the plane, independent of lights at ground level.
  const lamp=new T.PointLight(0xffc77a,0,11,1.62);
  lamp.position.set(-2.19,5.1,2.856);plane.group.add(lamp);
  // A short stream of bright flecks gives a sense of speed at altitude.
  const wake=makeKit(new T.Group());plane.group.add(wake.group);
  for(let j=0;j<53;j++){
    const a=j*.408,b=.79+.038*j,c=j%3?lemon:cream;
    const x=-4.47-j*.152,y=2.64+b*Math.cos(a),z=b*Math.sin(a);
    wake.ball(x,y,z,.066,.042,.042,c,true);
    if(j%5===0){
      wake.rod([x-.144,y,z],[x+.144,y,z],.023,cream,true);
      wake.rod([x,y-.202,z],[x,y+.202,z],.023,cream,true)
    }
  }
  wake.finish();
  k.feature=e.key;
  k.tick((t,night)=>{
    lamp.intensity=1+night*10;
    const {u,h,pitch,roll,f}=flight(t,k.showtime),[x,z]=e.at(u,0);
    plane.group.position.set(x,h,z);
    plane.group.rotation.set(roll,e.angle,pitch,'YXZ');
    wake.group.visible=f>.08;
    wake.group.position.y=.31*Math.sin(t*2.268);
    wake.group.position.x=-.29*Math.sin(t*2.815);
    prop.group.rotation.x=t*4+f*52
  })
}

function runway(k,p,e){
  p.box(0,.018,0,19.6,.031,12.7,0x3e5461);
  for(const s of [-1,1]){
    p.box(0,.039,6.07*s,19.3,.022,.115,lemon);
    for(let i=-5;i<=5;i++){
      p.cyl(1.786*i,.136,6.032*s,.119,.194,ink);
      p.ball(1.786*i,.237,6.032*s,.098,.073,.099,lemon,true);
      p.glow(1.786*i,.25,6.032*s,1.326)
    }
    for(let j=0;j<7;j++)p.box(s*8.143,.041,(j-3)*1.389,2.194,.024,.401,cream)
  }
  for(let i=-4;i<=4;i++)p.box(i*1.4,.042,0,.898,.02,.121,cream);
  for(const s of [-1,1]){
    p.cyl(s*7.73,3.326,-5.53,.108,6.61,teal);
    p.ball(s*7.73,6.714,-5.53,.192,.188,.201,lemon,true);
    p.glow(s*7.73,6.829,-5.53,2.79);
    p.rod([s*7.736,4.544,-5.53],[s*4.223,5.816,-5.53],.081,brass);
    for(let j=0;j<4;j++){
      const a=s*(4.776+j*.491);
      p.rod([a,6.198,-5.53],[a+s*.423,6.565-j*.333,-5.53],.093,lemon,true)
    }
    strand(k,p.point(s*7.73,6.49,-5.53),p.point(s*4.3,6.23,-5.53),1.089,8,[lemon,cream],.076)
  }
  p.box(0,6.063,-5.561,9.133,1.575,.171,brass);
  p.sign(e.name,0,6.065,-5.456,8.923,1.41,'#9b302d','#fff0bc',true);
  p.sign('S E O U L    •    A I R   M A I L',0,4.928,-5.522,6.85,.614,'#1f4b53','#ffeaad',true);
  p.cyl(8.863,3.086,3.024,.084,6.136,ink);
  for(let j=0;j<7;j++){
    const a=8.863+j*.433,b=6.02-.065*j**1.46;
    p.rod([a,b,3.024],[a+.434,6.02-.065*(j+1)**1.46,3.024],.512-.048*j,j%2?cream:red)
  }
  biplane(k,e)
}
// Three oversized perforated stamps beside the bend on Wangsimni-ro.
// Layered paper landscapes are also visible from the opposite approach.
// The flying postman follows the stamp that the player just picked.
// Keep the wings separate from his satchel and rotate at the shoulders.
function carrier(k,p){
  const body=makeKit(new T.Group()),local=face(body,0,0);
  squirrel(local,0,0,0);
  local.ball(0,.039,0,1.174,.226,.72,teal);
  local.ball(0,-.068,0,1.051,.198,.676,gold,true);
  body.finish();
  const wings=[-1,1].map(side=>{
    const wing=makeKit(new T.Group());
    for(let j=0;j<5;j++){
      const r=side*(2.34-j*.254),rise=1.072-j*.372;
      wing.rod([0,.347,0],[r,rise,0],.154,cream,true);
      wing.ball(r,rise,0,.165,.163,.162,lemon,true)
    }
    wing.ball(side*.357,.219,0,.671,.434,.231,gold);
    wing.finish();wing.group.position.set(side*.855,.506,-.322);
    body.group.add(wing.group);return wing.group
  });
  k.group.add(body.group);
  let u=0,last;
  k.tick(t=>{
    const i=validPaper(diary.cloudStamp)?diary.cloudStamp:1;
    const aim=6.49*(i-1),dt=last==null?1:Math.min(.25,t-last);last=t;
    u+=(aim-u)*(1-Math.exp(-4.6*dt));
    const phase=t*3.17;
    const h=8.12-.93*Math.abs(u/6.49)+.176*Math.sin(phase);
    body.group.position.set(...p.point(u,h,1.18));
    body.group.rotation.y=stampGarden.angle-.021*u+.125*Math.sin(t);
    body.group.rotation.z=.046*Math.sin(phase*.5);
    wings[0].rotation.z=-.26-.304*Math.cos(phase);
    wings[1].rotation.z=-wings[0].rotation.z
  })
}
function garden(k,p){
  carrier(k,p);
  k.pool(...stampGarden.target,stampGarden.angle,24,10,0xffc45d);
  p.box(0,.24,0,21.14,.47,3.16,teal);
  p.box(0,.52,0,21.31,.12,3.25,brass);
  for(const i of [-1,0,1]){
    const x=i*6.49,y=i?3.66:4.666;
    p.box(x,y,0,5.69,5.826,.349,cream);
    p.box(x,y,.186,5.255,5.442,.116,[0xc95c41,0x293f67,teal][i+1]);
    for(const s of [-1,1])for(let j=-6;j<=6;j++){
      p.ball(x+s*2.837,y+.451*j,0,.172,.162,.174,cream);
      p.ball(x+.448*j,y+s*2.89,0,.162,.172,.174,cream)
    }
    // Both faces belong to the same sign atlas. The far footway sees
    // the backs of the frames, so give that side a separate orientation.
    for(const side of [-1,1]){
      k.sign('뚝섬 그림 우표 '+i,...p.point(x,y,side*.263),5.251,5.48,
        stampGarden.angle+(side<0?Math.PI:0),null,null,false,(g,w,h)=>paperArt(g,w,h,i+1));
      for(const corner of [-1,1]){
        const u=x+corner*2.682;
        p.ball(u,y+2.737,side*.286,.073,.08,.073,lemon,true);
        if(side>0)p.glow(u,y+2.737,.316,1.926,gold)
      }
    }
    p.box(x,.905,1.12,5.623,.828,.921,wood);
    for(let j=0;j<24;j++){
      const u=x+.22*(j-11.5),h=1.407+.26*Math.abs(Math.sin(j*3.63));
      k.bud(...p.point(u,h,1.071),.218,.238,.331,j%2?0x496644:0x91a94d);
      k.bud(...p.point(u,h+.149,1.284),.107,.108,.094,j%3?0xffb057:0xff8373,true)
    }
  }
  for(const d of [-1,1]){
    const u=d*10.36;
    p.cyl(u,3.986,0,.086,7.704,ink);p.ball(u,7.945,0,.219,.235,.222,cream,true);
    strand(k,p.point(u,7.83,0),p.point(d*2.777,7.47,0),.863,15,[cream,lemon],.088)
  }
}
export function mailArt(k,owns){
  for(const e of displays){
    if(!owns(...e.target))continue;
    const p=face(k,...e.target,e.angle);
    if(e===airfield)runway(k,p,e);
    else if(e===stampGarden)garden(k,p);
    else postOffice(k,p,e)
  }
}
