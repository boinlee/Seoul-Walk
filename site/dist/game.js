import {assembled,glassParts} from './districts/glasswalk.js';
import {glassStudio} from './districts/glassstudio.js';
import {clasp,charmCase,charmShops,wornCharm} from './districts/companionwalk.js';
import {openCase} from './districts/charmcase.js';
import {plush,releasePlush} from './districts/plush.js';
import {carryUmbrella,neighborUmbrella} from './umbrella.js';
import {ribbonCase,pinnedRibbon,fasten} from './ribbons.js';
import {shoeName,pairs,worn} from './shoes.js';
import {extensions} from './extensions.js';
import * as T from 'three';
import {world,V,clamp,mix,land,height,blocked as oldWalls} from './world.js';
import {person} from './people.js';
import {makeKit} from './districts/kit.js';
import {city,places,routes,doors,roomNames,spots,district,hits} from './districts/city.js';
import {climate,clockText,seasons,weathers} from './climate.js';
import {makeDiary,diary,save,collect,read,btn,el,$,textInput} from './journey.js';
import {experiences,bike} from './activities.js';
import {guide} from './guide.js';
import {neighbors} from './neighbors.js';
import {walker} from './navigation.js';

const icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>', {PI,cos,sin,abs,atan2,hypot}=Math;
const data={
  progress:[],sprint:false,photo:false,hide:false,quality:'auto',zoom:1,near:null,tab:null,
  get posingWithCharm(){return !!friendPose}
};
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

people.push(...neighbors);
data.progress=read('seoul.memories1',[]);
for(const id of data.progress)diary.friends[id]??=1;
let town,weather,exp,book,plan,cycleModel,room='',roomKit,roomScene,entry,nearDoor,extra,buildRoom;
let streetVisit;
let busy=false,cycling=false,environment,network,xr,shadowStep=-1;
const time=diary.climate;
const locationId=()=>streetVisit?streetVisit.street.current:room==='real'?extra.current:room?entry.place:district(pos.x,pos.z);
const activeScene=()=>roomScene||scene;
const indoors=()=>!!roomScene;
function setLook(a,b){yaw=a;pitch=b}
// Aim partway back at the walker when the lens moves to one shoulder.
// The route arrow and the rendered view must use the same bearing.
function viewYaw(){return yaw+aside+shoulder*.67}
function invalidate(){lastShadow.x=1000}

let friendPose;
let scene,camera,renderer,w,hero,keyLight,aim,point,camDist=5.24,aside=0,shoulder=0,walk=0,yaw=0,pitch=.09,elapsed=0,clock=0,steady=0,scaleFactor=1;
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

