import * as T from 'three';
import {diary,el,btn,save,addPrint} from '../journey.js';
import {glassShops,glassParts,glassTitle,assembled,fitPart} from './glasswalk.js';
import {miniature,clearGlobe} from './glassmodel.js';
import {rng} from './waterfront.js';

function sky(night,aspect){
  const c=document.createElement('canvas');c.height=768;c.width=Math.round(768*aspect);
  const g=c.getContext('2d'),rand=rng(918);
  const bg=g.createLinearGradient(0,0,0,768);
  (night?['#121633','#3e386e','#944c78','#241934']:['#301f48','#985373','#fa966f','#40233e']).forEach((v,i)=>bg.addColorStop([0,.38,.692,1][i],v));
  g.fillStyle=bg;g.fillRect(0,0,c.width,768);
  for(let i=0;i<210;i++){
    const x=rand(0,c.width),y=rand(0,768),r=rand(.6,2.1);
    g.fillStyle='rgba(255,239,188,'+rand(.14,.91)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill();
    if(i%11===0){g.fillRect(x-.51,y-6,1.02,12);g.fillRect(x-5,y-.51,10,1.02)}
  }
  for(let j=0;j<58;j++){
    const x=rand(0,c.width),y=rand(420,768),r=rand(6,35);
    const light=g.createRadialGradient(x,y,1,x,y,r);
    light.addColorStop(0,'#ffc26667');light.addColorStop(1,'#ffb97000');
    g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}

// Reuse the game's renderer. No new contexts or animation loops when
// switching parts. The stage uses the portion of the screen left by the UI.
function showcase(renderer,stage){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,32);
  camera.position.set(0,1.78,10);camera.lookAt(0,.015,0);
  const sun=new T.DirectionalLight(0xffebcd,2.43);sun.position.set(-3,5,4);
  const edge=new T.DirectionalLight(0xff9c74,1.58);edge.position.set(4,3,-2);
  scene.add(sun,edge,new T.HemisphereLight(0xfff4fa,0xffccd7,1.764));
  let night,aspect,paused=false,model,t=0,angle=-.113,phase=.53,burst=0,drag,swirl=0,rect;
  const resize=new ResizeObserver(()=>{rect=null});resize.observe(stage);
  function shake(){burst=1;swirl=.28}
  stage.onpointerdown=e=>{
    if(drag)return;
    stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,origin:angle}
  };
  stage.onpointermove=e=>{if(e.pointerId===drag?.id)angle=drag.origin+(e.clientX-drag.x)*.013};
  stage.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    if(Math.abs(e.clientX-drag.x)<7)shake();drag=null
  };
  stage.onlostpointercapture=stage.onpointercancel=()=>{drag=null};
  stage.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle+=e.key==='ArrowLeft'?-.27:.27}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();shake()}
  };
  function project(w,h,x,y,size){
    const ratio=Math.max(.4,Math.min(2.5,w/h));
    if(aspect!==ratio){
      scene.background?.dispose();scene.background=sky(night,ratio);aspect=ratio
    }
    const px=size/4.437;
    camera.left=-x/px;camera.right=(w-x)/px;camera.top=y/px;camera.bottom=(y-h)/px;camera.updateProjectionMatrix()
  }
  function frame(dt){
    const speed=1+burst*5;
    burst*=Math.exp(-2.36*dt);swirl=Math.max(0,swirl-dt);
    t+=dt*speed;if(!paused)phase+=dt*(.52+.83*burst);
    model.rotation.set(0,angle,Math.sin(swirl*34)*swirl*.447,'ZXY');
    model.userData.advance(t,phase,burst);
    const r=rect??=stage.getBoundingClientRect();
    project(innerWidth,innerHeight,r.x+r.width/2,r.y+r.height/2,Math.max(1,Math.min(r.width,r.height)));
    renderer.render(scene,camera)
  }
  function print(){
    const n=1080,rt=new T.WebGLRenderTarget(n,n,{colorSpace:T.SRGBColorSpace,samples:2});
    const pixels=new Uint8Array(n*n*4),old=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(rt);project(n,n,540,535,1048);
      renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,n,n,pixels)
    }finally{renderer.setRenderTarget(old);rt.dispose()}
    const c=document.createElement('canvas');c.width=n;c.height=n+142;
    const g=c.getContext('2d'),img=g.createImageData(n,n);
    for(let i=0;i<n;i++)img.data.set(pixels.subarray((n-1-i)*n*4,(n-i)*n*4),i*n*4);
    g.putImageData(img,0,0);g.fillStyle='#fff1d4';g.fillRect(0,n,n,142);
    g.fillStyle='#492a43';g.textAlign='center';g.font='bold 44px serif';g.fillText(glassTitle,n/2,n+62);
    g.font='25px sans-serif';g.fillText('신당   ·   상왕십리   ·   왕십리광장',n/2,n+111);
    return c.toDataURL('image/jpeg',.966)
  }
  function change(parts){
    if(model)clearGlobe(model);
    if(night!==parts[1]){night=parts[1];aspect=null}
    scene.add(model=miniature(parts));phase=.53;angle=-.113;burst=0;swirl=0
  }
  return {change,shake,frame,print,get paused(){return paused},toggle(){paused=!paused},dispose(){resize.disconnect();clearGlobe(model);scene.background?.dispose();scene.clear()}}
}

