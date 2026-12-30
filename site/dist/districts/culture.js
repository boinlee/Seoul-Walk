import {library} from './reading.js';
import {readingRoom} from './readingroom.js';
// The venues share an entrance / exit lifecycle with the other stores.
// The outdoor merchant is temporarily moved inside, then restored on exit.
import * as T from 'three';
import {makeKit} from './kit.js';
import {face,brass,iron,wood,cream,ink} from './streets.js';
import {hits} from './city.js';
import {duration,frame,filmTitle,poster} from './reel.js';
import {collect,el,btn,$} from '../journey.js';
import {printDesk} from './letterpress.js';

const claret=0x9f2f40,plum=0x531d32,teal=0x32605c,white=0xffdd9f;
export function room(k,cinema){
  const c=cinema?plum:teal,top=cinema?0x3e2130:0xeee3c6;
  k.box(0,-.126,0,14.4,.25,23,cinema?0x542838:wood);
  for(let i=-14;i<=14;i++){
    if(!cinema)k.box(i*.48,.002,0,.467,.01,23,i%2?0xb27753:0xc48c5b);
    k.box(i*.48,6.5,0,.47,.22,23,top)
  }
  k.box(0,3.2,-6.84,14.6,6.53,.36,c);
  k.box(0,3.2,10.3,14.6,6.53,.36,c);
  k.box(0,0,2,2.17,.026,15.33,cinema?claret:0xb7573b);
  for(const s of [-1,1]){
    k.box(s*1.012,.019,2,.032,.013,15.3,brass);
    k.box(s*7.18,3.2,0,.373,6.5,23,c);
    for(const y of [.3,1.43,5.7,6.1])k.box(s*6.946,y,0,.172,.094,23,brass);
    for(let j=-2;j<=3;j++){
      const z=2.93*j+.413;
      k.box(s*6.911,3.112,z,.256,6.224,.33,cinema?ink:wood);
      k.cyl(s*6.674,3.19,z,.234,.874,white,.271,true);
      k.glow(s*6.43,3.21,z,2.96,0xff9256);
      k.pool(s*5.701,z,0,5.21,6.01);
      k.box(0,6.211,z,14.15,.24,.23,c)
    }
  }
}
function auditorium(k){
  room(k,true);
  for(let j=0;j<4;j++)for(const s of [-1,1]){
    const z=-1.47+j*1.82;
    for(let i=0;i<4;i++){
      const x=s*(1.911+i*1.081),up=.048*j;
      k.box(x,.276+up/2,z,.67,.532+up,.62,ink);
      k.box(x,.562+up,z,.927,.216,.781,claret);
      k.box(x,1.057+up,z+.369,.94,1.087,.244,plum,0,.112);
      k.box(x,1.09+up,z+.263,.86,.928,.169,claret,0,.112);
      k.ball(x,1.561+up,z+.409,.473,.137,.137,claret);
      k.box(x,1.351+up,z+.545,.197,.108,.029,brass);
      for(const a of [-1,1])k.box(x+a*.489,.801+up,z,.081,.126,.925,wood)
    }
    k.wall(s*3.51,z,4.415,1.19,1.54);
    k.box(s*1.269,.052,z,.257,.077,.096,white,0,0,0,true)
  }
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const x=s*(4.68+i*.248);
      k.cyl(x,3.154,-6.081,.201,6.305,i%2?0x8d2335:0xb22f39,.22);
      k.cyl(x,1.833,-6.081,.215,.178,brass)
    }
    for(let j=0;j<8;j++)k.ball(s*(j*.722+.344),6.163,-6.081,.74,.465,.446,claret)
  }
  k.box(0,.19,-5.747,13.881,.395,1.325,ink);
  k.box(0,.31,-5.011,13.845,.062,.115,brass);
  k.box(0,3.01,-6.221,9.394,5.409,.331,ink);
  k.sign('출 구',-5.701,3.264,-5.832,1.204,.489,0,'#1c5c55','#bfffc9',true);
  const screen=document.createElement('canvas');screen.width=960;screen.height=540;
  const g=screen.getContext('2d',{alpha:false});
  const map=new T.CanvasTexture(screen);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const mesh=new T.Mesh(new T.PlaneGeometry(9.1,5.119),new T.MeshBasicMaterial({map}));
  mesh.position.set(0,3.015,-6.017);k.group.add(mesh);
  const spill=new T.PointLight(0xffbb85,26,11,1.55);spill.position.set(0,3.46,-4.79);k.group.add(spill);
  let last=-1;
  return t=>{
    const tick=Math.floor(t*15);
    if(last===tick)return;
    last=tick;frame(g,t);map.needsUpdate=true;
    spill.color.setHex(t>=11?0xaaaaff:0xffcc8c);spill.intensity=24+3*Math.sin(t*3.1)
  }
}

