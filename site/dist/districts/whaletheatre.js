import * as T from 'three';
import {paintedModel} from './waterfront.js';
import {tidePrint,panelTitle} from './tideprints.js';
import {onStage,whale} from './whalepath.js';
import {brass,cream,iron} from './streets.js';
const blue=0x103e5d,light=0x83fced,night=0x12213d;

// The tail stock tapers into two horizontal flukes. The two morph targets
// flex only the rear half, including the flukes, leaving the face rigid.
function orca(young){
  const coat=young?0x36557a:0x132845,bib=young?0xffe9bc:0xfff7df;
  const model=paintedModel(p=>{
    const contour=[[-1.36,0],[-1.336,.134],[-1.252,.252],[-1.11,.36],[-.86,.446],[-.58,.478],[-.26,.464],[.12,.396],[.48,.282],[.79,.171],[1.02,.108],[1.255,.073],[1.352,0]];
    const body=new T.LatheGeometry(contour.map(([x,r])=>new T.Vector2(r,x)),28).rotateZ(-Math.PI/2);
    p.add(body,coat,0,0,0,true);
    const fin=(shape,x,y,z,rx,ry)=>{
      const geo=new T.ExtrudeGeometry(shape,{depth:.043,bevelSegments:2,bevelSize:.02,bevelThickness:.019,curveSegments:9});
      p.add(geo.rotateX(rx).rotateY(ry),coat,x,y,z,true)
    };
    const dorsal=new T.Shape();dorsal.moveTo(-.35,.328);dorsal.quadraticCurveTo(-.185,.76,.13,.862);
    dorsal.quadraticCurveTo(.04,.519,.237,.299);dorsal.closePath();
    fin(dorsal,0,0,-.021,0,0);
    p.add(new T.SphereGeometry(1,24,14).scale(.90,.186,.337).rotateZ(.011),bib,-.421,-.268,0,true);
    p.add(new T.SphereGeometry(1,20,12).scale(.407,.103,.249).rotateZ(-.255),bib,-.931,-.228,0,true);
    for(const side of [-1,1]){
      const fluke=new T.Shape();fluke.moveTo(-.155,0);fluke.quadraticCurveTo(-.106,.319,.437,.651);
      fluke.bezierCurveTo(.34,.276,.422,.175,.123,0);fluke.closePath();
      fin(fluke,1.212,0,0,side*1.245,0);
      const flipper=new T.Shape();flipper.moveTo(-.174,.01);flipper.bezierCurveTo(-.111,-.416,.372,-.721,.548,-.569);
      flipper.quadraticCurveTo(.396,-.13,.068,.063);flipper.closePath();
      fin(flipper,-.393,-.125,.345*side,-side*.393,0);
      p.add(new T.SphereGeometry(1,20,12).scale(.225,.092,.045).rotateZ(.303),bib,-.614,.117,.447*side,true);
      p.oval(-.904,-.01,.441*side,.055,.063,.029,0x080f25,true);
      p.oval(-.919,.019,.466*side,.018,.018,.009,0xffffff,true);
      p.oval(-.859,-.115,.429*side,.066,.026,.018,0xffaca0,true)
    }
  });
  const mesh=model.children[0],g=mesh.geometry;
  // Bake cyan rim light and the stripe along the white underside into
  // the vertices. The aquarium stays lit independently of the street sun.
  const {color,normal,position}=g.attributes;
  const tint=new T.Color(),rim=new T.Color(0x65e4f6),white=new T.Color(bib);
  for(let j=0;j<position.count;j++){
    tint.fromBufferAttribute(color,j);
    if(tint.getHex()!==coat)continue;
    const x=position.getX(j),y=position.getY(j),z=position.getZ(j);
    const top=Math.max(0,normal.getY(j)),edge=Math.max(0,1-Math.abs(normal.getZ(j)));
    if(y<-.182+.068*Math.cos(x*4.21)&&x<.9&&Math.abs(z)<.355)tint.copy(white);
    else tint.lerp(rim,.027+.192*top*top+.124*edge**4);
    color.setXYZ(j,tint.r,tint.g,tint.b)
  }
  g.morphAttributes.position=[-1,1].map(d=>{
    const attr=g.attributes.position.clone();
    for(let j=0;j<attr.count;j++){
      const x=attr.getX(j),f=Math.max(0,(x-.12)/1.55);
      attr.setY(j,attr.getY(j)+d*f*f*.424)
    }
    return attr
  });
  mesh.updateMorphTargets();
  model.userData.beat=t=>{
    const a=Math.sin(t);mesh.morphTargetInfluences[0]=Math.max(-a,0);mesh.morphTargetInfluences[1]=Math.max(a,0)
  };
  return model
}
function cast(k,p,a){
  k.feature=whale.key;
  const pod=new T.Group(),mom=orca(false),calf=orca(true);
  pod.rotation.y=a;pod.position.set(...p.point(0,0,.971));k.group.add(pod);pod.add(mom,calf);
  const rings=paintedModel(q=>{
    for(let j=0;j<9;j++){
      const x=Math.cos(j*45)*.34,y=(j%5)*.198,r=.034+.024*(j%3);
      q.ring(x,y,0,r,.011,light,true,0,18);q.oval(x-r*.33,y+r*.59,0,.016,.016,.013,cream,true)
    }
  });
  pod.add(rings);
  k.tick(t=>{
    const dt=t-(k.showtime?.called??-100),age=t-(k.showtime?.bubbles??-100);
    const f=Math.min(1,Math.max(0,dt/1.54)),ease=f*f*(3-2*f);
    mom.position.set(.322+.305*Math.sin(t*.631),2.377+.113*Math.cos(t*1.577),0);
    mom.rotation.set(.071*Math.sin(t*1.44),.042*Math.cos(t*.822),-.056+.119*Math.sin(t*1.579));
    mom.userData.beat(t*3.23);
    calf.visible=k.showtime!==undefined&&dt>=0;
    if(calf.visible){
      calf.position.set(2.488-1.497*ease+.229*Math.sin(t*1.72),1.131+.302*ease+.084*Math.sin(t*2.72),.337);
      calf.scale.setScalar(.492*(.17+.83*ease));
      calf.rotation.z=-.135+.148*Math.cos(t*2.53);
      calf.userData.beat(t*4.94)
    }
    rings.visible=age>=0&&age<4.5;
    if(rings.visible){
      rings.position.set(-1.357+Math.sin(3*age)*.129,1.031+age*.635,.6);
      rings.scale.setScalar(Math.min(1,age*3,(4.5-age)*2))
    }
  })
}
export function aquariumBay(k,p,a,w,i,x,z){
  const main=onStage(x,z);
  // Pairs of windows alternate with signs and gates, in a fixed order.
  const j=main?5:(Math.floor(i/4)*2+(i%4===3?1:0)+(a>0?2:0))%5;
  const half=w/2-.277;
  p.box(0,2.074,.361,w-.39,3.703,.164,night);
  p.box(0,2.081,.461,w-.478,3.53,.065,brass);
  k.sign('고래극장 수조 '+j+' '+i%2,...p.point(0,2.039,.506),w-.604,3.321,a,null,null,true,
    (g,W,H)=>tidePrint(g,W,H,j,i%2));
  for(const side of [-1,1]){
    p.box(side*half,2.01,.537,.107,3.676,.17,blue);
    p.box(side*(half-.065),2.01,.574,.026,3.328,.091,light,0,0,0,true);
    for(let b=-3;b<=3;b++)p.ball(side*half,2.05+b*.499,.63,.027,.027,.022,brass);
    p.box(0,2.039+side*1.69,.523,w-.424,.078,.166,iron)
  }
  p.box(0,.264,.44,w-.309,.225,.258,blue);
  p.box(0,3.81,.513,w-.327,.196,.421,blue);
  p.box(0,3.731,.708,w-.341,.046,.067,light,0,0,0,true);
  const title=main?'건대입구   고래극장':panelTitle(j);
  const y=main?4.978:.675,h=main?.955:.487,width=main?5.331:2.707;
  p.box(0,y,.561,width+.157,h+.102,.144,brass);
  p.sign(title,0,y,.642,width,h,main?'#122441':'#103a59','#fff6c1',true);
  if(main){
    cast(k,p,a);
    for(const side of [-1,1])for(let n=-6;n<=6;n++)p.ball(.429*n,y+side*.552,.692,.053,.055,.046,cream,true);
    for(const side of [-1,1])p.glow(side*2.49,3.591,.779,2.267,0x62efff);
    k.pool(x,z,a,8.58,5.814,0x6ecffe)
  }
}
