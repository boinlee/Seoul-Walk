// The passenger sits behind a window in the moving 3D scene. It shares
// the street camera so rain, dusk, moving trains and photographs agree.
import * as T from 'three';
import {makeKit} from './kit.js';
import {face,iron,cream,ink} from './streets.js';
import {coach} from './line2.js';
import {$,el,btn,collect} from '../journey.js';
const {min,max,sin,cos,PI,atan2,abs}=Math;
function cabin(front,stop){
  const k=makeKit(new T.Group(),{},new Map(),512,true);
  const p=face(k,0,0),frame=front?0x324052:0xb9b2a6,rim=0x272835,chrome=0x879398;
  // Rounded window corners, weather strips and a chrome reveal.
  for(const s of [-1,1]){
    p.box(0,s*1.111,-1.036,4.5,1.084,.116,frame);
    p.box(1.67*s,0,-1.036,1.28,1.165,.12,frame);
    for(const [d,r,col] of [[-1.086,.054,0x667077],[-1.052,.042,rim],[-1.007,.019,chrome]]){
      p.box(0,s*.562,d,1.91,r*2,.036,col);
      p.box(s*1.02,0,d,r*2,.911,.036,col);
      for(const side of [-1,1]){
        let last;
        for(let i=0;i<=8;i++){
          const angle=i*PI/16;
          const a=[s*(.907+.113*cos(angle)),side*(.449+.113*sin(angle)),d];
          if(last)p.rod(last,a,r,col);
          last=a
        }
      }
    }
    p.box(s*1.15,0,-.926,.036,2.37,.073,iron);
    p.box(s*.915,-.009,-.861,.037,2.178,.039,chrome);
    p.box(s*.901,-.009,-.835,.006,2.178,.007,0xfcebbd,0,0,0,true)
  }
  p.box(0,.615,-.959,2.274,.022,.087,0xffdf9d,0,0,0,true);
  p.box(0,.693,-.963,2.273,.108,.08,0x167b63);
  p.box(0,-.632,-.948,2.182,.047,.181,chrome);
  if(!front){
    p.box(0,-.817,-.839,2.13,.336,.183,0x2e5e69);
    for(let i=-5;i<=5;i++){
      p.box(i*.187,-.786,-.746,.182,.265,.062,i%2?0x548890:0x64979a);
      p.box(i*.187,-.691,-.71,.179,.01,.013,cream)
    }
    p.cyl(-1.052,-.139,-.724,.029,1.888,chrome);
    p.rod([-1.31,.448,-.737],[1.31,.448,-.737],.022,chrome);
    p.rod([-1.31,.458,-.72],[1.31,.458,-.72],.004,0xffefbd,true);
    for(const s of [-1,1]){
      const x=.672*s;
      p.box(x,.384,-.741,.05,.155,.023,0x885439);
      p.cyl(x,.449,-.736,.019,.083,0xeda762);
      const a=[x,.322,-.737],b=[x-.056,.227,-.737],c=[x+.056,.227,-.737];
      for(const [u,v] of [[a,b],[b,c],[c,a]])p.rod(u,v,.012,0xffca6b,true)
    }
    p.sign('②  '+stop.name+'  →',.618,-.475,-1.026,.46,.085,'#136450','#fff6d2',true)
  }else{
    p.box(0,-.62,-.798,2.188,.431,.408,0x253244);
    p.box(0,-.413,-.752,2.17,.026,.202,0x516372);
    p.box(0,-.401,-.858,.592,.186,.116,ink);
    p.sign('②   '+stop.name+'  방면',0,-.38,-.792,.54,.089,'#0c3534','#8bffc6',true);
    for(const s of [-1,1]){
      p.rod([s*.819,-.502,-.922],[s*.401,-.238,-.941],.009,rim);
      p.rod([s*.604,-.427,-.931],[s*.201,-.056,-.931],.011,rim);
      for(let j=0;j<6;j++)p.box(s*(.374+j*.061),-.39,-.785,.032,.011,.035,[0x4af5af,0xffd368,0xef754e][j%3],0,0,0,true)
    }
  }
  k.finish();k.group.traverse(m=>{m.castShadow=m.receiveShadow=false});
  return k
}

