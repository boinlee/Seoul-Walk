// Four story panels on the uncovered gables between the ribbon shop and the
// pop-up book. Use the same building dimensions for the mural and the camera.
import {ahyeonRows} from './ahyeon-data.js';
export const threadStamp='이대에서 북아현까지 · 고양이의 실타래 엽서';
export const threadWalk=[
  [2540,1,[4053.095,3465.281],'옷장길의 실타래','리본을 물고 나온 아기 고양이'],
  [2746,1,[4265.44,3459.82],'담장 위의 나비','바람에 날린 리본을 따라'],
  [2969,-1,[4431.52,3336.36],'지붕 위의 초승달','달빛을 타고 언덕 너머로'],
  [3278,-1,[4684.44,3168.38],'북아현의 선물','둘이서 나눠 맨 꽃리본']
].map(([metres,side,spot,name,view],i)=>{
  const [x,z,a,w,d]=ahyeonRows.find(r=>r[5]===metres&&Math.sign(r[2])===-side);
  const turn=a/10000,angle=turn+side*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const target=[x/10+s*(w/20+.22)-Math.sin(turn)*d/20,z/10+c*(w/20+.22)-Math.cos(turn)*d/20];
  return {name,spot,target,view,angle,c,s,width:d/10-.564,metres,side,part:i,
    button:'실타래 벽화 '+(i+1)+'편 찍기',short:'실타래 '+(i+1)+'/4',radius:i?6.25:3.3}
});
export const threadStops=threadWalk.map(e=>e.name);
export const guidedThread=id=>id==='threadwalk'||id==='threadwalkback';
export const threadCount=diary=>threadWalk.filter(e=>diary.landmarkPhotos.includes(e.name)).length;

export function threadPortrait(ctx,space,e,remember){
  const {target:[x,z],angle,c,s}=e;
  const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
  ctx.photo(true);ctx.setLook(angle,0);
  space.lens=camera=>{
    const orbit=Math.max(-.32,Math.min(.32,ctx.yaw()-angle)),r=5.12;
    // The route stays on the road. Only the displayed walker poses by the frame.
    const offset=camera.aspect<.8?1.242:1.417;
    hero.position.set(x-c*offset+s*.665,0,z+s*offset+c*.665);
    hero.visible=!ctx.state.hide;hero.rotation.y=angle+orbit;hero.userData.portraitPose(e.part,-1);
    camera.position.set(x+Math.sin(angle+orbit)*r,Math.max(.63,1.436+ctx.pitch()*r),z+Math.cos(angle+orbit)*r);
    const span=Math.max(2.241,2.35/camera.aspect);
    camera.fov=Math.min(105,Math.atan(span/r)*360/Math.PI);
    camera.lookAt(x,1.748,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return true
  };
  space.photoClosed=()=>{
    hero.position.copy(ctx.pos);hero.rotation.y=rotation;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
