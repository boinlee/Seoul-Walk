import {el} from '../journey.js';
import {whale,whalePoint} from './whalepath.js';

export function whalePhoto(ctx,space,remember){
  const hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const {angle}=whale;
  const call=el('button','아기 고래 부르기','glass gondolaView whaleCall');
  const panel=document.getElementById('photo');
  let called;
  ctx.photo(true);ctx.setLook(angle,0);
  panel.append(call);
  call.onclick=()=>{
    const bubbles=ctx.now();called??=bubbles;
    space.perform(whale.key,{called,bubbles});
    call.textContent='물방울 보내기'
  };
  space.whaleFamily=()=>called!==undefined&&ctx.now()-called>.48;
  space.lens=camera=>{
    const tall=camera.aspect<.8;
    const yaw=Math.max(-.28,Math.min(.28,ctx.yaw()-angle));
    const d=tall?6.81:6.27,side=tall?-1.285:-1.674;
    const [hx,hz]=whalePoint(side,1.805);
    const [x,z]=whalePoint(d*Math.sin(yaw),.91+d*Math.cos(yaw));
    const [a,b]=whalePoint(0,.91);
    hero.position.set(hx,.018,hz);hero.rotation.y=angle+yaw;hero.visible=!ctx.state.hide;
    hero.userData.portraitPose(called===undefined?0:1,1);
    camera.position.set(x,Math.max(.72,2.21+d*ctx.pitch()),z);
    const frame=Math.max(2.409,(tall?2.971:3.766)/camera.aspect);
    camera.fov=Math.min(102,Math.atan(frame/d)*360/Math.PI);
    camera.lookAt(a,tall?2.423:1.834,b);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    call.remove();space.perform(whale.key,undefined);space.whaleFamily=null;
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
