import * as T from 'three';
import {face,brass,ink,cream,wood,blade,canopy,strand,planter} from './streets.js';
import {paintedModel} from './waterfront.js';
import {theatre} from './majostage.js';
import {panorama,cabinet,programme} from './majoart.js';
import {majoWalls,shadeTree} from './majopath.js';

export function stageGarden(k,owns,occupied,bench){
  const [x,z]=shadeTree;
  if(!owns(x,z))return;
  k.tree(x,z,.938,1);k.shadow(x,.022,z,4.3,4.3);
  const p=face(k,x,z,-1.803);
  p.cyl(0,.167,0,1.317,.314,0x97573f,1.332);
  p.cyl(0,.354,0,1.376,.119,brass);p.cyl(0,.419,0,1.267,.034,0x44593f);
  p.wall(0,0,2.102,2.102,.42);
  for(let j=0;j<18;j++){
    const a=2.399*j,v=.91*cos(a),u=.91*sin(a);
    k.bud(...p.point(u,.523,v),.34,.296,.329,j%2?0x508469:0x87a954);
    k.bud(...p.point(u,.787,v),.127,.102,.116,tones[j%6],true)
  }
  for(const d of [-1,1]){
    const c=d*.962,h=d===1?2.65:2.33;
    p.rod([c,h,.418],[c,4.167,.385],.014,wood);
    p.ball(c,h,.42,.169,.231,.166,d===1?0xff7843:gold,true);
    for(const u of [-1,1])p.cyl(c,h+u*.213,.421,.091,.057,ink);
    p.glow(c,h,.63,1.65,gold)
  }
  const [a,,b]=p.point(0,0,1.571);
  bench(face(k,a,b,-1.803));p.wall(0,1.57,1.785,.536,1.04);
  k.pool(a,b,-1.803,4.73,4.84);occupied.push([x,z],[a,b])
}

