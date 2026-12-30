import {exhibition,clay,pots,galleryId,galleryPots} from './ceramics.js';
import {save,diary,collect,el} from '../journey.js';

export function ceramicPhoto(ctx,space,remember){
  const hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.y;
  const {at,angle}=exhibition;
  const swap=el('button','','glass gondolaView');
  const label=()=>swap.textContent=(pots(diary).length?'내 작품':'전시작')+'  ·  '+clay(galleryId(diary)).title;
  const list=galleryPots(diary);
  swap.onclick=()=>{
    diary.displayPot=list[(list.indexOf(galleryId(diary))+1)%list.length];save();label()
  };
  if(list.length===1)swap.disabled=true;
  label();ctx.photo(true);ctx.setLook(angle,0);
  document.getElementById('photo').append(swap);
  space.lens=camera=>{
    const az=Math.max(-.49,Math.min(.49,ctx.yaw()-angle)),r=16.28;
    const [ax,azCenter]=at(0,3.09),[x,z]=at(r*Math.sin(az),3.09+r*Math.cos(az));
    const [u,v]=at(2.35,8.373);
    hero.position.set(u,0,v);hero.rotation.y=angle+az;hero.visible=!ctx.state.hide;
    camera.position.set(x,Math.max(.6,4.77+ctx.pitch()*r),z);
    camera.fov=Math.min(105,2*Math.atan(Math.max(7.14,6.45/camera.aspect)/r)*180/Math.PI);
    camera.lookAt(ax,3.992,azCenter);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    swap.remove();hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
export function jarCaption(){
  if(pots(diary).length)collect('안국 달빛 전시 · 내가 빚은 도자기');
  return exhibition.name+' · '+clay(galleryId(diary)).title
}
