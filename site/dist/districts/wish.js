// One moving lotus, regardless of how many messages are in the journal.
// The text is local to the diary. No messages are placed on the shared map.
import * as T from 'three';
import {paintedModel} from './waterfront.js';
import {diary,save,el,btn} from '../journey.js';
import {launch} from './views.js';

const tones=[['살구빛',0xff9978],['달빛',0xffdf86],['옥빛',0x78e7cf]];
const target=[7546.3,2395.46];
function lotus(){
  const flower=paintedModel(({add,tube,ring,oval})=>{
    // Pinch and turn the edge of each silk petal, then layer three whorls.
    for(let layer=0;layer<3;layer++){
      const count=12-2*layer;
      for(let j=0;j<count;j++){
        const a=(j+.5*layer)*Math.PI*2/count;
        const g=new T.SphereGeometry(1,10,10);
        const p=g.attributes.position;
        for(let i=0;i<p.count;i++){
          const v=(p.getY(i)+1)/2,b=p.getX(i);
          const w=(.38-layer*.047)*(1-v*.59);
          const y=.019+v*(.52+.22*layer)+.28*v*v+.108*b*b;
          const r=.161+v*(1.19-.38*layer)+.104*p.getZ(i)+.27*Math.sin(v*Math.PI);
          p.setXYZ(i,b*w,y,r)
        }
        g.computeVertexNormals();g.rotateY(a);
        add(g,[0xffadc9,0xffefe0,0xffffff][layer],0,0,0,true)
      }
    }
    tube([0,-.08,0],[0,.093,0],.682,0x27695e,false,.847,18);
    ring(0,.084,0,.839,.032,0xc39551,false,Math.PI/2);
    oval(0,.92,0,.342,.693,.342,0xfff3ce,true);
    for(const y of [.58,1.32])ring(0,y,0,.294,.028,0xd5974a,false,Math.PI/2)
  });
  flower.name='청계천 소원등';
  return flower
}
export function wishLight(ctx,space,pause){
  const {pos}=ctx;
  let flower,born=-100,shade=-1;
  const latest=()=>diary.wishes?.[0];
  const near=()=>Math.hypot(pos.x-launch[0],pos.z-launch[1])<7.4;
  function show(){
    ctx.close();
    ctx.setLook(Math.atan2(pos.x-target[0],pos.z-target[1]),.131);
    ctx.hero().rotation.y=ctx.yaw()+Math.PI;
    ctx.photo(true)
  }
  function compose(){
    pause();
    const panel=ctx.modal('청계천 소원등','wish','한 줄에 마음을 담아 보세요. 이 브라우저의 수첩에만 남아요.');
    const input=el('input');input.type='text';input.maxLength=64;
    input.placeholder='오늘의 소원';input.setAttribute('aria-label',input.placeholder);
    const row=el('div','','row lanterns');panel.append(input,row);
    let picked=0;
    const choices=tones.map(([name,col],i)=>{
      const item=btn(name,()=>{
        picked=i;choices.forEach((q,j)=>q.setAttribute('aria-pressed',String(i===j)))
      },row);
      item.setAttribute('aria-pressed',String(i===0));
      item.style.setProperty('--paper','#'+col.toString(16));return item
    });
    const launchBtn=btn('물에 띄우기',()=>{
      const body=input.value.trim();
      if(!body){input.focus();return}
      const record={body,color:picked,date:new Date().toLocaleDateString('ko-KR')};
      (diary.wishes??=[]).unshift(record);
      if(!save()){
        diary.wishes.shift();ctx.toast('저장 공간을 확인해 주세요.');return
      }
      born=ctx.now();show()
    },panel,'main');
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();launchBtn.click()}
    };
    if(latest())btn('내 소원등 다시 보기',show,panel)
  }
  function update(t){
    const d=Math.hypot(pos.x-target[0],pos.z-target[1]),note=latest();
    if(!note||d>89){
      if(flower)flower.visible=false;
      space.ripple.value.z=0;return
    }
    if(!flower){flower=lotus();space.scene.add(flower)}
    flower.visible=true;
    if(shade!==note.color){
      shade=note.color;
      const col=tones[shade]?.[1]??tones[0][1];
      for(const m of flower.children)if(m.material.isMeshBasicMaterial)m.material.color.setHex(col);
      space.rippleTint.value.setHex(col)
    }
    const elapsed=t-born,s=1-T.MathUtils.smoothstep(elapsed,0,4.65);
    const x=target[0]-1.76*s+.284*Math.sin(elapsed*.416);
    const z=target[1]+1.56*s+.13*Math.sin(elapsed*.718);
    flower.position.set(x,-.054+.034*Math.sin(elapsed*2.35),z);
    flower.rotation.set(Math.sin(elapsed*1.37)*.021,.23*t,.026*Math.cos(elapsed*1.42));
    flower.scale.setScalar(1.154-.59*s);
    space.ripple.value.set(x,z,1,elapsed)
  }
  function dispose(){
    flower?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    flower?.removeFromParent()
  }
  return {near,compose,update,dispose,caption:()=>near()&&latest()?'청계천 · '+tones[latest().color][0]+' 소원등':''}
}