function blocked(x,z,cam=false){
  if(extra)return extra.blocked(x,z,cam);
  if(roomKit)return cam?false:abs(x)>5.52||z< -5.51||z>5.21||hits(roomKit.walls,x,z);
  if(room==='roof')return !cam&&(x<148.1||x>157.03||z<19.54||z>31.39);
  if(room==='deck')return !cam&&(hypot(x-25,z+57)>4.12||hypot(x-25,z+57)<2.2);
  return oldWalls(x,z,cam)||town.blocked(x,z,cam)
}
function floor(x,z){
  if(extra)return extra.height??0;
  if(roomKit)return 0;
  if(room==='roof')return 9.41;
  if(room==='deck')return 22.12;
  return height(x,z)+(z< -34.9&&abs(x-25)<2.76&&z> -53.7?.103:z< -35&&hypot(x-25,z+57)<6.5?.09:0)
}
function travel(x,z,a=0,b=.04){
  yaw=a;pitch=b;pos.set(x,floor(x,z),z);feet.copy(pos);hero.position.copy(pos);hero.rotation.y=yaw+PI;
  camDist=5.24;aside=shoulder=0;invalidate();close();updateCamera(1);prompts()
}
function safePoint(x,z,min=.4,max=4.2){
  for(let r=min;r<max;r+=.21)for(let j=0;j<20;j++){
    const a=j*PI/10,xx=x+r*sin(a),zz=z+r*cos(a);
    if(!oldWalls(xx,zz)&&!town.blocked(xx,zz)&&people.every(p=>!p.obj||hypot(p.obj.position.x-xx,p.obj.position.z-zz)>.62))return [xx,zz,a,.055]
  }
}
async function transition(fn){
  if(busy)return;busy=true;resetControls();
  try{await fn()}catch(e){console.error(e);toast('이동할 수 없어요. 연결과 파일을 확인해 주세요.',4000)}
  finally{busy=false}
}
function go(i,p,rail=false){
  return transition(async()=>{
    await town.load(i);leave();if(cycling)cycle(false);
    if(p)ensureActor(p);
    const v=p?.obj.position;
    travel(...(v&&safePoint(v.x,v.z,2.72,4.2)||routes[i]));
    if(rail){collect(places[i]+' 승차권');toast(places[i]+'역에 도착했어요.')}
  })
}
function approach(d){
  return transition(async()=>{
    const [id,label,x,z]=d;await town.load(district(x,z));leave();
    const to=safePoint(x,z,id==='station'?1.8:1.48,2.75);
    if(!to){travel(...routes[district(x,z)]);toast(label+' 가까이 걸어가 보세요.');return}
    travel(...to);
    if(id!=='stones')nearDoor=d;
    toast(label+'에 도착했어요.',1400)
  })
}
// Keep the live street (and its streamed blocks and paused course) while
// visiting a shop. A world change unwinds both spaces, one exit unwinds one.
function enterStore(stall,actor,offer){
  return transition(async()=>{
    if(room!=='real'||extra.route?.bike||extra.windowRide||!actor)return;
    const {store}=stall;
    const {openStore}=await (
      store.paperRoom?import('./districts/paperrooms.js'):
      store.key==='moonjar'||store.key==='petaltea'?import('./districts/potter.js'):
      store.key==='cobbler'?import('./districts/cobbler.js'):
      store.key==='photostudio'?import('./districts/photostudio.js'):
      store.entrance?import('./districts/culture.js'):import('./districts/inside.js')
    );
    const space=openStore(stall,actor,offer,{modal,toast,close,photo,pos,hero,diary,wearShoes,state:data,setLook,yaw:()=>yaw,pitch:()=>pitch});
    extra.rememberWalk();
    streetVisit={street:extra,x:pos.x,z:pos.z,yaw,pitch,rotation:hero.rotation.y};
    if(extra.host)extra.host.tag.hidden=true;
    if(extra.neighbor)extra.neighbor.marker.hidden=true;
    $('trail').hidden=true;$('osmCredit').hidden=true;
    room='store';extra=space;roomScene=space.scene;roomScene.add(hero);
    $('return').textContent='골목으로 나가기';
    travel(0,3.21,0,.106);
    toast(space.hint||'앞쪽 계산대에 다가가 보세요.',1900)
  })
}
function backToStreet(){
  if(!streetVisit)return;
  const {street,x,z,yaw:a,pitch:b,rotation}=streetVisit;
  $('toast').hidden=true;streetVisit=null;extra.dispose();extra=street;roomScene=street.scene;roomScene.add(hero);room='real';
  $('return').textContent='원래 산책으로';$('osmCredit').hidden=false;$('trail').hidden=!street.route;
  travel(x,z,a,b);hero.rotation.y=rotation;street.rememberWalk()
}
function stepOutside(){if(streetVisit)backToStreet();else leave()}
function streetMap(){backToStreet();return environment.map()}
function openAtlas(){return room==='real'||streetVisit?streetMap():plan.atlas()}
function leave(){
  backToStreet();
  if(exp?.ride)exp.off();
  if(!room)return;
  if(extra?.host)extra.host.tag.hidden=true;
  scene.add(hero);roomKit?.dispose();extra?.dispose();roomKit=extra=roomScene=null;room='';
  $('return').hidden=true;$('osmCredit').hidden=true;
  travel(entry.x,entry.z,entry.yaw,entry.pitch);entry=null
}
function rebuild(){
  roomKit?.dispose();roomKit=makeKit(new T.Group());
  roomScene.add(roomKit.group);buildRoom(roomKit,room,diary.decor);roomKit.finish()
}
function enter(id,newSpace){
  return transition(async()=>{
    const terrace=id==='roof'||id==='deck';
    if(!terrace&&!newSpace)({buildRoom}=await import('./districts/rooms.js'));
    if(id==='roof')await town.load(5);
    leave();if(cycling)cycle(false);
    entry={x:pos.x,z:pos.z,yaw,pitch,place:district(pos.x,pos.z)};
    room=id;$('return').hidden=false;
    $('return').textContent=terrace?'아래로 내려가기':id==='real'?'원래 산책으로':newSpace?'서울로 돌아가기':'밖으로 나가기';
    if(terrace){travel(...(id==='roof'?[152.46,25.35,-.115,-.047]:[25.62,-53.47,PI-.127,.162]));return}
    extra=newSpace;roomScene=newSpace?.scene||new T.Scene();
    if(!extra){
      roomScene.background=new T.Color(0x4b2c37);
      const sun=new T.DirectionalLight(0xffe1bd,2.02);sun.position.set(3,7,5);
      roomScene.add(new T.HemisphereLight(0xffefd7,0xe1adbc,1.24),sun);rebuild()
    }
    roomScene.add(hero);$('osmCredit').hidden=id!=='real';
    travel(...(extra?.spawn||[0,3,0,.132]))
  })
}
function cycle(enable=!cycling,paint=1){
  $('hud').classList.toggle('onBicycle',enable);
  if(enable)cycleModel.userData.tint(paint);
  cycling=enable;cycleModel.visible=enable;hero.userData.cycling=enable;
  $('dismount').hidden=!enable;
  if(enable&&room!=='real'){collect('한강 자전거 이용권');toast('조이스틱으로 달려 보세요.')}
}
function dress(){
  const b=modal('한복 체험','story','고른 옷을 입고 서울을 걸어 보세요.');
  for(const [mode,name] of [['hanbok','꽃빛 한복'],['daily','평소 옷']])btn(name,()=>{
    if(mode!==diary.style){
      diary.style=mode;collect('근정전 한복 체험');
      const prev=hero;
      hero=outfits[mode]??=newHero();
      hero.position.copy(prev.position);hero.rotation.copy(prev.rotation);
      prev.removeFromParent();prev.userData.shadow.visible=false;hero.add(cycleModel);activeScene().add(hero)
    }
    close()
  },b,diary.style===mode?'selected':'')
}
function printShop(){
  const b=modal('세운인쇄','story','한 줄을 골라 활자로 찍어 보세요.');
  const input=textInput(b,'짧은 문구','서울에서 보낸 하루',28);
  btn('활판으로 찍기',()=>{
    const msg=input.value.trim();if(!msg)return input.focus();
    collect('활판 인쇄 · '+msg);const panel=modal('을지로 인쇄소','card','인쇄한 문구를 산책 수첩에 담았어요.');
    const c=el('canvas');c.width=960;c.height=480;panel.append(c);const g=c.getContext('2d');
    g.fillStyle='#f9e7bf';g.fillRect(0,0,960,480);g.strokeStyle='#9b302a';g.lineWidth=6;g.strokeRect(24,24,912,432);
    g.textAlign='center';g.fillStyle='#a6422b';g.font='bold 26px serif';g.fillText('乙支路     •     세 운 인 쇄',480,128);
    g.font='bold 66px serif';g.fillStyle='#302733';g.fillText(msg,480,248,811);
    g.font='bold 20px serif';g.fillText('S E O U L    W A N D E R    /    '+clockText(time.minutes),480,366);
    const a=el('a','인쇄물 저장','option main');a.download='Euljiro.png';a.href=c.toDataURL();panel.append(a)
  },b,'main')
}
const outfits={};
function newHero(){
  const model=person(0,diary.style==='hanbok',true);
  model.userData.pin(pinnedRibbon(diary));
  const companion=wornCharm(diary);
  if(companion)model.userData.clip(plush(companion));
  model.userData.wear(shoeName(worn(diary)));attachShadow(model);return model
}
function wearShoes(id){
  diary.wearing=id;
  for(const model of Object.values(outfits))model.userData.wear(shoeName(id));
  save()
}
function wearCharm(name,acquire=false){
  const before=wornCharm(diary);
  if(!clasp(diary,name,save,acquire)){toast('인형을 보관할 수 없어요. 저장 공간을 확인해 주세요.');return false}
  const next=wornCharm(diary);
  if(before!==next)for(const model of Object.values(outfits)){
    releasePlush(model.userData.clip(next?plush(next):null))
  }
  return true
}
function wearRibbon(name){
  if(!fasten(diary,name,save)){toast('리본을 저장할 공간이 부족해요.');return false}
  const ribbon=pinnedRibbon(diary);
  for(const model of Object.values(outfits))model.userData.pin(ribbon);
  return true
}
function openRibbons(){
  const b=modal('내 리본 상자','shoes','산책하며 모은 리본을 머리에 달거나 풀 수 있어요.');
  const current=pinnedRibbon(diary);
  for(const ribbon of [...ribbonCase(diary),null]){
    const title=ribbon?.name||'리본 풀기',active=(current??null)===ribbon;
    const button=btn(title,()=>{
      if(!wearRibbon(ribbon?.name??null))return;
      close();toast(ribbon?title+'  ·  머리에 달았어요.':'리본을 상자에 넣었어요.')
    },b,active?'main':'');
    button.setAttribute('aria-pressed',String(active));
    if(ribbon)button.style.borderLeft='12px solid #'+ribbon.silk.toString(16).padStart(6,'0')
  }
}
function shoeRack(){
  const b=modal('내 신발장','shoes','성수에서 만든 구두를 골라 신어 보세요.');
  const current=worn(diary);
  for(const id of [null,...pairs(diary)]){
    const pair=shoeName(id),title=pair?.title||'처음 신던 갈색 구두';
    const button=btn(title,()=>{wearShoes(id);close();toast(title+'  ·  갈아 신었어요.')},b,id===current?'main':'');
    button.setAttribute('aria-pressed',String(id===current));
    if(pair)button.style.borderLeft='12px solid #'+pair.body.toString(16).padStart(6,'0')
  }
}

