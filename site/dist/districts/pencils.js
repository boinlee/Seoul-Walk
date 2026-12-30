import {face,cream,brass,ink,wood,strand,planter} from './streets.js';

// Four student exhibits on existing footways. The camera faces down the
// same OSM segment as the big gate. Both sides of each print are painted.
export const pencilStops=[
  [12637.84,3577.29,-2.7869,3.15],
  [12672.62,3654.91,-2.6738,3.15],
  [12680.74,3670.97,-2.6738,3.15],
  [12727.21,3766.88,-2.9389,3.15]
];
const [x,z,angle]=pencilStops[1];
export const pencilView={name:'행당 색연필길',view:'두 색연필 사이 작은 그림전',
  spot:[12668.57,3646.87],target:[x,z],button:'색연필길 사진 찍기',radius:5.8,portrait:true,span:8.99,pitch:-.145,grove:true};
export const pencilStart=['pencils',pencilView.name,...pencilView.spot,angle,-.072];
// Keep the two gateposts visible in the portrait as well as the wide shot.
export function pencilSight(u,v){
  if(u<12660||u>12679||v<3640||v>3661)return false;
  const c=Math.cos(angle),s=Math.sin(angle),dx=u-x,dz=v-z;
  const depth=dx*s+dz*c;
  return depth>-.8&&depth<13.6&&Math.abs(dx*c-dz*s)<5.8-.19*depth
}
const palette=[0xe44758,0x209991,0x7867c4,0xf7a138,0x3092c4,0xf17785];
const bulbs=[0xffd767,0xfffcde,0xff9975,0x92ffee];
function pencil(p,u,h,r,color){
  p.cyl(u,h/2,0,r,h,color);
  p.cyl(u,h+r*.91,0,r,r*1.82,0xffcf94,r*.313);
  p.cyl(u,h+r*2.2,0,r*.313,r*.76,color,r*.024,true);
  for(const [y,c] of [[.17,ink],[.28,brass],[.404,cream],[h-.22,cream],[h-.122,brass]])
    p.cyl(u,y,0,r*1.034,.064,c);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    p.cyl(u+r*Math.sin(a),h*.51,r*Math.cos(a),.012,h-.7,0xffcc8d)
  }
  p.cyl(u,.062,0,r*1.5,.133,ink);
  p.glow(u,h+r*2.32,0,r*4.7,color)
}
function print(g,w,h,i){
  g.save();g.scale(w/160,h/190);
  const swatches=[['#4c3877','#ff90a0','#302947'],['#14888c','#b4f5cb','#154e60'],['#fa7a68','#ffda89','#7a3a60'],['#51488c','#8d8dea','#182755']];
  const [sky,glow,deep]=swatches[i%4],tint=g.createLinearGradient(0,0,0,150);
  tint.addColorStop(0,sky);tint.addColorStop(1,glow);
  g.fillStyle='#fff3d7';g.fillRect(0,0,160,190);
  g.fillStyle=tint;g.fillRect(8,8,144,145);
  const sun=42+21*(i%5);
  g.fillStyle='#fff1b5';g.beginPath();g.arc(sun,51,22,0,Math.PI*2);g.fill();
  for(let j=0;j<12;j++)g.fillRect(16+(j*33+i*17)%126,16+(j*19+i*13)%58,2.5,2.5);
  g.fillStyle=deep;
  for(let j=0;j<12;j++){
    const x=8+j*12,y=83+Math.round(21*Math.sin(j*4+i*1.3));
    g.fillRect(x,y,12,153-y);g.fillStyle='#ffd69a';
    for(let k=0;k<3;k++)if((j+k+i)%3)g.fillRect(x+3,y+5+k*8,5,4);
    g.fillStyle=deep
  }
  const tower=146-sun;
  g.fillRect(tower-2,31,5,78);g.fillRect(tower-8,51,17,11);
  g.fillStyle='#ffbc81';g.fillRect(tower-7,54,15,3);
  g.fillStyle=sky;g.fillRect(8,121,144,32);g.fillStyle='#ffe8ad';
  for(let j=0;j<6;j++)g.fillRect(sun-8+5*Math.cos(j*1.3),122+5*j,18-j*2,2);
  g.fillStyle=deep;g.font='bold 17px sans-serif';g.textAlign='center';
  g.fillText(['첫 강의','소풍','저녁 수업','밤 산책','등굣길','쉬는 시간','꽃비','도서관','마지막 차'][i],80,178);
  g.restore()
}
function gallery(k,p,a,w,start){
  for(let j=0;j<3;j++){
    const u=(j-1)*w*.51,i=start+j;
    p.rod([u,4.31,0],[u,3.79,0],.026,wood);
    p.box(u,3.545,0,.873,1.037,.062,wood);
    for(const d of [-1,1]){
      k.sign('행당 전시 '+i,...p.point(u,3.545,d*.034),.85,1.015,a+(d<0?Math.PI:0),null,null,true,(g,W,H)=>print(g,W,H,i));
      p.box(u,4.049,d*.052,.115,.231,.054,brass)
    }
  }
}
function gate(k,p){
  // The two prints face both ways. Keep them on the outside of the gate,
  // with a clear opening below the wooden crossbars.
  for(const d of [-1,1]){
    const u=4.32*d,i=d<0?0:3;
    p.box(u,3.116,0,1.294,1.547,.071,wood);
    p.rod([d*3.15,4.16,0],[d*5.16,4.16,0],.046,brass);
    for(const s of [-1,1]){
      p.rod([u+s*.464,4.16,0],[u+s*.464,3.864,0],.023,ink);
      k.sign('행당 전시 '+i,...p.point(u,3.116,s*.038),1.257,1.502,angle+(s<0?Math.PI:0),null,null,true,(g,w,h)=>print(g,w,h,i))
    }
    strand(k,p.point(d*3.15,4.85,0),p.point(d*5.14,4.18,0),.192,5,bulbs,.078)
  }
  p.box(0,4.03,0,5.78,.979,.279,ink);
  for(const d of [-1,1]){
    p.sign('행 당   색 연 필 길',0,4.021,d*.147,5.64,.86,'#24545c','#ffedb3',true,d<0?Math.PI:0);
    for(let j=0;j<6;j++){
      const u=d*(2.51-j*.34),h=.373+.39*Math.sin(j*.73+.26);
      p.box(u,4.51+h/2,0,.312,h,.312,palette[j]);
      p.box(u,4.61,0,.32,.036,.333,cream);
      p.cyl(u,4.61+h,0,.156,.2,0xffcc95,.052);
      p.cyl(u,4.767+h,0,.052,.124,palette[j],.006,true)
    }
  }
  for(let j=-8;j<=8;j++)p.ball(j*.33,3.446,.004,.063,.085,.064,bulbs[(j+8)%4],true)
}
export function pencilLane(k,owns,occupied){
  const posts=[];
  for(const [i,[x,z,a,w]] of pencilStops.entries()){
    const p=face(k,x,z,a);
    for(const side of [-1,1]){
      const [u,,v]=p.point(side*w,0,0);
      if(owns(u,v))occupied.push([u,v])
    }
    if(!owns(x,z))continue;
    const big=i===1;
    for(const side of [-1,1]){
      const u=side*w,r=big?.341:.205;
      pencil(p,u,big?5.12:4.83,r,palette[(i*2+(side>0?1:0)+4)%6]);
      p.wall(u,0,r*2,r*2,5);
      posts.push({wall:k.walls.at(-1),x,z});
      if(big){
        for(const d of [-1,1]){
          planter(p,u,d*.88,.42,side<0?0xff8092:0xffbf65);
          planter(p,u+side*.72,d*.52,.291,0xffedc9)
        }
      }
      const [X,,Z]=p.point(u,0,0);k.pool(X,Z,a,4.82,5.34,0xffbf76)
    }
    strand(k,p.point(-w,4.84,0),p.point(w,4.84,0),big?.17:.492,13,bulbs,.096);
    if(big)gate(k,p);
    else{
      p.box(0,4.31,0,2*w,.047,.056,ink);
      gallery(k,p,a,w,i===0?0:i===2?3:6)
    }
  }
  if(posts.length)k.restoreStart=(u,v)=>{
    for(const {wall:b,x,z} of posts){
      if(u>b[0]-.19&&u<b[2]+.19&&v>b[1]-.19&&v<b[3]+.19)return [x,z]
    }
    return [u,v]
  }
}
