import * as T from 'three';
import {world,V,clamp,mix,land,height,district,blocked,wall} from './world.js';
import {person} from './people.js';

const $=id=>document.getElementById(id), el=(tag,t='',name='')=>{const x=document.createElement(tag);x.textContent=t;x.className=name;return x},
icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>', {PI,cos,sin,abs,atan2,hypot}=Math;
const data={
  progress:[],sprint:false,photo:false,hide:false,quality:'auto',zoom:1,near:null,tab:null
};
const places=['북촌 한옥마을','광화문','청계천','남산서울타워'];
// The spawn points have space for the trailing camera, including in portrait.
const routes=[[0,21.85,-.026,.022],[0,-10.17,0,-.218],[3.92,1.68,-.92,.13],[25,-32.18,0,-.405]];
const people=[
 {name:'유나',job:'달빛다방 바리스타',id:1,x:-1.762,z:18.66,ry:.6,
  intro:'어서 와요. 오늘 첫 잔은 은행잎이 다섯 장 떨어졌을 때 내렸어요. 무슨 향이 나는지 맞혀 볼래요?',
  choices:[['달콤한 밤이요','맞아요! 따끈한 밤 라테 한 잔 드릴게요. 잔을 감싼 두 손이 먼저 가을을 알더라고요.'],['향긋한 유자요','유자차는 골목 끝 온기 찻집이 참 잘해요. 여기선 고소한 밤 라테를 한 모금 해 보세요.']],stamp:'밤 라테'},
 {name:'도윤',job:'광화문 해설사',id:2,x:-2.26,z:-19.05,ry:.44,
  intro:'저 문 아래서 손뼉을 치면 돌벽이 대답해요. 세 개의 문 중에 어느 문으로 걸어가고 싶어요?',
  choices:[['가운데 큰 문','가운데는 왕이 다니던 길이에요. 오늘은 당신이 주인공이니 가운데로 당당하게 걸어 봐요.'],['옆문으로 살짝','옆문에서는 돌벽 사이로 문루의 색이 살짝 비쳐요. 지나가면서 한 번 뒤돌아보세요.']],stamp:'단청 조각'},
 {name:'하린',job:'청계천 사진가',id:3,x:6.33,z:1.608,ry:-1.04,
  intro:'방금 물 위로 노을이 한 번 더 떴어요. 오늘 사진첩엔 어떤 풍경을 담을까요?',
  choices:[['물에 비친 불빛','다리 중간에서 물 쪽을 보세요. 살짝 흔들리는 노란 빛이 꼭 작은 물고기 같죠?'],['징검다리','가운데 다리에서 서쪽으로 조금만 더 가면 돌길이 나와요. 낮은 시선으로 찍으면 물결이 참 예뻐요.']],stamp:'물빛 사진'},
 {name:'지호',job:'남산 산책지기',id:4,x:23.58,z:-50.12,ry:.48,
  intro:'여기까지 올라오느라 수고했어요. 저녁이 되면 산 아래에서 반짝이는 불빛이 하나씩 늘어나요.',
  choices:[['서울을 내려다볼래요','지나온 길 쪽으로 화면을 돌려 보세요. 저기 기와지붕 너머가 우리가 걷던 북촌이에요.'],['탑을 올려다볼래요','화면을 아래로 쓸어 올려다보세요. 전망대 위 안테나 끝에 작은 불이 켜져 있어요.']],stamp:'전망대 엽서'},
 {name:'나래',job:'소담책방 주인',id:5,x:2.73,z:9.13,ry:-.4,
  intro:'책갈피에 꽂을 가을 잎을 찾고 있어요. 저기, 발끝에 떨어진 잎이 참 곱네요.',
  choices:[['은행잎을 건넨다','작은 부채 모양이 반듯하네요. 한 장은 책 속에, 한 장은 당신의 산책 수첩에 끼워 둘까요?'],['단풍잎을 건넨다','이 잎과 똑같은 빛깔의 시집이 있어요. 그 책 첫 장에 곱게 말려 둘게요.']],stamp:'가을 책갈피'}
];
const read=()=>{try{return JSON.parse(localStorage.getItem('seoul.memories1'))||[]}catch{return []}};
data.progress=read();
let scene,camera,renderer,w,hero,keyLight,aim,point,camDist=5.24,walk=0,yaw=0,pitch=.09,elapsed=0,clock=0,steady=0,scaleFactor=1;
const pos=V(),feet=V(),keys=new Set(),stick=new T.Vector2(),cameraDrag=new Map();
const nearMobile=navigator.maxTouchPoints>0||innerWidth<720;
let padID=null,padOrigin,toastTimer,lastShadow=V(1000,1,1);
function toast(s,ms=2300){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function resize(){
  if(!renderer)return;
  const width=innerWidth,h=innerHeight,aspect=width/h;
  camera.aspect=aspect;camera.fov=(aspect<.79?65:aspect<1.2?59:53);
  camera.zoom=data.zoom;camera.updateProjectionMatrix();
  let base=Math.min(devicePixelRatio,nearMobile?1.7:1.55,Math.sqrt(2380000/(width*h)));
  renderer.setPixelRatio(data.quality==='high'?Math.min(2.45,devicePixelRatio*1.25):data.quality==='low'?Math.min(1,base*.8):Math.min(base,base*scaleFactor));
  renderer.setSize(width,h,false);lastShadow.x=1000
}
function changeLoc(i){
  let [x,z,a,b]=routes[i];yaw=a;pitch=b;pos.set(x,height(x,z),z);hero.position.copy(pos);hero.rotation.y=yaw+PI;
  camDist=5.24;resetControls();lastShadow.x=1000;updateCamera(1);close()
}
function attachShadow(root,scale=1){
  let s=new T.Mesh(new T.PlaneGeometry(1.37*scale,.84*scale),w.contact);
  s.rotation.x=-PI/2;s.position.y=.052;root.add(s);
  const m=s.clone();m.scale.set(.56,.64,1);m.position.y=.054;root.add(m);
  const cast=s.clone();cast.scale.set(.7,2.21,1);cast.material=w.contact.clone();cast.material.opacity=.32;scene.add(cast);
  cast.rotation.set(-PI/2,-.66,0,'YXZ');root.userData.shadow=cast
}
function spawn(){
  hero=person(0);attachShadow(hero);scene.add(hero);
  for(let p of people){
    p.obj=person(p.id);attachShadow(p.obj);p.obj.position.set(p.x,height(p.x,p.z),p.z);p.obj.rotation.y=p.ry;
    scene.add(p.obj);wall(p.x,p.z,.41,.41);
    let b=p.tag=el('button','','bubble');b.setAttribute('aria-label',p.name+'와 대화하기');$('markers').append(b);b.onclick=()=>talk(p)
  }
  refreshBadges();changeLoc(0)
}
function refreshBadges(){
  for(let p of people){
    let ok=data.progress.includes(p.id);p.tag.classList.toggle('done',ok);p.tag.innerHTML=ok?icon('leaf'):'<b></b><b></b><b></b>'
  }
}
function turn(obj,angle,speed){obj.rotation.y+=atan2(sin(angle-obj.rotation.y),cos(angle-obj.rotation.y))*speed}
function updatePeople(dt){
  let nearest=4.17;data.near=null;
  for(let p of people){
    const v=p.obj.position,d=pos.distanceTo(v);
    p.obj.visible=d<39;
    if(!p.obj.visible){p.tag.hidden=true;continue}
    if(camera.position.distanceToSquared(v)<.89){p.obj.visible=false;p.tag.hidden=true;continue}
    if(d<nearest){data.near=p;nearest=d}
    turn(p.obj,d<5?atan2(pos.x-v.x,pos.z-v.z):p.ry,1-Math.exp(-4*dt));
    p.obj.userData.animate(elapsed,0);
    const a=V(v.x,v.y+1.965+.04*sin(elapsed*2.4+p.x),v.z).project(camera);
    p.tag.hidden=d>10||a.z>1||a.z<0||abs(a.x)>1.05||abs(a.y)>.96;
    if(!p.tag.hidden){
      const sc=clamp(5.8/d,.67,1);
      p.tag.style.transform='translate3d('+((a.x+1)*innerWidth/2-21.5)+'px,'+((1-a.y)*innerHeight/2-17)+'px,0) scale('+sc+')'
    }
  }
  $('talkBtn').classList.toggle('far',!data.near)
}
function updateCamera(dt){
  const fov=Math.max(camera.aspect<.79?65:camera.aspect<1.2?59:53,53+Math.min(27,Math.max(0,-pitch)*76));
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  let radius=(camera.aspect<.79?5.28:5.65),d=radius;
  const dx=sin(yaw),dz=cos(yaw);
  for(let s=.28;s<radius;s+=.145)if(blocked(pos.x+s*dx,pos.z+s*dz,true)){d=s-.13;break}
  camDist=d<camDist?Math.max(.36,d):mix(camDist,d,1-Math.exp(-10*dt));
  const adj=1-camDist/radius;
  const closeView=1-T.MathUtils.smoothstep(camDist,1.25,2.18);
  hero.visible=!data.hide && camDist>=1.59;
  const elev=clamp(pitch+Math.atan(.439*Math.tan(fov*PI/360))+adj*.16,-.42,1.21);
  const r=camDist*cos(elev);
  const x=pos.x+r*dx,z=pos.z+r*dz;
  let y=Math.max(land(x,z)+.68,pos.y+.922+camDist*sin(elev)+adj*.76);
  // Ease to the walker's eye level when there is no room for the full orbit.
  y=mix(y,pos.y+1.49,closeView);
  if(y>2.62 && pos.z>3.7 && blocked(x+dx*1.02,z+dz*1.02,true))y=2.62;
  if(Math.abs(x)<14.3&&Math.abs(z+27)<3.15)y=Math.min(y,3.36);
  camera.position.set(x,y,z);camera.rotation.order='YXZ';
  const tilt=Math.atan2(y-pos.y-.922,r)-Math.atan(.439*Math.tan(fov*PI/360))*(1-adj);
  camera.rotation.set(-mix(tilt,pitch,closeView),yaw,0);
  camera.updateMatrixWorld()
}
function move(dt){
  let dx=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
    dz=stick.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  const n=hypot(dx,dz),speed=(data.sprint||keys.has('ShiftLeft')||keys.has('ShiftRight'))?5.75:3.29;
  if(!data.tab&&!data.photo&&n>.085){
    if(!cameraDrag.size&&pitch<-.13)pitch=mix(pitch,.08,1-Math.exp(-.66*dt));
    const d=dt*speed/Math.max(1,n),x=(cos(yaw)*dx+sin(yaw)*dz)*d,z=(-sin(yaw)*dx+cos(yaw)*dz)*d;
    turn(hero,atan2(x,z),1-Math.exp(-15*dt));
    if(!blocked(pos.x+x,pos.z))pos.x+=x;
    if(!blocked(pos.x,pos.z+z))pos.z+=z;
  }
  const dest=height(pos.x,pos.z)+(pos.z< -34.9&&abs(pos.x-25)<2.76&&pos.z> -53.7?.103:pos.z< -35&&hypot(pos.x-25,pos.z+57)<6.5?.09:0);
  pos.y=mix(pos.y,dest,1-Math.exp(-24*dt));hero.position.copy(pos);
  let amount=hypot(pos.x-feet.x,pos.z-feet.z)/Math.max(.001,dt);
  feet.copy(pos);walk=mix(walk,clamp(amount/4.8,0,1),1-Math.exp(-13*dt));hero.userData.animate(elapsed,walk);
  const place=places[district(pos.x,pos.z)];if($('district').textContent!==place)$('district').textContent=place;
}
function frame(stamp){
  const raw=(stamp-clock)/1000,dt=clamp(raw,0,.08);clock=stamp;elapsed+=dt;
  if(raw>.04&&raw<.24&&data.quality==='auto'&&elapsed>3){
    steady+=1;
    if(steady>55&&scaleFactor>.65){scaleFactor*=.84;resize();steady=0}
  }else steady=Math.max(0,steady-.25);
  if(!data.tab&&keys.has('KeyQ'))yaw+=dt*1.75;
  if(!data.tab&&keys.has('KeyR'))yaw-=dt*1.75;
  move(dt);updateCamera(dt);updatePeople(dt);
  if(pos.distanceTo(lastShadow)>5.5){
    lastShadow.copy(pos);aim.position.set(pos.x,pos.y,pos.z);keyLight.position.copy(aim.position).add(V(22,31,-28));
    renderer.shadowMap.needsUpdate=true
  }
  function updateShadow(obj){
    const s=obj.userData.shadow;
    s.visible=obj.visible;s.position.copy(obj.position).add(V(-.43,.047,.508));
    s.rotation.set(-PI/2,-.66,0,'YXZ');
    if(s.position.z< -35&&s.position.z>-53)s.visible=false;
  }
  updateShadow(hero);for(const p of people)updateShadow(p.obj);
  w.update(elapsed,camera);renderer.render(scene,camera);
  requestAnimationFrame(frame)
}
function resetControls(){keys.clear();cameraDrag.clear();stick.set(0,0);padID=null;$('thumb').style.transform=''}
function controls(){
  const js=$('joystick'),c=$('game');
  const padMove=e=>{
    if(padID!==e.pointerId)return;
    const rect=js.getBoundingClientRect(),r=rect.width*.339;
    stick.set((e.clientX-padOrigin.x)/r,(e.clientY-padOrigin.y)/r).clampLength(0,1);
    $('thumb').style.transform='translate('+stick.x*r+'px,'+stick.y*r+'px)'
  };
  js.onpointerdown=e=>{
    if(padID!==null)return;
    js.setPointerCapture(e.pointerId);padID=e.pointerId;const b=js.getBoundingClientRect();
    padOrigin={x:b.x+b.width/2,y:b.y+b.height/2};padMove(e)
  };
  js.onpointermove=padMove;
  js.onlostpointercapture=js.onpointerup=js.onpointercancel=e=>{if(e.pointerId===padID){stick.set(0,0);padID=null;$('thumb').style.transform=''}};
  c.onpointerdown=e=>{if(data.tab||cameraDrag.size)return;c.setPointerCapture(e.pointerId);cameraDrag.set(e.pointerId,[e.clientX,e.clientY])};
  c.onpointermove=e=>{
    let prev=cameraDrag.get(e.pointerId);
    if(!prev)return;
    yaw+=(e.clientX-prev[0])*.0058;pitch=clamp(pitch-(e.clientY-prev[1])*.00435,-.85,.882);
    cameraDrag.set(e.pointerId,[e.clientX,e.clientY])
  };
  c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>cameraDrag.delete(e.pointerId);
  c.oncontextmenu=e=>e.preventDefault();
  $('talkBtn').onclick=()=>talk(data.near);
  $('runBtn').onclick=()=>{$('runBtn').setAttribute('aria-pressed',String(data.sprint=!data.sprint));toast(data.sprint?'달리기':'걷기',950)};
  $('where').onclick=$('openMap').onclick=atlas;$('openMenu').onclick=menu;
  $('exit').onclick=close;$('overlay').onclick=e=>{if(e.target===$('overlay'))close()};
  $('openPhoto').onclick=()=>photo(true);$('exitPhoto').onclick=()=>photo(false);
  $('zoom').oninput=()=>{data.zoom=Number($('zoom').value);resize()};
  $('toggleHero').onclick=()=>{data.hide=!data.hide;hero.visible=!data.hide;hero.userData.shadow.visible=hero.visible;$('toggleHero').textContent=!data.hide?'인물 숨기기':'인물 보이기'};
  $('shutter').onclick=snap;
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==='Escape'){
      if(data.tab)close();else if(data.photo)photo(false);else menu();return
    }
    if(data.tab)return;
    if(e.code==='KeyP'){photo(!data.photo);return}
    if(data.photo){if(e.code==='Space'){e.preventDefault();snap()}return}
    if(e.code==='KeyE'){talk(data.near);return}
    if(e.code==='KeyM'){atlas();return}
    keys.add(e.code)
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',resetControls);
  window.addEventListener('resize',resize)
}
function close(){
  resetControls();data.tab=null;$('overlay').hidden=true;$('overlay').className='';$('markers').hidden=$('hud').hidden=data.photo;
  $('content').replaceChildren()
}
function modal(title,tab,sub=''){
  $('toast').hidden=true;
  resetControls();data.tab=tab;$('overlay').hidden=false;$('overlay').className=tab;$('markers').hidden=$('hud').hidden=true;
  const t=el('h2',title);t.id='modalTitle';let body=$('content');body.replaceChildren(t);
  if(sub)(tab==='dialog'?t:body).append(el('small',sub));$('modal').scrollTop=0;return body
}
function btn(label,fn,parent=$('content'),cls=''){
  const b=el('button',label,'option '+cls);parent.append(b);b.onclick=fn;return b
}
function talk(p){
  if(!p){toast('말풍선이 보이는 이웃에게 가까이 다가가세요.');return}
  if(pos.distanceTo(p.obj.position)>4.3){toast(p.name+'에게 조금 더 가까이 다가가세요.');return}
  hero.rotation.y=atan2(p.x-pos.x,p.z-pos.z);
  const body=modal(p.name,'dialog',p.job);body.append(el('p',p.intro));
  const reply=el('div','','reply');body.append(reply);
  p.choices.forEach(([q,a],i)=>btn(q,()=>{
    const n=modal(p.name,'dialog',p.job);n.append(el('p',a));
    let fresh=!data.progress.includes(p.id);
    if(fresh){
      data.progress.push(p.id);try{localStorage.setItem('seoul.memories1',JSON.stringify(data.progress))}catch{}
      refreshBadges()
    }
    n.append(el('small',(fresh?'새 추억을 담았어요  ·  ':'산책 수첩  ·  ')+p.stamp+'  '+data.progress.length+'/5'));
    btn('산책 계속하기',()=>{close();if(fresh&&data.progress.length===5)toast('다섯 이웃의 추억을 모두 모았어요!',3600)},n,'main')
  },reply,i?'':'main'))
}
function atlas(){
  const body=modal('산책 지도','atlas','장소를 누르면 바로 이동해요.');const cv=el('canvas');cv.id='atlas';cv.width=720;cv.height=380;body.append(cv);
  const g=cv.getContext('2d');g.scale(2,2);
  const tx=x=>165+x*3.8,ty=z=>132+z*1.46;
  function stroke(c,w,arr){
    g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();arr.forEach(([x,z])=>g.lineTo(tx(x),ty(z)));g.stroke()
  }
  g.fillStyle='#ecdbbe';g.fillRect(0,0,360,190);
  for(let j=0;j<135;j++){let x=(j*153.31)%370,y=(j*j*4.18)%200;g.fillStyle=y<80?'#d7cd98':'#e7cba9';g.beginPath();g.arc(x,y,(j*13%8)+8,0,7);g.fill()}
  for(let i=-3;i<=3;i++)stroke('#fff4d6',6,[[13*i,37],[13*i,-25]]);
  for(let i of [-31,-17,3,16,27,36])stroke('#fff4d6',5,[[-48,i],[52,i]]);
  stroke('#89b6b6',14,[[-60,-4.5],[60,-4.5]]);
  stroke('#fff4d6',8,[[0,42],[0,-32],[25,-32],[25,-59]]);
  for(let i of [-26,26])stroke('#f8eee0',7,[[i,2],[i,-12]]);
  stroke('#9f5541',7,[[-13,-27],[13,-27]]);
  let marks=[[0,21],[0,-26],[7,-5],[25,-58]];
  g.font='bold 13px sans-serif';g.textBaseline='middle';
  for(let i=0;i<4;i++){
    let [x,z]=marks[i],a=tx(x),b=ty(z);
    g.fillStyle='#88403b';g.beginPath();g.arc(a,b,6,0,7);g.fill();
    let shift=i%2||i===0?-13:13;g.textAlign=shift<0?'right':'left';g.strokeStyle='#fff2d8';g.lineWidth=4;
    let text=places[i];g.strokeText(text,a+shift,b);g.fillStyle='#583135';g.fillText(text,a+shift,b)
  }
  g.fillStyle='#1e697a';g.strokeStyle='#fff';g.lineWidth=2.5;
  g.beginPath();g.arc(tx(pos.x),ty(pos.z),5.6,0,7);g.fill();g.stroke();
  for(const i of [0,2,1,3]){
    const b=btn('',()=>changeLoc(i),body,'visit');
    b.innerHTML=icon('pin')+'<span>'+places[i]+'</span><small>'+(i===district(pos.x,pos.z)?'현재 위치':'바로 가기')+'</small>'
  }
}
function menu(){
  const b=modal('Seoul Wander','help','서울에서 만나는 다섯 이웃');
  b.append(el('p','왼쪽 조이스틱으로 걷고 화면을 드래그해 주변을 둘러보세요. 말풍선이 있는 이웃 가까이에서 대화 버튼을 누르면 추억을 모을 수 있어요.'));
  b.append(el('small','PC  ·  WASD 이동  /  Shift 달리기  /  E 대화  /  M 지도  /  P 사진'));
  btn('산책 수첩  ·  '+data.progress.length+' / 5',journal,b,'main');
  const q=btn('',()=>{data.quality=({auto:'high',high:'low',low:'auto'})[data.quality];label();scaleFactor=1;resize()},b);
  function label(){q.textContent='화질  ·  '+({high:'선명하게',auto:'자동',low:'가볍게'})[data.quality]}label();
  btn('시점 맞추기',()=>{yaw=hero.rotation.y-PI;pitch=.09;close()},b);
  btn('산책으로 돌아가기',close,b)
}
function journal(){
  const b=modal('산책 수첩','journal',data.progress.length===5?'서울의 가을을 한 권 가득 담았어요.':'모은 추억  '+data.progress.length+' / 5');
  for(let p of people){
    let done=data.progress.includes(p.id),i=p.id===5?0:p.id-1;
    let h=btn('',()=>{changeLoc(i);toast(p.job+' '+p.name+' 찾기')},b,'visit');h.innerHTML=icon(done?'leaf':'pin')+'<span>'+p.name+' · '+(done?p.stamp:'아직 만나기 전')+'</span><small>'+places[i]+'</small>'
  }
  btn('돌아가기',menu,b,'main')
}
function photo(on){
  resetControls();data.photo=on;$('photo').hidden=!on;$('hud').hidden=$('markers').hidden=on;
  data.hide=false;hero.visible=true;$('toggleHero').textContent='인물 숨기기';data.zoom=1;$('zoom').value=1;resize()
}
function snap(){
  renderer.render(scene,camera);
  const url=$('game').toDataURL('image/jpeg',.965),b=modal('산책 사진','save');
  const img=el('img');img.src=url;img.id='shot';img.alt=places[district(pos.x,pos.z)]+'에서 찍은 사진';b.append(img);
  const link=el('a','사진 저장','main');link.href=url;link.download='서울산책-'+Date.now()+'.jpg';b.append(link);
  btn('다시 찍기',close,b)
}
async function start(){
  scene=new T.Scene();scene.background=new T.Color(0xffcd9e);scene.fog=new T.FogExp2(0xffba99,.0107);
  camera=new T.PerspectiveCamera(53,1,.065,255);
  renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  resize();
  const hemi=new T.HemisphereLight(0xe8dbff,0xe891a1,1.59);scene.add(hemi);
  keyLight=new T.DirectionalLight(0xffdf9f,3.34);aim=keyLight.target;scene.add(keyLight,aim);keyLight.castShadow=true;
  const sh=keyLight.shadow;sh.mapSize.setScalar(nearMobile?1536:2048);
  Object.assign(sh.camera,{left:-22,right:22,bottom:-22,top:22,near:.5,far:108});
  sh.camera.updateProjectionMatrix();sh.bias=-.00024;sh.normalBias=.031;
  const fill=new T.DirectionalLight(0xffddc1,.64);fill.position.set(-.4,.4,1);scene.add(fill);
  const track=document.querySelector('.track b');
  w=await world(scene,f=>track.style.width=(5+89*f)+'%');spawn();controls();frame(performance.now());
  track.style.width='100%';
  requestAnimationFrame(()=>{document.body.dataset.ready='true';$('loader').style.opacity=0;setTimeout(()=>$('loader').hidden=true,465)});
}
start().catch(e=>{
  console.error(e);document.querySelector('#loader p').textContent='서울을 불러오지 못했어요. WebGL과 연결을 확인해 주세요.';
  btn('다시 불러오기',()=>location.reload(),$('loader'))
});
