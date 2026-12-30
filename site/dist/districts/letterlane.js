import {face,canopy,strand,planter,brass,cream,iron,ink,wood} from './streets.js';
import {letterShops,letterSigns,kiosks} from './poststops.js';
import {paperArt} from './cloudstamps.js';

const gold=0xffc561,ruby=0xc33136,moss=0x21605c,sky=0x81d8cf;
const dyes=[ruby,0xf3a440,0xffe3bc,0x5bb2ad,0x527997,0xb48ec5];
function envelope(p,x,y,z,w,tint){
  p.box(x,y,z,w,w*.628,.063,tint);
  for(const s of [-1,1])p.rod([x+s*w*.49,y+.291*w,z+.039],[x,y-.058*w,z+.039],.014,wood);
  p.rod([x,y,z+.037],[x,y,z+.061],w*.093,ruby)
}
function paper(p,side){
  const u=side*1.88;
  for(let j=0;j<7;j++){
    const x=u+(j-3)*.27;
    const h=.418+.092*(j%3);
    p.cyl(x,1.013+h/2,.087,.11,h,dyes[(j+(side+1))%6]);
    p.cyl(x,1.164,.087,.116,.064,brass);
    for(let r=0;r<3;r++)p.box(x,1.035+.073*r,.59,.247,.062,.443,dyes[(r+j)%6])
  }
  for(let j=0;j<3;j++){
    const x=u+(j-1)*.61;
    p.rod([x,2.36,-.628],[x,1.92,-.628],.008,brass);
    envelope(p,x,1.94+(j%2)*.132,-.566,.546,dyes[(j+2)%6])
  }
}
function sweets(p,side){
  const u=side*1.88;
  for(let j=-2;j<=2;j++){
    const x=u+.351*j;
    p.box(x,1.024,.337,.328,.07,.819,0x935438);
    for(let h=0;h<3;h++){
      const v=.122+.22*h,y=1.123+.014*Math.cos(j*h);
      p.ball(x,y,v,.132,.069,.082,side===1?0xfac973:0xcd7748);
      for(let t=-1;t<=1;t++)p.ball(x+.049*t,y+.062,v,.016,.021,.062,side===1?cream:0x673336)
    }
  }
  for(let j=-1;j<=1;j++){
    const x=u+j*.54;
    p.cyl(x,1.438,-.312,.209,.569,j===0?0xffedc8:0xebaf61);
    p.cyl(x,1.751,-.312,.225,.085,ruby);
    p.sign(['꿀','레몬','밤'][j+1],x,1.436,-.094,.307,.194,'#f8dc9c','#673130')
  }
}
function balloon(p,u,y,v,r){
  // Give the envelope separate gores so its stripes read from both
  // approaches. Concentric ellipsoids hide one another on angled streets.
  for(const s of [-1,1])p.rod([u+s*r*.51,y-r*.704,v],[u+s*r*.183,y-r*1.216,v],.023,brass);
  p.box(u,y-r*1.377,v,r*.514,r*.39,r*.472,wood);
  p.box(u,y-r*1.197,v,r*.568,r*.089,r*.491,gold,0,0,0,true);
  p.cyl(u,y-.916*r,v,.331*r,.094*r,brass,.389*r);
  p.cyl(u,y+.925*r,v,.313*r,.088*r,brass,.184*r);
  p.ball(u,y,v,r*.595,r*.984,r*.595,ruby);
  for(let i=0;i<10;i++){
    const a=Math.PI*i/5;
    p.ball(u+r*.493*Math.sin(a),y,v+r*.493*Math.cos(a),r*.352,r*.935,r*.352,
      i%2?0xffedaf:i%4?0xfa6c32:0xed4438,true)
  }
  p.glow(u,y,v+r*.94,r*1.649,gold)
}
function booth(k,q,bake){
  const {x,z,angle,title,color}=q,p=face(k,x,z,angle);
  const bg=bake?'#862637':'#144d54';
  p.box(0,1.68,-1.136,6.237,3.399,.197,color);
  p.box(0,1.614,-.979,5.97,2.62,.098,0x724335);
  for(let i=0;i<18;i++)p.box((i-8.5)*.331,1.61,-.901,.29,2.54,.094,i%2?0x8a4a31:wood);
  p.box(0,2.144,-.813,1.582,1.579,.116,ink);
  k.sign('우표길 간판 '+title,...p.point(0,2.144,-.74),1.338,1.484,angle,null,null,false,
    (g,w,h)=>paperArt(g,w,h,bake?2:0));
  p.box(0,3.194,-.116,6.588,.207,2.706,iron);
  canopy(p,0,3.22,.225,6.44,color,1.063,15);
  p.box(0,3.642,.42,4.946,.866,.184,brass);
  p.sign(title,0,3.642,.523,4.836,.763,bg,'#fff1bd',true);
  p.sign(title,0,2.374,-1.249,4.495,.835,bg,'#fff1bd',true,Math.PI);
  for(let i=-2;i<=2;i++){
    p.wall(i*1.16,-1.14,1.238,.206,3.31);
    p.box(i*1.143,1.294,-1.244,.072,2.439,.088,wood)
  }
  for(const side of [-1,1]){
    const u=side*1.88;
    p.box(u,.523,.016,2.243,.949,1.4,color);
    p.box(u,.962,.018,2.34,.116,1.489,0xf1bb79);
    p.box(u,.178,.033,2.263,.089,1.421,brass);
    p.sign(bake?(side<0?'열기구 쿠키':'구름 마들렌'):(side<0?'꽃잎 편지지':'나뭇잎 봉투'),u,.558,.742,1.874,.476,bg,'#ffe3a7',true);
    p.wall(u,0,2.23,1.41,1);
    for(const v of [-.89,.746]){
      p.cyl(side*3.04,1.543,v,.079,3.113,wood);
      p.cyl(side*3.04,.22,v,.119,.42,brass)
    }
    p.rod([side*2.348,3.05,.744],[side*2.348,2.251,.744],.024,brass);
    p.ball(side*2.348,2.213,.744,.213,.24,.213,cream,true);
    p.glow(side*2.348,2.213,.744,2.163,gold);
    if(bake)sweets(p,side);else paper(p,side);
    for(const r of [-1,1])
      p.sign(bake?'여행 과자':'한지점',side*3.155,2.25,0,1.555,.631,bg,'#fff4c0',true,r*Math.PI/2);
    planter(p,side*3.267,1.061,.432,bake?0xffc354:0xff8d8a)
  }
  if(bake)balloon(p,0,5.466,.34,.949);
  else{
    envelope(p,0,4.684,.08,1.956,cream);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      p.rod([s*.719,4.379+i*.165,.08],[s*(1.42+.272*i),4.584+i*.255,.08],.088,i%2?cream:gold,true)
    }
  }
  strand(k,p.point(-3.11,2.838,1.24),p.point(3.11,2.838,1.24),.233,15,[cream,gold,sky],.068);
  p.shade(0,6.47,1.48,0);
  k.pool(x,z,angle,10.6,9.6,bake?0xff946f:gold);
  k.stalls.push({goods:q,garden:q,title,x:q.door[0],z:q.door[1],kind:q.kind,y:0})
}
function rest(k,q,i){
  const p=face(k,q.x,q.z,q.angle),u=-1.675;
  const leaf=[moss,0x205286,ruby][i];
  p.cyl(u,.745,0,.412,1.476,leaf);
  p.cyl(u,1.656,0,.532,.668,leaf);
  p.cyl(u,2.052,0,.579,.19,leaf,.146);
  p.cyl(u,1.339,0,.534,.076,brass);
  p.box(u,1.808,.529,.589,.118,.066,ink);
  p.sign('우 편',u,1.56,.534,.537,.227,'#ffe1a3','#762536',true);
  p.wall(u,0,.843,.863,2.26);
  for(const s of [-1,1]){
    p.box(s*.979+.173,.254,0,.161,.488,.587,iron);
    p.box(s*.979+.173,.72,-.272,.078,.848,.081,iron)
  }
  for(let j=0;j<4;j++){
    p.box(.173,.527,j*.18-.225,2.5,.086,.164,wood);
    p.box(.173,.735+j*.12,-.221,2.5,.102,.065,wood)
  }
  p.wall(.168,0,2.559,.822,1.16);
  const a=1.978;
  p.cyl(a,1.711,-.14,.063,3.442,iron);
  p.cyl(a,3.383,-.14,.246,.436,cream,.223,true);
  p.cyl(a,3.685,-.14,.355,.175,iron,.088);
  p.glow(a,3.387,-.14,2.827,gold);
  p.box(a,2.264,-.147,1.28,1.456,.128,brass);
  k.sign('우표길 벤치 '+i,...p.point(a,2.264,-.067),1.219,1.374,q.angle,null,null,false,
    (g,w,h)=>paperArt(g,w,h,i));
  planter(p,a,.166,.433,0xf8858a);
  strand(k,p.point(-1.674,2.181,0),p.point(a,3.056,-.141),.39,9,[cream,gold,sky],.086);
  k.pool(q.x,q.z,q.angle,8.1,5.817,gold)
}
export function letterLane(k,owns){
  for(const [i,q] of letterShops.entries())if(owns(q.x,q.z))booth(k,q,i===1);
  for(const [i,q] of kiosks.entries())if(owns(q.x,q.z))rest(k,q,i);
  for(const q of letterSigns){
    if(!owns(q.x,q.z))continue;
    const p=face(k,q.x,q.z,q.angle-q.side*Math.PI/2);
    p.cyl(0,1.546,0,.071,3.092,iron);
    p.box(0,2.348,0,2.26,.882,.112,brass);
    for(const s of [-1,1]){
      const a=s<0?Math.PI:0;
      p.sign('뚝섬 우표길',0,2.57,.065*s,2.19,.383,'#933947','#fff3d8',true,a);
      p.sign(s===1?q.ahead:q.back,0,2.159,.065*s,2.19,.411,'#184956','#fff2bc',true,a)
    }
    p.ball(0,3.092,0,.151,.151,.151,cream,true);p.glow(0,3.116,0,1.94,gold)
  }
}
