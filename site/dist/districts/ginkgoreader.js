import * as T from 'three';
import {poems,poemIndex,poemCard,ginkgo} from './ginkgo.js';
import {diary,el,btn,save} from '../journey.js';

export function mountedPoem(k,p){
  const canvas=document.createElement('canvas'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(3.49,1.745),new T.MeshBasicMaterial({map}));
  mesh.position.set(...p.point(0,1.916,.464));mesh.rotation.y=ginkgo.angle;k.group.add(mesh);
  let last;
  const refresh=()=>{
    const i=poemIndex(diary.ginkgo);
    if(last===i)return;
    poemCard(canvas,i);map.needsUpdate=true;last=i
  };
  refresh();k.tick(refresh)
}
export function choosePoem(ctx,space,remember){
  const b=ctx.modal(ginkgo.name,'folio','책 한 권을 골라 보세요. 마음에 든 시는 수첩에 간직할 수 있어요.');
  const panel=el('div','','folioDesk'),canvas=el('canvas'),row=el('div','','folioTones');
  b.append(panel);panel.append(canvas,row);
  let index=poemIndex(diary.ginkgo);
  function show(i){
    index=i;poemCard(canvas,i);
    for(const [j,button] of [...row.children].entries())button.setAttribute('aria-pressed',String(i===j))
  }
  poems.forEach(([name,,,dye],i)=>btn(name,()=>show(i),row,'mini').style.setProperty('--dye',dye));
  show(index);
  btn('수첩에 담고 사진 찍기',()=>{
    const old=diary.ginkgo;diary.ginkgo=index;
    if(!save()){diary.ginkgo=old;ctx.toast('수첩에 저장할 공간이 부족해요.');return}
    ctx.close();portrait(ctx,space,remember)
  },panel,'main')
}
function portrait(ctx,space,remember){
  const hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rot=hero.rotation.y;
  const {angle,target:[x,z],at}=ginkgo,[u,v]=at(-1.827,1.88);
  const fill=new T.PointLight(0xffdeab,3.62,5.6,1.46);
  const [a,b]=at(-.88,3.7);fill.position.set(a,2.67,b);space.scene.add(fill);
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=cam=>{
    const delta=ctx.yaw()-angle;
    const yaw=angle+Math.max(-.21,Math.min(.21,Math.atan2(Math.sin(delta),Math.cos(delta))));
    const r=8.93,half=Math.max(3.17,3.58/cam.aspect);
    hero.visible=!ctx.state.hide;hero.rotation.y=yaw;hero.userData.portraitPose(1,1);hero.position.set(u,0,v);
    cam.position.set(x+r*Math.sin(yaw),Math.max(.82,2.26+r*ctx.pitch()),z+r*Math.cos(yaw));
    cam.fov=Math.min(108,Math.atan(half/r)*360/Math.PI);
    cam.lookAt(x,2.01,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    fill.removeFromParent();hero.position.copy(ctx.pos);hero.rotation.y=rot;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