function attachShadow(root,scale=1){
  let s=new T.Mesh(new T.PlaneGeometry(1.37*scale,.84*scale),w.contact);
  s.rotation.x=-PI/2;s.position.y=.052;root.add(s);
  const m=s.clone();m.scale.set(.56,.64,1);m.position.y=.054;root.add(m);
  const cast=s.clone();cast.scale.set(.7,2.21,1);cast.material=w.contact.clone();cast.material.opacity=.32;scene.add(cast);
  cast.rotation.set(-PI/2,-.66,0,'YXZ');root.userData.shadow=cast
}
function ensureActor(p){
  if(p.obj)return;
  const street=(x,z)=>oldWalls(x,z)||town.blocked(x,z);
  if(street(p.x,p.z)){
    const free=safePoint(p.x,p.z);if(free)[p.x,p.z]=free
  }
  p.obj=person(p.id);attachShadow(p.obj);p.obj.position.set(p.x,height(p.x,p.z),p.z);
  p.obj.rotation.y=p.ry;scene.add(p.obj);p.startYaw=p.ry;p.walk=walker(p,street,height)
}
function talkLabel(name){
  const particle=(name.charCodeAt(name.length-1)-0xac00)%28?'과':'와';
  return name+particle+' 대화하기'
}
function spawn(){
  hero=outfits[diary.style]=newHero();cycleModel=bike();hero.add(cycleModel);scene.add(hero);
  for(let p of people){
    if(!p.area)ensureActor(p);
    let b=p.tag=el('button','','bubble');b.setAttribute('aria-label',talkLabel(p.name));$('markers').append(b);b.onclick=()=>talk(p)
  }
  refreshBadges()
}
function refreshBadges(){
  for(let p of people){
    let ok=data.progress.includes(p.id);p.tag.classList.toggle('done',ok);p.tag.innerHTML=ok?icon('leaf'):'<b></b><b></b><b></b>'
  }
}
function turn(obj,angle,speed){obj.rotation.y+=atan2(sin(angle-obj.rotation.y),cos(angle-obj.rotation.y))*speed}
// The same residents greet the walker on both maps. A separate avatar keeps
// the original path, shop position and daily routine intact on return.
const hosts=new Map();
function visitHost(dt){
  const i=extra.current,[x,z,angle]=extra.points[i],p=people.find(p=>(p.area??(p.id===5?0:p.id-1))===i);
  if(extra.host&&extra.host.id!==p.id){
    extra.host.obj.removeFromParent();extra.host.tag.hidden=true;extra.host=null
  }
  if(hypot(x-pos.x,z-pos.z)>30){
    if(extra.host){extra.host.obj.visible=false;extra.host.tag.hidden=true}
    return
  }
  if(!extra.host){
    if(!hosts.has(p.id)){
      const obj=person(p.id),tag=el('button','','bubble');
      const resident={...p,obj,tag};
      tag.setAttribute('aria-label',talkLabel(p.name));tag.onclick=()=>talk(resident);
      $('markers').append(tag);hosts.set(p.id,resident)
    }
    const host=extra.host=hosts.get(p.id);
    host.obj.position.set(x,0,z);
    // The route can set off in the opposite direction from the district's
    // default postcard angle. Put the host in front, clear of the joystick.
    const q=extra.route?.points[1];
    const heading=q&&hypot(x-pos.x,z-pos.z)<.55?atan2(x-q[0],z-q[1]):angle;
    // Leave more headroom on the side opposite the umbrella handle.
    chooseHost:for(const bearing of new Set([heading,angle]))for(const side of [1.73,1.4,1.08,-1.73,-1.4,-1.08,.86,-.86,.71,-.71]){
      for(const ahead of [2.86,3.38,2.22,1.69]){
        if(abs(side)>1.6&&ahead<2.7)continue;
        const a=x-ahead*sin(bearing)+side*cos(bearing),b=z-ahead*cos(bearing)-side*sin(bearing);
        if([[0,0],[.38,0],[-.38,0],[0,.38],[0,-.38]].every(([dx,dz])=>
          !extra.blocked(a+dx,b+dz,true)&&!extra.blocked(a+dx,b+dz))){
          host.obj.position.set(a,0,b);host.obj.rotation.y=bearing;break chooseHost
        }
      }
    }
    extra.scene.add(host.obj)
  }
  const {obj,tag}=extra.host,v=obj.position,d=pos.distanceTo(v);
  obj.visible=camera.position.distanceToSquared(v)>.9;
  turn(obj,atan2(pos.x-v.x,pos.z-v.z),1-Math.exp(-4*dt));obj.userData.animate(elapsed,0);
  const wet=time.weather===1||time.weather===2;
  if(wet&&!extra.host.cover){
    extra.host.cover=neighborUmbrella([0x236976,0x96526a,0x677fc4,0xbb6837][i%4]);
    obj.add(extra.host.cover)
  }
  if(extra.host.cover)extra.host.cover.visible=wet;
  if(wet)obj.userData.greet(elapsed,true,false);
  const a=V(v.x,(wet?2.53:1.98)+.04*sin(elapsed*2.4),v.z).project(camera);
  tag.hidden=!obj.visible||d>8||a.z>1||a.z<0||abs(a.x)>.94||abs(a.y)>.79;
  if(!tag.hidden){
    if(!tag.firstChild||tag.classList.contains('done')!==data.progress.includes(p.id)){
      const done=data.progress.includes(p.id);tag.classList.toggle('done',done);tag.innerHTML=done?icon('leaf'):'<b></b><b></b><b></b>'
    }
    tag.style.transform='translate3d('+((a.x+1)*innerWidth/2-21.5)+'px,'+((1-a.y)*innerHeight/2-17)+'px,0)'
  }
  if(d<4.17)data.near=extra.host
}
function updatePeople(dt){
  let nearest=4.17;data.near=null;
  for(let p of people){
    if(p.area&&!town.active.has(p.area)){
      if(p.obj)p.obj.visible=false;p.tag.hidden=true;continue
    }
    ensureActor(p);
    const v=p.obj.position,d=pos.distanceTo(v);
    const strength=p.walk(elapsed,dt,time.minutes/60,!room&&d<4.4||!!data.tab);
    p.obj.visible=!room&&!exp.ride&&d<39;
    if(!p.obj.visible){p.tag.hidden=true;continue}
    if(camera.position.distanceToSquared(v)<.89){p.obj.visible=false;p.tag.hidden=true;continue}
    if(d<nearest){data.near=p;nearest=d}
    turn(p.obj,d<5?atan2(pos.x-v.x,pos.z-v.z):p.ry,1-Math.exp(-4*dt));
    p.obj.userData.animate(elapsed,strength);
    const a=V(v.x,v.y+1.965+.04*sin(elapsed*2.4+p.x),v.z).project(camera);
    p.tag.hidden=d>10||a.z>1||a.z<0||abs(a.x)>1.05||abs(a.y)>.96;
    if(!p.tag.hidden){
      const sc=clamp(5.8/d,.67,1);
      p.tag.style.transform='translate3d('+((a.x+1)*innerWidth/2-21.5)+'px,'+((1-a.y)*innerHeight/2-17)+'px,0) scale('+sc+')'
    }
  }
  if(room==='real'&&!extra.windowRide)visitHost(dt);
  $('talkBtn').classList.toggle('far',!data.near&&!nearDoor)
}

