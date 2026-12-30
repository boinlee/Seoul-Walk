import {el,diary,save,$} from '../journey.js';
import {fox,foxColor,lights,sendStar,foxStamp} from './foxpath.js';

export function foxPhoto(ctx,space,remember){
  const hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.y;
  const {target:[x,z],s,c,angle}=fox;
  const action=el('button','','glass gondolaView foxAction');
  action.setAttribute('aria-live','polite');
  let notice;
  const show={color:foxColor(diary),start:-10};
  let next=lights.findIndex((_,i)=>!(diary.foxStars&(1<<i)));
  if(next<0)next=(show.color+1)%3;
  function label(){
    const count=lights.filter((_,i)=>diary.foxStars&(1<<i)).length;
    action.textContent=lights[next][0]+' 별 띄우기  '+count+'/3';
    action.style.borderColor='#'+lights[next][1].toString(16).padStart(6,'0')
  }
  action.onclick=()=>{
    const earned=diary.collection.includes(foxStamp);
    if(!sendStar(diary,next,save)){
      ctx.toast('별을 저장하지 못했어요. 저장 공간을 확인해 주세요.');return
    }
    show.color=next;show.start=ctx.now();
    next=(next+1)%3;label();
    clearTimeout(notice);
    if(!earned&&diary.collection.includes(foxStamp)){
      action.textContent='별빛 도장 획득  3/3';
      notice=setTimeout(label,2100)
    }
  };
  label();ctx.photo(true);ctx.setLook(angle,0);
  space.perform(fox.key,show);$('photo').append(action);
  space.foxCaption=()=>lights[show.color][0]+' 별과 초승달';
  space.lens=camera=>{
    const a=ctx.yaw(),r=22.3,heights=Math.max(8.59,7.73/camera.aspect);
    hero.visible=!ctx.state.hide;hero.rotation.y=angle;
    hero.position.set(x+s*7.06-c*2.32,0,z+c*7.06+s*2.32);
    camera.position.set(x+r*Math.sin(a),Math.max(1.31,5.53+r*ctx.pitch()),z+r*Math.cos(a));
    camera.fov=Math.min(104,Math.atan(heights/r)*360/Math.PI);
    camera.lookAt(x,5.17,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    clearTimeout(notice);action.remove();space.perform(fox.key,null);
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.foxCaption=null;space.photoClosed=null;remember()
  }
}
