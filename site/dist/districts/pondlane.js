// The shops are imaginary. Each run starts at an actual corner of the
// imported building. Preserve the recessed entrance between the two wings.
import {face,brass,cream,ink,canopy} from './streets.js';
const navy=0x13304b,aqua=0x75f4ed,gold=0xffd782;
export const walls=[
  [423800,15208,5665.6,['파도 제과','해마 우체국',0,1,'유리별 공예','달빛 로스터리',2,3]],
  [423800,15135.4,5635.4,[4,5]],
  [423800,15129.1,5650.5,[6,7,8,'연꽃 찻집']],
  [423700,15223.2,5659.2,['물결 화실','포말 서점','자양 과일가게',9,10,'푸른밤 사진관']]
];
export const workshop='금붕어 그림방';
export const workshopStart=['fishpaint','건대입구 '+workshop,15138.87,5608.14,.103,.079];
// Locations refer to the existing book, print and pottery tables. Reuse the
// tested counter, merchant, and clearance checks, including across tile seams.
const stands=[
  [15079,5624,'호숫가 문학',0,0],[15095,5613,'연꽃 엽서',1,3],
  [15111,5593,'소라 찻잔',2,2],[15140,5604,workshop,1,1],
  [15151,5627,'물방울 유리잔',2,0],[15168,5634,'잠수부의 책장',0,2],
  [15174,5618,'바닷빛 필름',1,3],[15226,5655,'모래성 접시',2,1],
  [15272,5673,'호수 만화방',0,0]
];
export function pondStand(x,z){
  if(x<15078||x>15273||z<5592||z>5674)return;
  return stands.find(([u,v])=>Math.round(x)===u&&Math.round(z)===v)
}

export function roofBadge(p,type,color){
  const lit=type===1?0xff835d:type===2?aqua:gold;
  for(const side of [-1,1]){
    const u=side*1.83;
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.83;
      p.box(x,2.955,side*.759,.131,.146,1.62,cream,0,.38*side)
    }
    p.rod([u,3.14,0],[u,3.913,0],.032,brass);
    p.ball(u,3.873,0,.129,.129,.129,lit,true)
  }
  if(type===1){
    p.ball(.168,3.853,0,.809,.476,.274,lit,true);
    for(const s of [-1,1]){
      p.box(-.732,3.852+s*.173,0,.703,.29,.157,gold,0,0,-.42*s,true);
      p.ball(.573,3.93,s*.32,.099,.107,.093,ink,true);
      p.ball(.608,3.963,s*.406,.039,.041,.043,cream,true)
    }
  }else if(type===2){
    p.cyl(0,3.659,0,.374,.691,lit,.702,true);
    p.cyl(0,4.017,0,.728,.064,cream);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;p.ball(.577*Math.cos(a),3.835,.577*Math.sin(a),.093,.089,.093,color)
    }
  }else for(const s of [-1,1]){
    p.box(s*.412,3.61,0,.882,.132,.698,color,0,0,s*.261);
    p.box(s*.386,3.711,0,.797,.129,.664,cream,0,0,s*.235,true);
    p.box(s*.374,3.869,0,.876,.031,.662,gold,0,0,s*.49,true)
  }
  p.glow(0,3.83,.18,2.89,lit)
}