function prompts(){
  const i=locationId();nearDoor=null;
  const label=(room==='real'||streetVisit)?extra.label||places[i]:roomNames[room]||places[i];
  if($('district').textContent!==label)$('district').textContent=label;
  if(!room&&!diary.visited.includes(i)){diary.visited.push(i);save();if(diary.visited.length>1)toast(places[i]+' 도장  ·  '+diary.visited.length+'/10',1500)}
  if(!indoors()&&!exp?.ride){
    for(const [j,[name,x,z]] of spots.entries()){
      if((j===5)!==(room==='roof')||diary.found.includes(j)||hypot(x-pos.x,z-pos.z)>1.33)continue;
      diary.found.push(j);save();if(diary.found.length>1)toast('숨은 포토스팟  ·  '+name)
    }
  }
  if(roomKit)nearDoor=[room,exp.names[room]];
  if(streetVisit&&extra.atCounter())nearDoor=['market',extra.action,extra.order];
  if(room==='real'&&extra.neighbor&&!data.near)nearDoor=['market',extra.neighbor.label,extra.neighbor.open];
  if(room==='real'&&extra.board)nearDoor=['transit',extra.board.label,extra.board.open];
  if(room==='real'&&extra.stall)nearDoor=['market',extra.stall.label,extra.stall.open];
  if(room==='real'&&extra.viewpoint)nearDoor=['bridgeView',extra.viewpoint.label,extra.viewpoint.open];
  if(extra?.route?.bike)nearDoor=null;
  if(!room&&!exp?.ride){
    let d=2.94;
    for(const door of doors){
      if(cycling&&door[0]==='bike')continue;
      const n=hypot(pos.x-door[2],pos.z-door[3]);
      if(n<d){d=n;nearDoor=door}
    }
  }
  if(room==='real'&&extra.neighbor)extra.neighbor.marker.hidden=!extra.neighbor.onscreen||nearDoor?.[2]!==extra.neighbor.open;
  const b=$('nearby');b.hidden=!nearDoor;
  b.classList.toggle('transit',nearDoor?.[0]==='transit');
  b.classList.toggle('market',nearDoor?.[0]==='market');
  b.classList.toggle('bridgeView',nearDoor?.[0]==='bridgeView');
  if(nearDoor){
    const action=nearDoor[1]+(!room&&exp.names[nearDoor[0]]?' 들어가기':'');
    if(b.textContent!==action)b.textContent=action
  }
}
function visitNearby(){
  if(!nearDoor)return;
  if(typeof nearDoor[2]==='function')nearDoor[2]();else exp.activity(nearDoor[0])
}
function interact(){
  if(exp.ride){exp.off();return}
  if(data.near)talk(data.near);else if(nearDoor)visitNearby();else if(extra)extra.reset?.();else plan.activities()
}

