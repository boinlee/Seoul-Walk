import * as T from 'three';
import {btn,el} from './journey.js';

export function headset(ctx){
  const {renderer,scene,camera,pos,stick,resetControls,hero,yaw,rotate,modal,close,toast}=ctx;
  const rig=new T.Group();
  let active=false,latch=false;
  function end(){
    active=false;resetControls();camera.removeFromParent();rig.removeFromParent();
    renderer.xr.enabled=false;window.dispatchEvent(new Event('resize'));toast('화면 산책으로 돌아왔어요.')
  }
  async function start(){
    let session;
    try{
      session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
      renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');
      await renderer.xr.setSession(session);session.addEventListener('end',end,{once:true});
      close();ctx.leave();rig.add(camera);scene.add(rig);active=true;resetControls();
      session.addEventListener('select',()=>{if(active)ctx.xrStep()})
    }catch(e){if(session)await session.end().catch(()=>{});end();toast('헤드셋 연결과 VR 권한을 확인해 주세요.',4000)}
  }
  async function menu(){
    const b=modal('VR 산책','vr','WebXR · 야외 1인칭 산책');
    const p=el('p','이 브라우저에서 연결 가능한 헤드셋을 확인하고 있어요.');b.append(p);
    let supported=false;try{supported=await navigator.xr?.isSessionSupported('immersive-vr')}catch{}
    if(!p.isConnected)return;
    if(!supported){p.textContent='VR 기기의 WebXR 브라우저에서 HTTPS 플레이 주소를 열어 주세요. 이 브라우저에는 연결 가능한 VR 헤드셋이 없어요.';btn('산책 계속하기',close,b);return}
    p.textContent='왼쪽 스틱으로 이동하고 오른쪽 스틱으로 30도씩 회전해요. 트리거로 다음 동네로 이동할 수 있어요. 끝내려면 헤드셋의 세션 종료를 선택하세요.';
    btn('VR 시작',start,b,'main')
  }
  function poll(){
    if(!active)return;stick.set(0,0);
    for(const source of renderer.xr.getSession()?.inputSources??[]){
      const axes=source.gamepad?.axes;if(!axes||axes.length<2)continue;
      const x=axes[axes.length-2],z=axes[axes.length-1];
      if(source.handedness==='right'){
        if(!latch&&Math.abs(x)>.68){rotate(-Math.sign(x)*Math.PI/6);latch=true}
        if(Math.abs(x)<.26)latch=false
      }else stick.set(Math.abs(x)>.17?x:0,Math.abs(z)>.17?z:0)
    }
  }
  function update(){
    rig.position.copy(pos);rig.rotation.y=yaw();rig.updateMatrixWorld();
    camera.position.set(0,0,0);camera.quaternion.identity();camera.updateMatrixWorld();hero().visible=false
  }
  return {menu,poll,update,get active(){return active}}
}
