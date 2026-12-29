import * as T from 'three';
import {bench,rng,TAU,paintedModel} from './waterfront.js';

const dark=0x373344,ink=0x293e42,jade=0x2e635d,brick=0xb25b40,cream=0xffe0ac,blue=0x32528c,orange=0xec5224;
const {sin,cos,PI}=Math;

function brickPaint(seed){
  const r=rng(seed),canvas=document.createElement('canvas');canvas.width=canvas.height=768;
  const c=canvas.getContext('2d');c.fillStyle='#976650';c.fillRect(0,0,768,768);
  for(let row=0;row<28;row++)for(let col=-1;col<12;col++){
    const x=col*64+(row%2)*32,y=row*768/28,v=r(-22,22);
    c.fillStyle='rgb('+[184+v,91+v*.79,61+v*.627].join(',')+')';
    c.fillRect(x+1,y+1,62.58,25.375);c.fillStyle='rgba(92,40,31,.31)';c.fillRect(x+1,y+23.38,62,2.682);
    c.fillStyle='rgba(255,201,158,.28)';c.fillRect(x+2,y+1,61,1.563);
    for(let j=0;j<15;j++){
      c.fillStyle=j%2?'#ffc89540':'#602d232b';c.fillRect(x+r(2,60),y+r(3,24),r(.82,3.15),r(.73,1.6))
    }
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2.17,1.031);
  return new T.MeshLambertMaterial({map})
}

function pane(k,x,y,z,w,h,color){
  k.box(x,y,z,w+.121,h+.15,.178,dark);
  k.box(x,y,z+.098,w-.069,h-.082,.035,color,0,0,0,true);
  const n=Math.max(3,Math.round(w/.61));
  for(let i=1;i<n;i++)k.box(x-w/2+i*w/n,y,z+.124,.043,h,.061,ink);
  for(let i=1;i<4;i++)k.box(x,y-h/2+i*h/4,z+.121,w,.049,.055,ink);
  k.box(x,y-h*.5,z+.11,w+.148,.099,.298,0xc09775)
}

function awning(k,x,y,z,w,hue){
  const strips=Math.round(w/.45);
  for(let j=0;j<strips;j++){
    const u=x+(j+.5-strips/2)*w/strips,c=j%2===0?hue:0xf1e2bd;
    k.box(u,y,z+.633,w/strips+.005,.069,1.248,c,0,.224);
    k.box(u,y-.199,z+1.216,w/strips+.005,.189,.061,c);
  }
  for(const a of [-1,1])k.rod([x+a*w*.463,y-.69,z+.03],[x+a*w*.463,y-.136,z+1.174],.025,ink)
}

function planter(k,x,z,kind=0){
  const col=[0x779b52,0x478265,0x6c8a44,0x4b775e,0x485c41];
  k.cyl(x,.281,z,.335,.531,kind?0xc87948:0xd0b19a,.441);
  k.cyl(x,.556,z,.466,.099,kind?0x924b35:0xb19882,.466);
  for(let j=0;j<9;j++){
    const a=j*2.4,d=.396*sin(1+j*2.91),cx=x+cos(a)*d,cz=z+sin(a)*d;
    const y=.83+.19*sin(1+j*4.28);
    k.ball(cx,y,cz,.216,.235,.216,col[j%5]);
    if(j%2===0)k.ball(cx,y+.176,cz,.085,.074,.081,j%4===0?0xff813f:0xffcf51)
  }
  k.wall(x,z,.664,.664,.911);
}