const stock={
  tickets:['마조 매표소','공연 안내',0x962742,0x441c38,0],
  mill:['산들 바람개비','바람개비',0x087578,0x18324f,2],
  ink:['구름 잉크','잉크',0x4e3f88,0x2a2750,1],
  sweet:['빙글 사탕점','수제 사탕',0xb43255,0x76223f,0],
  lantern:['초롱 한지등','한지등',0x13645f,0x322c46,2],
  pencil:['다섯 색연필','문구',0xc5522d,0x502b38,1],
  star:['작은 별 모빌','모빌',0x47407e,0x281e49,2],
  drum:['두둥 소리공방','소고',0x166276,0x22364b,0],
  cloud:['솜구름 가게','솜사탕',0xba4160,0x512343,1],
  puppets:['토끼 인형사','손인형',0xb94237,0x512333,0],
  stamp:['구름 도장','도장',0x1c6862,0x203a4e,2],
  ribbon:['매듭과 리본','리본',0x924062,0x502248,0],
  fold:['마조 색종이','종이접기',0x16737a,0x214263,1],
  crayon:['유리 크레용','미술',0xa34231,0x562337,2],
  mobile:['나비의 방','모빌',0x383d7b,0x242142,0],
  plane:['종이비행 연구실','비행기',0x2e536c,0x1d3844,1],
  sunset:['여섯 시 노을','엽서',0xb64548,0x542043,1]
};
const tones=[0xff6d67,0xffc64f,0x42d6b6,0x57b2e5,0xc293ed,0xff9db4],gold=0xffce67;
const {cos,sin,PI}=Math;
function spinner(k,p,angle,u,y,z,r,seed){
  const wheel=paintedModel(q=>{
    for(let j=0;j<5;j++){
      const a=j*2*PI/5;
      const shape=new T.Shape([new T.Vector2(0,0),new T.Vector2(.09,.976),
        new T.Vector2(.76,.671),new T.Vector2(.39,.226)]);
      q.add(new T.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:false}).rotateZ(a),tones[j],0,0,0,true);
      const fold=new T.Shape([new T.Vector2(0,0),new T.Vector2(.09,.976),new T.Vector2(.325,.428)]);
      q.add(new T.ShapeGeometry(fold).rotateZ(a),cream,0,0,.065,true)
    }
    q.oval(0,0,.079,.166,.166,.104,0xffe79b,true)
  });
  wheel.position.set(...p.point(u,y,z));wheel.scale.setScalar(r);
  wheel.rotation.order='YXZ';wheel.rotation.y=angle;k.group.add(wheel);
  k.tick(t=>wheel.rotation.z=seed+t*.72+.29*sin(2*t+seed))
}
function windowStock(k,p,type,x,w){
  const n=['pencil','crayon','ribbon','fold','ink'].includes(type)?7:5;
  const bud=(a,b,c,r,h,d,t)=>k.bud(...p.point(a,b,c),r,h,d,t,true);
  for(let i=0;i<n;i++){
    const a=x+((i+.5)/n-.5)*w,y=1.421+.22*cos(i*2.47),col=tones[(i+type.length)%6];
    if(type==='plane'){
      const a1=a-.262,b=y+.1;
      p.box(a1,b,.33,.734,.139,.083,col,0,0,.312,true);
      p.box(a1,b+.021,.382,.166,.59,.036,cream,0,0,.786,true);
      p.box(a1-.274,b+.023,.344,.216,.109,.099,col,0,0,-.69,true);
      p.rod([a1,b+.04,.25],[a1,2.434,.245],.011,brass)
    }else if(type==='ribbon'){
      for(const d of [-1,1]){
        p.box(a+d*.116,y+.16,.332,.208,.221,.124,col,0,0,d*.491,true);
        p.box(a+d*.086,y-.045,.299,.102,.32,.072,col,0,0,d*.386,true)
      }
      bud(a,y+.15,.43,.092,.086,.066,cream)
    }else if(type==='mill'||type==='fold'){
      p.rod([a,1,.274],[a,y+.18,.274],.016,brass);
      const b=y+.189;
      for(let j=0;j<4;j++){
        const t=PI*j/2+.32+i*.19;
        p.box(a+.153*sin(t),b+.153*cos(t),.331,.154,.286,.032,j%2?col:cream,0,0,-t+.379,true)
      }
      bud(a,b,.365,.07,.07,.06,gold)
    }else if(type==='pencil'||type==='crayon'){
      const h=y-.521;
      p.cyl(a,.87+h/2,.28,.108,h,col,.108,true);
      p.cyl(a,.94+h,.28,.11,.17,cream,.042,true);p.cyl(a,1.06+h,.28,.045,.09,col,.004,true);
      p.cyl(a,1.078,.28,.119,.042,ink)
    }else if(type==='lantern'||type==='star'||type==='mobile'){
      p.rod([a,2.42,.259],[a,y+.16,.259],.014,brass);
      if(type==='lantern'){
        p.ball(a,y,.303,.21,.277,.159,col,true);
        for(const d of [-1,0,1])p.box(a,y+d*.099,.533,.35,.018,.021,cream,0,0,0,true);
        for(const d of [-1,1])p.cyl(a,y+.253*d,.303,.11,.055,ink);
        p.cyl(a,y-.384,.303,.05,.156,gold,.036,true);p.glow(a,y,.42,.763,col)
      }else{
        for(let j=0;j<4;j++){
          const t=j*PI/2;
          p.box(a,y,.271+.006*j,.073,.479,.023,j%2?gold:col,0,0,t/2,true)
        }
        bud(a,y-.362,.264,.067,.076,.05,cream)
      }
    }else if(type==='sweet'||type==='cloud'){
      p.rod([a,.93,.275],[a,y+.17,.275],.029,cream,true);
      if(type==='sweet'){
        p.ball(a,y+.17,.306,.194,.194,.084,col,true);
        for(let j=0;j<21;j++){
          const r=.0073*j,w=j*.535;
          bud(a+sin(w)*r,y+.17+cos(w)*r,.445,.037,.034,.023,cream)
        }
      }else for(let j=-1;j<=1;j++)p.ball(a+j*.119,y+.174-Math.abs(j)*.081,.314,.137,.172,.101,col,true)
    }else if(type==='puppets'){
      const b=1.278+(i%2)*.204;
      p.ball(a,b-.225,.291,.177,.22,.114,col,true);
      for(const d of [-1,1])p.ball(a+.075*d,b+.216,.299,.054,.149,.049,cream,true);
      p.ball(a,b,.301,.169,.164,.128,cream,true);
      for(const d of [-1,1]){
        bud(a+.064*d,b,.498,.027,.035,.021,ink);
        bud(a+.109*d,b-.057,.475,.037,.021,.017,0xfe867d)
      }
      bud(a,b-.039,.501,.026,.021,.019,0xa3494c);
      p.box(a,b-.194,.454,.223,.041,.021,0xe15352,0,0,0,true)
    }else if(type==='drum'){
      p.cyl(a,1.232,.326,.211,.463,col,.211,true);
      for(const d of [-1,1])p.cyl(a,1.232+d*.214,.326,.225,.066,cream,.225,true);
      p.rod([a-.14,1.536,.246],[a+.132,1.505,.433],.022,wood)
    }else{
      for(let j=0;j<2;j++){
        const b=.972+.509*j;
        p.box(a,b+.144,.256,.292,.285,.211,col,0,0,0,true);
        p.box(a,b+.139,.371,.183,.121,.037,cream,0,0,0,true);
        if(type==='ink')p.cyl(a,b+.326,.27,.071,.081,ink);
        else p.ball(a,b+.322,.263,.103,.103,.086,brass)
      }
    }
  }
  if(type==='ink'||type==='stamp')p.box(x,1.435,.256,w,.071,.401,wood)
}
function print(k,p,angle,x,y,width,h,i,poster=false){
  p.box(x,y,.082,width+.138,h+.148,.132,ink);
  k.sign((poster?'마조극장 순서 ':'마조극장 그림 ')+i,...p.point(x,y,.161),width,h,angle,null,null,false,(g,W,H)=>(poster?programme:panorama)(g,W,H,i));
  p.box(x,y-h*.5-.057,.156,width+.13,.065,.067,brass)
}
function gallery(k,p,angle,w,tag){
  const high=tag==='frieze',n=high?6:Math.max(1,Math.round(w/5.04));
  const width=w/n,base=high?3.986:.42;
  p.box(0,base+1.286,.028,w-.066,3.036,.081,high?0x304255:0x612740);
  if(high){
    const [a,,b]=p.point(10.011,0,0);
    workshop(k,face(k,a,b,angle),angle,10.215,'plane')
  }
  for(let j=0;j<n;j++){
    const x=width*(j-(n-1)/2);
    print(k,p,angle,x,base+1.214,width-.351,2.333,high?Math.floor(j/2):(j+(Number(tag.at(-1))||0))%3,high?j%2===0:j===1);
    for(const d of [-1,1])p.box(x+d*width*.465,base+2.564,.139,.11,.212,.072,gold,0,0,0,true)
  }
  p.shade(0,w,.214)
}
function workshop(k,p,angle,w,type){
  const [name,side,color,frame,scene]=stock[type],slim=type==='ribbon'||type==='fold';
  const glass=type==='tickets'||type==='sunset';
  const open=type==='puppets'||type==='cloud'||type==='sweet'||type==='ink'||type==='crayon';
  const door=scene===1?-1:1;
  const x=-door*.758,d=door*(w/2-.923),width=w-1.979;
  p.box(0,1.736,.018,w,3.47,.107,frame);
  p.box(0,.291,.121,w-.18,.381,.162,color);
  // Warm glazed door with a brass pull and a single pane of coloured glass.
  p.box(d,1.327,.105,1.335,2.586,.081,color);
  p.box(d,1.525,.165,1.129,1.863,.071,0xffd091,0,0,0,true);
  for(const y of [.599,1.878,2.153])p.box(d,y,.221,1.19,.054,.041,frame);
  p.box(d,1.51,.224,.042,1.88,.023,frame);
  p.rod([d-.488,.958,.269],[d-.488,1.34,.269],.03,gold,true);
  if(glass){
    print(k,p,angle,x,1.558,width-.167,1.934,scene);
    p.sign(type==='tickets'?'달토끼의 서울 여행':'오늘의 풍경',x,.384,.217,width-.131,.463,'#35203e','#ffda87',true)
  }else{
    p.box(x,1.447,.089,width,1.941,.083,0x442b44);
    k.sign('마조로 진열대 '+scene,...p.point(x,1.639,.148),width,1.529,angle,null,null,false,
      (g,W,H)=>cabinet(g,W,H,scene));
    p.box(x,.614,.212,width,.526,.282,color);
    p.box(x,.909,.259,width+.086,.104,.441,brass);
    p.box(x,2.368,.223,width,.042,.066,0xffeba7,0,0,0,true);
    windowStock(k,p,type,x,width-.173);
    for(let j=0;j<5;j++){
      const a=x+(j-2)*width/5;
      p.box(a,.557,.369,width/5-.078,.352,.061,frame);
      p.box(a,.659,.409,.17,.035,.035,brass,0,0,0,true);
      if(j%2===0){
        p.box(a,.832,.493,.366,.161,.031,cream,0,0,0,true);
        p.box(a,.853,.514,.226,.022,.008,frame);
        p.box(a,.804,.514,.13,.023,.008,color)
      }
    }
    for(const a of [-1,1])p.box(x+a*width/2,1.48,.23,.091,2.103,.223,frame)
  }
  p.box(0,3.115,.168,w,.852,.368,color);
  const bg='#'+color.toString(16).padStart(6,'0');
  p.sign(name,0,3.166,.377,Math.min(5.65,w-.83),.691,bg,'#fff1c1',true);
  if(open)canopy(p,x,2.848,.192,width+.112,color,.641,13);
  else{
    p.box(0,2.663,.233,w,.116,.583,brass);
    for(let j=-5;j<=5;j++)k.bud(...p.point(j*w/11.89,2.676,.554),.061,.061,.047,cream,true)
  }
  for(const a of [-1,1]){
    p.box(a*(w/2-.085),1.338,.218,.126,2.647,.113,brass);
    p.box(a*(w/2-.172),3.13,.351,.079,.538,.059,gold,0,0,0,true)
  }
  const big=type==='mill'||type==='mobile'||type==='ribbon';
  if(big){
    const r=type==='mill'?1.182:.793;
    spinner(k,p,angle,0,4.573,.773,r,scene);
    p.rod([0,3.429,.48],[0,4.56,.631],.054,brass)
  }
  if(!slim&&type!=='tickets'&&type!=='plane'){
    blade(p,side.split('').join('\n'),door*(w/2-.32),3.668,.663,1.781,bg,'#fff3ba');
    if(open){
      const u=-door*(w/2-.335);
      planter(p,u,.686,.287,tones[scene]);p.wall(u,.655,.55,.458,1)
    }
  }
  if(!slim&&type!=='tickets'&&!big&&type!=='plane'){
    const n=Math.round(w*1.47);
    strand(k,p.point(-w*.481,4.498,.619),p.point(w*.481,4.498,.619),.579,n,[gold,tones[scene],cream],.076)
  }
  if(slim){
    for(const a of [-1,1]){
      print(k,p,angle,a*3.774,4.569,1.865,1.38,scene);
      p.glow(a*2.731,2.607,.673,1.56,gold)
    }
  }
  p.shade(0,w,open?.889:.536);
  const [a,,b]=p.point(0,0,1.068);k.pool(a,b,angle,w,4.814,0xffba66)
}
export function majoFront(k,f,s,angle,owns,occupied){
  if(s.x<12413||s.x>12555||s.z<3312||s.z>3505)return false;
  const row=majoWalls.get(f.id+':'+s.x+':'+s.z);
  if(!row)return false;
  for(const [i,type] of row.entries()){
    const t=(i+.5)/row.length,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),w=s.l/row.length-.089;
    if(type==='stage')theatre(k,p,angle);
    else if(type.startsWith('print')||type==='frieze')gallery(k,p,angle,w,type);
    else workshop(k,p,angle,w,type);
    occupied.push([x,z])
  }
  return true
}
