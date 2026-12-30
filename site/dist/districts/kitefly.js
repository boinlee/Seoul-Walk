import * as T from 'three';
import {makeKit} from './kit.js';
import {shield} from './kitepaper.js';
import {kiteHouse,paperColors,launchPad} from './kitepath.js';
import {diary,save,collect,el,btn,$} from '../journey.js';
const {PI,sin,cos}=Math;
const award='성수 연 공방 · 하늘 높이 방패연 도장';

export function chooseKite(ctx,space,remember){
  const panel=ctx.modal(kiteHouse.name,'lotus','한지 무늬를 고르고 얼레에서 실을 풀어 보세요. 끝까지 풀면 산책 수첩에 도장이 남아요.');
  const row=el('div','','row');panel.append(row);
  for(const [i,[name,color]] of paperColors.entries()){
    const b=btn(name,()=>{
      diary.kitePaper=i;save();ctx.close();fly(ctx,space,remember,i)
    },row,'mini');
    b.style.borderBottom='5px solid #'+color.toString(16).padStart(6,'0');
    b.classList.toggle('selected',i===diary.kitePaper)
  }
}

function fly(ctx,space,remember,index){
  const hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rotation=hero.rotation.clone();
  const body=new T.Group(),kite=makeKit(body),grip=new T.Group(),reel=makeKit(grip);
  const [name,accent]=paperColors[index],heading=.641,origin=new T.Vector3(launchPad[0],0,launchPad[1]);
  const forward=new T.Vector3(-sin(heading),0,-cos(heading)),right=new T.Vector3(cos(heading),0,-sin(heading));
  shield(kite,0,0,0,0,0,0,1.197,index);kite.finish();space.scene.add(body);
  // The torso is modelled in centimetres. The reel is in the same local
  // coordinates as the grip used by the umbrella, including hand sway.
  for(const s of [-1,1]){
    reel.rod([s*6,-7,0],[s*6,7,0],1.53,0xb46725);
    reel.rod([-6.6,s*6,0],[6.6,s*6,0],1.51,0xf5ab57)
  }
  reel.rod([-9,0,0],[9,0,0],2.34,0x612f25);
  reel.rod([-4.66,0,0],[4.66,0,0],4.785,0xffdc96);
  reel.rod([-1.2,0,0],[1.2,0,0],4.99,accent,true);
  reel.finish();
  const samples=27,geo=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(samples*3),3);
  geo.setAttribute('position',a);const line=new T.Line(geo,new T.LineBasicMaterial({color:0xfff2b8}));
  line.frustumCulled=false;space.scene.add(line);
  const bar=el('div','','glass kiteReel'),length=el('output'),range=el('input'),button=el('button','실 풀기');
  range.type='range';range.min='0';range.max='100';range.step='1';range.value='23';
  range.setAttribute('aria-label','연실 길이');bar.append(button,length,range);
  ctx.photo(true);ctx.setLook(heading,0);$('photo').append(bar);
  let last=ctx.now(),f=.23,velocity=0,metres=0;
  const hand=new T.Vector3(),end=new T.Vector3(),focus=new T.Vector3(),offset=new T.Vector3();
  const updateLabel=()=>button.textContent=Number(range.value)>88?'실 감기':'실 풀기';
  range.oninput=updateLabel;
  button.onclick=()=>{range.value=Number(range.value)>88?'0':'100';updateLabel()};
  space.kiteCaption=()=>name+' 방패연 · 연실 '+metres+' m';
  space.lens=camera=>{
    const t=ctx.now(),dt=Math.min(.08,t-last);last=t;
    // A damped reel can change direction while the line is still running.
    const goal=Number(range.value)/100;
    velocity+=(goal-f)*dt*9;velocity*=Math.exp(-5.5*dt);
    f=T.MathUtils.clamp(f+dt*velocity,0,1);
    const hidden=ctx.state.hide,tall=camera.aspect<.88;
    hero.visible=!hidden;hero.position.copy(origin);
    hero.rotation.y=heading+PI-.439;
    hero.userData.kiteGrip(grip,f);grip.rotation.x=f*19;
    grip.getWorldPosition(hand);
    const sway=sin(t*1.241)*.58+sin(t*.717)*.317;
    const lift=4.619+7.41*f+.29*sin(1.72*t)+.115*sin(3.08*t);
    body.position.copy(origin).addScaledVector(forward,4.13+4.49*f)
      .addScaledVector(right,(tall?1.3:2.62)+sway*(tall?.61:1.29));
    body.position.y=lift;body.rotation.set(-.24+.122*sin(t*1.78),heading-.193+.12*cos(t),.079+sway*.266,'YXZ');
    end.set(0,0,-.188).applyQuaternion(body.quaternion).add(body.position);
    line.visible=!hidden;
    for(let j=0;j<samples;j++){
      const u=j/(samples-1),bend=u*(1-u);
      offset.lerpVectors(hand,end,u).addScaledVector(right,bend*(.33*sin(3.74*t-u*5.66)+sway*.8));
      offset.y-=bend*(1.81+1.02*f+Math.abs(velocity));
      a.setXYZ(j,offset.x,offset.y,offset.z)
    }
    a.needsUpdate=true;
    const n=Math.round(hand.distanceTo(end)+.08);
    if(n!==metres){metres=n;length.textContent=n+' m'}
    if(f>.975&&!diary.collection.includes(award)){
      collect(award);ctx.toast('하늘 높이 방패연 도장을 찍었어요.',1800)
    }
    // The view follows the elevation of the paper. Orbit around the
    // launch pad without moving the saved position into the traffic lane.
    const yaw=ctx.yaw(),r=5.62,eye=1.283;
    camera.position.copy(origin).addScaledVector(right,tall?.215:.788);
    camera.position.x+=r*sin(yaw);camera.position.z+=r*cos(yaw);camera.position.y=eye;
    const top=Math.atan2(lift+1.8-eye,r+4.13+4.49*f),bottom=-Math.atan2(eye,r);
    const angle=(top+bottom)*.5;
    focus.copy(origin).addScaledVector(right,tall?.391:1.12);
    focus.y=eye+r*Math.tan(angle)-ctx.pitch()*r;
    camera.fov=Math.min(107,(top-bottom)*(tall?1.49:1.31)*180/PI);
    camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    bar.remove();kite.dispose();reel.dispose();line.removeFromParent();geo.dispose();line.material.dispose();
    hero.rotation.copy(rotation);hero.position.copy(ctx.pos);ctx.setLook(...before);
    space.kiteCaption=null;space.lens=null;space.photoClosed=null;remember()
  }
}
