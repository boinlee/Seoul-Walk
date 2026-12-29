import * as T from 'three';
import {makeKit} from './districts/kit.js';
import {diary,collect,save,btn,el,$} from './journey.js';
import {roomNames} from './districts/city.js';
export function bike(){
  const g=new T.Group(),k=makeKit(g),c=0xbc383a;
  for(let z of [-.634,.634]){
    const m=new T.Mesh(new T.TorusGeometry(.367,.042,8,32),new T.MeshStandardMaterial({color:0x352435}));
    m.rotation.y=Math.PI/2;m.position.set(0,.405,z);g.add(m);
    for(let l=0;l<12;l++)k.rod([0,.405,z],[0,.405+.354*Math.sin(l*Math.PI/6),z+.354*Math.cos(l*Math.PI/6)],.008,0xe5e2c7)
  }
  const a=[0,.405,-.634],b=[0,.932,-.17],d=[0,.415,0],f=[0,.83,.49];
  for(const [p,q] of [[a,b],[b,d],[d,a],[b,f],[d,f],[f,[0,.405,.634]],[f,[0,1.165,.39]]])k.rod(p,q,.033,c);
  k.rod([-.34,1.165,.39],[.34,1.165,.39],.029,0x412c2b);k.ball(0,.935,-.153,.143,.056,.212,0x613c2d);
  k.box(0,.926,.731,.388,.233,.321,0xa56942);
  for(let i=0;i<3;i++)k.box(0,.832+i*.082,.731,.396,.027,.335,0xdda268);
  k.finish();g.visible=false;return g
}
export function experiences(api){
  const {scene,modal,toast,close,travel,enter,rebuild,setLook,photo,subway,write}=api;
  const busk=new Audio(new URL('./assets/hongdae.mp3',import.meta.url));busk.preload='none';
  const van=new T.Group(),cab=makeKit(van);
  cab.box(0,.39,0,1.969,.762,1.534,0xc63936);cab.box(0,1.895,0,2.07,.18,1.651,0xf5c666);
  for(const i of [-1,1])for(const j of [-1,1])cab.cyl(i*.91,1.336,j*.69,.051,1.23,0x49323a);
  cab.cyl(0,2.3,0,.061,.78,0x43363d);cab.finish();scene.add(van);van.visible=false;
  const fire=new T.Group();scene.add(fire);
  let ride=null,started=-100,activeFire=false;
  const bursts=[];
  for(let j=0;j<8;j++){
    const count=104,g=new T.BufferGeometry(),p=new Float32Array(count*3*6),velocity=[];
    const color=new T.Color([0xffb351,0xff4165,0x40d7ff,0xffe07e][j%4]);
    const colors=new Float32Array(p.length);
    for(let i=0;i<count;i++)for(let k=0;k<6;k++)
      color.clone().multiplyScalar((1-k/6)**2).toArray(colors,(i*6+k)*3);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    g.setAttribute('position',new T.BufferAttribute(p,3));
    const m=new T.Points(g,new T.PointsMaterial({size:.234,vertexColors:true,fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    m.position.set(10*Math.sin(j*2.5),8+(j*13%6),96+(j*3%7));m.frustumCulled=false;
    for(let i=0;i<count;i++)velocity.push(new T.Vector3().randomDirection().multiplyScalar(3+Math.random()*2.12));
    bursts.push({m,p,velocity});fire.add(m)
  }
  fire.visible=false;
  const names={cafe:'커피 주문과 편지',books:'책 펼치기',palace:'한복 체험',home:'내 방 꾸미기',print:'활판 인쇄 체험',gallery:'전시 감상',station:'열차 타기',gift:'소품 고르기'};
  function choose(title,choices,verb='간직했어요.'){
    const b=modal(title,'story','마음에 드는 것을 하나 골라 보세요.');
    for(const item of choices)btn(item,()=>{collect(item);close();toast(item+' · '+verb)},b)
  }
  function explode(){
    diary.climate.mode='fixed';diary.climate.minutes=1320;save();setLook(Math.PI,-.251);api.position().set(0,0,76.8);
    started=api.now();activeFire=true;collect('한강 불꽃 축제 티켓');close()
  }
  function activity(id){
    if(names[id]&&api.room()!==id){enter(id);return}
    const title=roomNames[id];
    switch(id){
      case 'cafe':{
        const b=modal('달빛다방','story','창가에 앉아 오늘의 서울을 떠올려 보세요.');
        for(const s of ['은행잎 밤 라테','따뜻한 유자차','핸드드립 커피'])btn(s+' 주문',()=>{collect(s);close();toast('주문하신 '+s+' 나왔습니다!')},b);
        btn('편지 쓰기',write,b,'main');break
      }
      case 'books':{
        const b=modal('소담책방','story','창작 단편 두 편을 준비했어요.');
        for(const [name,lines] of [
          ['은행잎 한 장',['편지 봉투를 여니 글자 하나 없이 노란 부채가 들어 있었다. 나는 창밖을 보았다. 골목을 덮은 저 많은 편지 가운데 꼭 한 장이 내게 왔다.','답장은 푸른 잎으로 써야지. 빈 봉투를 책에 끼우고, 봄까지 읽을 두꺼운 소설을 한 권 골랐다.']],
          ['다리 위의 저녁',['다리 밑 물에는 건너편 가게가 하나 더 있다. 문은 꼭 저녁에만 열린다. 마른 신발로는 들어갈 수 없는 곳.','오늘따라 손님이 많다. 물고기들이 모두 불빛 쪽으로 꼬리를 휘저으며 가고 있다.']]]){
          const page=i=>{const t=modal(name,'story','소담 문고  ·  '+(i+1)+' / 2');t.append(el('p',lines[i]));btn(i?'책갈피 간직하기':'다음 장',()=>{if(!i)return page(1);collect(name+' 책갈피');close();toast('책갈피를 수첩에 끼웠어요.')},t,'main')};
          btn(name,()=>page(0),b)
        }break
      }
      case 'home':{
        const b=modal('내 방 꾸미기','story','고른 소품은 다음 방문에도 그대로 남아요.');
        for(const [key,label,values] of [['wall','벽지',['크림','민트','장밋빛']],['rug','카펫',['벽돌색','바다색','겨자색']],['plant','화분',['몬스테라','벚나무','해바라기']]]){
          b.append(el('h3',label));const row=el('div','','row');b.append(row);values.forEach((v,i)=>btn(v,()=>{diary.decor[key]=i;save();rebuild();activity('home')},row,'mini '+(diary.decor[key]===i?'selected':'')))
        }
        btn('꾸미기 완료',close,b,'main');break
      }
      case 'station':subway();break;
      case 'palace':api.dress();break;
      case 'gallery':{
        const b=modal('빛이 머문 공장','story','성수 기획전 · 붉은 벽돌 사이에서');
        b.append(el('p','철골과 유리창을 지나는 빛은 매일 다른 그림을 만듭니다. 전시장 안을 걸으며 가장 오래 머물고 싶은 색을 골라 보세요.'));
        btn('나만의 전시 사진 찍기',()=>{collect('성수 전시 티켓');close();photo(true)},b,'main');break
      }
      case 'print':api.print();break;
      case 'gift':choose('온점 소품실',['필름 카메라 키링','꽃잎 유리병','익선동 성냥갑']);break;
      case 'flea':choose('토요일 장터',['빈티지 레코드','손뜨개 가방','홍대 배지']);break;
      case 'popup':choose('성수 팝업스토어',['한정판 스티커','나무 향 시향지','성수 캔버스 백']);break;
      case 'busk':{
        const b=modal('골목의 작은 무대','story','오리지널 기타 연주 · 홍대의 늦은 오후');
        btn(busk.paused?'기타 연주 듣기':'연주 멈추기',()=>{
          if(busk.paused){busk.currentTime=0;busk.play().catch(()=>toast('브라우저에서 소리를 허용해 주세요.'));collect('버스킹 티켓')}else busk.pause();
          close()
        },b,'main');break
      }
      case 'roof':case 'deck':enter(id);break;
      case 'bike':api.cycle();break;
      case 'fireworks':{
        const b=modal('한강의 여름밤','story','밤 10시로 시간을 맞추고 수면 너머의 불꽃을 24초간 감상해요.');
        btn('불꽃놀이 시작',explode,b,'main');break
      }
      case 'picnic':choose('돗자리 위의 피크닉',['과일 바구니','따끈한 한강 라면','김밥과 사이다'],'강바람과 함께 즐겼어요.');break;
      case 'lake':setLook(0,-.092);photo(true);break;
      case 'wheel':case 'carousel':case 'cable':case 'cableDown':{
        ride={id,start:api.now(),from:api.position().clone()};
        const cable=id.startsWith('cable');
        collect(cable?'남산 케이블카 승차권':id==='wheel'?'대관람차 표':'회전목마 표');
        setLook(id==='wheel'?Math.PI:cable?-.26:Math.PI,.095);close();api.rideUI(true);break
      }
    }
  }
  function off(done=false){
    if(!ride)return;
    const {id,from}=ride;ride=null;van.visible=false;api.rideUI(false);
    const endpoint=id==='cable'?[20.86,-52.3,Math.PI,.08]:[21.25,-34.03,0,-.3];
    if(done&&id.startsWith('cable'))travel(...endpoint);else travel(from.x,from.z,0,.036)
  }
  function update(t){
    if(!busk.paused&&api.position().distanceTo(new T.Vector3(-75,0,21))>27)busk.pause();
    if(activeFire){
      const dt=t-started;fire.visible=dt<24;
      if(!fire.visible)activeFire=false;
      for(const [j,{m,p,velocity}] of bursts.entries()){
        const a=(dt-j*.61)%4.88;
        m.visible=a>=0&&a<2.46;if(!m.visible)continue;
        m.material.opacity=Math.min(1,(2.46-a)*.83);
        for(const [i,v] of velocity.entries()){
          for(let k=0;k<6;k++){
            const age=Math.max(0,a-.034*k),d=1-Math.exp(-age*1.67),n=(i*6+k)*3;
            p[n]=v.x*d;p[n+1]=v.y*d-.89*age*age;p[n+2]=v.z*d
          }
        }
        m.geometry.attributes.position.needsUpdate=true
      }
    }
    if(!ride)return null;
    const {id,start}=ride,dt=t-start;
    if(id==='wheel'){
      const park=api.park();
      if(dt>=park.cabinPeriod){off(true);return null}
      const [x,y,z]=park.cabinPose(t,start);setLook(-.73,Math.atan2(y-3,22));return new T.Vector3(143+x,y,76+z)
    }
    if(id==='carousel'){
      if(dt>=14){off(true);return null}
      const a=t*.31;setLook(-a-Math.PI/2,.075);return new T.Vector3(156+2.46*Math.cos(a),2.47+.139*Math.sin(t*1.937),76.42+2.46*Math.sin(a))
    }
    if(dt>9.8){off(true);return null}
    const f=T.MathUtils.smoothstep(dt,0,9.8),u=id==='cable'?f:1-f;
    van.visible=true;van.position.set(21.25-.39*u,1.44+7.08*u,-34.7-18.25*u);api.position().copy(van.position);return van.position.clone().add(new T.Vector3(3.97,2.66,5.61))
  }
  return {activity,names,update,off,get ride(){return ride}}
}
