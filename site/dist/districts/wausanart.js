import * as T from 'three';
import {face,ink,cream,wood,brass,strand,canopy,planter} from './streets.js';
import {diary} from '../journey.js';
import {comic,bakery,sideTables} from './wausan.js';
import {paintWall} from './comic.js';
import {fish} from './fishcake.js';

function board(k,e,w,h,x,y,v,pixels,height){
  const canvas=document.createElement('canvas');canvas.width=pixels;canvas.height=height;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.45}));
  const [u,z]=e.at(x,v);mesh.position.set(u,y,z);mesh.rotation.y=e.angle;
  k.group.add(mesh);return {canvas,mesh,map}
}
const pink=0xff779a,blue=0x74f4ea,lemon=0xffe277;
function wall(k){
  const p=face(k,...comic.target,comic.angle);
  p.box(0,3.42,0,13.49,6.84,1.391,ink);
  p.box(0,3.69,.714,13.18,5.57,.086,cream,0,0,0,true);
  p.box(0,3.69,.762,12.94,5.39,.044,ink);
  const {canvas,map}=board(k,comic,12.71,5.084,0,3.69,.794,1300,520);
  let previous=false;
  function sync(){
    if(previous===diary.comicPanel)return;
    paintWall(canvas);map.needsUpdate=true;previous=diary.comicPanel
  }
  sync();k.tick(sync);
  for(const d of [-1,1]){
    // Pencils with an exposed cedar tip, graphite core and metal ferrule.
    const x=d*7,tone=d===1?pink:lemon;
    p.cyl(x,3.729,0,.418,6.234,tone);p.cyl(x,.56,0,.453,.631,0xf3706c);
    for(let i=0;i<4;i++)p.cyl(x,.92+i*.087,0,.452,.08,i%2?0xa0d4cd:0x527e89);
    p.cyl(x,7.312,0,.42,.959,0xffce8e,.098);p.cyl(x,7.912,0,.117,.324,ink,.007);
    p.box(x-.15,4,.413,.103,5.389,.06,cream,0,0,0,true);
    strand(k,p.point(x,7.865,.43),p.point(d*2.42,7.388,.444),.544,7,[cream,pink,lemon,blue],.104);
    for(const y of [.71,6.668])p.box(d*3.34,y,.773,6.534,.073,.104,d===1?pink:blue,0,0,0,true);
    planter(p,d*5.976,1,.442,pink)
  }
  p.box(0,7.106,0,5.39,1.11,.801,pink,0,0,0,true);
  p.sign('홍대 한 컷 만화벽',0,7.106,.41,5.23,.974,'#40203d','#fff6ad',true);
  for(let i=-10;i<=10;i++)p.ball(i*.532,.39,.74,.093,.093,.093,[pink,blue,lemon][(i+10)%3],true);
  k.pool(...comic.target,comic.angle,17,10,blue)
}
function stand(k){
  const p=face(k,...bakery.target,bakery.angle),red=0xb23843;
  p.box(0,1.507,-1.107,7.029,3.014,.378,wood);
  p.box(0,1.863,-.905,6.73,1.92,.082,0xffbe6f,0,0,0,true);
  for(let i=-5;i<=5;i++)p.box(i*.61,1.916,-.801,.051,2.291,.093,wood);
  p.box(0,.535,.833,7.031,1.07,1.202,red);
  p.box(0,1.066,.806,7.176,.139,1.411,wood);
  for(let i=-8;i<=8;i++)p.box(i*.379,.559,1.455,.236,.88,.043,i%2?0x962d42:0xcd4e4a);
  p.box(0,3.331,-.16,7.405,.348,2.467,red);
  canopy(p,0,3.377,-.18,7.49,red,1.686,17);
  p.box(0,3.986,0,6.34,1.036,.602,brass);
  p.sign('신촌 별빛 붕어빵',0,3.986,.322,6.174,.902,'#782841','#ffedac',true);
  const logo=board(k,bakery,3.87,2.096,0,5.482,.042,480,260);
  fish(logo.canvas.getContext('2d'));
  k.tick(t=>{logo.mesh.position.y=5.497+.123*Math.sin(t*2.2)});
  for(const d of [-1,1]){
    p.cyl(3.407*d,2.792,.704,.076,5.584,wood);
    strand(k,p.point(3.406*d,5.431,.708),p.point(.731*d,4.589,.641),.419,6,[cream,lemon,pink],.092);
    p.glow(1.04*d,5.409,-.291,3.21,lemon);
    p.sign(d>0?'슈크림':'단팥',d*2.82,2.154,.915,1.058,.514,'#492938','#ffdb8a',true);
    for(let i=0;i<3;i++){
      const x=d*(.568+i*.61);
      p.cyl(x,2.705,.419,.178,.732,wood);
      p.ball(x,2.591,.419,.226,.336,.229,i%2?pink:lemon,true);
      p.glow(x,2.59,.767,1.451,lemon)
    }
    planter(p,d*3.672,.931,.296,red);
    p.box(1.62*d,1.179,.786,2.93,.169,.985,ink);
    for(let i=0;i<4;i++){
      const x=(.482+i*.738)*d;
      p.box(x,1.28,.799,.685,.068,.81,0x6e4c46);
      p.rod([x,1.251,.991],[x,1.215,1.476],.056,ink);
      p.ball(x,1.369,.688,.186,.109,.263,0xffb236);
      p.ball(x,1.353,.986,.138,.073,.114,0xf69825)
    }
  }
  for(const {d,target} of sideTables){
    const x=d*10,col=d===1?0x256263:0x81487a,tone=d===1?lemon:pink;
    k.tree(...bakery.at(x+2.86*d,-.32),1.31,d===1?1:2);
    p.box(x,.49,0,4.376,.98,1.808,col);
    p.box(x,.984,0,4.6,.131,2.024,wood);
    p.cyl(x,2.18,-.079,.07,2.29,brass);
    p.cyl(x,3.265,-.079,2.31,1.24,col,.071);
    p.cyl(x,3.939,-.079,.094,.241,brass);
    p.cyl(x,2.695,-.079,2.331,.095,tone,2.22,true);
    for(let i=0;i<14;i++){
      const t=i*Math.PI/7,c=Math.cos(t),s=Math.sin(t);
      p.rod([x,3.88,-.079],[x+c*2.315,2.65,s*2.315-.079],.022,cream);
      p.ball(x+c*2.28,2.637,s*2.28-.079,.073,.103,.074,i%2?tone:cream,true)
    }
    p.sign(d===1?'밤마실 군밤':'겨울 유자차',x,.517,.919,3.376,.677,d===1?'#225154':'#713359','#fff5b6',true);
    for(let j=-2;j<=2;j++){
      const u=x+j*.753;
      if(d===1){
        p.cyl(u,1.23,.363,.228,.374,cream,.323);
        for(let i=-1;i<=1;i++){
          p.ball(u+.159*i,1.415,.419,.119,.13,.141,0xb76e40);
          p.ball(u+.159*i,1.46,.528,.053,.053,.063,0xffc479)
        }
      }else{
        p.cyl(u,1.374,.388,.261,.63,j%2?0xed9038:0xffc958);
        p.cyl(u,1.714,.388,.263,.077,brass);
        p.sign('유자',u,1.364,.66,.357,.223,'#fff3db','#85312c')
      }
    }
    planter(p,x-d*2.689,.51,.468,pink);
    strand(k,p.point(3.404*d,5.32,.724),p.point(x,3.964,-.067),.944,11,[lemon,cream,tone],.114);
    k.pool(...target,bakery.angle,7,7,tone)
  }
  k.pool(...bakery.target,bakery.angle,12,9,0xffad73);
  k.stalls.push({baker:bakery,x:bakery.door[0],z:bakery.door[1],y:0,title:bakery.title,kind:bakery.kind})
}
export function wausanArt(k,owns){
  if(owns(...comic.target))wall(k);
  if(owns(...bakery.target))stand(k)
}