function updateCamera(dt){
  if(extra?.lens?.(camera))return;
  if(extra?.windowRide){extra.windowRide.lens();return}
  if(room==='deck'||extra?.firstPerson){
    if(camera.fov!==(extra?.fov??60)){camera.fov=extra?.fov??60;camera.updateProjectionMatrix()}
    hero.visible=false;camera.position.copy(pos);camera.position.y+=extra?.eye??1.56;
    camera.rotation.set(-pitch,yaw,0,'YXZ');camera.updateMatrixWorld();return
  }
  if(roomKit||streetVisit){pitch=clamp(pitch,-.24,.45)}
  // At the lake the 555 m crown sits 65 degrees above the horizon.
  // Keep the orbit above ground but let the virtual lens tilt further up.
  const towerView=room==='real'&&hypot(pos.x-17837.2,pos.z-8847.1)<28;
  const lift=towerView?T.MathUtils.smoothstep(-pitch,.31,.515):0;
  // A horizontal landmark must also fit a portrait phone. The span is in
  // physical metres, so the photo may still be zoomed manually afterwards.
  const subject=data.photo&&extra?.subject;
  const span=subject?subject.span:0;
  const fit=subject?2*Math.atan(span/(2*camera.aspect*(5.1+hypot(pos.x-subject.target[0],pos.z-subject.target[1]))))*180/PI:0;
  // An umbrella can hide the subject over the player's head. Only marked
  // viewpoints request a side angle. Keep collision checks on the new ray.
  const wet=room==='real'&&time.weather===1&&!cycling&&!data.photo&&!xr?.active;
  const offset=wet&&extra?.umbrellaTurn?extra.umbrellaTurn(pos.x,pos.z,yaw,pitch):0;
  shoulder=wet?mix(shoulder,offset,1-Math.exp(-12*dt)):0;
  if(shoulder<.0001)shoulder=0;
  const narrow=shoulder?Math.min(93,2*Math.atan(.414/camera.aspect)*180/PI):0;
  const base=lift*7+Math.max(Math.min(96,fit),camera.aspect<.79?65:camera.aspect<1.2?59:53,53+Math.min(27,Math.max(0,-pitch)*76));
  const fov=mix(base,Math.max(base,narrow),Math.min(1,shoulder/.44));
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  let radius=(camera.aspect<.79?5.28:5.65),d=radius;
  const theatre=room==='real'&&data.photo&&hypot(pos.x-2454.15,pos.z-6438.75)<10.6;
  if(theatre)radius=d=7.4;
  const posed=data.photo&&data.bikeAngle;
  if(posed)radius=d=camera.aspect<.79?4.33:3.63;
  if(friendPose)radius=d=friendPose.back?2.617:3.147;
  const framing=friendPose ? .02 : posed ? .036 : .439;
  if(roomKit||streetVisit)radius=d=4.05;
  if(room==='roof')radius=d=4.21;
  // At a corner the centre ray can be clear while a wall fills half the
  // frame. Orbit a few degrees to the open side without steering the walker.
  // Leave narrow, two-sided alleys centred. Recheck the adjusted ray below.
  if(room==='real'){
    const sx=sin(yaw),sz=cos(yaw);
    const tight=side=>[1.36,2.88,4.29,5.13].some(r=>{
      const x=pos.x+r*sx+side*sz,z=pos.z+r*sz-side*sx;
      return blocked(x,z,true)||extra.underAwning?.(x,z)
    });
    const turn=cameraDrag.size?0:Number(tight(-.94))-Number(tight(.94));
    aside=mix(aside,turn*.165,1-Math.exp(-5.6*dt))
  }else aside=0;
  const orbit=yaw+aside+shoulder,dx=sin(orbit),dz=cos(orbit);
  for(let s=.28;s<radius;s+=.145){
    const xx=pos.x+s*dx,zz=pos.z+s*dz;
    const hit=(roomKit||streetVisit)?(abs(xx)>5.85||zz< -5.8):blocked(xx,zz,true);
    // A short orbit passes below a canopy but still intersects the print
    // on the wall. Leave more clearance than the .145 m sampling stride.
    if(hit||room==='real'&&extra.underAwning(xx,zz,s<=1.82)){
      d=s-(room==='real' ? .224 : .13);break
    }
  }
  camDist=d<camDist?Math.max(room==='real' ? .072 : .36,d):mix(camDist,d,1-Math.exp(-10*dt));
  const adj=1-camDist/radius;
  const closeView=1-T.MathUtils.smoothstep(camDist,1.25,room==='real'&&!data.photo?1.79:2.18);
  hero.visible=!data.hide && camDist>=1.59;
  const elev=clamp(pitch+(theatre?.177:0)+Math.atan(framing*Math.tan(fov*PI/360))+adj*.16,-.42,1.21);
  const r=camDist*cos(elev);
  const x=pos.x+r*dx,z=pos.z+r*dz;
  let y=Math.max((room?0:land(x,z))+.68,pos.y+.922+camDist*sin(elev)+adj*.76);
  // Ease to the walker's eye level when there is no room for the full orbit.
  y=mix(y,pos.y+1.49,closeView);
  if(!room&&y>2.62 && pos.z>3.7 && blocked(x+dx*1.02,z+dz*1.02,true))y=2.62;
  if(!room&&Math.abs(x)<14.3&&Math.abs(z+27)<3.15)y=Math.min(y,3.36);
  camera.position.set(x,y,z);camera.rotation.order='YXZ';
  const tilt=Math.atan2(y-pos.y-.922,r)-(theatre?.098:0)-Math.atan(framing*Math.tan(fov*PI/360))*(1-adj);
  camera.rotation.set(-mix(tilt,pitch,Math.max(closeView,lift)),viewYaw(),0);
  camera.updateMatrixWorld()
}

