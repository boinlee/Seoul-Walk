import * as T from 'three';
import {paintedModel,TAU,rng} from './waterfront.js';
import {face,brass,strand} from './streets.js';
import {fox,lights,foxColor} from './foxpath.js';
import {diary} from '../journey.js';

const {sin,cos,PI}=Math;
const coal=0x35203a,navy=0x243358,teal=0x176363,apricot=0xfb732b,blush=0xfd8573,white=0xffefcc;
function oval(p,x,y,z,a,b,c,color,lit=false,lean=0){
  p.add(new T.SphereGeometry(1,24,14).scale(a,b,c).rotateZ(lean),color,x,y,z,lit)
}
function star(){
  const s=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2 ? .46 : 1;
    s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
  }
  s.closePath();return s
}
const relief=(s,w,b)=>new T.ExtrudeGeometry(s,{depth:w,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:32});
function jewel(p,x,y,z,r,color){
  p.add(relief(star(),.17,.051).scale(r,r,r),color,x,y,z,true)
}
function crescent(p){
  // Meet the two circles at the same two points. No backdrop fills the
  // opening, so the skyline is still visible as the camera goes around it.
  const big=5.37,small=4.77,gap=2.396,h=(big*big-small*small+gap*gap)/(2*gap);
  const a=Math.acos(h/big),b=Math.acos((h-gap)/small);
  const s=new T.Shape();s.absarc(0,0,big,a,TAU-a,false);s.absarc(gap,0,small,TAU-b,b,true);
  for(const [depth,edge,z,col] of [[.93,.23,-1.78,0xe09336],[.976,.11,-1.674,0xffd064],[1,.024,-1.577,0xffeda4]]){
    p.add(relief(s,depth,edge).rotateZ(.452),col,-.64,6.34,z,true)
  }
  for(let j=0;j<=28;j++){
    const theta=a+.452+(TAU-2*a)*j/28;
    const x=cos(theta)*5.344-.64,y=sin(theta)*5.344+6.34;
    p.oval(x,y,-.48,.068,.068,.077,0xfffcce,true);
    if(j%4===2)jewel(p,-.64+cos(theta)*4.734,6.34+sin(theta)*4.734,-.432,.201,0xffb147)
  }
}
function ear(p,d){
  const outer=new T.Shape();
  outer.moveTo(-.759,0);outer.quadraticCurveTo(-.86,.885,-.164,1.922);
  outer.quadraticCurveTo(.015,2.201,.176,1.915);outer.quadraticCurveTo(.86,.932,.743,0);outer.closePath();
  for(const [s,z,c] of [[1,-.23,apricot],[.666,.281,0x853c40],[.522,.417,0xffaba0]]){
    p.add(relief(outer,.366,.107).scale(s,s,s).rotateZ(-.314*d),c,d*1.311,1.16,z,false)
  }
}
function faceOfFox(p){
  for(const d of [-1,1])ear(p,d);
  oval(p,0,0,0,2.264,1.83,1.622,apricot);
  oval(p,0,-.725,1.061,1.431,.854,.624,white);
  for(const d of [-1,1]){
    oval(p,d*1.254,-.597,.889,1.159,.692,.658,white,false,d*.274);
    oval(p,d*1.299,-.41,1.563,.28,.134,.076,blush);
    oval(p,d*.943,.776,1.353,.244,.097,.076,white,false,-d*.224);
    const path=new T.CatmullRomCurve3([
      new T.Vector3(0,-.427,1.711),new T.Vector3(.137*d,-.586,1.727),
      new T.Vector3(.29*d,-.576,1.713),new T.Vector3(.394*d,-.49,1.68)]);
    p.add(new T.TubeGeometry(path,9,.034,6),coal,0,0,0)
  }
  oval(p,0,-.328,1.706,.225,.149,.122,coal);
  oval(p,-.061,-.288,1.826,.063,.031,.019,white,true);
  // A small camellia tucked against the right ear.
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    p.oval(1.63+.316*sin(a),1.177+.316*cos(a),1.24,.209,.213,.141,i%2?0xee4561:0xf96c77)
  }
  p.oval(1.63,1.177,1.379,.191,.186,.122,0xffd864,true)
}
function body(p){
  const tail=new T.CatmullRomCurve3([[.58,2.52,0],[2.36,2.14,.13],[3.71,2.645,.14],[4.056,3.844,.2],[3.513,4.769,.371],[3.685,5.782,.376]].map(v=>new T.Vector3(...v)));
  for(let i=0;i<=29;i++){
    const t=i/29,q=tail.getPoint(t),r=.378+.563*sin(t*PI)-.322*t**8;
    p.oval(q.x,q.y,q.z,r,r*1.14,r,i>20?white:apricot)
  }
  oval(p,0,3.153,.539,1.408,1.737,1.099,apricot);
  oval(p,-.033,3.121,1.066,1.149,1.381,.658,white);
  for(const d of [-1,1]){
    oval(p,d*.882,2.095,1.492,.631,.608,.616,0xb45538);
    for(let j=-1;j<=1;j++)p.oval(d*.882+.156*j,2.238+.108*(j===0),2.066,.079,.099,.078,0xffb687);
    p.oval(d*.882,2.007,2.089,.164,.14,.054,0xffad82)
  }
  oval(p,-1.128,3.433,1.455,.478,.901,.467,apricot,false,.551);
  oval(p,-.786,3.045,1.777,.417,.43,.406,0xa74b38);
  oval(p,0,4.356,.902,1.533,.365,1.118,teal);
  p.ring(.073,4.078,2.054,.178,.047,brass);
  jewel(p,.073,3.849,2.158,.365,0xffcf50)
}
function fill(obj){
  for(const m of obj.children)if(m.material?.isMeshLambertMaterial){
    m.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight += .52 * diffuseColor.rgb;\n#include <opaque_fragment>')
    }
  }
  return obj
}
function stars(k,group,tip){
  const rand=rng(144),n=86,helper=new T.Object3D(),gold=new T.Color();
  const mesh=new T.InstancedMesh(new T.ShapeGeometry(star()),new T.MeshBasicMaterial({side:T.DoubleSide}),n);
  mesh.frustumCulled=false;group.add(mesh);
  const parts=Array.from({length:n},(_,j)=>({a:j*2.399,b:rand(-1,1),r:rand(.65,4.65),offset:rand(),s:rand(.054,.195)}));
  let last=-1;
  k.tick(t=>{
    const show=k.showtime,i=show?.color??foxColor(diary),age=t-(show?.start??-100);
    const [_,color,glint]=lights[i],spark=age>=0&&age<3.55;
    if(i!==last){
      for(let j=0;j<n;j++)mesh.setColorAt(j,gold.setHex(j%3?glint:color));
      mesh.instanceColor.needsUpdate=true;
      for(const m of tip.children)m.material.color.setHex(color);
      last=i
    }
    for(let j=0;j<n;j++){
      const {a,b,r,offset,s}=parts[j],v=(offset+t*.103)%1;
      let size=s*(.68+.322*sin(a+3*t));
      if(spark&&j>=22){
        const f=Math.min(1,Math.max(0,(age-.38*offset)/3.13)),q=1-(1-f)**3;
        helper.position.set(1.96+q*(cos(a)*r*1.83-.55),4.18+q*(6.55+r*sin(a)*.96)-3.89*f*f,2.27+q*b*2.72);
        size*=2.01*Math.sin(f*PI)**.53
      }else{
        const u=a+v*.5;
        helper.position.set(.33+(4.55+r*.62)*cos(u),6.094+(3.243+r*.63)*sin(u)+.46*cos(t*1.15+a),b*2.14-.07);
        if(j>51)size*=.58
      }
      helper.scale.setScalar(size);helper.rotation.set(0,.12*cos(t+a),a+t*.75);helper.updateMatrix();mesh.setMatrixAt(j,helper.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  })
}
function sculpture(k,p){
  const root=new T.Group();
  k.group.add(root);root.position.set(...p.point(0,0,0));root.rotation.y=fox.angle;
  const head=fill(paintedModel(faceOfFox)),eyes=paintedModel(q=>{
    for(const d of [-1,1]){
      oval(q,d*.825,0,1.547,.205,.302,.132,coal);
      q.oval(d*.825-.058,.094,1.675,.076,.081,.043,0xfffff3,true);
      q.oval(d*.825+.068,-.082,1.675,.044,.041,.022,0xffd491,true)
    }
  });
  head.add(eyes);eyes.position.y=.087;
  const paw=fill(paintedModel(q=>{
    oval(q,.416,.171,.16,.834,.452,.468,apricot,false,.548);
    oval(q,1.037,.609,.248,.434,.479,.414,0xa34432);
    q.tube([1.07,.364,.493],[1.07,1.652,.493],.056,brass);
    q.oval(1.07,1.54,.493,.657,.623,.15,0xe88633)
  }));
  const tip=paintedModel(q=>jewel(q,1.07,1.657,.713,.848,0xffffff));
  paw.add(tip);paw.position.set(1.047,3.376,1.29);
  root.add(paintedModel(crescent),fill(paintedModel(body)),head,paw);
  stars(k,root,tip);
  k.tick(t=>{
    const age=t-(k.showtime?.start??-100),cheer=age>=0&&age<2.9?sin(PI*age/2.9):0;
    paw.rotation.z=.063*sin(t*2.35)+cheer*(.39+.26*sin(t*10));
    head.position.set(0,5.862+.062*sin(2.1*t)+cheer*.16,.659);
    head.rotation.set(.019*sin(t*2.02),-.079+.103*sin(t*.92),.052*cos(t*1.21)+cheer*.116);
    eyes.scale.y=Math.max(.075,Math.min(1,Math.abs((t+.34)%4.62-2.46)*10.3))
  })
}

// Paper shades, brass hoops and the fringe below each shade are batched
// with the ordinary lamp posts so the number of light sources stays fixed.
function lantern(p,u,y,v,tone){
  p.cyl(u,y,v,.399,.762,tone,.399,true);
  for(const d of [-1,1]){
    p.cyl(u,y+d*.412,v,d===1?.398:.257,.112,tone,d===1?.257:.398,true);
    p.cyl(u,y+d*.487,v,.266,.088,navy);
    p.cyl(u,y+d*.434,v,.347,.026,brass)
  }
  for(let j=-2;j<=2;j++)p.cyl(u,y+.113*j,v,.405,.016,brass);
  p.cyl(u,y-.594,v,.032,.18,brass);
  p.cyl(u,y-.828,v,.116,.355,0xe54a46,.058);
  p.ball(u,y-.692,v,.082,.084,.077,0xffe7a8,true);
  p.glow(u,y,v,3.56,tone)
}
function canopy(k,p){
  const colors=[0xff9865,0xffde86,0x68e7cf,0xffcc71,0xff8799];
  const ends=[[-11,8.2,1],[-7.5,12.5,-6],[7.5,12.5,-6],[11,8.2,1]];
  for(const [u,y,v] of ends){
    p.cyl(u,y/2,v,.135,y,navy,.086);
    p.cyl(u,.38,v,.399,.76,teal,.315);
    for(const h of [.73,1.27,y-.1,y+.22])p.cyl(u,h,v,h<1?.368:.176,.077,brass);
    p.ball(u,y+.5,v,.211,.256,.211,0xffefb2,true);
    p.wall(u,v,.77,.77,3.6)
  }
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],sag=i===2?1.17:.67,n=i===2?9:5;
    strand(k,p.point(...a),p.point(...b),sag,2*n,colors,.09);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,[u,y,v]=b.map((q,m)=>q*t+(1-t)*a[m]);
      const top=y-4*sag*t*(1-t),gap=.86+(j%2)*.625;
      p.cyl(u,top-gap/2,v,.024,gap,brass);
      lantern(p,u,top-gap-.45,v,colors[(2*i+j)%5])
    }
  }
}
function plinth(k,p){
  for(const [h,r,d,color,lit] of [
    [.127,6.14,.25,navy],[.279,6.12,.06,0xffbc57,true],[.365,6,.13,teal],
    [.669,5.89,.52,navy],[.92,5.95,.071,brass],[1.022,6.02,.13,teal],[1.11,5.97,.048,0xffdf7b,true]
  ])p.cyl(0,h,0,r,d,color,r,lit);
  for(let j=0;j<48;j++){
    const a=j*TAU/48,u=sin(a),v=cos(a);
    p.box(5.905*u,.669,5.905*v,.213,.213,.125,j%2?0xffcc71:0x5cdbbf,a,0,PI/4,true);
    if(!(j%6))p.glow(5.97*u,.645,5.97*v,1.66,0xffb652)
  }
  for(let j=0;j<22;j++){
    const a=j*2.4,r=Math.sqrt(j)*.973;
    p.ball(r*sin(a),1.128,r*cos(a),.99,.32+.196*cos(j),.88,[0xffedbe,0xddeff3,0xb8dbdd][j%3])
  }
  for(let i=0;i<36;i++){
    const a=TAU*i/36,u=5.33*sin(a),v=5.33*cos(a);
    const h=1.38+.19*sin(i*5.3),col=[0xff7383,0xffb266,0xf69cb5,0x46d7bb][i%4];
    p.ball(u,1.21,v,.403,.226,.38,teal);
    for(let j=0;j<5;j++){
      const x=.226*sin(j*TAU/5);
      k.bud(...p.point(u+x*cos(a),h+.194*cos(j*TAU/5),v-x*sin(a)),.116,.139,.116,col,true)
    }
    k.bud(...p.point(u,h,v),.13,.116,.13,0xffed94,true)
  }
  p.sign('왕십리  별빛정원',0,.843,6.098,3.56,.688,'#214a51','#ffedb7',true);
  k.pool(...fox.target,fox.angle,22,21,0xffbd62)
}
export function foxGarden(k,owns,occupied){
  if(!owns(...fox.target))return;
  occupied.push(fox.target);
  k.feature=fox.key;
  const p=face(k,...fox.target,fox.angle);
  plinth(k,p);canopy(k,p);sculpture(k,p);
  for(const [u,y,v] of [[-4.77,4,-.3],[-5.28,7.2,-.31],[-3.5,10.1,-.28],[2.4,1.8,4.94]]){
    p.glow(u,y,v,4.95,0xffbf58)
  }
}

