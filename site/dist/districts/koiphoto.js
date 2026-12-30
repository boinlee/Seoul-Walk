import * as T from 'three';
import {diary,save,collect,el,btn} from '../journey.js';
import {angle,koiLens,riverPoint,hues,hueIndex,lanterns,doubleStamp} from './wonhyo.js';
export function koiCaption(view,posed){
  if(!posed)return view.name+' · '+view.view;
  const label=view.name+' · '+hues[hueIndex(diary.bridgeInk,view.i)][0]+' 등불';
  collect(label);
  if(lanterns.every(v=>hues.some(([s])=>diary.collection.includes(v.name+' · '+s+' 등불'))))collect(doubleStamp);
  return label
}
export function lightKoi(ctx,space,remember,view){
  const panel=ctx.modal(view.name,'dialog','강 위에 띄울 등불을 골라 보세요.');
  const row=el('div','','row');panel.append(row);
  let current=hueIndex(diary.bridgeInk,view.i);
  const choices=hues.map(([s,a],i)=>{
    const b=btn(s,()=>{current=i;refresh()},row,'mini');
    b.style.borderBottom='4px solid #'+a.toString(16);return b
  });
  const note=el('p');panel.append(note);
  function refresh(){
    choices.forEach((b,i)=>{b.classList.toggle('main',i===current);b.setAttribute('aria-pressed',String(i===current))});
    const other=lanterns[1-view.i];
    note.textContent=diary.collection.includes(doubleStamp)?'두 마리의 비단잉어 도장을 모았어요.':
      '다리 양쪽의 잉어와 사진을 남기면 도장을 받아요. '+other.name+'는 '+(view.i?'용산':'여의도')+' 쪽에 있어요.'
  }
  refresh();
  btn('잉어와 사진 찍기',()=>{
    const before=diary.bridgeInk;
    const colors=lanterns.map(v=>hueIndex(before,v.i));colors[view.i]=current;
    diary.bridgeInk=colors;
    if(!save()){diary.bridgeInk=before;note.textContent='저장 공간이 부족해요.';return}
    ctx.close();
    const hero=ctx.hero(),yaw=ctx.yaw(),pitch=ctx.pitch(),rotation=hero.rotation.y;
    const key=new T.PointLight(0xffc787,7.8,6,1.4);
    const [a,b]=riverPoint(view.d+.23,-1.96);key.position.set(a,2.83,b);space.scene.add(key);
    const facing=angle+Math.PI;
    ctx.photo(true);ctx.setLook(facing,0);koiLens.active=true;
    space.lens=camera=>{
      const pan=Math.max(-.39,Math.min(.39,ctx.yaw()-facing));
      const [x,z]=riverPoint(view.d-4.35*Math.sin(pan),-4.35*Math.cos(pan));
      const [hx,hz]=riverPoint(view.d+1.07,.137);
      hero.position.set(hx,0,hz);hero.rotation.y=facing+pan;hero.visible=!ctx.state.hide;
      hero.userData.portraitPose(1,-1);
      camera.fov=Math.min(110,Math.atan(Math.max(.537,.543/camera.aspect))*360/Math.PI);
      camera.position.set(x,Math.max(.45,2.096+ctx.pitch()*5.25),z);
      camera.lookAt(view.spot[0],1.93,view.spot[1]);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
    };
    space.photoClosed=()=>{
      koiLens.active=false;key.removeFromParent();key.dispose();ctx.setLook(yaw,pitch);hero.rotation.y=rotation;hero.position.copy(ctx.pos);
      space.lens=null;space.photoClosed=null;remember()
    }
  },panel,'main')
}