function printRoom(k){
  room(k,false);
  const p=face(k,0,0);
  p.sign('을 지   활 판 소',0,4.991,-6.589,6.2,1.104,'#26534e','#ffe6b7');
  p.box(0,1.623,-6.384,12.3,3.211,.649,wood);
  for(let j=-8;j<=8;j++)for(let r=0;r<6;r++){
    const x=.703*j,y=.363+.501*r;
    p.box(x,y,-6.021,.66,.453,.128,(r+j)%3?0x82503a:0xaa6140);
    p.box(x,y,-5.934,.327,.182,.041,brass);
    p.box(x,y,-5.911,.22,.077,.021,cream)
  }
  p.box(0,.513,-2.566,8.84,1.026,1.84,teal);
  p.box(0,1.084,-2.566,9.032,.15,1.98,wood);
  p.wall(0,-2.566,8.859,1.942,1.17);
  p.sign('한 장씩 천천히  ·  오늘의 서울',0,.557,-1.607,4.073,.563,'#284844','#ffdaa1');
  for(let i=-1;i<=1;i++){
    p.cyl(i*3.08,4.659,-2.771,.025,3.374,ink);
    p.cyl(i*3.08,3.466,-2.771,.531,.441,brass,.135);
    p.ball(i*3.08,3.184,-2.771,.273,.229,.273,white,true);
    p.glow(i*3.08,3.132,-2.493,2.68,0xffb252)
  }
  const paper=[0xf1c261,0x398890,0xc64e46,0xffeeb4,0x684876];
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*(1.892+i*.957);
    for(let j=0;j<5+i;j++)p.box(u,1.201+j*.075,-2.213,.791,.068,.845,paper[(j+i)%5],.039*j*s);
    p.cyl(u,1.406,-3.001,.257,.541,paper[i],.237);p.cyl(u,1.692,-3.001,.246,.086,iron)
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const z=-3.926+2.947*i;
    k.box(side*6.844,2.758,z,.093,3.295,2.254,brass);
    k.sign('전차 그림 '+i,side*6.789,2.751,z,2.167,3.134,-side*Math.PI/2,null,null,false,
      (g,w,h)=>poster(g,w,h,i+(side>0?1:0)))
  }
  // Cast-iron platen press with a spoke wheel, rollers and feed tray.
  const x=1.033;
  p.box(x,1.269,-2.691,1.532,.214,1.103,ink);
  p.box(x,1.395,-2.399,1.251,.061,.928,cream);
  for(const s of [-1,1]){
    p.box(x+s*.654,1.87,-2.771,.139,1.12,.681,iron);
    p.rod([x-.721,1.84+s*.203,-2.312],[x+.721,1.84+s*.203,-2.312],.162,s===1?0xb33136:ink)
  }
  p.box(x,2.439,-2.797,1.481,.169,.687,teal);
  const at=a=>[x+.63*cos(a),2.462+.63*sin(a),-2.224];
  for(let j=0;j<32;j++){
    p.rod(at(j*Math.PI/16),at((j+1)*Math.PI/16),.055,iron);
    if(j%4===0)p.rod([x,2.462,-2.224],at(j*Math.PI/16),.029,brass)
  }
  p.rod([x,2.462,-2.27],[x,2.462,-2.071],.102,brass)
}