function move(dt){
  let dx=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
    dz=stick.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  const n=hypot(dx,dz),sprint=data.sprint||keys.has('ShiftLeft')||keys.has('ShiftRight');
  const guided=!busy&&!data.tab&&!data.photo&&extra?.steer?.(dt,n>.085,sprint,cameraDrag.size);
  const speed=cycling?(room==='real'?13.8:9.45):extra?.speed??(room==='real'?(sprint?11.2:4.28):sprint?5.75:3.29);
  if(!busy&&!data.tab&&!data.photo&&(n>.085||guided)){
    if(!cameraDrag.size&&pitch<-.13)pitch=mix(pitch,.08,1-Math.exp(-.66*dt));
    const d=dt*speed/Math.max(1,n),x=guided?guided.x:(cos(yaw)*dx+sin(yaw)*dz)*d,z=guided?guided.z:(-sin(yaw)*dx+cos(yaw)*dz)*d;
    turn(hero,atan2(x,z),1-Math.exp(-15*dt));
    const free=(xx,zz)=>!blocked(xx,zz)&&(room||!people.some(p=>{
      if(!p.obj)return false;
      const v=p.obj.position,r=hypot(v.x-xx,v.z-zz);
      return r<.51&&r<hypot(v.x-pos.x,v.z-pos.z)
    }));
    const steps=Math.ceil(Math.max(abs(x),abs(z))/.18)||1;
    for(let k=0;k<steps;k++){
      if(guided&&free(pos.x+x/steps,pos.z+z/steps)){
        pos.x+=x/steps;pos.z+=z/steps;continue
      }
      if(free(pos.x+x/steps,pos.z))pos.x+=x/steps;
      if(free(pos.x,pos.z+z/steps))pos.z+=z/steps
    }
  }

  const dest=floor(pos.x,pos.z);
  pos.y=mix(pos.y,dest,1-Math.exp(-24*dt));hero.position.copy(pos);
  let amount=hypot(pos.x-feet.x,pos.z-feet.z)/Math.max(.001,dt);
  if(cycling)hero.userData.pedal=cycleModel.userData.roll(amount*dt);
  feet.copy(pos);walk=mix(walk,clamp(amount/4.8,0,1),1-Math.exp(-13*dt));hero.userData.animate(elapsed,walk);

}
function frame(stamp){
  const raw=(stamp-clock)/1000,dt=clamp(raw,0,.08);clock=stamp;elapsed+=dt;
  if(data.diorama){network?.update(dt);data.diorama.frame(dt);return}
  if(raw>.04&&raw<.24&&data.quality==='auto'&&elapsed>3){
    if(++steady>55&&scaleFactor>.65){scaleFactor*=.84;resize();steady=0}
  }else steady=Math.max(0,steady-.25);
  if(!data.tab&&keys.has('KeyQ'))yaw+=dt*1.75;
  if(!data.tab&&keys.has('KeyR'))yaw-=dt*1.75;
  xr?.poll(dt);
  const rideCam=exp.update(elapsed);
  if(extra?.windowRide){
    extra.windowRide.advance(dt);updateCamera(dt)
  }else if(!rideCam){
    move(dt);updateCamera(dt);
    if(friendPose){
      hero.rotation.y=yaw+aside+(friendPose.back?PI:0);
      if(!friendPose.back)hero.userData.portraitPose(1,-1)
    }
  }else{
    hero.visible=false;camera.position.copy(rideCam);
    if(exp.ride.id.startsWith('cable')){
      hero.visible=!data.hide;hero.position.copy(pos);hero.position.y+=.25;hero.rotation.y=-.55;
      hero.userData.animate(elapsed,0);camera.lookAt(pos.x,pos.y+1,pos.z)
    }
    else camera.rotation.set(-pitch,yaw,0,'YXZ');
    camera.updateMatrixWorld()
  }
  if(xr?.active)xr.update();
  prompts();updatePeople(dt);
  const {night,sunOffset,leaves}=weather.update(elapsed,dt,pos,extra?.windowRide?.covered||indoors()&&room!=='real',room==='real'?roomScene:scene);
  const step=Math.floor(time.minutes/4);
  const clockLabel=clockText(time.minutes),weatherLabel=seasons[time.season]+(time.weather?' '+weathers[time.weather]:'');
  if($('time').textContent!==clockLabel)$('time').textContent=clockLabel;
  if($('season').textContent!==weatherLabel)$('season').textContent=weatherLabel;
  if(indoors()){
    roomKit?.update(elapsed,night);extra?.update?.(elapsed,camera,night,leaves,sunOffset)
  }else{
    if(pos.distanceTo(lastShadow)>5.5||step!==shadowStep){
      shadowStep=step;lastShadow.copy(pos);aim.position.copy(pos);keyLight.position.copy(pos).add(sunOffset);
      renderer.shadowMap.needsUpdate=true
    }
    for(const obj of [hero,...people.map(p=>p.obj).filter(Boolean)]){
      const s=obj.userData.shadow,f=21/sunOffset.y;
      s.position.copy(obj.position).add(V(-sunOffset.x*.023*f,.047,.645*f));
      s.visible=obj.visible&&!exp.ride&&!(s.position.z< -35&&s.position.z>-53);
      s.rotation.set(-PI/2,atan2(-sunOffset.x,28),0,'YXZ');s.scale.y=2.9*f;s.material.opacity=.32-night*.235
    }
    w.update(elapsed,camera);town.update(elapsed,camera,night,pos)
  }
  // Staged portraits, cycling and transit own their own hand poses.
  carryUmbrella(hero,time.weather===1&&hero.visible&&(!indoors()||room==='real')&&
    !cycling&&!exp.ride&&!extra?.windowRide&&!extra?.lens&&!friendPose&&!xr?.active,elapsed,diary.umbrella);
  network?.update(dt);renderer.render(activeScene(),camera)
}

