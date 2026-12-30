import {el,$} from '../journey.js';
import {lowered} from './lanternpath.js';

export function lampPhoto(ctx,space,e,remember){
  const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
  const {angle,at,target:[x,z]}=e;
  const action=el('button','','glass gondolaView foxAction');
  const show={start:ctx.now(),from:0,to:1};
  action.style.borderColor='#'+e.tone.toString(16).padStart(6,'0');
  const label=()=>{action.textContent=show.to?'하늘로 올리기':'곁으로 내리기'};
  action.onclick=()=>{
    const now=ctx.now();
    show.from=lowered(now,show);show.to=1-show.to;show.start=now;label()
  };
  label();ctx.photo(true);ctx.setLook(angle,0);
  space.perform(e.key,show);$('photo').append(action);
  space.lampCaption=()=>lowered(ctx.now(),show)>.5?e.short+'와 나란히':e.view;
  space.lens=camera=>{
    const d=lowered(ctx.now(),show),r=11.5-4.3*d;
    const a=angle+Math.max(-.44,Math.min(.44,ctx.yaw()-angle));
    const [u,v]=at(-1.13,1.14);
    hero.visible=!ctx.state.hide;hero.rotation.y=angle;
    hero.position.set(u,0,v);
    camera.position.set(x+r*Math.sin(a),Math.max(.94,2.25-.74*d+r*ctx.pitch()),z+r*Math.cos(a));
    const half=Math.max(5.43-2.95*d,(3.36-.38*d)/camera.aspect);
    camera.fov=Math.min(123,Math.atan(half/r)*360/Math.PI);
    camera.lookAt(x,3.82-2.23*d,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    action.remove();space.perform(e.key,null);
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.lampCaption=null;space.photoClosed=null;remember()
  }
}