// A double-sided enamel gateway on the footway by exit 8. The lowest
// pendant is above the moving camera, with the centre free for walking.
export function stationArch(k,owns,occupied){
  const x=11998.3,z=3222.47;
  if(Math.abs(k.cx-x)>32||Math.abs(k.cz-z)>32)return;
  for(const d of [-1,1])occupied.push([x+2.69*d,z]);
  if(!owns(x,z))return;
  const p=face(k,x,z);
  for(let j=0;j<16;j++){
    const arc=i=>[3.64*Math.cos(i*PI/16),4.31+2.16*Math.sin(i*PI/16),0];
    const a=arc(j),b=arc(j+1);
    p.rod(a,b,.137,navy);
    for(const side of [-1,1]){
      p.rod([a[0],a[1],side*.137],[b[0],b[1],side*.137],.034,0xffdd82,true);
      p.ball(a[0],a[1],side*.169,.076,.075,.073,0xffedad,true)
    }
  }
  for(const d of [-1,1]){
    const u=d*2.69;
    p.cyl(u,2.88,0,.143,5.76,teal);
    p.cyl(u,.437,0,.325,.853,navy,.272);
    for(const h of [.17,.816,.971,3.72,4.32,5.61])p.cyl(u,h,0,h<.9?.322:.192,.103,brass);
    p.wall(u,0,.65,.65,4.1);
    p.rod([u,1.87,0],[u,3.57,0],.05,0xffd779,true);
    p.rod([u,3.79,0],[1.54*d,5.15,0],.078,teal);
    p.rod([u,4.04,0],[3.47*d,4.54,0],.064,brass);
    lantern(p,3.56*d,3.768,0,d===1?0x70e4c5:0xff8e71);
    p.ball(u,5.816,0,.21,.238,.21,0xffe9ab,true);
    p.glow(u,5.8,0,2.18,0xffb55e);
    for(let j=0;j<4;j++){
      const a=.623+.468*j,t=6.36-.137*j*j,y=4.26-.232*(j%2)+.1*j;
      p.rod([d*a,t,0],[d*a,y,0],.016,brass);
      p.box(d*a,y,0,.218,.218,.106,j%2?0xffb758:0xffefa9,0,0,PI/4,true)
    }
  }
  p.box(0,5.23,0,4.38,1.05,.26,brass);
  p.box(0,5.23,0,4.29,.98,.294,navy);
  for(const side of [-1,1]){
    const a=side>0?0:PI;
    p.sign(side===1?'별빛정원  ·  시계탑':'왕십리역   8번 출구',0,5.23,.159*side,4.146,.852,'#254b56','#ffefbe',true,a);
    for(const d of [-1,1])p.ball(d*2.115,5.23,.166*side,.067,.067,.051,0xffe895,true)
  }
  p.cyl(0,6.46,0,.337,.195,brass);
  const medallion=paintedModel(q=>{
    jewel(q,0,0,-.084,.622,0xffce58);q.ring(0,0,0,.705,.066,teal);
    q.ring(0,0,0,.628,.029,0xffef94,true)
  });
  medallion.position.set(x,7.136,z);k.group.add(medallion);
  p.glow(0,7.16,0,3,0xffca75);
  k.pool(x,z,0,8,7.5,0xffbd64)
}
