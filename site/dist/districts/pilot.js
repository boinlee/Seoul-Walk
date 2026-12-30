import {airfield,flight} from './airmail.js';
import {diary,save,el,$} from '../journey.js';

// Only the rendered avatar boards. Tile streaming, collisions and the save
// point stay on the footway by the station throughout the ride.
export function pilotPhoto(ctx,space,remember){
  const e=airfield,hero=ctx.hero(),rotation=hero.rotation.clone(),look=[ctx.yaw(),ctx.pitch()];
  const show={up:false,since:ctx.now(),f:0};
  const button=el('button','이륙하기','glass gondolaView');
  ctx.photo(true);ctx.setLook(e.angle-.441,.025);
  $('photo').append(button);space.perform(e.key,show);
  button.onclick=()=>{
    const now=ctx.now();
    show.f=flight(now,show).f;show.since=now;show.up=!show.up;
    button.textContent=show.up?'착륙하기':'이륙하기'
  };
  space.lens=camera=>{
    const {u,h,roll,pitch,f}=flight(ctx.now(),show);
    space.flightHeight=h;
    if(f===1&&diary.mailbag&&!diary.mailbag.air){
      diary.mailbag.air=true;save();
      ctx.toast('뚝섬 상공에서 날개 소인을 찍었어요.')
    }
    // Apply the plane's YXZ rotation to the seat before positioning the pilot.
    const dx=-.925*Math.cos(pitch)-2.316*Math.sin(pitch);
    const dy=2.316*Math.cos(pitch)-.925*Math.sin(pitch);
    const [a,b]=e.at(u+dx,dy*Math.sin(roll));
    hero.visible=!ctx.state.hide;
    hero.position.set(a,h+dy*Math.cos(roll),b);
    hero.rotation.set(roll,e.angle,pitch,'YXZ');hero.rotateY(Math.PI/2);
    const yaw=ctx.yaw()+.116*f,r=13.2,half=Math.max(4.788,6.31/camera.aspect);
    const [x,z]=e.at(u,0),y=h+2.701;
    camera.position.set(x+r*Math.sin(yaw),Math.max(.72+h,y+2.34+ctx.pitch()*r+f*1.35),z+r*Math.cos(yaw));
    camera.fov=Math.min(109,Math.atan(half/r)*360/Math.PI);
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return true
  };
  space.photoClosed=()=>{
    space.flightHeight=0;button.remove();space.perform(e.key,null);hero.rotation.copy(rotation);
    hero.position.copy(ctx.pos);ctx.setLook(...look);
    space.lens=null;space.photoClosed=null;remember()
  }
}
