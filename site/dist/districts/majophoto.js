import {el,diary,save,$} from '../journey.js';
import {stage,wind,acts,actOf,playStamp} from './majopath.js';

export function playPaper(ctx,space,remember){
  const {angle,c,s,target:[x,z]}=stage,hero=ctx.hero(),turn=hero.rotation.y;
  const before=[ctx.yaw(),ctx.pitch()];
  const action=el('button','','glass gondolaView paperAction');
  action.setAttribute('aria-live','polite');
  const show={start:-9,act:actOf(diary)};
  function label(){
    const act=show.act;
    action.textContent=(act+1)+'막 · '+acts[act]+(act===2?'  ↻ 다시':'  › 다음 막');
    action.setAttribute('aria-label',action.textContent)
  }
  let timer;
  action.onclick=()=>{
    const earned=diary.collection.includes(playStamp);
    if(!wind(diary,save)){ctx.toast('공연을 저장하지 못했어요. 저장 공간을 확인해 주세요.');return}
    show.start=ctx.now();show.act=actOf(diary);
    clearTimeout(timer);label();
    if(!earned&&diary.collection.includes(playStamp)){
      action.textContent='3막 · 관람권을 수첩에 담았어요';
      timer=setTimeout(label,2050)
    }
  };
  // Opening the stage resumes a saved scene. Only a deliberate turn of
  // the key advances it, so leaving the camera cannot skip an act.
  if(!Number.isInteger(diary.majoAct)||!acts[diary.majoAct]){
    if(!wind(diary,save)){ctx.toast('공연을 저장할 수 없어요. 저장 공간을 확인해 주세요.');return}
  }
  label();ctx.photo(true);ctx.setLook(angle,0);
  space.perform(stage.key,show);$('photo').append(action);
  space.lens=camera=>{
    const a=angle+Math.max(-.62,Math.min(.62,Math.atan2(Math.sin(ctx.yaw()-angle),Math.cos(ctx.yaw()-angle))));
    const r=10.9,h=Math.max(innerHeight<460?4.55:3.94,4.75/camera.aspect);
    hero.visible=!ctx.state.hide;hero.rotation.y=angle;
    hero.position.set(x+s*2.38-c*3.08,0,z+c*2.38+s*3.08);
    camera.position.set(x+r*Math.sin(a),Math.max(1.3,2.54+9*ctx.pitch()),z+r*Math.cos(a));
    camera.fov=Math.min(97,Math.atan(h/r)*360/Math.PI);
    camera.lookAt(x,innerHeight<460?3.064:2.74,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    clearTimeout(timer);action.remove();space.perform(stage.key,null);
    hero.position.copy(ctx.pos);hero.rotation.y=turn;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
