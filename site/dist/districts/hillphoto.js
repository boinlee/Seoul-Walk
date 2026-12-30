import {altitude} from './hillpath.js';

// Position the avatar in local exhibit coordinates. Keep pos, the route,
// tile ownership and the last saved street position on the pavement.
export function hillPortrait(ctx,space,e,remember){
  const {target:[x,z],angle,c,s}=e,ride=e.key==='catride';
  const hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const launch=ctx.now();
  ctx.photo(true);ctx.setLook(angle,0);space.perform(e.key,launch);
  let angleButton,closeUp=false;
  if(ride){
    angleButton=document.createElement('button');
    angleButton.className='glass gondolaView';angleButton.textContent='바구니 구도';
    angleButton.onclick=()=>{
      closeUp=!closeUp;
      angleButton.textContent=closeUp?'열기구 전체':'바구니 구도';
      ctx.setLook(angle,0)
    };
    document.getElementById('photo').append(angleButton)
  }
  space.lens=camera=>{
    const h=ride?altitude(ctx.now(),launch):0;
    hero.visible=!ctx.state.hide;
    hero.position.set(ride?x:x+s*5.472-c*4.591,ride?h+.15:0,ride?z:z+c*5.472+s*4.591);
    hero.rotation.y=angle;
    if(closeUp){
      const a=ctx.yaw(),r=5.11;
      camera.position.set(x+r*Math.sin(a),Math.max(h+.92,h+1.59+r*ctx.pitch()),z+r*Math.cos(a));
      camera.fov=camera.aspect<.8?68:37;
      camera.lookAt(x,h+1.143,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      return true
    }
    const a=ctx.yaw(),t=ctx.pitch(),r=ride?19:21;
    const half=ride?Math.max(8.18,5.85/camera.aspect):Math.max(6.99,10.15/camera.aspect);
    const y=h+(ride?6.005:4.246);
    camera.position.set(x+r*Math.sin(a),Math.max(.97+h,y+(ride?.921+h*.053:1.79)+t*r),z+r*Math.cos(a));
    camera.fov=Math.min(105,Math.atan(half/r)*360/Math.PI);
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return true
  };
  space.photoClosed=()=>{
    angleButton?.remove();space.perform(e.key,null);
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
