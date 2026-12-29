// One reusable character per stall type. Moving between streamed blocks
// must never keep the retired kits or their sign textures alive.
import {person} from '../people.js';
import {btn,el,collect,diary} from '../journey.js';

const booths=[
  ['붕어빵','미소','틀을 막 열었어요. 꼬리 쪽이 제일 바삭해요. 어떤 걸로 드릴까요?',
    ['팥 붕어빵','얇은 꼬리부터 와삭. 팥소가 아직 뜨거워서 봉투를 살짝 열어 두었어요.'],
    ['슈크림 붕어빵','노란 크림이 한입 가득 번져요. 봉투 구석에 작은 붕어 그림도 있네요.']],
  ['계절 꽃','다온','산책길에 어울리는 꽃 한 송이 골라 보세요. 수첩에 끼우기 좋게 다듬어 드릴게요.',
    ['노란 프리지어','나란히 달린 꽃망울에 코를 대니 레몬 향이 나요.'],
    ['분홍 소국','꽃잎이 다치지 않게 종이로 감싸고 초록 리본을 묶었어요.']],
  ['과일청','은수','창가에서 천천히 익힌 청이에요. 오늘은 어떤 향이 끌려요?',
    ['유자차','잔 바닥에 가라앉은 유자 껍질을 숟가락으로 한 번 더 떠먹었어요.'],
    ['자두 에이드','얼음 사이로 붉은 물이 번져요. 컵을 돌리니 해 질 녘 하늘과 같은 색이에요.']],
  ['군밤','해솔','톡, 하고 껍질이 벌어졌네요. 한 봉지 담아 드릴까요?',
    ['따끈한 군밤','두 손으로 종이봉투를 쥐고 있으니 손끝부터 따뜻해졌어요.'],
    ['꿀밤 꼬치','불에 살짝 그을린 밤에 꿀이 얇게 입혀졌어요. 한 알씩 빼 먹으며 걸어요.']],
  ['책방','서진','가벼운 책 한 권 들고 가세요. 어느 쪽이 더 궁금해요?',
    ['골목 시집','한 페이지마다 동네 이름이 하나씩 적혀 있어요. 오늘 걸어온 길을 먼저 펼쳤어요.'],
    ['손바닥 지도책','모퉁이마다 연필로 그린 작은 고양이가 숨어 있어요.']],
  ['사진전','우진','빛이 들어오는 시간마다 같은 골목도 달라지더라고요. 엽서 한 장 골라 보세요.',
    ['해 질 녘 엽서','건물 사이로 길게 늘어진 그림자가 익숙해요.'],
    ['푸른 밤 엽서','남색 하늘 아래 가게마다 다른 불빛이 켜졌어요.']],
  ['도예','지운','방금 가마에서 꺼냈어요. 손에 편하게 잡히는 그릇이 있나요?',
    ['비취색 찻잔','손가락 끝에 잔잔한 물결처럼 유약 자국이 느껴져요.'],
    ['매화 종지','작은 꽃잎 다섯 장이 접시 가장자리를 감싸고 있어요.']],
  ['책갈피','서우','책을 펼칠 때마다 강바람이 불면 좋겠어요. 어떤 책갈피가 좋으세요?',
    ['나루 은행잎 책갈피','노란 잎맥 사이로 한강의 잔물결이 비쳐요.'],
    ['나루 종이배 책갈피','책 모서리에 조그만 배를 띄웠어요.']],
  ['노을 필름','여름','필름 한 장 남았는데 같이 찍을래요? 가로등에 불이 막 들어왔어요.',
    ['송파의 노을 필름','빛이 살짝 샌 사진 뒤에 오늘 걸은 길을 적었어요.'],
    ['송파의 흑백 필름','흑백으로 보니 가로수 그림자가 유난히 길어요.']],
  ['호수 엽서','우림','호수에 일렁이는 달을 색연필로 그렸어요. 한 장 골라 보세요.',
    ['석촌호수 달 엽서','종이 위 은박 달이 손을 기울일 때마다 빛나요.'],
    ['석촌호수 꽃 엽서','물에 내려앉은 꽃잎을 작은 점으로 찍어 두었어요.']]
];
const actors=[];
export function streetMarket(ctx,space,pause){
  const active=new Map(),{pos}=ctx;
  let next=0;
  function greet(stall){
    pause();
    const [name,merchant,intro,...choices]=booths[stall.kind];
    const place=stall.title||space.road||name+' 노점';
    const panel=ctx.modal(merchant,'dialog',stall.title||place+' · '+name);
    panel.append(el('p',intro));
    const row=el('div','','reply');panel.append(row);
    choices.forEach(([item,line],i)=>btn(item,()=>{
      const fresh=!diary.collection.includes(item);
      collect(item);
      const receipt=ctx.modal(item,'dialog',place);
      receipt.append(el('p',line),el('small',fresh?'산책 수첩에 기념품을 담았어요.':'산책 수첩에 이미 담아 둔 기념품이에요.'));
      btn('산책 계속하기',ctx.close,receipt,'main')
    },row,i?'':'main'))
  }
  function scan(){
    const stalls=space.stalls().map(s=>({s,d:Math.hypot(pos.x-s.x,pos.z-s.z)}))
      .filter(q=>q.d<19).sort((a,b)=>a.d-b.d);
    const needed=new Set(),kinds=new Set();
    for(const {s} of stalls){
      if(kinds.has(s.kind))continue;
      kinds.add(s.kind);needed.add(s);
      if(needed.size===2)break
    }
    for(const [s,actor] of active)if(!needed.has(s)){
      actor.removeFromParent();active.delete(s)
    }
    for(const s of needed){
      if(active.has(s))continue;
      const actor=actors[s.kind]??=person([10,7,9,8,11,8,7,6,4,3][s.kind]);
      actor.position.set(s.x,s.y??.46,s.z);actor.rotation.y=Math.atan2(pos.x-s.x,pos.z-s.z);
      space.scene.add(actor);active.set(s,actor)
    }
    space.stall=null;
    const nearest=stalls[0];
    if(!nearest||nearest.d>4.65)return;
    const {s}=nearest;
    // Ignore the cart's own footprint, but never talk through a shop wall.
    for(let j=.15;j<.86;j+=.15){
      if(space.blocked(pos.x+(s.x-pos.x)*j,pos.z+(s.z-pos.z)*j,true,s.wall))return
    }
    space.stall={label:booths[s.kind][0]+' 구경하기',open:()=>greet(s)}
  }
  return t=>{
    if(t>=next){next=t+.12;scan()}
    for(const [s,actor] of active){
      const a=Math.atan2(pos.x-s.x,pos.z-s.z)-actor.rotation.y;
      actor.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*.17;
      actor.userData.animate(t,0)
    }
  }
}
