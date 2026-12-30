// A fictional garden beside Sinchon-ro 4-gil. The fruit counter sits
// 40 cm back from the old spot, clear of the diagonal forest footpath.
import {face,ink,brass,cream,iron,wood,planter,strand} from './streets.js';
import {cart} from './streetlife.js';

const evergreen=0x14504d,ruby=0xb5263c,gold=0xffb94d,pale=0xffef9d;
export const train=[2472.4771,3692.4874,Math.atan2(10,3.5)];
export const fruit=[2461.6396,3683.1982,-Math.atan2(1.7,16.9)];
const arch=[2475.04,3706.12,-Math.atan2(.4,13.4)];
export const flowerStart=['flowertrain','경의선 숲길 꽃기차',2475.73,3694.62,train[2]-.28,.052];

function gate(k,p){
  for(const d of [-1,1]){
    const x=3.92*d;
    p.wall(x,0,.55,.61,5.1);
    p.box(x,.288,0,.579,.561,.668,iron);
    p.box(x,2.55,0,.29,4.81,.312,evergreen);
    for(const y of [.62,2.99,3.22,4.43,4.92])p.box(x,y,0,.39,.115,.409,brass);
    p.ball(x,5.242,0,.19,.219,.19,cream,true);p.glow(x,5.22,0,2.09,gold);
    p.rod([x,3.49,0],[x-d*1.64,4.979,0],.086,evergreen);
    p.box(x,1.94,0,.427,1.741,.42,ink);
    for(const side of [-1,1]){
      p.sign(d*side<0?'꽃\n기\n차':'숲\n길',x,1.937,side*.218,.348,1.634,'#903040','#fff5bd',true,side>0?0:Math.PI)
    }
    planter(p,x+d*.73,0,.543,0xffb49c)
  }
  for(const h of [4.685,5.173])p.box(0,h,0,8.5,.17,.257,evergreen);
  for(let j=-8;j<=8;j++)p.box(j*.478,4.916,0,.073,.616,.144,brass,0,0,j%2?.753:-.753);
  p.box(0,5.05,0,4.81,1.17,.461,evergreen);
  for(const d of [-1,1]){
    p.box(0,5.05,d*.241,4.71,1.077,.057,brass);
    p.sign('경의선 숲길',0,5.051,d*.276,4.564,.94,'#124f49','#ffefb6',true,d<0?Math.PI:0);
    for(let j=-7;j<=7;j++)p.ball(j*.308,5.686,d*.211,.049,.061,.046,j%2?cream:gold,true)
  }
  strand(k,p.point(-3.89,4.497,.053),p.point(3.89,4.497,.053),.51,17,[pale,0xff767b,cream],.079);
  k.pool(...arch,8.91,3.72,gold)
}
function locomotive(p){
  // Running gear, firebox, boiler hoops, brass bell, whistle and headlamp.
  p.wall(-3.132,0,3.167,1.306,2.04);
  for(const d of [-1,1]){
    p.box(-2.029,.049,d*.55,7.04,.071,.069,iron);
    for(let i=0;i<3;i++){
      const x=-2.083-i*.943;
      for(const [offset,r,c] of [[.57,.426,ink],[.667,.357,ruby],[.703,.123,brass]])
        p.rod([x,.483,offset*d],[x,.483,(offset+.096)*d],r,c);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        p.rod([x,.48,.77*d],[x+.324*Math.cos(a),.48+.324*Math.sin(a),.77*d],.026,brass)
      }
    }
    p.rod([-2.052,.368,d*.809],[-3.999,.368,d*.809],.048,cream)
  }
  for(let j=-12;j<=4;j++)p.box(j*.411,.019,0,.158,.037,1.399,wood);
  p.box(-3.127,.837,0,3.152,.241,1.474,ruby);
  p.box(-2.121,1.673,0,1.094,1.604,1.34,evergreen);
  p.box(-2.121,2.54,0,1.277,.19,1.537,brass);
  p.box(-2.121,2.671,0,1.398,.137,1.612,ink);
  for(const d of [-1,1]){
    p.box(-2.113,1.959,d*.679,.829,.71,.048,pale,0,0,0,true);
    p.box(-2.113,1.959,d*.713,.059,.73,.058,evergreen);
    p.sign('꽃기차',-2.114,1.247,d*.688,.861,.381,'#902c33','#fff1b2',true,d===1?0:Math.PI)
  }
  p.rod([-4.489,1.476,0],[-2.594,1.476,0],.538,evergreen);
  for(const u of [-4.418,-3.774,-3.039])p.rod([u,1.476,0],[u+.076,1.476,0],.576,brass);
  p.rod([-4.585,1.476,0],[-4.476,1.476,0],.5,ink);
  p.rod([-4.634,1.476,0],[-4.581,1.476,0],.331,brass);
  p.rod([-4.675,1.476,0],[-4.635,1.476,0],.253,pale,true);
  p.glow(-4.729,1.476,0,2.482,gold);
  p.cyl(-4.133,2.238,0,.192,.601,ink,.312);
  p.cyl(-4.133,2.54,0,.338,.108,brass);
  p.cyl(-3.306,2.118,0,.233,.392,brass,.14);
  p.ball(-3.306,2.329,0,.14,.139,.14,cream);
  planter(p,-4.134,.012,.298,0xff80ad,2.572)
}
function flowers(p,start,n,z){
  for(let i=0;i<n;i++){
    const x=start+i*.35,y=.34+.303*(.51+.49*Math.cos(i*1.353)),v=z+.14*Math.sin(i*4);
    p.rod([x,.01,z],[x,y,v],.021,0x457150);
    p.ball(x-.055,y*.52,v,.132,.076,.107,0x79933c);
    const c=[0xff738f,pale,cream,0xff835e][i%4];
    for(let j=0;j<5;j++)p.ball(x+.095*Math.cos(j*1.257),y+.085*Math.sin(j*1.257),v,.061,.072,.06,c);
    p.ball(x,y,v+.033,.062,.068,.055,gold,true)
  }
}
function portrait([x,z,a],juice){
  // Frame the whole engine and the counter, even on portrait phones.
  const u=juice?0:-1.59,angle=a+(juice?.168:-.237);
  const cx=x+u*Math.cos(a),cz=z-u*Math.sin(a),s=Math.sin(angle),c=Math.cos(angle);
  return {angle,at:(u,v)=>[cx+c*u+s*v,cz-s*u+c*v],walker:juice?-.94:.089,halfWidth:juice?2.47:3.861}
}
export function railGarden(k,owns,occupied){
  const first=k.walls.length;
  if(owns(...arch)){
    const p=face(k,...arch);gate(k,p);
    for(const d of [-1,1]){
      const [x,,z]=p.point(3.92*d,0,0);occupied.push([x,z])
    }
  }
  for(const [i,site] of [train,fruit].entries()){
    if(!owns(...site))continue;
    const [x,z,a]=site,p=face(k,...site);
    occupied.push([x,z]);cart(k,x,z,a,1+i);
    const name=i?'숲길 과일청':'숲길 꽃기차';
    if(k.stalls)Object.assign(k.stalls.at(-1),{title:name,garden:portrait(site,i)});
    p.box(0,2.885,0,3.116,.611,.192,i?ruby:evergreen);
    for(const d of [-1,1]){
      p.sign(name,0,2.891,d*.103,2.999,.497,i?'#a13450':'#164744','#fff3bc',true,d<0?Math.PI:0);
      if(i||d>0)planter(p,1.678*d,.184,.262,i?0xffab79:0xff90aa,0)
    }
    if(i){
      for(const d of [-1,1]){
        p.box(d*1.367,.676,0,.078,.572,1.245,brass);
        p.sign('유자 · 자두',d*1.413,.679,0,1.14,.457,'#7f2341','#fff6c2',true,d*Math.PI/2);
        p.box(d*1.354,1.112,0,.285,.09,1.12,wood);
        for(let j=-2;j<=2;j++){
          const h=1.326+(j%2)*.047;
          p.cyl(d*1.361,h,j*.206,.095,2*(h-1.156),j%2?0x962444:0xffad24);
          p.cyl(d*1.361,2*h-1.143,j*.206,.093,.041,cream);
          p.cyl(d*1.361,h,j*.206,.097,.097,cream)
        }
        p.ball(d*.393,3.573,0,.398,.39,.366,d>0?0xfaaa21:0xd43558);
        p.ball(d*.606,3.946,0,.231,.108,.148,0x669431)
      }
    }else{
      const [u,,v]=p.point(-3.23,0,0);occupied.push([u,v]);
      locomotive(p);flowers(p,-4.604,12,1.014);
      strand(k,p.point(-3.971,4.102,-.496),p.point(1.239,3.299,-.496),.379,11,[cream,0xff9263],.073);
      p.cyl(-3.971,2.051,-.496,.042,4.102,iron);
      p.ball(-3.971,4.186,-.496,.148,.161,.148,pale,true)
    }
  }
  if(k.walls.length===first)return;
  // A save predating the installation can be in the engine or a gate post.
  // Use the streamed collision boxes, and leave neighbouring walks alone.
  const footprints=k.walls.slice(first);
  k.restoreStart=(x,z)=>{
    if(!footprints.some(([l,t,r,b])=>x>l-.19&&x<r+.19&&z>t-.19&&z<b+.19))return [x,z];
    if(z>3700)return [arch[0],z];
    if(z<3687)return [x,3686.6+(x-2469.7)*1.7/16.9];
    return [2475.2+(3700.6-z)*.35,z]
  }
}