function printPanels(k,x,z,side){
  const c=document.createElement('canvas');c.width=328;c.height=576;const p=c.getContext('2d');
  p.fillStyle=side===1?'#f4e6cf':'#ee6438';p.fillRect(0,0,328,576);
  const A=side===1?'#30488c':'#f8dfaa',B=side===1?'#e27343':'#274646';
  for(let j=0;j<9;j++){
    p.strokeStyle=j%2===0?A:B;p.lineWidth=17;p.beginPath();
    p.ellipse(164,291,28+13*j,34+18*j,.32,0,TAU);p.stroke()
  }
  p.fillStyle=B;p.beginPath();p.arc(131,241,56,0,TAU);p.fill();
  p.fillStyle=A;p.textAlign='center';p.font='bold 37px sans-serif';p.fillText(side===1?'COLLECTION':'MARKET DAYS',164,59);
  p.fillText(side===1?'02 — 06':'01 — 12',164,541);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(.716,1.259),new T.MeshBasicMaterial({map}));
  mesh.position.set(x,1.707,z);k.group.add(mesh);
}
function factory(k,mat,side){
  const x=side*8.15,z=2.32,w=11.71,h=side<0?5.69:6.53,d=10.43;
  k.box(x,h/2,z-d/2,w,h,d,0xffffff,0,0,0,mat);
  k.wall(x,z-d/2,w,d,h+.96);
  k.box(x,.224,z+.077,w+.14,.436,.209,0x8a7067);
  for(let j=0;j<=4;j++){
    const u=x-w/2+j*w/4;
    k.box(u,h/2,z+.052,.233,h+.08,.201,0x8b4334);
    k.box(u,.406,z+.067,.37,.814,.255,0xc29170);
    k.box(u,h-.367,z+.079,.424,.394,.256,0xb56d4a)
  }
  // Sawtooth skylights, ventilation ducts and the raised zinc parapet.
  for(let j=0;j<3;j++){
    const u=x+(j-1)*w/3;
    k.box(u,h+.502,z-d/2,w/3+.06,.82,d-.043,0x774438);
    k.box(u,h+.753,z-d/2,4.074,.17,d+.252,0x455559,0,0,.242);
    k.box(u,h+.328,z+.127,3.352,.361,.095,0xda9463,0,0,0,true);
    for(let b=-3;b<=3;b++)k.box(u+b*.459,h+.34,z+.18,.058,.429,.046,dark)
  }
  for(const y of [3.51,h-.053])k.box(x,y,z+.162,w+.303,.162,.264,0x63443b);
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*w/4;
    pane(k,u,(h+3.66)/2,z+.13,2.382,h-4.243,j%2===0?0x745953:0xba8160)
  }
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*w/4;
    if(Math.abs(u)>5.856)pane(k,u,1.679,z+.115,2.415,2.119,side<0?0xf0a359:0xcb997a);
  }
  // Small cast-iron lamps on the brick reveals.
  for(let j=0;j<3;j++){
    const a=side*(2.67+j*2.857);
    k.box(a,2.25,z+.227,.184,.657,.217,ink);
    k.box(a,2.22,z+.362,.169,.441,.109,0xffde8c,0,0,0,true);
    k.glow(a,2.209,z+.439,1.542)
  }
  // Door faces the user's route. The left studio sells objects, the right
  // one is a gallery with a concrete frame and tall, narrow clerestories.
  const door=side<0?-4.5:5.3,shade=side<0?orange:blue;
  k.box(door,1.45,z+.198,2.434,2.9,.336,ink);
  for(const s of [-1,1]){
    const u=door+s*.56;
    k.box(u,1.473,z+.375,1.026,2.605,.047,side<0?0xffb979:0xd0d2c7,0,0,0,true);
    k.box(u,.346,z+.412,1.017,.363,.084,jade);
    k.box(u,2.342,z+.419,1.098,.057,.082,dark);
    k.cyl(door+s*.102,1.279,z+.494,.039,.703,0xaf6b37);
  }
  printPanels(k,door+side*.561,z+.404,side);
  k.sign(side===1?'입장':'OPEN',door-side*.564,1.895,z+.413,.707,.282,0,side===1?'#314583':'#31574b','#ffefd5');
  k.box(door,.078,z+.502,2.493,.149,.687,0xbda795);
  k.box(door,.051,z+.868,3.082,.08,.23,0xaf9483);
  if(side<0){
    awning(k,door,3.041,z+.15,3.951,orange);
    k.sign('계절상점',-5.588,4.15,z+.383,4.907,1.021,0,'#eb592f','#fff2d8');
    k.sign('S E O N G S U   01',-5.588,3.518,z+.392,4.223,.332,0,'#412934','#f8d8bd');
  }else{
    for(const s of [-1,1])k.box(door+1.517*s,1.68,z+.403,.33,3.35,.691,0xc5b4a6);
    k.box(door,3.117,z+.402,3.383,.469,.784,0xe3ccae);
    k.sign('성수 전시관',door,4.355,z+.392,5.086,1.135,0,'#264583','#fff5de');
    k.sign('EXHIBITION    ·    02',door,3.641,z+.393,4.64,.354,0,'#1c2c56','#f2bf7f');
  }
  const u=side*2.641;
  k.cyl(u,2.979,z+.349,.074,5.745,0x364646);
  for(let j=0;j<5;j++)k.cyl(u,.71+j*1.125,z+.349,.103,.085,0x8e6b53);
  k.box(u,4.345,z+.87,.093,.092,1.329,ink);
  for(const s of [-1,1])k.sign(side<0?'P\nO\nP\nU\nP':'전\n시\n중',u+s*.062,3.286,z+1.141,.707,1.938,s*PI/2,side<0?'#e8552d':'#264480','#ffefd6',true);
  k.sign(side<0?'가을의 조각':'빛의 결',side*10.821,3.559,z+.368,3.524,.791,0,side<0?'#384642':'#ddd1bc',side<0?'#ffbf66':'#263e77');
  for(let j=0;j<3;j++){
    const u=x+side*1.047+j*side*1.129;
    k.rod([u,3.178,z+.07],[u,3.19,z+.641],.034,ink);
    k.cyl(u,3.058,z+.637,.184,.207,ink,.063);
    k.ball(u,2.934,z+.637,.102,.069,.092,cream,true);
    k.glow(u,2.914,z+.708,.943)
  }
  for(let j=0;j<3;j++){
    const v=-.263-2.84*j,u=side*2.26;
    k.box(u,1.82,v,.12,2.335,2.328,dark);
    k.box(u-side*.088,1.82,v,.046,2.159,2.188,j===1?0xc98357:0x9b6f5c,0,0,0,true);
    for(let n=-2;n<=2;n++)k.box(u-side*.132,1.82,v+n*.41,.061,2.191,.061,ink);
    for(let n=-1;n<=1;n++)k.box(u-side*.132,1.82+n*.61,v,.061,.047,2.212,ink);
  }
  for(let j=0;j<2;j++){
    const u=x+side*(2.76+j*1.261);
    k.cyl(u,h+1.446,-2.312,.455,1.61,0x817f7c,.413);
    k.cyl(u,h+2.323,-2.312,.604,.203,ink,.416);
  }
  planter(k,side*7.025,3.66,1);
  planter(k,side*8.14,3.942,0);
  planter(k,side*13.249,3.59,1);
  k.sign(side<0?'P O P - U P\n오늘의 소품':'G A L L E R Y\n무료 관람',side*7.777,1.016,4.906,1.178,1.624,-side*.213,side<0?'#ed653b':'#31417a','#ffe9c3');
  k.wall(side*7.777,4.906,1.18,.204,1.924)
}