// Artwork stays in the block's sign atlas. The curved shafts of light and
// overlapping shoals extend behind the physical brass frame and mullions.
export function reef(g,w,h,i){
  g.save();g.scale(w/600,h/400);
  const {sin,cos,PI}=Math;
  const oval=(x,y,a,b,c,tilt=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,tilt,0,2*PI);g.fill()
  };
  const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const sky=g.createLinearGradient(0,0,0,400);
  sky.addColorStop(0,['#44efd9','#9ce3ff','#ffb5a4'][i%3]);sky.addColorStop(.37,['#067e9d','#3757ad','#8a538e'][i%3]);sky.addColorStop(1,'#111b45');
  g.fillStyle=sky;g.fillRect(0,0,600,400);
  for(let j=0;j<11;j++){
    g.save();g.translate(21+j*77+38*sin(j*13+i),0);
    path('M0 0H26L-130 329L-221 329Z','#c5fff521');g.restore()
  }
  for(let j=0;j<70;j++){
    const x=(j*151+i*293)%600,y=(331*j+i*101)%360,r=2+j%5;
    oval(x,y,r,r,'#adfff540');oval(x-1,y-1,r*.41,r*.41,'#b8ffffb0')
  }
  function swimmer(x,y,s,dir,tint,light){
    g.save();g.translate(x,y);g.scale(s*dir,s);
    path('M-44 0Q-64 -27 -82 -25Q-63 0 -79 24Q-56 20 -44 0',tint);
    oval(0,0,51,23,tint);
    if(light){
      oval(2,8,43,14,'#ffefc8');oval(24,-3,4,4,'#20253d');
      oval(-9,-6,9,15,'#ff734f',-.34);oval(-20,11,18,7,tint,-.39)
    }
    g.restore()
  }
  for(let j=0;j<16;j++)swimmer(41+j*36,78+27*sin(i+j*.57)+j%3*23,.13+j%4*.046,i%2?1:-1,'#133c70ac');
  if(i%3===0){
    g.save();g.translate(283,201);g.rotate(-.14);
    path('M-134 -12C-105 -88 31 -91 117 -4Q188 28 178 -30Q162 -67 126 -73Q187 -93 205 -46Q231 -66 263 -54Q216 -30 202 0C166 91 -151 83 -134 -12','#254481');
    path('M-132 4Q-109 -14 -43 13Q51 48 138 14C63 84 -122 75 -132 4','#dcffff');
    path('M-27 8Q21 67 99 72Q54 26 43 2','#46cdd6');
    oval(-73,-13,9,10,'#0f1941');oval(-70,-17,3,3,'#ffffff');
    for(let j=0;j<12;j++)oval(-50+12*j,-39+sin(j*.48)*7+j*2,5,3,'#74dfeb');
    g.restore()
  }else if(i%3===1){
    for(let j=0;j<3;j++){
      g.save();g.translate(130+166*j,175+48*sin(i+4*j));g.scale(j===1?1.28:.74,j===1?1.28:.74);
      for(let n=-2;n<=2;n++){
        g.beginPath();g.moveTo(17*n,0);g.bezierCurveTo(17*n+43,55,17*n-34,56,17*n+18,101+17*sin(n));
        g.strokeStyle='#ffcaed';g.lineWidth=5;g.stroke()
      }
      path('M-65 3C-61 -93 62 -96 65 3Q33 21 0 3Q-29 25 -65 3','#ff86c7');
      oval(-12,-36,31,11,'#fff2d4',-.39);oval(0,1,63,9,'#ffdfc8');g.restore()
    }
  }else{
    for(let j=0;j<6;j++)swimmer(86+j*85,210+sin(j*4.61+i)*57,.66+.47*cos(j*3.4),-1,j%2?'#ffee92':'#ff984b',true)
  }
  for(let j=0;j<28;j++){
    const x=(j*67+139*i)%620,y=323+42*sin(j*7+i);
    oval(x,408,77,412-y,j%3?'#115279':'#132d54');
    if(Math.abs(x-300)<173&&j%4)continue;
    for(let l=-2;l<=2;l++)oval(x+l*11,y+12,8,32+19*cos(i+j*4+l),['#f97484','#5cebbb','#ffbe69'][(j+i)%3],l*.41)
  }
  g.restore()
}

