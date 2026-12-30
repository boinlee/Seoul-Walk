// Two walkable studios. The same lathed object travels from the wheel
// to the outdoor exhibition and the tea tray, including its hand-set curve.
import * as T from 'three';
import {makeKit} from './kit.js';
import {face,ink,wood,brass,cream,planter,strand} from './streets.js';
import {room} from './culture.js';
import {hits} from './city.js';
import {pottery} from './porcelain.js';
import {glazes,patterns,forms,clay,pots,potId} from './ceramics.js';
import {el,btn,collect,$} from '../journey.js';

const navy=0x163553,red=0x962e43,walnut=0x592d2b,jade=0x458579,pink=0xff949e;
const colors=[0xfde7b5,0x75c9bb,0xe88276,0x456087,0xe4ae44];
const teaList=[['매화차',0xffb0bd,0xf29e59],['국화차',0xffce40,0xf19924],['목련차',0xfff7d6,0xbcd67b]];
function shelf(p,x,z,width,tea){
  const n=Math.floor(width/.79);
  p.box(x,2.71,z,width,5.415,.19,walnut);
  for(let i=0;i<n;i++){
    const u=x+width*((i+.5)/n-.5);
    p.box(u-width/(2*n),2.715,z+.173,.055,5.418,.514,wood);
    for(let j=0;j<6;j++){
      const y=.371+j*.812,h=.42+.06*Math.sin(i*63+j*15),c=colors[(i+j*13)%5];
      if(i===0){
        p.box(x,y,z+.235,width,.093,.63,wood);
        p.box(x,y+.047,z+.48,width-.037,.036,.04,0xffc283,0,0,0,true)
      }
      if(j===0&&i%3===0)continue;
      if((i+j)%3===0){
        p.cyl(u,y+.188,z+.278,.132,.263,c,.288);
        p.cyl(u,y+.335,z+.278,.298,.061,cream);
        p.cyl(u,y+.374,z+.278,.279,.034,brass)
      }else if(tea){
        p.cyl(u,y+.318,z+.287,.217,.53,c);
        p.cyl(u,y+.588,z+.287,.224,.051,brass);
        p.box(u,y+.323,z+.502,.14,.31,.03,cream);
        p.ball(u,y+.328,z+.529,.051,.051,.024,red)
      }else{
        p.cyl(u,y+.114,z+.284,.135,.119,c,.203);
        p.ball(u,y+.323,z+.284,.249,.243,.249,c);
        p.cyl(u,y+.561,z+.284,.11,h-.193,c,.078);
        p.cyl(u,y+.454+h*.5,z+.284,.106,.036,brass)
      }
    }
  }
  p.wall(x,z+.238,width,.695,5.4)
}
function furnishings(k,tea,sign){
  room(k,false);
  const p=face(k,0,0),c=tea?red:navy;
  p.box(0,3.07,-6.53,8.28,6.062,.144,c);
  p.rod([0,3.189,-6.402],[0,3.189,-6.3],2.31,brass);
  p.rod([0,3.189,-6.299],[0,3.189,-6.21],2.225,0xffdf95,true);
  for(let j=-11;j<=11;j++){
    const x=.322*j,y=1.729+.469*Math.sin(j*.65)+.21*Math.cos(j*1.49);
    p.box(x,y*.5,-6.009,.365,y,.072,j%2?0x507c7d:0x456d70);
    p.ball(x,y,-6.005,.28,.29,.05,0x629588)
  }
  for(const s of [-1,1]){
    const x=s*3.22;
    p.cyl(x,2.816,-5.86,.124,5.63,walnut);
    for(let j=0;j<11;j++){
      const u=x-s*(.32+1.705*Math.abs(Math.cos(7*j))),h=1.832+j*.281;
      p.rod([x,h-.616,-5.88],[u,h,-5.847],.027,wood);
      for(let m=0;m<5;m++)p.ball(u+Math.sin(m*1.257)*.133,h+Math.cos(m*1.257)*.133,-5.814,.102,.106,.081,j%2?pink:cream,true);
      p.ball(u,h,-5.747,.066,.066,.035,brass,true)
    }
    shelf(p,s*5.236,-6.367,3.25,tea);
    shelf(face(k,s*6.58,.732,-s*Math.PI/2),0,0,9.88,tea);
    for(const v of [-4.65,-1.75,1.15,4.05]){
      const u=s*4.93;
      p.cyl(u,5.224,v,.024,2.215,walnut);
      p.ball(u,4.126,v,.414,.561,.414,tea?0xff9b82:0xfbc773,true);
      for(const d of [-1,1])p.cyl(u,4.126+d*.505,v,.23,.113,walnut);
      p.glow(u,4.126,v+.231,2.67,0xff8a49)
    }
    for(const v of [-3.571,.926,4.625])planter(p,s*5.24,v,.645,tea?pink:0xf5b95d)
  }
  for(const d of [-1,1])strand(k,[d*6.325,5.94,-4.26],[d*1.992,5.96,-5.49],.68,9,[cream,0xffad62,pink],.111);
  sign.sign(tea?'익선 달꽃다실':'북촌 달항아리 공방',0,4.218,-5.632,4.58,.873,0,tea?'#8b3544':'#244569','#ffe7a9',true);
  p.box(0,.52,-2.865,7.56,1.04,1.893,walnut);
  p.wall(0,-2.883,7.719,2.065,1.217);
  p.box(0,1.094,-2.865,7.765,.139,2.045,wood);
  p.box(0,.472,-3.94,7.447,.944,1.294,wood);
  p.wall(0,-3.94,7.447,1.294,1.27);
  for(let i=-21;i<=21;i++)p.box(i*.174,.523,-1.902,.096,.93,.09,i%3===0?c:wood);
  p.box(0,.958,-1.83,7.531,.052,.09,brass);
  for(let i=-3;i<=3;i++)if(Math.abs(i)>1){
    p.cyl(i,1.453,-2.826,.223,.576,colors[Math.abs(i)]);
    for(let j=-3;j<=3;j++){
      const q=i+j*.057,h=2.133+Math.sin(j*8.1)*.122;
      p.rod([i+j*.036,1.729,-2.826],[q,h,-2.86],.024,wood);
      if(tea)p.ball(q,h,-2.861,.071,.084,.08,j%2?pink:cream);
      else p.cyl(q,h,-2.86,.036,.19,ink,.012)
    }
  }
  if(!tea){
    p.cyl(0,1.239,-2.783,1.006,.133,ink);
    p.cyl(0,1.333,-2.783,.959,.061,brass);
    p.cyl(0,1.378,-2.783,.926,.031,navy)
  }else{
    p.box(0,1.192,-2.783,3.299,.078,1.729,walnut);
    for(const d of [-1,1])p.box(0,1.241,-2.783+d*.85,3.314,.048,.036,brass);
    p.cyl(1.017,1.256,-2.782,.476,.059,cream);
    for(let j=0;j<6;j++){
      const u=1.027+Math.cos(j*1.047)*.264,z=-2.781+Math.sin(j*1.047)*.264;
      for(let i=0;i<7;i++)p.ball(u+.071*Math.cos(i*.898),1.368,z+.071*Math.sin(i*.898),.056,.067,.056,j%2?0xc86a33:0xf5c857);
      p.ball(u,1.391,z,.08,.081,.08,0xb75537)
    }
  }
}
// A real cup, a flower that opens on the tea, and faint wisps above it.
function serve(scene){
  const g=makeKit(new T.Group());scene.add(g.group);
  const p=face(g,0,-2.688);
  p.cyl(0,1.267,0,.516,.058,cream);p.cyl(0,1.308,0,.458,.039,brass);
  p.cyl(0,1.51,0,.259,.385,jade,.412);
  p.cyl(0,1.711,0,.425,.032,brass);
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14;p.ball(.345*Math.sin(a),1.535,.345*Math.cos(a),.032,.047,.032,cream)
  }
  g.finish();
  const brew=new T.Mesh(new T.CylinderGeometry(.39,.39,.021,48),new T.MeshStandardMaterial());
  brew.position.set(0,1.73,-2.688);g.group.add(brew);
  const petals=[],mist=[];
  for(let i=0;i<10;i++){
    const m=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial());
    m.scale.set(.066,.022,.13);g.group.add(m);petals.push(m)
  }
  for(let i=0;i<9;i++){
    const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xfff8ec,transparent:true,opacity:.076,depthWrite:false}));
    g.group.add(m);mist.push(m)
  }
  let since=0;
  return {kit:g,set(i,t){
    since=t;brew.material.color.setHex(teaList[i][2]);
    for(const m of petals)m.material.color.setHex(teaList[i][1])
  },animate(t){
    const elapsed=t-since,k=1-Math.exp(-elapsed*2);
    for(const [i,m] of petals.entries()){
      const a=i*.6283+.176*t;
      m.position.set(.115*k*Math.sin(a),1.782+.009*Math.sin(3*t+i),-2.688+.115*k*Math.cos(a));
      m.rotation.set(-1.218*(1-k),a,0,'YXZ')
    }
    for(const [i,m] of mist.entries()){
      const t=(elapsed*.626+i*.113)%1;
      m.scale.set(.035+t*.079,.097+t*.053,.046+t*.073);
      m.material.opacity=.136*(1-t);
      m.position.set(.104*Math.sin(t*6+i),1.805+.786*t,-2.686+.109*Math.cos(t*6+i))
    }
  }}
}
export function openStore(stall,actor,offer,ctx){
  const {diary}=ctx,tea=stall.store.key==='petaltea';
  const scene=new T.Scene(),k=makeKit(new T.Group());
  const key=new T.DirectionalLight(0xffebc9,1.932);key.position.set(3,6,4);
  const rim=new T.DirectionalLight(0xfff8ec,2.082);rim.position.set(-2,4,-4);
  const fire=new T.PointLight(0xff5c23,0,3);fire.position.set(0,1.984,-1.529);
  scene.background=new T.Color(ink);
  scene.add(k.group,key,rim,fire,new T.HemisphereLight(0xf4f6ff,0xe9c9cd,1.534));
  const sign=makeKit(new T.Group());scene.add(sign.group);
  furnishings(k,tea,sign);k.finish();sign.finish();
  const before={parent:actor.parent,position:actor.position.clone(),angle:actor.rotation.y};
  scene.add(actor);actor.position.set(-1.32,.914,-4.017);
  const saved=()=>pots(diary).at(-1)??10;
  let sample=saved(),t=0,angle=0,fired=-10,posing=false,framed=false,start=0;
  let infusion=Number.isInteger(diary.petals)&&teaList[diary.petals]?diary.petals:0;
  const jar=pottery(k.group,tea?-.976:0,tea?1.232:1.395,-2.783,tea?1.039:1.534,sample,true);
  const cup=tea?serve(scene):null;cup?.set(infusion,t);
  const atCounter=()=>Math.abs(ctx.pos.x)<3.719&&ctx.pos.z<.862&&ctx.pos.z> -1.953;
  const photo=()=>{
    posing=true;start=ctx.yaw();ctx.close();ctx.photo(true);$('toggleHero').hidden=true
  };
  function glaze(){
    const d=clay(saved());let {tone,shape,art,curve}=d;angle=0;
    const panel=ctx.modal('오늘의 물레','shoeFit wheelFit'),caption=el('small');
    panel.append(caption);
    const options=[];
    function update(){
      sample=potId(shape,art,tone,curve);
      jar.change(sample);caption.textContent=clay(sample).title;
      for(const [b,i,j] of options)b.setAttribute('aria-pressed',String([shape,art,tone][j]===i))
    }
    for(const [j,list] of [forms,patterns,glazes].entries()){
      const row=el('div','',j===2?'shoeColors':'jarTypes');
      row.append(el('strong',['모양','무늬','유약'][j]));panel.append(row);
      for(const [i,name] of list.entries()){
        const b=btn(j===2?'':name,()=>{if(!j)shape=i;else if(j===1)art=i;else tone=i;update()},row);
        if(j===2){
          b.setAttribute('aria-label',name[0]+' 유약');b.title=name[0];b.style.setProperty('--swatch',name[1])
        }
        options.push([b,i,j])
      }
    }
    for(const j of [0,1]){
      const row=el('label','','turnShoe'),r=el('input');r.type='range';
      r.min=j?-180:0;r.max=j?180:20;r.value=j?0:curve;
      r.oninput=()=>{if(j)angle=r.valueAsNumber*Math.PI/180;else{curve=r.valueAsNumber;update()}};
      row.append(el('strong',j?'돌려 보기':'너비'),r);panel.append(row)
    }
    btn('가마에 굽기',()=>{
      diary.pottery=[...pots(diary).filter(i=>i!==sample),sample].slice(-12);
      diary.displayPot=sample;fired=t;angle=0;
      collect('북촌 달항아리 공방 · '+clay(sample).title);
      const done=ctx.modal('가마에서 꺼냈어요','shoeFit wheelFit',clay(sample).title+'  ·  안국 달빛 전시에서 크게 만나요.');
      btn('도자기 사진 찍기',photo,done,'main');btn('한 점 더 빚기',glaze,done);btn('공방 둘러보기',ctx.close,done)
    },panel,'main');update()
  }
  function teaOrder(){
    const own=pots(diary).length;
    const panel=ctx.modal('오늘의 찻상','shoeFit wheelFit',own?'북촌에서 빚은 '+clay(sample).title+' 옆에 꽃차를 올려요.':'북촌 달항아리 공방에서 그릇을 빚으면 이 찻상에 놓여요.');
    for(const [i,[title]] of teaList.entries())btn(title+' 우리기',()=>{
      infusion=i;cup.set(i,t);diary.petals=i;collect('익선 달꽃다실 · '+title);
      if(own)collect('북촌에서 익선까지 · 나의 첫 찻상');
      const done=ctx.modal(title+' 한 잔','shoeFit wheelFit','잔 위에서 꽃잎이 천천히 피어나요.');
      btn('찻상 사진 찍기',photo,done,'main');btn('다른 꽃차 우리기',teaOrder,done);btn('다실 둘러보기',ctx.close,done)
    },panel,i===infusion?'main':'')
  }
  function order(){
    if(!atCounter())return ctx.toast(tea?'찻상 앞으로 다가가 보세요.':'물레 앞으로 다가가 보세요.');
    if(tea)teaOrder();else glaze()
  }
  return {scene,atCounter,order,reset:order,label:stall.title,action:tea?'꽃차 고르기':'도자기 빚기',
    hint:tea?'가운데 찻상 쪽으로 걸어오세요.':'가운데 물레 쪽으로 걸어오세요.',
    blocked(x,z,cam){return !cam&&(Math.abs(x)>6.312||z< -5.526||z>5.312||hits(k.walls,x,z))},
    lens(camera){
      const editing=ctx.state.tab==='shoeFit wheelFit';
      sign.group.visible=!editing&&!posing;
      if(!editing&&!posing){
        if(framed){
          framed=false;actor.visible=true;camera.updateProjectionMatrix();sample=saved();jar.change(sample);angle=0
        }
        return false
      }
      framed=true;ctx.hero.visible=false;actor.visible=false;
      const right=editing&&matchMedia('(min-aspect-ratio: 6/5)').matches;
      const bounds=editing?$('modal').getBoundingClientRect():null;
      const w=right?bounds.left:innerWidth,h=editing&&!right?bounds.top:innerHeight;
      const view=Math.max((tea?2.01:2.39)*innerHeight/h,(tea?3.921:2.433)*innerHeight/w);
      const dy=tea?2.997:1.193,dz=tea?3.062:3.582,y=tea?1.57:2.156;
      camera.fov=2*Math.atan(view/(2*Math.hypot(dy,dz)))*180/Math.PI;
      camera.position.set(0,y+dy,-2.783+dz);camera.lookAt(0,y,-2.783);
      camera.updateProjectionMatrix();
      if(editing){
        camera.projectionMatrix.elements[8]=1-w/innerWidth;
        camera.projectionMatrix.elements[9]=h/innerHeight-1;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      }
      camera.updateMatrixWorld();return true
    },
    snapshot:()=>stall.title+' · '+(tea?teaList[infusion][0]+' · ':'')+clay(sample).title,
    photoClosed(){posing=false},
    update(now){
      t=now;k.update(t,.55);actor.userData.animate(t,0);cup?.animate(t);
      actor.rotation.y=Math.atan2(ctx.pos.x+1.32,ctx.pos.z+4.017);
      const phase=Math.min(1,(t-fired)/1.84);
      fire.intensity=7.1*(1-phase)**2;
      jar.pot.rotation.y=angle+Math.PI*2*(1-(1-phase)**3)+(posing?start-ctx.yaw():0)
    },
    dispose(){
      actor.visible=true;actor.position.copy(before.position);actor.rotation.y=before.angle;before.parent.add(actor);
      cup?.kit.dispose();sign.dispose();k.dispose();scene.clear()
    }
  }
}