// The first and last five seconds use the same smooth acceleration curve.
// Its derivative is contiguous at both joins; speed reaches zero at stops.
export function journeyTime(metres){return metres/21+5}
export function travelled(t,metres){
  const total=journeyTime(metres);
  if(t>=total)return metres;
  if(t<5)return 2.1*t*t;
  if(t>total-5)return metres-2.1*(total-t)**2;
  return (t-2.5)*21
}
export function boardTrain(ctx,space,from,to){
  if(space.windowRide||abs(from.i-to.i)!==1)return;
  const lane=from.i<to.i?0:1,dir=lane?-1:1;
  const origin=from.d[lane],length=abs(to.d[lane]-origin);
  rideWindow(ctx,space,from,to,{lane,length,kits:[cabin(false,to),cabin(true,to)],pose:m=>coach(origin+dir*m,lane)})
}
// Both window trips keep the departure save until the arrival pavement
// has streamed in. A player can still leave if the new tile fails.
export function rideWindow(ctx,space,from,to,{road,lane,length,front=false,kits,pose}){
  const bus=!!road,rate=bus?.68:1,duration=journeyTime(length)/rate;
  const {pos,camera,state}=ctx;
  const labels=from.name+' → '+to.name;
  let time=0,fast=false,base,disposed=false,holding=false,landing=null;
  const pane=el('div','',bus?'railPane busPane':'railPane'),status=el('div','','railStatus'),line=el('strong',labels),remain=el('span');
  const track=el('div','','railTrack'),progress=el('i');
  track.append(progress);status.append(line,remain,track);pane.append(status);
  const change=btn(front?'옆창 보기':'앞창 보기',()=>{
    front=!front;
    if(landing||holding){
      base+=(front?1:-1)*(PI/2-(bus?.214:0));ctx.setLook(base,.036)
    }else base=null;
    change.textContent=front?'옆창 보기':'앞창 보기'
  },pane,'glass');
  const speed=btn('3배속',()=>{
    fast=!fast;speed.textContent=fast?'보통 속도':'3배속';speed.setAttribute('aria-pressed',String(fast))
  },pane,'glass');
  const skip=btn('바로 도착',()=>{time=duration;skip.disabled=true},pane,'glass');
  space.stopRoute();ctx.close();ctx.resetControls();
  for(const k of kits)space.scene.add(k.group);
  for(const key of ['viewpoint','stall','board'])space[key]=null;
  if(space.host){space.host.tag.hidden=true;space.host.obj.visible=false}
  const hud=$('hud');hud.classList.add('onTrain');hud.append(pane);
  function dispose(){
    if(disposed)return;
    disposed=true;hud.classList.remove('onTrain');pane.remove();
    for(const k of kits)k.dispose();
    space.windowRide=null;ctx.resetControls()
  }
  function waitForStop(){
    speed.disabled=true;speed.hidden=true;
    if(skip.textContent==='원래 산책으로')return;
    remain.textContent=(bus?to.name+' 정류장':to.exit[3]+'번 출구')+' 지도를 불러오는 중…';
    skip.textContent='원래 산책으로';skip.disabled=false;skip.onclick=ctx.leave
  }
  function alight(){
    const [x,z,yaw,no]=to.exit;
    if(!landing){
      // The doors and platform can occupy different streamed blocks. Keep
      // the camera up on the deck until the pavement is ready to receive us.
      landing=pos.clone();pos.x=x;pos.z=z;
      speed.disabled=true;speed.hidden=true;
      return
    }
    if(!space.loaded(x,z)){waitForStop();return}
    dispose();
    ctx.travel(x,z,yaw,.034);
    space.rememberWalk();
    collect((bus?'노을버스 ':'② ')+labels+' 승차권');
    ctx.toast(to.name+(bus?' 정류장':' '+no+'번 출구')+'에 도착했어요.',2300)
  }
  function advance(dt){
    if(state.photo||state.tab)return;
    if(landing){alight();return}
    const when=min(duration,time+dt*(fast?3:1));
    const m=travelled(when*rate,length),q=pose(m);
    if(bus&&when>=duration&&!space.prepareStop(to.exit[0],to.exit[1])){
      holding=true;time=duration;waitForStop();return
    }
    if(bus&&when<duration&&!space.loaded(q.x,q.z)){
      remain.textContent='다음 도로를 불러오는 중…';return
    }
    time=when;
    pos.set(q.x,bus?2.093:9.613,q.z);
    space.windowRide.covered=!bus&&(m<103||length-m<103);
    const yaw=q.yaw+(front?PI:PI/2+(bus?.214:0))+(lane||0)*PI;
    const delta=base===undefined||base===null?0:ctx.yaw()-base;
    const look=atan2(sin(delta),cos(delta));
    const pitch=base==null?.036:ctx.pitch();
    base=yaw;
    ctx.setLook(yaw+min(.129,max(-.129,look)),min(.146,max(-.081,pitch)));
    progress.style.width=(m/length*100)+'%';
    remain.textContent=time<duration?Math.ceil(length-m)+' m  ·  '+Math.ceil((duration-time)/(fast?3:1))+'초':'도착';
    if(time>=duration)alight()
  }
  function lens(){
    const active=kits[Number(front)];
    kits[0].group.visible=!front;kits[1].group.visible=front;
    // Streaming follows the pavement, but even offline the platform is
    // available from the bundled rail mesh at the station centre.
    const seat=landing||pos;
    camera.position.copy(seat);camera.position.y+=.008*sin(time*5.4);
    camera.rotation.set(-ctx.pitch(),ctx.yaw(),0,'YXZ');
    const fov=camera.aspect<.9?76:camera.aspect>1.82?58:66;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld();ctx.hero().visible=false;
    active.group.rotation.y=base;
    active.group.scale.x=max(.336,min(1.36,camera.aspect*(camera.aspect<.9?.742:.562)));
    active.group.position.copy(seat);active.update(time,.7)
  }
  space.windowRide={advance,lens,lane,road,dispose,switchView:()=>change.click(),skip:()=>skip.click(),
    caption:()=>labels+' · '+(bus?'노을버스':'2호선')+(front?' 앞창':' 옆창')};
  advance(0);lens()
}
