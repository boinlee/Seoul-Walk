// Measured off the southbound 8 → 9 footway. The stalls are fictional.
// Keep the pavement, shop entrances and side streets open on both sides.
import {face,brass,cream,ink,wood,strand,planter} from './streets.js';

const rows=[
  [2401,15869.35,5857.64,2.84003,'건대 봄소풍','바람개비','wheel'],
  [2413,15881.4,5859.3,2.84003,'별사탕 풍선','하늘 한 묶음','balloon','skyvendor',38,'마음에 드는 풍선을 고르고 나래와 함께 사진 찍기'],
  [2428,15895.73,5863.75,2.84003,'종이꽃 가게','손으로 핀 꽃','flower'],
  [2461,15926.35,5876.42,2.84003,'한지 공방','작은 등불','paper'],
  [2850,16228.99,6045.67,1.84921,'자양 노을장','오늘의 과일','fruit'],
  [2884,16237.37,6078.64,1.84921,'꽃구름 풍선','동글동글','balloon'],
  [2920,16246.3,6113.53,1.84921,'수박 한 조각','시원한 과일컵','melon','fruitcup',39,'여름 과일을 골라 청이와 과일컵 사진 찍기'],
  [2953,16257.21,6144.97,1.88431,'바람 공장','색동 바람개비','wheel'],
  [2988,16268.95,6177.96,1.88431,'나루 한지등','나만의 불빛','paper','paperlamp',40,'온유가 접은 한지등을 골라 둘이서 기념사진 남기기'],
  [3022,16278.48,6210.61,1.88431,'사과와 귤','한 봉지 가득','fruit'],
  [3052,16288.79,6238.88,1.8955,'마중 꽃수레','계절 꽃다발','flower']
];
export const carts=rows.map(([metres,x,z,angle,title,sub,stock,key,kind,story])=>{
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const reach=metres<2800?(metres===2401||metres===2461?9:7):({2920:6.463,2884:5.45,2953:5.45,3022:5.45}[metres]??4.559);
  return {metres,x,z,angle,c,s,reach,title,sub,stock,key,kind,story,at,door:at(0,1.696),spawn:at(0,5.67)}
});
export const eveningVendors=carts.filter(t=>t.key);
export const eveningStarts=eveningVendors.map(t=>[t.key,t.title,...t.spawn,t.angle,-.098]);
export function marketSpace(x,z){
  if(x<15860||x>16298||z<5846||z>6252)return false;
  return carts.some(t=>{
    const dx=x-t.x,dz=z-t.z;
    return Math.abs(dx*t.c-dz*t.s)<4.18&&Math.abs(dx*t.s+dz*t.c-1.61)<4.49
  })
}
// The street kit uses axis-aligned collision boxes. An old save can
// predate the carts, so move only saves inside one of those exact boxes.
const halfWidth=1.708,halfDepth=.787;
export function cartExit(x,z){
  if(!marketSpace(x,z))return [x,z];
  for(const t of carts){
    const c=Math.abs(t.c),s=Math.abs(t.s);
    if(Math.abs(x-t.x)<c*halfWidth+s*halfDepth+.19&&Math.abs(z-t.z)<s*halfWidth+c*halfDepth+.19)
      return t.at(0,2.81)
  }
  return [x,z]
}
const gold=0xffd68c,green=0x245746,rose=0xe95860;
const paint={melon:0x168073,fruit:0xb3382e,balloon:0x8c5190,paper:0xad323a,wheel:0x2c7596,flower:0xd06152};
const colors=[0xff9f55,0x66cbbe,0xf583a0,0xfbc352,0x7caeee];
function produce(k,p,melon){
  for(let j=-1;j<=1;j++){
    const x=j*1.03;
    p.box(x,1.124,.323,.99,.214,1.06,0xc47a49);
    const color=melon?green:[0xde392e,0xf28a25,0xa5b852][j+1];
    if(melon){
      const u=x-.174;
      p.ball(u,1.482,.28,.307,.331,.341,green);
      for(let i=-1;i<=1;i++)p.ball(u+.118*i,1.504,.318,.051,.296,.312,0x7bb358);
      p.cyl(x+.196,1.447,.678,.172,.513,0xd0edeb,.232);
      for(let i=0;i<9;i++){
        const a=i*2.4,r=.166*Math.sqrt(i/9);
        p.box(x+.196+r*Math.cos(a),1.701+.074*Math.cos(3*i),.678+r*Math.sin(a),.134,.126,.136,j===0?0xffbe43:rose,a)
      }
      p.rod([x+.224,1.68,.68],[x+.418,2.054,.68],.018,cream)
    }else{
      for(let i=0;i<14;i++){
        const a=i*2.4,r=.411*Math.sqrt(i/14),u=x+r*Math.cos(a),v=.342+r*Math.sin(a),y=1.553-.268*i/14;
        k.ball(...p.point(u,y,v),.139,.134,.139,color);
        k.bud(...p.point(u+.05,y+.115,v),.078,.03,.039,green)
      }
    }
  }
}
function display(k,p,stock){
  if(stock==='fruit'||stock==='melon'){produce(k,p,stock==='melon');return}
  if(stock==='flower'){
    for(let j=-2;j<=2;j++)planter(p,j*.616,.347,.322,colors[j+2],1.112);
    return
  }
  if(stock==='paper'){
    for(let j=-3;j<=3;j++){
      const x=j*.442,y=2.171-.296*(j%2===0);
      p.rod([x,2.588,.27],[x,y+.159,.27],.012,brass);
      p.cyl(x,y,.27,.183,.424,j%2?gold:0xff7e54,.185,true);
      for(const s of [-1,1])p.cyl(x,y+s*.219,.27,.156,.059,ink);
      p.box(x,y-.342,.27,.044,.231,.044,rose);p.glow(x,y,.415,1.43)
    }
    return
  }
  for(let j=0;j<12;j++){
    const a=j*2.4,x=Math.cos(a)*(1.12+.075*(j%4)),z=.234+Math.sin(a)*.434,y=1.449+(j%4)*.294;
    if(stock==='balloon'){
      p.rod([x*.911,1.078,z],[x,y,z],.009,cream);
      k.ball(...p.point(x,y,z),.223,.296,.218,colors[j%5]);
      k.bud(...p.point(x-.079,y+.136,z+.17),.04,.054,.039,cream,true)
    }else{
      p.cyl(x,(1.063+y)/2,z,.017,y-1.063,wood);
      for(let n=0;n<4;n++){
        const b=n*Math.PI/2+j*.207;
        p.box(x+.142*Math.sin(b),y+.142*Math.cos(b),z,.145,.215,.023,colors[(n+j)%5],0,0,-b-.576)
      }
      k.bud(...p.point(x,y,z+.02),.056,.056,.051,brass)
    }
  }
}
// The projecting arms mark adjacent stall entrances. The coloured lights
// form a continuous line in both directions, above the walking camera.
function garland(k,p,t,next){
  const high=5.93,base=2.293,z=-.829,reach=t.reach;
  const a=p.point(base,high,reach),b=p.point(base,high,z);
  p.rod([base,4.084,z],[base,high,z],.071,wood);
  k.rod(b,a,.064,wood);
  p.rod([base,4.158,z],[base,high,1.824],.058,wood);
  strand(k,b,a,.279,7,[gold,cream,0xff8457],.098);
  const arch=[2401,2428,2850,2920,2988,3052].includes(t.metres);
  if(arch){
    const x=base,v=reach-1.282,w=2.893;
    p.box(x,5.194,v,.127,1.009,w,0x532b35);
    for(const side of [-1,1]){
      const label=t.metres<2800?'건대 소풍길':'자양 노을장';
      p.sign(label,x+side*.071,5.194,v,w-.053,.929,t.metres<2800?'#185358':'#ae3e32','#ffedbc',true,side*Math.PI/2)
    }
  }
  p.rod([base,high,reach],[base,4.57,reach],.021,brass);
  p.ball(base,4.219,reach,.287,.394,.287,t.metres<2800?0x83eadf:0xff8253,true);
  p.cyl(base,3.844,reach,.146,.113,ink);
  p.glow(base,4.244,reach,3.822,0xffbc65);
  if(!next||next.metres-t.metres>42)return;
  const q=face(k,next.x,next.z,next.angle),end=q.point(base,high,next.reach);
  const n=Math.round((next.metres-t.metres)/1.104);
  strand(k,a,end,.882,n,[gold,0xff8e63,cream],.084);
  for(let i=1;i<n;i+=3){
    const f=i/n;
    const [x,y,z]=a.map((v,j)=>v+(end[j]-v)*f-(j===1?3.528*f*(1-f):0));
    const shade=i%2?0xffc765:0xff805d;
    k.ball(x,y-.28,z,.18,.253,.18,shade,true);
    k.cyl(x,y-.536,z,.116,.069,ink);
    k.glow(x,y-.252,z,1.582,shade)
  }
}
export function eveningMarket(k,owns){
  for(const [i,t] of carts.entries()){
    if(!owns(t.x,t.z))continue;
    const p=face(k,t.x,t.z,t.angle),tint=paint[t.stock];
    garland(k,p,t,carts[i+1]);
    p.box(0,.648,0,3.36,.731,1.532,tint);
    p.box(0,1.038,0,3.671,.14,1.957,wood);
    for(const s of [-1,1]){
      p.cyl(s*1.538,1.863,-.597,.064,2.41,wood);
      p.rod([s*1.24,.348,.651],[s*1.24,.348,.829],.358,ink);
      p.rod([s*1.24,.348,.826],[s*1.24,.348,.849],.225,brass);
      p.rod([s*1.24,.348,.848],[s*1.24,.348,.875],.105,ink);
      p.ball(s*1.637,2.394,.97,.199,.241,.199,gold,true);p.glow(s*1.637,2.394,.984,2.83);
      p.cyl(2.293*s,2.05,-.829,.066,4.11,wood)
    }
    for(let i=-6;i<=6;i++){
      const x=i*.298,c=i%2?tint:cream;
      p.box(x,2.972,0,.303,.109,2.526,c,0,.244);
      p.box(x,2.577,1.181,.301,.216,.089,c);
      p.rod([x,2.481,1.139],[x,2.481,1.238],.152,c)
    }
    p.sign(t.title,0,3.248,1.157,3.235,.801,'#363348','#ffe195',true);
    p.sign(t.sub,0,.661,.781,1.854,.49,'#fff0cd','#6c3831');
    for(const s of [-1,1])p.sign(t.title,1.692*s,.661,0,1.414,.529,'#225048','#ffe4a6',false,s*Math.PI/2);
    strand(k,p.point(-2.293,4.137,-.829),p.point(2.293,4.137,-.829),.343,9,[gold,0xff8772,cream],.108);
    display(k,p,t.stock);
    p.wall(0,0,halfWidth*2,halfDepth*2);p.shade(0,4.213,1.521);
    k.shadow(...p.point(0,.037,0),7.891,4.14,t.angle);
    k.pool(...t.door,t.angle,8,8);
    if(t.key)k.shadow(t.door[0],.043,t.door[1],1.83,1.04,t.angle);
    if(t.key)k.stalls.push({x:t.door[0],z:t.door[1],kind:t.kind,title:t.title,y:0,nightMarket:t})
  }
}
