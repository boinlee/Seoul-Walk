import * as T from 'three';
import {bookScene,sewingScene,inscription,tones} from './pagewalk.js';
import {btn,el,textInput,diary,save} from '../journey.js';

// The print is stored as two small values. Use the same drawing for the
// card in the editor, the cloth in the street and the page inside the book.
export function design(e){return inscription(e,diary.streetPrints?.[e.key])}
export function printLine(canvas,scene,draft){
  const g=canvas.getContext('2d'),[label,bg,thread,paper,accent]=tones[draft.tone];
  const sewing=scene===sewingScene;
  g.save();g.scale(canvas.width/1000,canvas.height/300);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,a,b,c,r=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=r;g.stroke()};
  const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const star=(x,y,r,c)=>{
    g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();
    for(let i=0;i<8;i++){
      const u=Math.PI*i/4,a=i%2?r*.32:r;
      g.lineTo(a*Math.cos(u),a*Math.sin(u))
    }
    g.fill();g.restore()
  };
  rect(0,0,1000,300,bg);
  if(sewing){
    // Join misaligned offcuts with running stitches.
    const cuts=[0,120,277,352,523,600,806,890,1000];
    for(const j of [0,1])for(let i=0;i<cuts.length-1;i++){
      g.save();if(j){g.translate(1000,300);g.rotate(Math.PI)}
      const x=cuts[i],w=cuts[i+1]-x,u=Math.floor(.37*w),row=[thread,paper,accent,bg];
      rect(x,0,w,53,row[(i+j)%4]);rect(x,0,u,27,row[(i+j+1)%4]);
      g.setLineDash([8,5]);line(x+4,0,x+4,53,paper);
      line(x,48,x+w,48,bg);g.restore()
    }
    for(const x of [50,950])for(let i=0;i<4;i++){
      const a=i*Math.PI/2;circle(x+15*Math.cos(a),152+15*Math.sin(a),11,thread);circle(x,152,7,paper)
    }
  }else{
    const sky=g.createLinearGradient(0,0,0,300);
    sky.addColorStop(0,bg);sky.addColorStop(1,accent);rect(0,0,1000,300,sky);
    circle(90,71,37,paper);circle(105,56,33,bg);
    for(let i=0;i<57;i++){
      const h=16+i*37%53,x=i*18;
      rect(x,301-h,17,h,bg);
      for(let j=0;j<3;j++)if((j+i)%3)rect(x+4,308-h+j*13,4,6,thread)
    }
    for(let i=0;i<17;i++)star(38+i*57,24+29*(1+Math.sin(i*5.2)),i%3?5:12,thread)
  }
  g.strokeStyle=paper;g.lineWidth=3;g.strokeRect(9,9,982,282);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=thread;g.font='bold 27px sans-serif';
  g.fillText(label+'   /   '+(sewing?'행 당 동':'새 문 안 길'),500,85);
  g.fillStyle=paper;g.font='900 67px sans-serif';g.fillText(draft.text,500,164,838);
  line(363,222,478,222,thread);star(500,222,13,thread);line(522,222,637,222,thread);
  g.restore()
}
export function openPrint(ctx,space,e,remember){
  const book=e===bookScene,old=diary.streetPrints,draft=design(e);
  const b=ctx.modal(e.name,'folio',book?'책에 새긴 글은 이 기기에서 다시 펼쳐 볼 수 있어요.':'한 줄을 수놓으면 골목에 나만의 조각보가 걸려요.');
  const panel=el('div','','folioDesk'),preview=el('canvas');
  preview.width=1000;preview.height=300;preview.setAttribute('aria-label','문구 미리보기');
  b.append(panel);panel.append(preview);
  const input=textInput(panel,'남길 한 줄',old?.[e.key]?.text||'',16);
  input.rows=1;input.placeholder=e.caption;
  const row=el('div','','folioTones');panel.append(row);
  const current=()=>inscription(e,{text:input.value,tone:draft.tone});
  const draw=()=>{
    printLine(preview,e,current());
    for(const [i,a] of [...row.children].entries())a.setAttribute('aria-pressed',String(i===draft.tone))
  };
  tones.forEach(([name,c],i)=>{
    const a=btn(name,()=>{draft.tone=i;draw()},row,'mini');a.style.setProperty('--dye',c)
  });
  input.oninput=draw;draw();
  btn(book?'책에 새기고 사진 찍기':'수놓고 사진 찍기',()=>{
    diary.streetPrints={...old,[e.key]:current()};
    if(!save()){diary.streetPrints=old;ctx.toast('저장 공간이 부족해요.');return}
    ctx.close();portrait(ctx,space,e,remember)
  },panel,'main')
}
function portrait(ctx,space,e,remember){
  const book=e===bookScene,hero=ctx.hero(),before=[ctx.yaw(),ctx.pitch()],rot=hero.rotation.y;
  const [x,z]=e.target,[u,v]=e.at(book?-.48:-3.14,book?2.81:2.31);
  const light=new T.PointLight(0xffe6ca,book?5.1:3.3,5.46,1.66);
  light.position.set(u+1.81*e.s,2.371,v+1.81*e.c);space.scene.add(light);
  ctx.photo(true);ctx.setLook(e.angle,0);space.perform(e.key,ctx.now());
  space.lens=cam=>{
    const d=ctx.yaw()-e.angle,a=e.angle+Math.max(-.35,Math.min(.35,Math.atan2(Math.sin(d),Math.cos(d))));
    const r=book?13.4:10.26,tall=cam.aspect<.85;
    hero.visible=!ctx.state.hide;hero.rotation.y=a;hero.userData.portraitPose(book?1:3,1);hero.position.set(u,0,v);
    cam.position.set(x+r*Math.sin(a),Math.max(1.05,e.base+.46+r*ctx.pitch()),z+r*Math.cos(a));
    const half=Math.max(book?5.14:4.37,(book?8.92:7.34)/cam.aspect);
    cam.fov=Math.min(119,Math.atan(half/r)*360/Math.PI);
    cam.lookAt(x,e.base-(tall?.44:0),z);cam.updateProjectionMatrix();cam.updateMatrixWorld();return true
  };
  space.photoClosed=()=>{
    light.removeFromParent();hero.position.copy(ctx.pos);hero.rotation.y=rot;ctx.setLook(...before);
    space.lens=null;space.photoClosed=null;remember()
  }
}
