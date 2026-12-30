import * as T from 'three';
import {diary} from '../journey.js';
import {makeKit} from './kit.js';
import {angle,riverPoint,lanterns,hues,hueIndex,ribbons} from './wonhyo.js';
import {face,brass,ink,cream,strand} from './streets.js';
const {PI,cos,sin}=Math,pearl=0xfff4ca,gold=0xffc953;
const sections=[
  [0xff8269,0xffdc69,'살구 여울'],[0x48e8c7,0x82edff,'물비늘'],
  [0xed92ff,0xffba9e,'한강의 달'],[0x8a9bff,0x62f6e3,'쪽빛 여울'],[0xffbd4f,0xff7a64,'여의도 불빛']
];

// A curved body with a forked tail and a tapered pair of pectoral fins.
// Each side of the lantern has its own scales and eye. The tail oscillates
// about the narrow peduncle, independently of the silk body.
function silkFish(parent,scale,index,body,trim){
  const root=new T.Group(),tail=new T.Group(),k=makeKit(root),fin=makeKit(tail);
  parent.add(root);root.add(tail);root.scale.setScalar(scale);tail.position.x=-1.48;
  const pos=[],colors=[],uv=(x,r,a)=>[x,r*cos(a),r*.79*sin(a)];
  const ring=[[1.72,.074],[1.64,.336],[1.45,.551],[1.09,.721],[.57,.804],[0,.779],[-.6,.573],[-1.19,.284],[-1.49,.211]];
  const tri=(a,b,c,col)=>{
    const rgb=new T.Color(col);
    for(const p of [a,b,c]){pos.push(...p);colors.push(rgb.r,rgb.g,rgb.b)}
  };
  for(let j=1;j<ring.length;j++){
    const [x,r]=ring[j-1],[u,h]=ring[j];
    for(let a=0;a<32;a++){
      const t=2*PI*a/32,b=2*PI*(a+1)/32;
      const color=cos(t)<-.59?0xfff2d4:cos(t)<-.19?0xffdca4:0xffffff;
      tri(uv(x,r,t),uv(x,r,b),uv(u,h,t),color);
      tri(uv(x,r,b),uv(u,h,b),uv(u,h,t),color)
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const fabric=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  root.add(new T.Mesh(g,fabric));
  for(const side of [-1,1]){
    // Lacquer rings and spots, with a glint on the pupil.
    const eye=(d,r,c)=>k.ball(1.191,.131,side*d,r,r,.065,c,true);
    eye(.509,.231,ink);eye(.548,.196,pearl);eye(.593,.138,ink);
    k.ball(1.244,.175,side*.651,.049,.049,.021,0xffffff,true);
    k.ball(1.38,-.154,side*.421,.141,.073,.044,0xff8992,true);
    k.rod([1.642,-.085,side*.17],[1.984,-.294,side*.385],.02,gold,true);
    k.ball(1.984,-.294,side*.385,.051,.051,.051,pearl,true);
    for(let i=0;i<5;i++){
      const end=[-.062-i*.094,-.85+i*.067,side*(.82+.057*i)];
      k.rod([.452,-.254,side*.532],end,.073,i%2?pearl:0xffffff,i%2?true:trim)
    }
    for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
      const x=.539-i*.417+(j?-.115:0),y=j*.325+.049;
      const z=side*(.64-.172*(x-.287)**2-.562*y*y);
      k.ball(x,y,z,.19,.152,.063,(j+i+index)%3===0?pearl:0xffffff,(j+i+index)%3===0?true:body);
      k.ball(x+.038,y,z+side*.053,.127,.092,.026,0xffffff,trim)
    }
    for(let j=0;j<6;j++){
      const end=[-.699-.109*j,side*(.064+.185*j),.033*j];
      fin.rod([0,.07*side,0],end,.117,j%3===0?pearl:0xffffff,j%3===0?true:body);
      fin.ball(...end,.12,.098,.116,0xffffff,trim)
    }
  }
  for(let i=0;i<7;i++)k.rod([.708-i*.209,.66-.014*i,0],[.49-i*.211,.901+.176*sin(i*.55),0],.111,0xffffff,trim);
  k.ball(1.696,-.043,0,.057,.055,.171,ink,true);k.finish();fin.finish();
  return (t,color)=>{
    fabric.color.setHex(color);
    const a=t*.861+index*2.57;
    root.position.set(index?index===1?3.65:-4.42:-.676+.81*sin(a),index?index===1?2.17+.29*sin(a):4.998+.28*sin(a):3.171+.382*sin(a+.7),index?8:6.91+.432*cos(a));
    root.rotation.set(.086*sin(a),index===1?PI+.135*cos(a):.198*cos(a),.196*cos(a+.183));
    tail.rotation.y=.514*sin(2.26*a);tail.rotation.z=.154*sin(1.6*a)
  }
}
function shoal(k,l){
  const p=face(k,...l.spot,angle),root=new T.Group();
  root.position.set(...p.point(0,0,0));root.rotation.y=angle;k.group.add(root);
  const body=new T.MeshBasicMaterial(),trim=new T.MeshBasicMaterial();
  const school=[1.204,.514,.373].map((s,i)=>silkFish(root,s,i,body,trim));
  const tick=t=>{
    const [,a,b]=hues[hueIndex(diary.bridgeInk,l.i)];
    body.color.setHex(a);trim.color.setHex(b);
    for(const swim of school)swim(t,a)
  };
  tick(0);k.tick(tick);
  // A brass hoop, folded stars and crescent float beyond the walkway.
  const hoop=a=>[-.34+3.81*cos(a),3.342+3.81*sin(a),10.26];
  for(let i=0;i<52;i++){
    const a=i*PI/26;
    p.rod(hoop(a),hoop(a+PI/26),.036,gold,true);
    if(i%2===0)p.ball(...hoop(a),.086,.086,.086,pearl,true);
    if(i%5===0)p.glow(...hoop(a),1.327,gold)
  }
  for(let i=0;i<34;i++){
    const u=6.55*sin(i*2.4),y=3.48+3.05*cos(i*5.29),v=9.3+1.79*sin(i*11.821);
    p.rod([u-.082,y,v],[u+.082,y,v],.021,pearl,true);
    p.rod([u,y-.126,v],[u,y+.126,v],.021,pearl,true);
    if(i%4===0)p.glow(u,y,v,1.438,gold)
  }
  for(let i=0;i<12;i++){
    const t=i/11,r=.052+.168*sin(PI*t);
    p.ball(2.902+.641*cos(1.26+3.964*t),5.943+.663*sin(1.26+3.964*t),8.57,r,r,r,pearl,true)
  }
  for(const d of [-1,1]){
    const u=10.75*d;
    p.cyl(u,1.319,1.421,.077,2.644,0x234458);
    p.ball(u,2.72,1.42,.238,.264,.238,gold,true);
    p.glow(u,2.722,1.42,2.313,gold);
    p.box(u,2.173,1.981,.125,.629,2.067,ink);
    for(const side of [-1,1])p.sign(l.name,u+.069*side,2.173,1.981,1.928,.533,'#263454','#ffe49a',true,side*PI/2)
  }
}
function canopy(p,a,b,label){
  const metal=0x314266;
  for(const d of [-1,1]){
    const v=1.426*d;
    p.cyl(0,2.187,v,.062,4.374,metal);
    for(const y of [1.113,3.334,4.313])p.cyl(0,y,v,.097,.111,brass);
    p.rod([0,3.25,v],[0,4.425,v+d*.592],.04,brass);
    p.ball(0,4.449,v+d*.592,.139,.163,.139,b,true);
    p.glow(0,4.449,v+d*.592,1.349,b)
  }
  const point=(i,d)=>[d*.842*sin(i*PI/16),4.17+1.462*sin(i*PI/16),1.435*cos(i*PI/16)];
  for(const d of [-1,1]){
    for(let i=0;i<16;i++){
      p.rod(point(i,d),point(i+1,d),.047,i%2?a:b,true);
      if(i%4===0)p.ball(...point(i,d),.099,.098,.099,cream,true);
      if(i%4===2)p.glow(...point(i,d),1.45,b);
      if(d>0&&i%2===0)p.rod(point(i,d),point(i,-d),.027,brass)
    }
    p.sign(label,.173*d,4.1,0,2.319,.591,'#273453','#ffe9b6',true,d*PI/2)
  }
  p.box(0,4.1,0,.322,.653,2.397,ink);
  for(let j=-3;j<=3;j++){
    const y=3.378+.263*cos(1.661*j);
    p.rod([0,3.84,.35*j],[0,y,.35*j],.013,brass);
    p.ball(0,y,.35*j,.087,.169,.087,j%2?a:b,true)
  }
}
export function fishLights(k,owns){
  for(const l of lanterns)if(owns(...l.spot))shoal(k,l);
  for(const m of ribbons){
    const here=riverPoint(m);if(!owns(...here))continue;
    const p=face(k,...here,angle),i=(m-15)/18;
    const [a,b,title]=sections[Math.min(4,Math.floor(m/224))];
    if(i%4===0)canopy(p,a,b,title);
    // Give the last cable before each photo opening its own end post.
    p.rod([0,1.14,1.27],[0,3.373,2.109],.05,ink);
    p.rod([0,1.17,1.27],[0,2.67,2.108],.04,brass);
    p.rod([0,2.67,2.108],[0,3.39,2.109],.036,brass);
    p.ball(0,3.424,2.109,.063,.11,.063,pearl,true);
    if(!ribbons.includes(m+18))continue;
    for(const side of [-1,1]){
      const v=side*1.272;
      for(let j=0;j<2;j++)strand(k,p.point(j*9,1.038,v),p.point(9+j*9,1.038,v),.377,13,[a,cream,b],.039)
    }
    // Lanterns hung on the river side only, well outside the parapet.
    for(let j=0;j<6;j++){
      const tip=t=>[t*3,3.373-.695*sin(t*PI/6),2.109];
      p.rod(tip(j),tip(j+1),.018,ink);
      const [u,y,v]=tip(j+.5),c=j%2?a:b;
      const h=y-.418-.104*cos(j*PI);
      p.rod([u,y+.018,v],[u,h+.237,v],.014,ink);
      k.ball(...p.point(u,h,v),.185,.261,.185,c,true);
      for(const sign of [-1,1]){
        p.cyl(u,h+sign*.22,v,.119,.057,ink);
        p.cyl(u,h+sign*.169,v,.145,.022,pearl,.145,true)
      }
      p.cyl(u,h-.28,v,.033,.085,gold,.033,true);
      p.cyl(u,h-.383,v,.052,.142,j%2?0xb9354c:0xfe963c,.019,true);
      k.ball(...p.point(u,h+.047,v-.172),.029,.066,.015,cream,true);
      p.glow(u,h,v,1.462,c)
    }
  }
}
