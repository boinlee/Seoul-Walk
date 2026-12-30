import * as T from 'three';
import {diary,save,collect,el,btn} from '../journey.js';
import {tinyTrain,tickets,ticketNumber,trainStamp} from './littleline.js';
const title=i=>tinyTrain.name+' · '+tickets[i][0];
export function littleCaption(posed){
  const i=ticketNumber(diary.tinyRail);
  if(!posed)return tinyTrain.name+' · '+tinyTrain.view;
  collect(title(i));
  if(tickets.every((_,j)=>diary.collection.includes(title(j))))collect(trainStamp);
  return title(i)
}
export function littleTrip(ctx,space,remember){
  const panel=ctx.modal(tinyTrain.name,'dialog','어디로 보낼까요?');
  panel.append(el('p','작은 기차의 행선지를 골라 보세요. 사진을 찍으면 그 역의 승차권이 산책 수첩에 남아요.'));
  const row=el('div','','row');panel.append(row);
  let selected=ticketNumber(diary.tinyRail);
  const buttons=tickets.map(([place],i)=>btn(place,()=>{selected=i;show()},row,'mini'));
  const status=el('small');panel.append(status);
  function show(){
    buttons.forEach((b,i)=>{b.classList.toggle('main',selected===i);b.setAttribute('aria-pressed',String(selected===i))});
    const n=tickets.filter((_,i)=>diary.collection.includes(title(i))).length;
    status.textContent=tickets[selected][1]+'  ·  승차권 '+n+' / 3'+(diary.collection.includes(title(selected))?'  ·  이미 찍은 기차예요':'')
  }
  show();
  btn('기차와 사진 찍기',()=>{
    const prev=diary.tinyRail;diary.tinyRail=selected;
    if(!save()){diary.tinyRail=prev;status.textContent='브라우저에 저장할 공간이 부족해요.';return}
    ctx.close();pose(ctx,space,remember)
  },panel,'main')
}
// Only the visible model moves. Exiting the lens returns the original pose,
// camera heading and saved guide position, even after an orientation change.
function pose(ctx,space,remember){
  const {at,angle}=tinyTrain,hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.y;
  const key=new T.PointLight(0xffd9ac,7.632,6.8,1.51);
  const [kx,kz]=at(-1.638,4.028);key.position.set(kx,2.83,kz);space.scene.add(key);
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=camera=>{
    const yaw=Math.max(-.4,Math.min(.4,ctx.yaw()-angle)),r=7.48;
    const [hx,hz]=at(-1.855,2.056),[x,z]=at(r*Math.sin(yaw),r*Math.cos(yaw));
    hero.position.set(hx,0,hz);hero.rotation.y=angle+yaw+.112;hero.visible=!ctx.state.hide;
    hero.userData.portraitPose(1,1);
    camera.position.set(x,Math.max(.56,2.272+r*ctx.pitch()),z);
    camera.fov=Math.min(112,Math.atan(Math.max(4.028,4.412/camera.aspect)/r)*360/Math.PI);
    camera.lookAt(tinyTrain.target[0],2.484,tinyTrain.target[1]);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    key.removeFromParent();key.dispose();
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