function resetControls(){keys.clear();cameraDrag.clear();stick.set(0,0);padID=null;$('thumb').style.transform=''}
// Chromium sometimes skips the first click after a two-finger gesture. Give
// native clicks priority. A stationary touch still over its original button
// gets a fallback, never a swipe, cancelled touch or ordinary mouse event.
function touchButtons(){
  let held,pending,replayed;
  function clear(){held=pending=replayed=null}
  document.addEventListener('pointerdown',e=>{
    clear();
    if(e.pointerType!=='touch'||!e.isPrimary)return;
    const button=e.target.closest('#hud button,.realMap button,.journeyMap button,.comicDraw button,.baking button');
    if(button&&!button.disabled)held={button,x:e.clientX,y:e.clientY,id:e.pointerId}
  },true);
  document.addEventListener('pointercancel',clear,true);
  document.addEventListener('pointerup',e=>{
    if(!held||held.id!==e.pointerId)return;
    const press=held,{button,x,y}=press;held=null;
    if(hypot(e.clientX-x,e.clientY-y)>10)return;
    pending=press;
    setTimeout(()=>{
      if(pending!==press)return;
      pending=null;
      if(button.disabled||!button.isConnected||!button.contains(document.elementFromPoint(x,y)))return;
      replayed={x,y,time:performance.now()};button.click()
    },140)
  },true);
  document.addEventListener('click',e=>{
    pending=null;
    if(e.isTrusted&&e.detail&&replayed&&performance.now()-replayed.time<500&&
       hypot(e.clientX-replayed.x,e.clientY-replayed.y)<12){
      replayed=null;e.preventDefault();e.stopImmediatePropagation()
    }
  },true);
  window.addEventListener('blur',clear)
}
function controls(){
  touchButtons();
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
  $('talkBtn').onclick=interact;
  $('nearby').onclick=visitNearby;
  $('climateBtn').onclick=plan.climateMenu;$('return').onclick=stepOutside;
  $('dismount').onclick=()=>extra?.route?.bike?extra.stopRoute():cycle(false);$('rideExit').onclick=()=>exp.off();
  $('runBtn').onclick=()=>{$('runBtn').setAttribute('aria-pressed',String(data.sprint=!data.sprint));toast(data.sprint?'달리기':'걷기',950)};
  $('where').onclick=$('openMap').onclick=openAtlas;$('openMenu').onclick=menu;
  $('exit').onclick=close;$('overlay').onclick=e=>{if(e.target===$('overlay'))close()};
  $('openPhoto').onclick=()=>photo(true);$('exitPhoto').onclick=()=>photo(false);
  $('bikeAngle').onclick=()=>{
    if(!data.bikeAngle)data.rideView=[yaw,pitch];
    data.bikeAngle=(data.bikeAngle+1)%3;
    if(data.bikeAngle)setLook(hero.rotation.y+(data.bikeAngle===1?1.08:-1.08),.082);
    else setLook(...data.rideView);
    $('bikeAngle').textContent=['자전거 구도','반대편 구도','주행 구도'][data.bikeAngle]
  };
  $('zoom').oninput=()=>{data.zoom=Number($('zoom').value);resize()};
  $('toggleHero').onclick=()=>{if(extra?.toggleCast?.())return;data.hide=!data.hide;hero.visible=!data.hide;hero.userData.shadow.visible=hero.visible;$('toggleHero').textContent=!data.hide?'인물 숨기기':'인물 보이기'};
  $('shutter').onclick=book.snap;
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
    if(extra?.windowRide&&!data.tab&&!data.photo){
      if(e.code==='KeyV')extra.windowRide.switchView();
      else if(e.code==='KeyP')photo(true);
      else if(e.code==='Escape')extra.windowRide.skip();
      return
    }
    if(e.code==='Escape'){
      if(data.tab)close();else if(data.photo)photo(false);else if(exp.ride)exp.off();else if(room)stepOutside();else menu();return
    }
    if(data.tab)return;
    if(e.code==='KeyP'){photo(!data.photo);return}
    if(data.photo){if(e.code==='Space'){e.preventDefault();book.snap()}return}
    if(e.code==='KeyE'){interact();return}
    if(exp.ride)return
    if(e.code==='KeyM'){$('openMap').click();return}
    keys.add(e.code)
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',resetControls);
  window.addEventListener('resize',resize)
}
function endDiorama(){
  if(!data.diorama)return;
  data.diorama.dispose();data.diorama=null;invalidate()
}
function close(){
  endDiorama();
  resetControls();data.tab=null;$('overlay').hidden=true;$('overlay').className='';$('markers').hidden=$('hud').hidden=data.photo;
  $('content').replaceChildren()
}
function modal(title,tab,sub=''){
  endDiorama();
  $('toast').hidden=true;
  resetControls();data.tab=tab;$('overlay').hidden=false;$('overlay').className=tab;$('markers').hidden=$('hud').hidden=true;
  const t=el('h2',title);t.id='modalTitle';let body=$('content');body.replaceChildren(t);
  if(sub)(tab==='dialog'?t:body).append(el('small',sub));$('modal').scrollTop=0;return body
}

function talk(p){
  if(!p){toast('말풍선이 보이는 이웃에게 가까이 다가가세요.');return}
  if(pos.distanceTo(p.obj.position)>4.3){toast(p.name+'에게 조금 더 가까이 다가가세요.');return}
  hero.rotation.y=atan2(p.obj.position.x-pos.x,p.obj.position.z-pos.z);
  const body=modal(p.name,'dialog',p.job);
  const greeting=time.minutes<420?'이른 아침이네요. ':time.minutes>=1200?'밤 산책 중이군요. ':'';
  body.append(el('p',((diary.friends[p.id]||0)>1?'또 만났네요! ':greeting)+p.intro));
  const reply=el('div','','reply');body.append(reply);
  p.choices.forEach(([q,a],i)=>btn(q,()=>{
    const n=modal(p.name,'dialog',p.job);n.append(el('p',a));
    diary.friends[p.id]=Math.min(3,(diary.friends[p.id]||0)+1);collect(p.stamp);
    if(diary.friends[p.id]===3){collect(p.name+'의 손편지');n.append(el('p',p.note||['','창가에 늘 한 자리 비워 둘게요.','다음엔 궁궐 담장길도 같이 걸어요.','같은 다리에서 사계절을 담아 봐요.','야경을 볼 땐 잠시 눈을 감았다 떠 봐요.','우리의 다음 이야기는 어떤 향일까요?'][p.id]))}
    n.append(el('small','친밀도  '+'♥'.repeat(diary.friends[p.id])+'♡'.repeat(3-diary.friends[p.id])));
    let fresh=!data.progress.includes(p.id);
    if(fresh){
      data.progress.push(p.id);try{localStorage.setItem('seoul.memories1',JSON.stringify(data.progress))}catch{}
      refreshBadges()
    }
    n.append(el('small',(fresh?'새 추억을 담았어요  ·  ':'산책 수첩  ·  ')+p.stamp+'  '+data.progress.length+'/'+people.length));
    btn('산책 계속하기',()=>{close();if(fresh&&data.progress.length===people.length)toast('서울 이웃의 추억을 모두 모았어요!',3600)},n,'main')
  },reply,i?'':'main'))
}

function showGlobe(back){
  glassStudio({modal,close,renderer,state:data},null,null,null,back)
}
function menu(){
  const b=modal('Seoul Wander','help','내가 기억하고 싶은 서울');
  const row=el('div','','row');b.append(row);
  btn('산책 수첩',()=>book.journal(people),row,'main');btn('여행 앨범',book.album,row);
  const canPose=(!room||room==='real')&&!cycling&&!exp.ride&&!extra?.windowRide&&!extra?.lens&&!xr?.active;
  if(assembled(glassParts(diary)))btn('내 스노볼',()=>showGlobe(),b);
  if(charmCase(diary).length)btn('내 인형 상자',()=>openCase({renderer,modal,close,toast,portrait:canPose?friendPhoto:null},wearCharm),b);
  if(ribbonCase(diary).length)btn('내 리본 상자',openRibbons,b);
  if(pairs(diary).length)btn('내 신발장',shoeRack,b);
  btn('동네별 즐길 거리',()=>plan.activities(),b);
  btn('시간과 날씨',plan.climateMenu,b);
  btn('실제 서울 지도',streetMap,b);
  btn('실제 서울과 나의 3D 공간',()=>environment.open(),b);
  btn('친구와 걷기',()=>network.menu(),b);
  btn('VR 산책',()=>xr.menu(),b);
  b.append(el('p','왼쪽 조이스틱으로 걷고 화면을 드래그해 둘러보세요. 가게 근처에서 이름을 누르거나 이웃의 말풍선을 눌러 보세요.'));
  b.append(el('small','WASD 이동  /  Shift 달리기  /  E 대화·활동  /  M 지도  /  P 사진'));

  const q=btn('',()=>{data.quality=({auto:'high',high:'low',low:'auto'})[data.quality];label();scaleFactor=1;resize()},b);
  function label(){q.textContent='화질  ·  '+({high:'선명하게',auto:'자동',low:'가볍게'})[data.quality]}label();
  btn('시점 맞추기',()=>{yaw=hero.rotation.y-PI;pitch=.09;close()},b);
  btn('산책으로 돌아가기',close,b)
}