const {cos,sin}=Math;
export function openStore(stall,actor,offer,ctx){
  const cinema=stall.store.key==='jongnocinema',title=stall.title,scene=new T.Scene();
  const k=makeKit(new T.Group());
  const lamp=new T.DirectionalLight(0xffdeae,cinema?1.15:1.97);
  lamp.position.set(3,6,5);scene.background=new T.Color(ink);
  scene.add(lamp,new T.HemisphereLight(0xffede0,0xf4a68d,cinema?.87:1.568),k.group);
  const bookstore=stall.store.key==='maybooks';
  if(bookstore){room(k,false);readingRoom(k)}
  const project=cinema?auditorium(k):bookstore?null:printRoom(k);
  k.finish();
  const before={scene:actor.parent,position:actor.position.clone(),angle:actor.rotation.y};
  scene.add(actor);actor.position.set(cinema?2.712:-.97,cinema?0:.418,cinema?-3.41:-3.554);
  actor.rotation.y=0;
  let seated=false,playing=false,elapsed=0,last,finished=false;
  const atCounter=()=>cinema||ctx.pos.z<.881&&Math.abs(ctx.pos.x)<4.431;
  const ticket='종로 달극장 · '+filmTitle+' 관람권';
  function watch(on){
    seated=playing=on;
    $('hud').classList.toggle('screening',on);
    actor.visible=!on;
    if(!on)ctx.hero.visible=true;
    last=undefined;ctx.close()
  }
  function order(){
    if(bookstore){library(ctx);return}
    if(!cinema){printDesk(ctx);return}
    if(playing){playing=false;last=undefined}
    const b=ctx.modal('종로 달극장','dialog',filmTitle+'  ·  무성 영화 22초');
    b.querySelector('small').classList.add('showtime');
    if(!seated)b.append(el('p','종소리 대신 달빛을 따라 달리는 서울의 마지막 전차예요. 불이 꺼지면 카메라로 한 장 남겨 보세요.'));
    if(seated&&!finished)btn('계속 보기',()=>watch(true),b,'main');
    btn(seated||finished?'처음부터 보기':'영화 보기',()=>{elapsed=0;finished=false;watch(true)},b,seated&&!finished?'':'main');
    if(seated)btn('자리에서 일어나기',()=>watch(false),b)
  }
  return {
    scene,atCounter,order,reset:order,label:title,hint:bookstore?'책상 앞으로 다가가 책을 펼쳐 보세요.':cinema?'화면 아래에서 영화 관람을 눌러 보세요.':'인쇄기 앞으로 다가가 보세요.',
    get action(){return bookstore?'책 펼치기':!cinema?'엽서 인쇄하기':finished&&seated?'상영 종료':playing?'상영 일시정지':seated?'상영 이어 보기':'영화 관람'},
    snapshot:()=>bookstore?title+' · 달빛 서가':cinema?title+' · '+filmTitle+' · '+(elapsed<11?'노을':'밤'):title+' · 활자 서랍',
    blocked(x,z,cam){
      return !cam&&(seated||Math.abs(x)>6.358||z<(cinema?-4.54:-5.371)||z>5.044||hits(k.walls,x,z)||
        cinema&&Math.hypot(x-2.712,z+3.41)<.596)
    },
    lens(camera){
      if(!seated)return false;
      const fov=2*Math.atan(Math.max(3.677,5.127/camera.aspect)/8.4)*180/Math.PI;
      camera.fov=ctx.state.photo?2*Math.atan(Math.tan(fov*Math.PI/360)/ctx.state.zoom)*180/Math.PI:fov;camera.updateProjectionMatrix();
      camera.position.set(0,2.784,2.38);camera.lookAt(0,3.001,-6.017);camera.updateMatrixWorld();
      ctx.hero.visible=false;return true
    },
    update(t){
      actor.userData.animate(t,0);
      if(!cinema)return;
      if(playing&&!ctx.state.tab&&!ctx.state.photo&&last!==undefined){
        elapsed=Math.min(duration,elapsed+Math.max(0,Math.min(t-last,.12)));
        if(elapsed===duration){
          playing=false;finished=true;collect(ticket);ctx.toast('달극장 관람권을 수첩에 담았어요.',3100)
        }
      }
      last=t;project(seated?Math.min(21.91,elapsed):5.67)
    },
    dispose(){
      $('hud').classList.remove('screening');ctx.hero.visible=true;
      actor.visible=true;actor.position.copy(before.position);actor.rotation.y=before.angle;before.scene.add(actor);
      k.dispose();scene.clear()
    }
  }
}
