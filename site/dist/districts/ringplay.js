import {diary,$,el,save} from '../journey.js';
import {ringFair,friends,ringCount,won,reward,sweep,caught,airtime} from './ringfair.js';

export function playRings(ctx,space,remember){
  const {angle,at,target:[x,z]}=ringFair,hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.y;
  const bar=el('div','','ringBar glass'),hint=el('span','','ringHint'),score=el('b');
  const toss=el('button','★  던지기','ringThrow glass'),pose=el('button','기념사진','ringPose glass');
  bar.append(score,hint);hint.setAttribute('role','status');
  const show={u:0,shot:null,pose:false,win:-1,flash:-3};
  const count=()=>score.textContent='별고리  '+ringCount(diary)+'/3';
  const how='별이 동물 위에 올 때 던져요';
  count();hint.textContent=ringCount(diary)===3?'세 친구의 금메달을 받았어요':how;
  const start=ctx.now();let last=-2;
  function throwRing(){
    if(show.pose||show.shot)return;
    show.shot={u:show.u,start:ctx.now()};
    toss.disabled=pose.disabled=true;hint.textContent='고리가 날아가요…'
  }
  function land(t){
    const i=caught(show.shot.u),again=won(diary,i);
    show.shot=null;toss.disabled=pose.disabled=false;
    if(i<0){hint.textContent='아슬아슬해요! 다시 한 번';return}
    if(!reward(diary,i,save)){hint.textContent='수첩을 저장할 공간이 부족해요';return}
    show.win=i;show.flash=t;count();
    hint.textContent=again?friends[i][0]+' 한 번 더 성공!':ringCount(diary)===3?'세 친구의 금메달 획득!':friends[i][0]+' 성공! 다음 친구도 만나 봐요'
  }
  pose.onclick=()=>{
    show.pose=!show.pose;toss.hidden=bar.hidden=show.pose;
    pose.textContent=show.pose?'다시 던지기':'기념사진';ctx.setLook(angle,0);
    hint.textContent=how
  };
  toss.onclick=throwRing;
  function key(e){
    if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!$('overlay').hidden)return;
    e.preventDefault();throwRing()
  }
  ctx.photo(true);ctx.setLook(angle,0);space.perform(ringFair.key,show);
  $('photo').append(bar,toss,pose);window.addEventListener('keydown',key);
  space.ringCaption=()=>ringCount(diary)===3?'세 친구의 금메달':ringCount(diary)+'개의 별고리';
  space.lens=camera=>{
    const t=ctx.now();
    if(show.shot&&t-show.shot.start>=airtime)land(t);
    if(!show.shot){
      show.u=sweep(t-start);
      const i=caught(show.u);
      if(i!==last){
        last=i;toss.dataset.aim=friends[i]?.[0]||'';
        toss.setAttribute('aria-label',i<0?'고리 던지기':friends[i][0]+'에 고리 던지기')
      }
    }
    const [hx,hz]=at(show.pose?-3.03:-1.07,show.pose?3.04:4.28);
    hero.visible=!ctx.state.hide;hero.rotation.y=angle+(show.pose?0:Math.PI);
    hero.position.set(hx,0,hz);
    const a=show.pose?ctx.yaw():angle,r=13.8;
    camera.position.set(x+r*Math.sin(a),show.pose?Math.max(1.6,4.3+r*ctx.pitch()):4.82,z+r*Math.cos(a));
    camera.fov=Math.min(109,Math.atan(Math.max(show.pose?5.27:5.95,5.48/camera.aspect)/r)*360/Math.PI);
    camera.lookAt(x,2.79,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    window.removeEventListener('keydown',key);bar.remove();toss.remove();pose.remove();
    space.perform(ringFair.key,null);hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.ringCaption=null;space.photoClosed=null;remember()
  }
}