// Keep the player's feet on the path. The normal orbit still checks walls,
// signs and awnings. Only the pose, the hand prop and the lens are temporary.
function friendPhoto(style,back){
  close();photo(true);
  const toy=back?null:plush(style);
  if(toy){toy.position.set(.369,.601,.243);toy.scale.setScalar(.496);hero.add(toy)}
  friendPose={back,style,toy,rotation:hero.rotation.y,yaw,pitch};
  // Start with a clear gap between the two faces. Only adjust the
  // initial portrait angle at a counter, leaving the orbit free to drag.
  if(room==='real'&&!back)for(const {door:[x,z]} of charmShops){
    const dx=pos.x-x,dz=pos.z-z,d=hypot(dx,dz);
    if(d<1.25||d>4.3)continue;
    const side=dx*cos(yaw)-dz*sin(yaw),depth=dx*sin(yaw)+dz*cos(yaw);
    if(depth>0&&abs(side)<1.14){
      yaw+=atan2(side,depth)-(side>0?1:-1)*Math.asin(1.14/d);
      break
    }
  }
  pitch=back ? .141 : .047
}
function photo(on){
  if(!on&&friendPose){
    releasePlush(friendPose.toy);hero.rotation.y=friendPose.rotation;
    setLook(friendPose.yaw,friendPose.pitch);friendPose=null
  }
  if(!on&&data.bikeAngle)setLook(...data.rideView);
  data.bikeAngle=0;
  $('bikeAngle').hidden=!cycling;$('bikeAngle').textContent='자전거 구도';
  if(!on)extra?.photoClosed?.();
  if(on){extra?.rememberWalk?.();clearTimeout(toastTimer);$('toast').hidden=true}
  resetControls();data.photo=on;$('photo').hidden=!on;$('hud').hidden=$('markers').hidden=on;
  $('toggleHero').hidden=!!extra?.windowRide&&on;
  data.hide=false;hero.visible=!extra?.windowRide;$('toggleHero').textContent='인물 숨기기';data.zoom=1;$('zoom').value=1;resize()
}

function capture(){
  const print=extra?.printPhoto?.(renderer,camera);
  if(print)return print;
  renderer.render(activeScene(),camera);
  let image=$('game');
  if(room==='real'){
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=image.width;c.height=image.height;g.drawImage(image,0,0);
    g.font=Math.max(11,Math.round(Math.min(c.width,c.height)/58))+'px sans-serif';
    g.textAlign='right';g.fillStyle='white';g.shadowColor='#160c19';g.shadowBlur=4;
    g.fillText('© OpenStreetMap contributors · ODbL',c.width-11,c.height-10);image=c
  }
  const place=extra?.snapshot?.()||$('district').textContent;
  const together=friendPose&&hero.visible;
  return {src:image.toDataURL('image/jpeg',.965),stamp:extra?.photoStamp,workshop:extra?.portrait?.stall?.station?.craft!==undefined?extra.portrait.stall.station.key:undefined,place:together?place+' · '+friendPose.style.name+(friendPose.back?' · 뒷모습':' · 함께 산책'):place}
}
function rideUI(on){
  for(const id of ['joystick','actions','openMap','where','openMenu','climateBtn'])$(id).hidden=on;
  $('rideExit').hidden=!on;if(on&&cycling)cycle(false)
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
  w=await world(scene,f=>track.style.width=(5+89*f)+'%');
  town=city(scene,w,invalidate,e=>{console.error(e);toast('동네를 불러올 수 없어요. 지도로 다시 시도해 주세요.')});
  weather=climate(scene,w,town,hemi,keyLight,fill,time);
  plan=guide({modal,close,go,loc:locationId,approach,openReal:streetMap,weatherChange:invalidate});
  book=makeDiary({modal,showGlobe,toast,close,go,showMap:openAtlas,capture});
  exp=experiences({scene,modal,toast,close,travel,enter,rebuild,setLook,photo,subway:()=>plan.atlas(true),write:book.write,room:()=>room,
    print:printShop,dress,cycle,now:()=>elapsed,position:()=>pos,rideUI,park:()=>town.active.get(9)?.group.userData});
  spawn();controls();travel(...routes[0]);
  const context={enterStore,wearCharm,wearRibbon,cycle,modal,toast,close,enter,travel,leave,renderer,camera,scene,hero:()=>hero,pos,xrStep:()=>go((locationId()+1)%places.length),state:data,room:()=>room,stick,
    viewYaw,yaw:()=>yaw,pitch:()=>pitch,rotate:a=>yaw+=a,world:w,resetControls,sceneNow:activeScene,interact,now:()=>elapsed,climate:time,extra:()=>extra,locationId,setLook,photo};
  ({environment,network,xr}=extensions(context));
  window.addEventListener('pagehide',save);
  frame(performance.now());renderer.setAnimationLoop(frame);
  // Share a trailhead without serialising a player's diary or current location.
  const link=new URL(location.href);
  const startId=['bukchon','gwanghwamun','cheonggyecheon','namsan','ikseon','euljiro','hangang','hongdae','seongsu','jamsil'].indexOf(link.searchParams.get('street'));
  if(startId>=0)await environment.start(startId);
  else if(link.searchParams.get('map')==='seoul')await environment.map();
  else if(link.searchParams.has('street'))await environment.byway(link.searchParams.get('street'));
  track.style.width='100%';
  requestAnimationFrame(()=>{document.body.dataset.ready='true';$('loader').style.opacity=0;setTimeout(()=>$('loader').hidden=true,465)});
}
start().catch(e=>{
  console.error(e);document.querySelector('#loader p').textContent='서울을 불러오지 못했어요. WebGL과 연결을 확인해 주세요.';
  btn('다시 불러오기',()=>location.reload(),$('loader'))
});