export function glassStudio(ctx,space,stall,pose,back){
  const shop=stall?.glass,parts=glassParts(diary),i=shop?.index;
  const panel=ctx.modal(shop?.title||glassTitle,'globeStudio',shop?shop.who+'  ·  공방 0'+(i+1):'나의 스노볼');
  const stage=el('div','','globeStage'),tools=el('div','','globeTools'),label=el('p'),hint=el('small');
  panel.append(stage,tools);stage.tabIndex=0;stage.role='group';stage.setAttribute('aria-label','스노볼 돌리기 · 좌우로 드래그하거나 방향키를 누르세요');
  const view=showcase(ctx.renderer,stage);
  ctx.state.diorama=view;
  function row(){const r=el('div','','row');tools.append(r);return r}
  function actions(){
    tools.replaceChildren(label,hint);
    const count=assembled(parts),done=count===6;
    const next=glassShops.find(q=>parts[q.index]===null&&q.title===space?.chosenStop()?.pin.title)||glassShops.find(q=>parts[q.index]===null);
    label.textContent=done?'나만의 눈꽃열차를 완성했어요!':count+' / 6  ·  다음 공방은 '+next.title+'이에요.';
    hint.textContent=done?'좌우로 돌려서 기차가 지날 때 사진을 남겨요.':'아직 고르지 않은 장식은 예시로 보여요.';
    const top=row();
    btn('흔들기',view.shake,top);
    if(!shop){
      const name=()=>view.paused?'기차 출발':'기차 멈추기';
      btn(name(),e=>{view.toggle();e.currentTarget.textContent=name()},top)
    }
    if(done)btn('앨범에 담기',async e=>{
      const b=e.currentTarget;b.disabled=true;
      try{
        await addPrint({id:Date.now(),src:view.print(),place:glassTitle+' · 나의 스노볼',label:parts.map((p,j)=>glassShops[j].options[p]).join(' · ')});
        b.textContent='저장 완료';hint.textContent='여행 앨범에 스노볼을 담았어요.'
      }catch{b.disabled=false;hint.textContent='저장할 수 없어요. 앨범의 여유 공간을 확인해 주세요.'}
    },top,'main');
    if(shop)btn('같이 사진 찍기',()=>pose(stall,shop.title+' · '+shop.who+' · '+shop.options[parts[i]],parts[i]),top);
    const lower=row();
    if(shop)btn('다시 고르기',choices,lower);
    else btn('공방 목록',list,lower);
    btn(back?'수첩으로':'산책 계속하기',back||ctx.close,lower,done?'':'main')
  }
  function list(){
    tools.replaceChildren();
    const box=el('div','','globeList');tools.append(box);
    glassShops.forEach(({title,options},j)=>box.append(el('span',title),el('strong',options[parts[j]]??'아직 방문 전')));
    btn('스노볼로 돌아가기',actions,tools)
  }
  function choices(){
    tools.replaceChildren(label,hint);
    let pick=parts[i]??0;
    label.textContent=shop.line;hint.textContent='스노볼 미리보기  ·  밀어서 돌리고 톡 눌러 흔들어요.';
    const options=row();
    function preview(){
      tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',String(n===pick)));
      const draft=parts.slice();draft[i]=pick;view.change(draft)
    }
    const tabs=shop.options.map((title,j)=>btn(title,()=>{pick=j;preview()},options));
    preview();
    btn('이 장식으로 정하기',()=>{
      if(!fitPart(diary,i,pick,save)){hint.textContent='저장 공간을 확인한 뒤 다시 시도해 주세요.';return}
      parts[i]=pick;actions();view.shake()
    },tools,'main')
  }
  if(shop)choices();else{view.change(parts);actions()}
}