function shop(k,p,w,name,i){
  const color=[0xb33e4e,0x226667,0x47335b,0xbd6228][i%4],bg=['#902f43','#165752','#3b2a56','#904422'][i%4];
  const glass=[0xffaf68,0x98dfd4,0xffb4b9,0xffcb81][i%4];
  p.box(0,2.922,.131,w,5.836,.252,color);
  p.box(0,2.038,.267,w-.491,3.592,.084,ink);
  for(const side of [-1,1]){
    const u=side*w*.277,a=w*.353;
    p.box(u,2.018,.327,a,2.806,.06,glass,0,0,0,true);
    for(let n=-1;n<=1;n++){
      const j=u+n*a*.301;
      p.box(j,2.064,.392,.054,2.927,.077,brass);
      p.rod([j,3.493,.479],[j,3.038,.479],.019,ink);
      p.cyl(j,2.956,.479,.212,.183,color,.086);
      p.ball(j,2.841,.48,.121,.134,.123,cream,true);
      for(let h=0;h<2;h++){
        const y=.754+h*.737;
        if(i%3===0){
          p.cyl(j,y+.091,.481,.243,.183,cream);
          for(let l=-1;l<=1;l++)p.ball(j+.114*l,y+.241,.523,.078,.1,.081,l?0xef6858:0x8cae41)
        }else if(i%3===1)for(let l=-1;l<=1;l++){
          p.box(j+l*.153,y+.193,.45,.131,.358+.054*l,.168,[aqua,color,cream][l+1])
        }else{
          p.cyl(j,y+.134,.475,.154,.289,color,.211);p.cyl(j,y+.327,.475,.096,.132,brass)
        }
      }
    }
    for(const y of [.701,1.437])p.box(u,y,.462,a,.108,.336,ink);
    p.box(side*.719,1.714,.388,1.317,3.322,.18,brass);
    p.box(side*.719,1.998,.51,1.155,2.372,.108,0x345065);
    p.box(side*.179,1.384,.634,.087,.718,.125,gold,0,0,0,true)
  }
  canopy(p,0,4.15,.21,w-.353,color,.998,15);
  p.sign(name,0,4.972,.299,w*.783,1.178,bg,'#fff6ce',true);
  p.shade(0,w,1.381)
}
// Two strings of light turn the corner of the atrium above the tanks.
// Use the distance along this edge, independent of which block owns a bay.
function tide(p,from,length,index){
  const y=d=>9.02+1.02*Math.sin(d*.347)+.317*Math.cos(d*.65);
  for(let j=0;j<10;j++){
    const a=j*length/10,b=(j+1)*length/10,x=a-length/2,z=b-length/2;
    for(const offset of [0,.62]){
      const v=offset?.291:.326;
      p.rod([x,y(from+a+offset*3)+offset,v],[z,y(from+b+offset*3)+offset,v],offset?.032:.059,offset?gold:aqua,true)
    }
    if(j%2===1){
      const h=y(from+a)-.39-.42*Math.cos((from+a)*1.68);
      p.rod([x,y(from+a),.28],[x,h,.28],.017,brass);
      p.ball(x,h,.311,.108,.131,.112,cream,true);
      if(j===5)p.glow(x,h,.311,1.972,aqua)
    }
  }
  for(let j=0;j<3;j++){
    const u=(j-1)*length*.29,h=y(from+u+length/2)+2.138+.823*Math.sin(j+index),r=j===1?.86:.56;
    for(const s of [-1,1])p.rod([u,h,.281],[u+s*r*.301,h+s*r*.394,.281],.059,gold,true);
    p.rod([u-r*.319,h+.163,.281],[u+r*.319,h-.163,.281],.058,cream,true)
  }
}

export function pondFront(k,f,s,angle,owns,occupied){
  if(f.id!==423800&&f.id!==423700)return false;
  const row=walls.find(([id,x,z])=>id===f.id&&s.x===x&&s.z===z)?.[3];
  if(!row)return false;
  const w=s.l/row.length-.027;
  for(const [i,item] of row.entries()){
    const t=(i+.5)/row.length,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    occupied.push([x,z]);
    const p=face(k,x,z,angle),water=typeof item==='number';
    if(f.id===423800)tide(p,i*s.l/row.length,s.l/row.length,i);
    if(water){
      p.box(0,3.395,.091,w,6.788,.161,navy);
      k.sign('연못 유리창 '+item,...p.point(0,3.484,.189),w-.389,5.718,angle,null,null,true,(g,W,H)=>reef(g,W,H,item));
      for(const side of [-1,1]){
        p.box(side*(w/2-.129),3.456,.221,.146,6.491,.239,brass);
        p.box(side*(w/2-.225),3.456,.285,.046,6.321,.071,aqua,0,0,0,true);
        p.glow(side*w*.34,5.973,.344,3.572,aqua)
      }
      p.box(0,.494,.341,w,.146,.211,brass);
      p.shade(0,w,.51)
    }else shop(k,p,w,item,i+row.length);
    const y=water?6.597:5.889;
    p.box(0,y,.211,w+.024,.398,.413,navy);
    p.box(0,y,.437,w,.074,.077,water?aqua:gold,0,0,0,true);
    const [a,,b]=p.point(0,0,2);
    k.pool(a,b,angle,w+3,6,water?0x5ccffd:0xff9041)
  }
  return true
}