function art(k){
  const group=paintedModel(({ring,oval})=>{
    for(let i=0;i<3;i++){
      const mat=[0xe55631,0xfbc45f,0x4466b9][i];
      ring(0,0,0,2.36-i*.313,.149,mat,false,i*.673+.27,48);
    }
    oval(0,0,0,.714,.714,.714,0xff8d3d,true);
  });
  group.position.set(0,2.838,-10.872);k.group.add(group);
  k.tick(t=>{group.rotation.y=t*.351;group.rotation.z=.208*sin(t*.723)});
  k.cyl(0,.152,-10.872,2.815,.291,0x6d6157);
  k.cyl(0,.36,-10.872,2.53,.171,0xf4d9b1);
  k.wall(0,-10.872,4.937,4.989,3.126);
  k.sign('빛의 결     2026',0,.373,-8.263,2.476,.412,0,'#293c53','#ffedcc')
}

function shed(k,mat,x,z,h,w,d,mode){
  k.box(x,h/2,z,w,h,d,0xffffff,0,0,0,mat);k.wall(x,z,w,d,h);
  k.box(x,h+.158,z,w+.259,.279,d+.271,0x43555a);
  const n=Math.max(1,Math.floor(w/3.2));
  const y=z+d*.5+.132;
  for(let j=0;j<n;j++)pane(k,x+(j+.5-n/2)*w/n,h*.525,y,w/n*.721,h*.634,mode?0xc99974:0x74888c);
  if(mode!==undefined){
    const names=['오후 인쇄소','파도 공방','성수 양조장','서늘한 정원','유리와 빛','버터가게'];
    k.sign(names[mode],x,h*.783,y+.281,Math.min(5.326,w*.67),.843,0,mode%2===0?'#304c53':'#eac6a1',mode%2===0?'#ffe1a1':'#572f2d');
  }
  k.cyl(x+w*.331,h+.841,z,.424,1.542,0x525e61);
  k.cyl(x+w*.331,h+1.63,z,.498,.24,ink);
}

