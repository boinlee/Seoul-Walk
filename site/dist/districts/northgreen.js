import * as T from 'three';
import {paintedModel} from './waterfront.js';
// An invented sequence of riverside gardens along the mapped bike path.
// Use metre offsets, so the same beds meet at either side of a tile seam.
import {northSegments,northBounds,northDocks,northBridges,belowDeck} from './northbank.js';
import {lineDistance,obstructed} from './geography.js';
import {face,cream,brass,iron,strand} from './streets.js';
const {sin,cos,abs,PI}=Math;
const themes=[
  [730,'은행잎 산책길',0xffc650,0xffffaa,0x274738,'#225442'],
  [1460,'들꽃 언덕',0xff8e95,0xffe7cd,0x7e4246,'#963e59'],
  [2160,'물새 여울',0x5fe1ed,0xefffff,0x2a535d,'#2a526a'],
  [2880,'뚝섬 장미길',0xf96b71,0xffbb89,0x913641,'#9a3c52'],
  [3650,'갈대 바람길',0xffbc65,0xffeacc,0x53404a,'#664436'],
  [Infinity,'자양 초롱길',0x6ceade,0xff995e,0x214d52,'#166263']
];
const theme=d=>themes.find(row=>d<row[0]);
const gateAt=[36,405,756,1116,1530,1854,2268,2583,2934,3258,3618,4014,4257,4410];
export function northGrass(g,x,z,size){
  if(!northBounds(x,z,size))return;
  const lines=northSegments.filter(s=>s.x+Math.max(s.dx,0)>x-21&&s.x+Math.min(s.dx,0)<x+size+21&&
    s.z+Math.max(s.dz,0)>z-21&&s.z+Math.min(s.dz,0)<z+size+21);
  if(!lines.length)return;
  g.save();g.lineCap=g.lineJoin='round';g.setLineDash([]);
  g.beginPath();for(const s of lines){g.moveTo(s.x,s.z);g.lineTo(s.x+s.dx,s.z+s.dz)}
  for(const [w,t] of [[36,'#aea871'],[33,'#9eac69'],[26,'#94a466'],[16,'#aab462'],[9,'#c2bd77'],[5.4,'#e7c28a']]){
    g.lineWidth=w;g.strokeStyle=t;g.stroke()
  }
  for(const s of lines)for(let i=Math.ceil(s.offset*7);i<(s.offset+s.l)*7;i++){
    const d=i/7-s.offset,v=(i%2?1:-1)*(2.6+13.9*(.5+.5*sin(i*51.231)));
    const a=s.x+(s.dx*d-s.dz*v)/s.l,b=s.z+(s.dz*d+s.dx*v)/s.l;
    if(a<x-1.3||a>x+size+1.3||b<z-1.3||b>z+size+1.3)continue;
    g.fillStyle=i%3?'#54694239':'#fff5ab54';g.beginPath();g.ellipse(a,b,.23+.62*(.5+.5*sin(i)),.14,i*2.4,0,2*PI);g.fill()
  }
  for(const d of northDocks)if(abs(d.x-x-size/2)<size/2+12&&abs(d.z-z-size/2)<size/2+12){
    g.save();g.translate(d.x,d.z);g.rotate(-d.a);
    g.fillStyle='#755745';g.fillRect(-6,-3,12,7.4);
    for(let i=0;i<24;i++){g.fillStyle=i%2?'#c49770':'#b8896c';g.fillRect(-5.97+.5*i,-2.96,.46,7.3)}
    g.restore()
  }
  g.restore()
}
function bridgeSign(k,p,colors){
  const [,label,light,trim,paint,bg]=colors;
  for(const s of [-1,1]){
    p.cyl(s*3.22,2.1,0,.099,4.2,paint,.069);
    p.cyl(s*3.22,.57,0,.169,1.14,paint,.121);
    p.cyl(s*3.22,1.14,0,.15,.109,brass);
    p.rod([s*3.22,2.62,0],[s*2.113,3.77,0],.061,brass);
    p.ball(s*3.22,4.3,0,.161,.246,.161,light,true);
    p.glow(s*3.22,4.3,0,1.736,light)
  }
  p.box(0,3.968,0,6.606,.201,.232,paint);
  p.box(0,4.005,0,3.863,.814,.262,brass);
  for(const s of [-1,1])p.sign(label,0,4.005,s*.135,3.713,.714,bg,'#ffefc2',true,s===1?0:PI);
  strand(k,p.point(-3.18,3.79,0),p.point(3.18,3.79,0),.549,15,[trim,light,cream],.086);
  for(let j=-7;j<7;j++){
    const next=j=>[j*.461,4.175+.848*(1-(j/7)**2),0];
    p.rod(next(j),next(j+1),.046,paint);
    p.ball(...next(j),.064,.072,.064,light,true)
  }
}
function lamp(k,p,u,tint,n){
  const [,,light,trim,paint]=tint;
  const h=2.862+sin(n*1.736)*.22;
  p.cyl(u,h/2,0,.062,h,paint,.042);
  p.cyl(u,.362,0,.104,.724,paint,.071);
  p.cyl(u,.735,0,.087,.099,brass);
  const dx=u-Math.sign(u)*.488;
  p.rod([u,h-.394,0],[dx,h+.039,0],.037,paint);
  p.rod([u,h+.026,0],[dx,h+.026,0],.049,brass);
  const hue=n%3?light:trim;
  for(const s of [-1,1])p.cyl(dx,h-.37+s*.292,0,.149,.075,paint);
  p.cyl(dx,h-.373,0,.209,.529,hue,.209,true);
  for(const v of [-.167,0,.167])p.cyl(dx,h-.37+v,0,.213,.016,brass);
  p.cyl(dx,h-.762,0,.021,.196,brass);
  p.cyl(dx,h-.913,0,.065,.187,light,.027,true);
  p.glow(dx,h-.366,0,2.42,hue);const [x,,z]=p.point(dx,0,0);k.pool(x,z,0,5.73,5.73,hue)
}
function bed(k,p,u,i,colors){
  const [,label,a,b]=colors,reed=label==='갈대 바람길';
  for(let j=0;j<24;j++){
    const t=u+.57*sin(i+2.4*j),v=j*.287-3.355,h=(reed?.893:.397)+.227*sin(i+j*5);
    const [x,,z]=p.point(t,0,v),c=j%3?0x6c873a:0x99ac4b;
    k.bud(x,.132,z,.338,.179,.368,c);
    p.rod([t,.132,v],[t+.127,h+.193,v+.16],.015,c);
    const [r,y,s]=p.point(t+.127,h+.193,v+.16);
    k.bud(r,y,s,reed?.067:.126,reed?.297:.104,.091,reed?0xffe2a9:j%3===0?b:j%4?a:0xfff3d6);
    if(!reed&&j%4===1)k.bud(r,y+.082,s,.061,.06,.056,0xffba51,true)
  }
}
function distance(m){return m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km'}
function pointer(p,u,d){
  p.cyl(u,1.211,0,.058,2.422,iron);p.cyl(u,2.432,0,.083,.135,brass);
  for(const side of [1,-1]){
    const rack=(side>0?northDocks:northDocks.slice().reverse()).find(q=>(q.metres-d)*side>0);
    if(!rack)continue;
    const delta=abs(d-rack.metres),text='↑ '+rack.name+'   '+distance(delta);
    p.sign(text,u,2.107,side*.07,2.057,.491,'#174850','#ffefbb',true,side>0?0:PI)
  }
  p.box(u,2.107,0,2.134,.558,.128,brass)
}
export function northGarden(k,owns,features,marks,X,Z,size){
  const roads=features.filter(f=>f.kind==='r'&&f.id!==59359);
  const open=(x,z,pad)=>!obstructed(features,x,z)&&!roads.some(f=>x>f.x1-pad&&x<f.x2+pad&&z>f.z1-pad&&z<f.z2+pad&&f.lines.some(l=>lineDistance(x,z,l)<f.width/2+pad));
  for(const b of northBridges)if(owns(b.x,b.z))viaduct(k,b);
  for(const {x,z,a,d} of marks){
    if(x<X-2||x>=X+size+2||z<Z-2||z>=Z+size+2||!owns(x,z)||belowDeck(x,z,4)||northDocks.some(q=>abs(q.metres-d)<12))continue;
    const p=face(k,x,z,a),colors=theme(d),n=d/9,side=n%2?1:-1;
    const fits=(u,pad)=>{const [r,,s]=p.point(u,0,0);return open(r,s,pad)};
    if(gateAt.includes(d)&&fits(-3.22,.39)&&fits(3.22,.39)&&open(x,z,1.5)){
      bridgeSign(k,p,colors);continue
    }
    if(fits(side*3.031,.44)){
      if(n%9===4)pointer(p,side*3.837,d);
      else if(n%3!==1)lamp(k,p,side*3.031,colors,n)
    }
    if(n%3!==0&&fits(-side*3.381,3.52))bed(k,p,-side*3.381,n,colors);
    for(const u of [-6.234+sin(n),9.27+cos(n)*2.35]){
      if((u>0?n%3!==1:n%4===0)||!fits(u,2.17))continue;
      const [r,,s]=p.point(u,0,0);
      k.tree(r,s,.813+.288*(1+cos(n*12.113)),(Math.floor(n/4)+Math.round(abs(u)))%4);
      k.shadow(r,.018,s,6.57,6.131,a);
      for(let j=0;j<9;j++)k.bud(r+1.47*cos(4.11*j),.211,s+1.05*sin(4.11*j),.681,.46,.71,j%2?0x7d974c:0xb3a64e)
    }
  }
}
function viaduct(k,b){
  const {x,z,a,w,light,accent,piers,title}=b,p=face(k,x,z,a);
  const cold=b===northBridges[0],blue=cold?0x193954:0x5b3446;
  if(cold)whaleLights(k,p,a,w);
  p.box(0,6.852,0,w*2,1.206,78,0x776e75);
  for(const s of [-1,1]){
    const u=s*w;
    p.box(u,6.431,0,.351,1.377,78.27,blue);
    for(const y of [5.86,7.01])p.box(u+s*.19,y,0,.065,.072,77.98,light,0,0,0,true);
    p.box(u,7.665,0,.25,.426,78,0xb2a695);
    for(let v=-38;v<=38;v+=2)p.cyl(u,8.193,v,.062,.921,iron);
    p.box(u,8.624,0,.126,.113,78,iron);
    p.box(u,5.693,0,.577,1.409,6.047,brass);
    p.sign(title,u+s*.298,5.687,0,5.89,1.257,cold?'#14395a':'#722e4e','#fff4c9',true,s*PI/2);
    for(let j=-5;j<=5;j++)p.ball(u+s*.319,4.986,j*.517,.069,.111,.068,j%2?light:cream,true)
  }
  for(const {u,v} of piers){
    p.cyl(u,2.53,v,1.037,5.06,0x636375,1.108);
    p.cyl(u,5.252,v,1.144,1.35,blue,2.1);
    for(let i=0;i<9;i++){
      const y=.45+i*.494;
      p.cyl(u,y,v,1.139,i%4?.081:.231,i%4?0x4b5362:i===4?light:accent,1.139,!(i%4))
    }
    p.glow(u,1.517,v-Math.sign(v)*1.163,3.306,accent)
  }
  // A continuous ribbon across each ceiling rib is visible in both
  // directions. The lowest light is more than four metres above the lane.
  const count=cold?10:7;
  for(let i=-count;i<=count;i++){
    const u=(w-.62)*i/count;
    p.box(u,5.902,0,.597,.861,78,blue);
    p.box(u,5.467,0,.746,.122,78,0x656371);
    const shade=cold?[0x80fff3,0x5fcbff,0x899bff,0x9990f4]:[0xffac57,0xff757e,0xff88c5,0xa295ff,0x80d8ff];
    const hue=shade[(i+count)%shade.length],height=.33+.484*(.5+.5*sin(i*.713));
    for(let j=-5;j<5;j++){
      const arc=n=>[u,5.331-height*(1-(n/5)**2),n*1.144];
      p.rod(arc(j),arc(j+1),.073,hue,true)
    }
    for(const d of [-1,1]){
      p.rod([u,5.335,d*5.72],[u,4.15,d*5.72],.048,hue,true);
      p.ball(u,4.09,d*5.72,.126,.185,.126,hue,true);
      if(i%2===0)p.glow(u,4.03,d*5.72,1.462,hue)
    }
    if(i%2===0){
      const [r,,t]=p.point(u,0,0);k.pool(r,t,a,5.48,11.84,hue)
    }
  }
  k.shadow(x,.018,z,3*w,42,a)
}
// Two-sided, illuminated whale mobiles. The hinged tail is lit from
// within. Hang above the verge, outside the ribbon of ceiling lights.
function whaleLights(k,p,a,w){
  const teal=0x57cfdf,indigo=0x266995;
  const body=paintedModel(q=>{
    const outline=[[-1.36,0],[-1.29,.334],[-1.026,.507],[-.679,.562],[-.23,.548],[.016,.484],[.31,.382],[.709,.202],[1.098,.115],[1.36,.078],[1.412,0]];
    q.add(new T.LatheGeometry(outline.map(([x,r])=>new T.Vector2(r,x)),20).rotateZ(-PI/2),teal,0,0,0,true);
    q.oval(-.503,-.295,0,.816,.293,.428,0xfff3d8,true);
    q.oval(-.102,.385,0,.28,.293,.101,indigo,true);
    for(const z of [-1,1]){
      q.oval(-.856,.034,z*.539,.086,.104,.046,0x172545,true);
      q.oval(-.882,.066,z*.579,.024,.029,.016,cream,true);
      q.oval(-.777,-.105,z*.556,.104,.054,.023,0xff9e9d,true);
      q.add(new T.SphereGeometry(1,12,8).scale(.395,.141,.088).rotateZ(-.546),indigo,.08,-.179,z*.486,true);
      for(let i=0;i<3;i++)q.oval(.202+i*.168,.148-i*.011,z*(.414-i*.078),.052,.054,.042,cream,true)
    }
    for(let j=0;j<5;j++){
      const x=-.89+.136*sin(j*2.41),y=.648+j*.166;
      q.ring(x,y,0,.046+j*.009,.013,0xb4fcff,true,0,16)
    }
  });
  const tail=paintedModel(q=>{
    for(const s of [-1,1])q.add(new T.SphereGeometry(1,12,8).scale(.367,.133,.108).rotateZ(s*.821),indigo,.211,s*.226,0,true)
  });
  tail.position.x=1.258;body.add(tail);
  for(const side of [1,-1])for(let i=0;i<4;i++){
    const pod=body.clone(),u=(i-1.5)*w*.494,v=side*4.12;
    const scale=i%2?.71:1.034;
    pod.scale.setScalar(scale);pod.rotation.y=a+side*PI/2;
    pod.position.set(...p.point(u,3.043,v));k.group.add(pod);
    p.rod([u,5.196,v],[u,3.056,v],.019,brass);
    p.glow(u,3.04,v,3.94,0x58dbf6);
    const fluke=pod.children.at(-1);
    k.tick(t=>{
      pod.rotation.z=.123*sin(1.44*t+side+i);
      fluke.rotation.z=.34*sin(2.26*t+i)
    })
  }
}
