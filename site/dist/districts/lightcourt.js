import * as T from 'three';
import {paintedModel,TAU} from './waterfront.js';
import {face,wood,brass,cream,iron,strand,planter} from './streets.js';
import {stall} from './plazas.js';
import {orrery,tentSites,kiosks,lights} from './downtown.js';
import {diary} from '../journey.js';
const {sin,cos,PI}=Math;

// Tilt the hoops away from each other. Each planet follows its own orbit,
// with the narrow edge always clear of the walking surface.
function planets(k){
  const [x,z]=orrery;
  const lapis=0x284561;
  for(const [h,r,c] of [[.08,2.51,iron],[.24,2.29,brass],[.41,2.08,lapis],[.58,1.91,brass]]){
    k.cyl(x,h,z,r,.179,c)
  }
  k.cyl(x,1.045,z,1.13,.84,lapis,.641);
  k.cyl(x,1.582,z,.8,.289,brass,.68);
  k.cyl(x,2.31,z,.373,1.47,iron,.187);
  const sun=new T.MeshBasicMaterial(),accent=new T.MeshBasicMaterial();
  k.ball(x,4.71,z,1.215,1.215,1.215,0xffffff,sun);
  k.glow(x-1.22,4.69,z,8.66,0xffc980);k.pool(x,z,0,16,16);
  const rings=[];
  for(let j=0;j<3;j++){
    const r=1.86+j*.862;
    const orbit=paintedModel(({ring,oval,tube})=>{
      ring(0,0,0,r,.047,0xffdb85,true,0,80);
      ring(0,0,0,r-.083,.022,brass);
      const length=j?.332:.481;
      oval(r,0,0,length,length,length,[0xff8996,0x6ffbea,0xcfa6ff][j],true);
      if(!j)ring(r,0,0,.725,.031,cream,true,.967);
      for(let i=0;i<36;i++){
        const a=TAU*i/36;
        tube([r*cos(a),r*sin(a),0],[(r+.1)*cos(a),(r+.1)*sin(a),0],.015,cream,true)
      }
    });
    orbit.position.set(x,4.71,z);k.group.add(orbit);rings.push(orbit)
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24,u=x+1.892*cos(a),v=z+1.892*sin(a);
    k.ball(u,.726,v,.093,.115,.093,0xffffff,i%3?accent:sun)
  }
  // Open brass star at the crown.
  function vertex(j){
    const r=j%2?.364:.863,a=TAU*j/10;
    return [x,9.069+r*cos(a),z+r*sin(a)]
  }
  for(let i=0;i<10;i++)k.rod(vertex(i),vertex(i+1),.054,0xffd37a,true);
  k.tick(t=>{
    const [,a,b]=lights[diary.starlight]||lights[0];
    sun.color.setHex(a);accent.color.setHex(b);
    rings.forEach((m,j)=>m.rotation.set(j*.95+.255,PI/2+.67*sin(t*.19+j*2),t*(j%2?-.55:.39)+j,'YXZ'))
  })
}
function arch(k,x,z,index){
  const p=face(k,x,z,0),tint=index%2?0x8ceadf:0xffaf93;
  for(const s of [-1,1]){
    p.cyl(s*4.184,2.688,0,.084,5.376,iron);
    p.cyl(s*4.184,.396,0,.2,.791,brass,.128);
    p.ball(s*4.184,5.469,0,.198,.198,.198,tint,true);
    p.glow(s*4.184,5.445,0,2.57,tint);
    p.wall(s*4.184,0,.193,.193);
    p.rod([s*4.184,3.481,0],[s*2.917,5.344,0],.049,brass)
  }
  const band=[0xffcd64,0xff9079,cream,tint];
  strand(k,p.point(-4.18,5.33,0),p.point(4.18,5.33,0),.853,19,band,.063);
  for(let i=-3;i<=3;i++){
    const d=i*1.022,h=3.607+.068*i*i+(i%2?.297:0),c=band[(index+i+4)%4];
    p.rod([d,4.48+.051*d*d,0],[d,h,0],.016,brass);
    p.ball(d,h,0,.263,.337,.263,c,true);
    for(const sign of [-1,1])p.cyl(d,h+sign*.299,0,.137,.072,iron);
    p.cyl(d,h-.508,0,.051,.281,0xce5545);
    p.glow(d,h,-.17,2.23,c)
  }
}
function kiosk(k,x,z,i){
  const p=face(k,x,z,-PI/2);
  for(const side of [-1,1]){
    p.box(side*2.774,1.759,0,.134,3.491,.132,wood);
    p.box(side*2.774,1.759,-1.279,.134,3.491,.132,iron)
  }
  p.box(0,3.404,-.58,6.372,.231,2.21,iron);
  p.box(0,3.933,0,5.819,.943,.244,0x7e3f44);
  p.sign(i?'빛과 유리':'별빛 조명',0,3.945,.136,5.428,.85,'#173754','#ffdf91',true);
  for(let j=-4;j<=4;j++){
    const h=1.881+.643*sin(j*2.41);
    const col=[0xffab7c,0xffd975,0x74e5da,0xff8d97][(j+4+i)%4];
    p.rod([j*.591,3.31,-.428],[j*.591,h,-.428],.019,iron);
    p.cyl(j*.591,h+.107,-.428,.221,.32,brass,.087);
    p.ball(j*.591,h-.109,-.428,.181,.237,.184,col,true);
    p.glow(j*.591,h-.108,-.249,1.642,col)
  }
  p.box(0,.338,-.61,5.61,.623,1.417,wood);
  p.wall(0,-.61,5.66,1.508);
  k.pool(x,z,0,6,9)
}
export function lightCourt(k,owns){
  if(k.cx<7996||k.cx>8110||k.cz<2400||k.cz>2550)return;
  if(owns(...orrery))planets(k);
  for(const [j,[x,z,kind]] of tentSites.entries()){
    if(!owns(x,z))continue;
    stall(k,x,z,-PI/2,5,kind,19+j*3);
    if(j<6){
      const p=face(k,x,z,-PI/2);
      strand(k,p.point(-2.39,2.324,1.632),p.point(2.39,2.324,1.632),.291,11,[cream,0xff9567],.059)
    }
  }
  for(const [j,z] of [2445.4,2455.9,2466.8,2482.3,2493.5,2506.2].entries()){
    const x=8031.91-(z-2445)*.092;
    if(owns(x,z))arch(k,x,z,j)
  }
  for(const [i,[x,z]] of kiosks.entries()){
    if(owns(x,z))kiosk(k,x,z,i)
  }
  for(let i=0;i<10;i++){
    const a=TAU*(i+.5)/10,x=8052+cos(a)*10.21,z=2474+sin(a)*10.21;
    if(!owns(x,z)||Math.abs(z-2474)<3.69)continue;
    k.cyl(x,2.689,z,.072,5.38,iron);
    k.cyl(x,5.46,z,.145,.242,brass);
    for(let j=0;j<4;j++){
      const r=1.66+.654*j;
      k.rod([x,5.48,z],[8052+cos(a)*r,8.347-.374*j,2474+sin(a)*r],.017,brass);
      const u=x+(8052-x)*(.103+.08*j),v=z+(2474-z)*(.103+.08*j),y=5.81+.121*j;
      k.ball(u,y,v,.162,.242,.162,j%2?0xffc374:0xff9684,true);
      k.glow(u,y,v,1.706,0xffc264)
    }
    planter(face(k,x,z),0,0,.62,0xe47393);
    k.wall(x,z,.49,.49)
  }
}
