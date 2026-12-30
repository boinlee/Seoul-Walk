import * as T from 'three';
import {diary} from '../journey.js';
import {face,cream,brass,ink,wood,strand,planter} from './streets.js';
import {pair,spoolCat} from './sindang.js';
import {pinnedRibbon} from '../ribbons.js';

const {sin,cos,PI}=Math;
const ivory=0xffedcb,caramel=0xf19744,cocoa=0x472838,mint=0x2b887f;
export function matchingRibbon(){
  const ribbon=pinnedRibbon(diary);
  return pair.includes(ribbon)?ribbon:null
}

// A wooden embroidery hoop set into the mapped pavement recess. Build the
// cat in local coordinates so the ears, stitched rim and ribbon all turn
// with the shopfront. The street kit disposes the hoop and the moving eyes.
export function catHoop(k){
  const {angle,at}=spoolCat,[x,z]=at(0,-1.88),p=face(k,x,z,angle);
  const ring=(r,t,y,v,color,lit=false)=>{
    const g=new T.TorusGeometry(r,t,8,72);
    k.shape(g,...p.point(0,y,v),1,1,1,color,angle,0,0,lit)
  };
  const fur=new T.MeshLambertMaterial({emissive:0xffde9e});
  const bead=(u,y,v,w,h,d,c,lit=c===ivory||c===0xfff7df||c===0xfff8df?fur:false)=>{
    k.shape(sphere,...p.point(u,y,v),w,h,d,c,angle,0,0,lit)
  };
  const sphere=new T.SphereGeometry(1,26,18);
  p.box(0,.37,0,6.02,.22,4.84,mint);
  for(const s of [-1,1]){
    p.box(0,.36,s*2.42,6.05,.086,.058,0xffc761,0,0,0,true);
    p.box(s*3,.36,0,.058,.086,4.85,0xffc761,0,0,0,true)
  }
  for(const h of [.56,1.395])p.cyl(0,h,0,1.96,.175,wood,1.96);
  for(let i=0;i<11;i++)p.cyl(0,.656+.064*i,0,1.69+.029*sin(i),.072,i%3===0?0xfd8295:0xd14572);
  p.cyl(0,1.486,0,1.917,.045,brass);
  // Hang the fabric samples between the back of the plinth and the last
  // button shop. Both supports are inside existing footprints.
  const fabrics=[0xef7574,0xffce65,0x50bcb4,0x809ce5,0xf8b2c8];
  for(const u of [-14.97,-2.788]){
    p.cyl(u,2.537,-1.98,.081,5.074,wood);
    p.ball(u,5.149,-1.98,.164,.164,.164,0xffe7a3,true)
  }
  strand(k,p.point(-14.97,5,-1.98),p.point(-2.788,5,-1.98),1.063,23,[0xffce72,0xff9482,0xffdd8d],.105);
  for(let i=0;i<11;i++){
    const t=(i+1)/12,u=-14.97+12.182*t,h=4.944-4.252*t*(1-t),v=-1.98;
    p.rod([u,h,v],[u,h-.371,v],.017,wood);
    if(i%2===0){
      p.ball(u,h-.524,v,.164,.301,.164,fabrics[i%5],true);
      p.cyl(u,h-.894,v,.043,.177,brass);
      p.glow(u,h-.51,v,1.93,fabrics[i%5])
    }else{
      const c=fabrics[(i+2)%5];
      p.box(u,h-.664,v,.586,.858,.047,c);
      p.box(u,h-.721,v+.033,.336,.336,.031,cream,0,0,.785);
      p.box(u,h-.721,v+.054,.228,.228,.027,fabrics[(i+3)%5],0,0,.785,true);
      p.box(u,h-1.021,v+.029,.586,.037,.022,brass)
    }
  }
  for(const s of [-1,1])planter(p,s*2.44,1.867,.398,0xf57b7b,.469);
  const y=3.434;
  ring(2.799,.143,y,-.56,0xb0683d);
  ring(2.81,.055,y,-.411,0xffd17d,true);
  ring(2.6,.029,y,-.51,0xffad62,true);
  for(let j=0;j<44;j++){
    const a=j*2*PI/44,b=a+.074;
    p.rod([2.67*cos(a),y+2.67*sin(a),-.387],[2.67*cos(b),y+2.67*sin(b),-.387],.021,ivory,true);
    if(j%4===1){
      p.ball(2.811*cos(a),y+2.811*sin(a),-.337,.094,.094,.086,0xfff5c5,true);
      p.glow(2.811*cos(a),y+2.811*sin(a),-.28,1.24,0xffbc63)
    }
  }
  for(const s of [-1,1])p.box(s*.2,6.364,-.56,.205,.44,.28,brass);
  p.rod([-.445,6.448,-.56],[.445,6.448,-.56],.072,wood);
  // Spools, a loop of yarn and the cat's curled striped tail.
  for(const s of [-1,1]){
    const u=s*2.292,h=s===1?.993:1.348;
    for(const d of [0,h])p.cyl(u,.571+d,.91,.489,.162,brass);
    for(let j=0;j<9;j++)p.cyl(u,.656+h*j/10,.91,.408+j%2*.014,h*.112,s===1?0xf5b344:0x37b3b5);
    p.rod([u,.6+h,.91],[u+s*.341,1.684+h,.98],.028,cream);
    p.ball(u+s*.341,1.684+h,.98,.122,.125,.125,0xff7587,true)
  }
  for(let i=0;i<=24;i++){
    const a=i*3.42/24-1.49,u=1.23+.865*cos(a),h=2.728+.869*sin(a);
    bead(u,h,-.054,.218,.215,.221,i>18?ivory:Math.floor(i/4)%2?caramel:0xc45c34)
  }
  bead(0,2.243,.22,1.162,.955,.884,ivory);
  bead(0,2.23,.845,.744,.641,.301,0xfff7df);
  for(const s of [-1,1]){
    const u=s*.75;
    bead(u,1.704,.771,.422,.272,.454,ivory);
    for(let i=-1;i<=1;i++)bead(u+i*.158,1.69,1.152,.097,.117,.076,0xf4b9a2);
    const tip=new T.ConeGeometry(.635,1.414,4);
    k.shape(tip,...p.point(1.067*s,4.768,.179),1.31,1,.97,s<0?caramel:0x574056,angle,0,-.302*s);
    k.shape(tip,...p.point(1.077*s,4.718,.445),.893,.739,.83,0xff9995,angle,0,-.302*s)
  }
  bead(0,3.796,.234,1.62,1.257,1.061,ivory);
  for(const s of [-1,1]){
    bead(s*1.045,4.225,.35,.533,.652,.655,s<0?caramel:0x574056);
    bead(s*.331,3.442,1.212,.416,.32,.156,0xfff8df);
    bead(s*.972,3.493,1.064,.234,.111,.055,0xff8e8b);
    for(let i=0;i<3;i++)p.rod([s*1.137,3.453+i*.106,1.071],[s*1.858,3.306+i*.251,.926],.019,cocoa);
    for(let j=0;j<8;j++){
      const arc=a=>[s*(1-cos(a))*.187,3.473-sin(a)*.156,1.382];
      p.rod(arc(.36*j),arc(.36*(j+1)),.022,cocoa)
    }
  }
  for(let j=-1;j<=1;j++)bead(j*.244,4.765+Math.abs(j)*.057,.847,.084,.221,.082,caramel);
  bead(0,3.546,1.37,.127,.086,.079,0x9e4e51);
  const eyes=new T.Group(),eyeKit=new T.MeshBasicMaterial({color:cocoa});
  eyes.position.set(...p.point(0,3.882,1.193));eyes.rotation.y=angle;k.group.add(eyes);
  for(const s of [-1,1]){
    const pupil=new T.Mesh(sphere,eyeKit);pupil.scale.set(.156,.211,.1);pupil.position.x=s*.617;eyes.add(pupil);
    const glint=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xfff8df}));
    glint.scale.set(.044,.052,.037);glint.position.set(s*.617-.037,.07,.088);eyes.add(glint)
  }
  const silk=new T.MeshLambertMaterial({emissiveIntensity:.31});
  for(const s of [-1,1]){
    bead(s*.383,2.568,1.138,.411,.322,.197,0xffffff,silk);
    p.box(s*.287,2.202,1.083,.235,.689,.12,0xffffff,0,0,s*.493,silk)
  }
  p.rod([0,2.55,1.208],[0,2.55,1.456],.218,0xffcf63,true);
  for(const a of [-.073,.073])for(const b of [-.073,.073])bead(a,2.55+b,1.458,.031,.031,.022,ink);
  p.sign('실타래 고양이',0,.956,1.753,2.08,.663,'#1a4754','#ffedb3',true);
  k.pool(x,z,angle,12,11,0xffac64);
  let worn;
  k.tick((t,night)=>{
    fur.emissiveIntensity=.051+.29*night;
    const ribbon=matchingRibbon();
    if(worn!==ribbon){
      worn=ribbon;silk.color.setHex(ribbon?.silk??0xec5538);silk.emissive.copy(silk.color)
    }
    const blink=Math.max(0,1-Math.abs((t%4.72)-2.11)/.146);
    eyes.scale.y=1-.9*blink*blink
  })
}

// Keep the saved walker on the footway, independent of the portrait framing.
export function catPortrait(ctx,space,remember){
  const {angle,at}=spoolCat,hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const key=new T.PointLight(0xffdfbb,4.83,7,1.55);
  const [kx,kz]=at(-.53,3.883);key.position.set(kx,2.955,kz);
  space.scene.add(key);
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=camera=>{
    const tall=camera.aspect<.79,yaw=Math.max(-.47,Math.min(.47,ctx.yaw()-angle));
    const radius=tall?10.89:9.99;
    const [hx,hz]=at(tall?-1.56:-1.66,1.36),[x,z]=at(radius*Math.sin(yaw),radius*Math.cos(yaw)-1.15),[a,b]=at(0,-1.15);
    hero.position.set(hx,0,hz);hero.rotation.y=angle+yaw+.08;hero.visible=!ctx.state.hide;
    hero.userData.portraitPose(1,1);
    camera.position.set(x,Math.max(.61,2.68+radius*ctx.pitch()),z);
    const frame=Math.max(4.145,3.576/camera.aspect);
    camera.fov=Math.min(105,Math.atan(frame/radius)*360/Math.PI);
    camera.lookAt(a,tall?2.962:2.664,b);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    key.removeFromParent();key.dispose();
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