export function build(k){
  const wall=brickPaint(27),r=rng(732);
  factory(k,wall,-1);factory(k,wall,1);art(k);
  // Directional copper inlays mark the courtyard path.
  for(let j=0;j<13;j++){
    for(let s of [-1,1])k.box(s*1.873,.015,9-j*1.283,.137,.027,.937,0xbc9163);
    k.box(0,.015,8.66-j*1.283,3.802,.024,.025,0x978675)
  }
  for(const [x,z] of [[-2.927,4.353],[2.811,4.334],[-4.756,12.807],[5.531,12.67]]){
    k.box(x,.062,z,.424,.1,.417,0x473b39);k.cyl(x,.346,z,.178,.528,0xd5522a,.026);
    k.cyl(x,.319,z,.132,.102,0xffe9c2,.103);k.wall(x,z,.406,.404,.54);
  }
  k.box(0,5.813,-3.98,4.85,.435,1.406,0x2f4649);
  for(let s of [-1,1]){
    k.box(0,6.58,-3.98+s*.669,4.819,.076,.061,0x314746);
    for(let j=-4;j<=4;j++)k.box(j*.54,6.26,-3.98+s*.669,.053,.697,.066,0x314746);
  }
  k.sign('S E O N G S U',0,5.721,-3.033,4.588,.805,0,'#223d47','#ffdd80',true);
  for(let j=0;j<23;j++){
    const x=j=>-10.8+j*.941,y=j=>6.041-1.392*sin(PI*j/23);
    k.rod([x(j),y(j),6.182],[x(j+1),y(j+1),6.182],.016,ink);
    k.cyl(x(j),y(j)-.113,6.182,.039,.231,dark);
    k.ball(x(j),y(j)-.262,6.182,.083,.103,.084,0xffefd5,true);
    if(j%2===0)k.glow(x(j),y(j)-.255,6.292,1.482)
  }
  for(let s of [-1,1]){
    k.cyl(s*10.81,3.052,6.18,.069,6.19,ink);
    k.wall(s*10.81,6.18,.17,.17,5.62);
    k.tree(s*8.964,8.76,r(.973,1.222),s===-1?0:1);
    k.lamp(s*6.291,9.062);
    bench(k,s*11.966,8.909,s*PI/2);
    for(let j=0;j<4;j++)k.tree(s*(4.46+j*6.58),18.516,r(.706,.973),j%3);
    for(let j=0;j<2;j++){
      const x=s*23.707,z=7.841-j*12.836;
      shed(k,wall,x,z,r(4.93,7.615),10.41,8.201,j+(s===-1?1:3));
      k.tree(s*16.122,z+3.33,.882,j%2);
      k.lamp(s*16.844,z-3.001);
    }
    for(let j=0;j<5;j++){
      const x=s*(4.7+.622*j),z=-13.941;
      k.cyl(x,3.88,z,.166,7.622,0xb4a99a);
      k.cyl(x,7.72,z,.246,.14,0x835540);
    }
    for(let j=0;j<4;j++)k.tree(s*(4.312+5.759*j),-15.798+r(-1.01,1.061),r(.77,1.214),j%3);
    shed(k,wall,s*17.068,24.377,4.956,14.351,4.131);
    k.box(s*2.57,.007,8.456,.104,.026,10.939,0xbaac95)
  }
  // Open a through alley aligned with Ikseon. Workshops also face the back lane.
  for(let j=0;j<5;j++){
    if(j===2)continue;
    const x=-23.671+j*11.834;
    shed(k,wall,x,-22.199,r(5.56,8.101),10.38,6.571,j);
    for(let u of [-3.24,0,3.24]){
      k.box(x+u,2.47,-25.53,2.71,3.42,.18,ink);
      k.box(x+u,2.47,-25.64,2.48,3.22,.06,j%2?0xffbb78:0xf59a73,0,0,0,true);
      k.box(x+u,2.47,-25.695,.066,3.22,.06,ink);
      for(let v of [1.84,3.51])k.box(x+u,v,-25.702,2.48,.066,.06,ink)
    }
    k.sign(['동네 공방','카페 성수','','서울 양품점','유리와 빛'][j],x,4.597,-25.773,4.4,.8,Math.PI,'#313447','#fdd695',true);
    k.lamp(x+4.256,-26.15)
  }
  for(const s of [-1,1]){
    k.cyl(s*4,2.76,-24,.114,5.52,ink);k.wall(s*4,-24,.23,.23);
    k.tree(s*4.45,-21.55,.86,1);
  }
  k.box(0,5.22,-24,8.54,1.22,.244,ink);k.sign('성수동    ·    SEONGSU',0,5.22,-24.139,8.33,1.116,Math.PI,'#254047','#fcce87',true)

  for(let j=0;j<2;j++){
    const x=-13.716+j*5.037,z=-19.893;
    k.cyl(x,6.619,z,1.027,13.238,0xa24737,.673);
    for(let l=0;l<3;l++)k.cyl(x,11.586+.657*l,z,.756,.236,0xffd890);
    k.cyl(x,13.367,z,.783,.334,ink);k.ball(x,13.629,z,.107,.104,.101,0xff6a53,true)
  }
}
