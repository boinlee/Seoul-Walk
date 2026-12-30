import {btn,el,diary,save} from '../journey.js';
import {currentPass,filePass,prints,ticketArt,passes} from './tramprint.js';
import {tramFrame} from './tramline.js';
import {tram} from './historyplots.js';

export function issueTicket(ctx,follow){
  const panel=ctx.modal('돈의문 전차 매표소','card','소장하고 싶은 그림을 골라 보세요. 서울역사박물관 앞 381호에서 검표할 수 있어요.');
  const card=el('canvas'),row=el('div','','row');panel.append(card,row);
  let ink=currentPass(diary)?.ink??0;
  const options=prints.map(([name],i)=>btn(name,()=>{ink=i;draw()},row,'mini'));
  const issue=btn('승차권 받기',()=>{
    if(!filePass(diary,ink,false,save)){ctx.toast('승차권을 저장할 공간이 부족해요.');return}
    const pass=currentPass(diary);
    const receipt=ctx.modal(prints[ink][0],'card',pass.stamped?'이미 검표를 마친 표예요. 사진을 더 찍어도 도장은 그대로 남아요.':'산책 수첩에 넣었어요. 전차 사진을 찍을 때 검표 버튼을 눌러 보세요.');
    const preview=el('canvas');ticketArt(preview,pass);receipt.append(preview);
    if(follow)btn('전차까지 따라 걷기',()=>{ctx.close();follow()},receipt,'main');
    btn('자유롭게 걷기',ctx.close,receipt,follow?'':'main')
  },panel,'main');
  function draw(){
    for(const [i,b] of options.entries()){
      b.classList.toggle('main',i===ink);
      b.setAttribute('aria-pressed',String(i===ink))
    }
    const held=passes(diary).find(p=>p.ink===ink);
    ticketArt(card,held||{ink,stamped:false});issue.textContent=held?'이 승차권 꺼내기':'승차권 받기'
  }
  draw()
}

// The retired car stays on its mapped rails. Only move the visible avatar
// while in photo mode. The route and the actual saved position never move.
export function tramPortrait(ctx,space,remember){
  const angle=tram[2]+Math.PI,hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const pass=currentPass(diary);
  ctx.photo(true);ctx.setLook(angle,0);
  const panel=document.getElementById('photo');
  let close=false,punch;
  const view=el('button','창가 구도','glass gondolaView');
  view.onclick=()=>{
    close=!close;view.textContent=close?'전차 전체':'창가 구도';
    ctx.setLook(angle,0)
  };
  panel.append(view);
  if(pass){
    punch=el('button',pass.stamped?'승차권 보기':'검표하기','glass tramPunch');
    punch.onclick=()=>{
      if(!filePass(diary,pass.ink,true,save)){ctx.toast('검표 도장을 저장할 공간이 부족해요.');return}
      const receipt=ctx.modal('서울 전차 381호','card','검표 도장을 찍었어요. 산책 수첩에서 승차권을 저장할 수 있어요.');
      const ticket=el('canvas');ticketArt(ticket,currentPass(diary));receipt.append(ticket);
      punch.textContent='승차권 보기';
      btn('사진으로 돌아가기',ctx.close,receipt,'main')
    };
    panel.append(punch)
  }
  space.lens=camera=>{
    const portrait=camera.aspect<.79;
    const yaw=Math.min(.36,Math.max(-.36,ctx.yaw()-angle));
    const side=close?(portrait?.76:2.92):portrait?4.71:3.65;
    const [hx,hz]=tramFrame(side,-3.165);
    hero.position.set(hx,.033,hz);hero.visible=!ctx.state.hide;
    const r=close?5.22:portrait?15.86:13.43,turn=(close?(portrait?.02:.15):portrait?1.024:.52)+yaw;
    const [x,z]=tramFrame((close?(portrait?.15:2.64):0)+r*Math.sin(turn),(close?-1.67:0)-r*Math.cos(turn));
    const [u,v]=tramFrame(close?(portrait?.15:2.52):portrait?2.8:1.35,close?-2.26:-.9);
    camera.position.set(x,Math.max(.53,(close?(portrait?2.17:1.355):2.389)+ctx.pitch()*r),z);
    const ext=close?Math.max(2.26,2.21/camera.aspect):Math.max(4.03,(portrait?5.95:8.23)/camera.aspect);
    camera.fov=Math.min(103,Math.atan(ext/r)*360/Math.PI);
    camera.lookAt(u,close?1.32:2.015,v);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    hero.rotation.y=Math.atan2(x-hx,z-hz);hero.userData.portraitPose(close?1:0,-1);
    return true
  };
  space.photoClosed=()=>{
    view.remove();punch?.remove();space.lens=null;space.photoClosed=null;
    ctx.setLook(...before);hero.position.copy(ctx.pos);hero.rotation.y=rotation;remember()
  }
}
