import {el,diary,collect,save} from '../journey.js';
import {wingColors} from './creekpath.js';

// Photo-only pose on dry ground. Keep the active route and the saved point
// untouched, even if the player entered the view from the opposite side.
export function creekPhoto(ctx,space,e,remember){
  const hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const {target:[x,z],angle,c,s,index}=e;
  const show={count:0,tap:null};
  const action=el('button','','glass gondolaView');
  const hue=()=>wingColors[diary.creekWing]||wingColors[0];
  const title=()=>{
    action.textContent=index===0?(show.count>=3?'한 번 더 찧기':'떡 찧기  '+show.count+'/3'):
      index===1?'날개 색  ·  '+hue()[0]:'여의주 던지기'
  };
  const reward=['달토끼가 빚은 송편','광통교 비단 나비','청룡의 여의주'][index];
  action.onclick=()=>{
    show.tap=ctx.now();show.count++;
    if(index===1){
      diary.creekWing=(wingColors.indexOf(hue())+1)%wingColors.length;save()
    }
    if(show.count===(index===0?3:1)){
      collect(reward);ctx.toast(reward+'  ·  수첩에 담았어요.',1720)
    }
    title()
  };
  title();ctx.photo(true);ctx.setLook(angle,0);
  space.perform(e.key,show);document.getElementById('photo').append(action);
  space.creekCaption=()=>index===1?hue()[0]+'빛 날개':show.count>=(index===0?3:1)?reward:e.view;
  space.lens=camera=>{
    const r=index===1?14.78:18.69,a=ctx.yaw(),offset=index===1?5.238:7.416;
    const side=index===0?-1.938:1.57;
    hero.visible=!ctx.state.hide;
    hero.position.set(x+s*offset+c*side,0,z+c*offset-s*side);
    hero.rotation.y=angle;
    camera.position.set(x+r*Math.sin(a),Math.max(.78,3.953+r*ctx.pitch()),z+r*Math.cos(a));
    camera.fov=Math.min(104,Math.atan(Math.max(index===1?5.351:5.826,(index===1?5.51:5.197)/camera.aspect)/r)*360/Math.PI);
    camera.lookAt(x,2.812,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    action.remove();space.perform(e.key,null);space.creekCaption=null;
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
