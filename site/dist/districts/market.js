import {cartRecord} from './sindang.js';
import {workRecord} from './railwork.js';
import {glassStudio} from './glassstudio.js';
import {openCounter} from './charmcase.js';
import {openChapter} from './boriclub.js';
import {seaRecord} from './seabays.js';
import {shopRecord} from './yongsanwalk.js';
import {ribbons} from '../ribbons.js';
import {pondGifts} from './pondgifts.js';
import {openFair} from './redcollect.js';
import {souvenir} from './marketsouvenir.js';
import {brewTea} from './fieldbook.js';
import {editFilm} from './cinemaclub.js';
import {mailDesk} from './postcard.js';
import {bake} from './fishcake.js';
import {letterSign} from './signpaint.js';
import {chooseFrame} from './filmprint.js';
// One reusable character per stall type. Moving between streamed blocks
// must never keep the retired kits or their sign textures alive.
import {person} from '../people.js';
import {btn,el,collect,diary,fishStudio,openCinema,openCreekCard} from '../journey.js';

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
    ['석촌호수 꽃 엽서','물에 내려앉은 꽃잎을 작은 점으로 찍어 두었어요.']],
  ['리본','나리','오늘 들여온 천으로 리본을 만들었어요. 어떤 색으로 머리를 묶어 드릴까요?',
    [ribbons[0].name,'하얀 천에 노란 실로 꽃술을 수놓았어요. 작은 배꽃 핀도 곁들였어요.'],
    [ribbons[1].name,'가로등 아래에서 천을 뒤집으니 자줏빛 안감이 반짝여요.']],
  ['수채화','유진','가게 문을 열기 전에 골목을 한 장씩 그려요. 마음에 드는 그림이 있나요?',
    ['북아현 창문 그림','유리창의 주황색이 아직 마르지 않았어요. 조심스레 수첩을 펼쳐요.'],
    ['북아현 지붕 그림','기와 사이에 웅크린 고양이까지 그려 넣었네요.']],
  ['음반','윤재','이 골목은 저녁이면 공연을 보러 온 사람들로 북적여요. 음반 포장지로 만든 걸 하나 골라 봐요.',
    ['상수 음반 책갈피','검은 동그라미에 민트색 딱지가 붙어 있어요. 가운데 바늘구멍으로 가로등을 봤어요.'],
    ['상수 공연 초대장','안쪽에 작은 공연장까지 가는 골목길이 그려져 있어요.']],
  ['다실','보라','찻잔을 천천히 돌려 보세요. 잔 안에 뜬 꽃잎처럼 저녁이 천천히 흘러가요.',
    ['독막로 꽃차','작은 국화 한 송이가 찻물 안에서 다시 피었어요.'],
    ['독막로 오미자차','한 모금에 신맛이, 두 모금에 단맛이 나요. 잔에 햇살이 반짝였어요.']],
  ['소풍 바구니','하나','한강에서 소풍을 즐기려고요? 바구니에 간식과 돗자리를 같이 챙겨 드릴게요.',
    ['체크 돗자리','잔디에 돗자리를 펴고 한참 누워 있었어요. 구름이 하나씩 지나가요.'],
    ['한강 소풍 바구니','보자기를 풀자 달걀 샌드위치와 귤 두 개가 나란히 놓여 있어요.']],
  ['한강 라면','단우','보글보글, 바로 지금이 제일 맛있어요. 마지막에 뭘 넣어 드릴까요?',
    ['달걀 한강 라면','따끈한 국물 위로 노란 달이 하나 더 떴어요.'],
    ['치즈 한강 라면','라면을 들어 올리니 고소한 치즈가 길게 따라와요.']],
  ['떡볶이','연주','떡이 양념을 쏙 머금었어요. 오늘은 어떤 맛으로 드릴까요?',
    ['신당 밀떡 한 접시','가느다란 밀떡에 빨간 양념이 쏙 배었어요. 단무지를 한 입 곁들여요.'],
    ['신당 치즈 떡볶이','포크를 들어 올리자 치즈가 창문 너머 전깃줄처럼 길게 늘어났어요.']],
  ['종이 공방','규리','가게 문을 열기 전에 오늘의 하늘을 한 장씩 찍어 냅니다. 마음에 드는 색을 골라 볼래요?',
    ['행당 하늘 판화','파란 잉크가 마르면 흰 구름 옆에 날짜를 적어 보세요.'],
    ['행당 노을 판화','주홍빛 구름 두 장을 겹쳐 찍었어요. 가장자리에 저녁 햇살이 비치네요.']],
  ['꽃다발','수빈','바람길을 따라 산책하러 가세요? 걸을 때마다 살랑이는 꽃을 조금 묶어 드릴게요.',
    ['자양 살구 장미','살구색 꽃잎 위에 동그란 물방울이 맺혔어요.'],
    ['자양 노란 소국','노란 소국 사이로 은빛 유칼립투스 잎이 빼꼼 고개를 내밀어요.']],
  ['소풍 도시락','경호','다리를 건너기 전에 잠깐 쉬어 가요. 오늘은 도시락에 뭘 담을까요?',
    ['나루 꼬마김밥','고소한 참기름 냄새가 보자기 밖으로 솔솔 새어 나와요.'],
    ['나루 만두 도시락','나무 찬합 한쪽에 노란 단무지와 간장 종지를 챙겼어요.']],
  ['극장','은별','마지막 전차를 따라 서울의 노을에서 밤까지 가 볼래요? 상영 시간은 22초예요.'],
  ['활판소','한결','오늘 눈에 담은 서울을 종이에 찍어 봐요. 여행 앨범에서 사진을 골라도 좋아요.'],
  ['매듭','선아','가게 앞에 보리가 앉아 있던가요? 요즘은 저 고양이 발을 닮은 매듭을 지어요. 어떤 색이 좋아요?',
    ['보리 발바닥 매듭','살구색 실 다섯 가닥을 동그랗게 맺어 작은 발자국을 만들었어요.'],
    ['숲길 초록 매듭','철길처럼 가지런한 초록 실 두 줄을 가방 고리에 걸었어요.']],
  ['사진관','정원','네 장을 찍어 한 장의 사진으로 드릴게요. 혼자 찍어도 좋고, 저랑 나란히 서도 좋아요.'],
  ['책방','연우','마지막 장이 비어 있는 책들이에요. 어떤 결말이 어울릴지 골라 주실래요?'],
  ['필름','도하','첫차가 지나갈 때부터 막차가 돌아올 때까지 그렸어요. 어느 순간을 간직하고 싶으세요?'],
  ['수제화','민재','긴 산책에 어울리는 한 켤레를 만들어 봐요. 가죽을 고르고 좋아하는 색으로 끈을 매면 바로 신고 나갈 수 있어요.'],
  ['네온 간판','세진','해가 지면 이 골목이 내 작업장이에요. 오늘 마음에 남은 말을 적어 주실래요? 유리관을 구부려 불빛으로 만들어 드릴게요.'],
  ['종이 간판','소율','종이학 날개 안에 소원을 적곤 했어요. 오늘은 가게 앞에 걸 종이 등 안에 한 줄 넣어 볼까요?'],
  ['천 간판','재희','조각보를 잇고 나면 새벽이 와요. 천 위에 수놓고 싶은 글씨를 고르면 골목에서 함께 사진을 찍어요.'],
  ['붕어빵','소미','수업이 끝날 때쯤이면 여기까지 빵 냄새가 난대요. 오늘은 같이 구워 볼래요? 팥이랑 슈크림을 준비했어요.'],
  ['등불 사진','은호','달토끼와 나비, 청룡을 사진 한 장에 담아 드려요. 앨범에 저장한 사진이 있으면 그 자리에 넣고, 빈 곳은 등불 그림으로 채울게요.'],
  ['달항아리','가람','물레에 흙을 올려 놨어요. 가운데를 살짝 눌러 볼까요? 완성한 그릇은 안국 달빛 전시와 익선 달꽃다실에서도 만날 수 있어요.'],
  ['꽃차','연우','꽃잎이 다 펴질 때까지 천천히 기다려 보세요. 북촌에서 빚어 오신 도자기가 있다면 찻상에 나란히 올려 드릴게요.'],
  ['숲 우체국','송이','성수까지 걸어갈 나에게 한 줄 남겨 볼래요? 뚝섬역에서 비행기를 타면 날개 소인을 찍어 드려요.'],
  ['편지창고','율','벽돌 창고에서 출발한 편지는 성동교 숲 우체국으로 가요. 우표를 붙여 볼까요?'],
  ['필름상회','윤슬','마음에 든 순간이 있었나요? 찍어 둔 사진으로 영화를 만들어 봐요.'],
  ['솔바람 찻집','하람','산바람에 손이 차가워졌죠? 향이 좋은 꽃과 열매를 준비했어요.'],
  ['별사탕 풍선','나래','여기서 한강까지 어떤 색으로 채워 볼까요?',
    ['딸기우유 풍선','지상철이 지나갈 때마다 분홍 풍선이 한 뼘씩 날아올랐어요.'],
    ['파란 소다 풍선','유리창에 비친 구름 옆에 작은 파란 점을 더했어요.']],
  ['수박 한 조각','청이','해가 기울어도 한낮의 단맛은 남아 있어요. 한 컵 드릴까요?',
    ['빨간 수박컵','작은 나무 포크로 마지막 한 조각까지 콕 찍어 먹었어요.'],
    ['노란 망고컵','강바람을 기다리며 벤치에서 망고를 나누어 먹었어요.']],
  ['나루 한지등','온유','창호지 틈으로 비치는 빛은 참 편안하죠. 마음에 드는 불빛을 골라 보세요.',
    ['살구빛 한지등','둥근 살구 한 알이 종이 안에서 환하게 익어 가요.'],
    ['달빛 한지등','처마 밑에 걸어 두고 싶은 보름달 한 조각이에요.']]
];
const actors=[];
export function streetMarket(ctx,space,pause){
  const active=new Map(),{pos}=ctx;
  let next=0;
  // Turn both walkers to the lens only for the souvenir portrait. Going
  // back to the walk restores the approach heading, including on a course.
  function pose(stall,caption,choice){
    const yaw=ctx.yaw(),pitch=ctx.pitch(),hero=ctx.hero(),rotation=hero.rotation.y;
    const a=Math.atan2(pos.x-stall.x,pos.z-stall.z)+.372;
    ctx.close();ctx.setLook(a,.046);hero.rotation.y=a;
    space.portrait={stall,caption};
    const shopHost=stall.station||stall.hillside;
    const item=stall.nightMarket||stall.letterStand||stall.streetCart||shopHost;
    const release=item&&souvenir(hero,item,choice);
    const m=stall.maker||stall.baker||stall.nightMarket||stall.fair||stall.garden||stall.ribbon||stall.letterStand||stall.streetCart||shopHost;
    if(m){
      ctx.setLook(m.angle,0);hero.rotation.y=m.angle;
      space.lens=camera=>{
        // Pose for the picture beside the maker. Only move the displayed
        // model while the shutter is open, never the walk or its saved point.
        const [hx,hz]=m.at(m.walker??.975,2.133);
        hero.position.set(hx,0,hz);
        const angle=Math.max(-.54,Math.min(.54,ctx.yaw()-m.angle));
        if(shopHost){
          // The bookshop's opposite awning extends into this narrow lane.
          const radius=m.portraitRadius??(m.key==='hillbook'?6.825:m.book===3?7.19:8.348);
          const short=stall.chapter&&radius<6;
          // Keep the two window toys on either side of the walkers' heads.
          const [hx,hz]=stall.companion||stall.glass?m.at(-.842,2.07):short?m.at(-1.01,1.62):m.at(-1.3,2.52);
          const [x,z]=m.at(radius*Math.sin(angle),radius*Math.cos(angle));
          hero.position.set(hx,0,hz);hero.visible=!ctx.state.hide;hero.userData.portraitPose(1,-1);
          const seller=active.get(stall);
          if(seller){seller.rotation.y=m.angle;seller.userData.portraitPose(1,-1)}
          camera.position.set(x,Math.max(.32,2.296+ctx.pitch()*radius),z);
          camera.fov=Math.min(108,Math.atan(Math.max(short?4.614:m.book===3?3.664:4.152,4.224/camera.aspect)/radius)*360/Math.PI);
          // Tighten the framing on the souvenir as the user zooms in.
          const zoom=Math.max(0,ctx.state.zoom-1);
          camera.lookAt(m.x,short?2.29-1.62*zoom:m.book===3?2.032-1.593*zoom:2.59-1.785*zoom,m.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
        }
        if(stall.streetCart){
          const [u,v]=m.at(-.81,1.694);
          hero.position.set(u,0,v);hero.visible=!ctx.state.hide;hero.userData.portraitPose(1,-1);
          const seller=active.get(stall);
          if(seller){seller.rotation.y=m.angle;seller.userData.portraitPose(1,-1)}
          const radius=6.24,[x,z]=m.at(radius*Math.sin(angle),radius*Math.cos(angle));
          camera.position.set(x,Math.max(.37,1.77+radius*ctx.pitch()),z);
          camera.fov=Math.min(102,Math.atan(Math.max(2.714,2.252/camera.aspect)/radius)*360/Math.PI);
          camera.lookAt(stall.x,1.708-Math.max(0,ctx.state.zoom-1)*.73,stall.z);
          camera.updateProjectionMatrix();camera.updateMatrixWorld();return true
        }
        if(stall.letterStand){
          // The two wares flank the merchant. Stand beside the chosen one.
          const [hx,hz]=m.at(choice?-.73:.73,2.31);
          hero.position.set(hx,0,hz);hero.visible=!ctx.state.hide;
          hero.userData.portraitPose(1,choice?1:-1);
          const seller=active.get(stall);
          if(seller){seller.rotation.y=m.angle; seller.userData.portraitPose(1,choice?-1:1)}
          const radius=7.64,[x,z]=m.at(radius*Math.sin(angle),radius*Math.cos(angle));
          camera.position.set(x,Math.max(.57,2.477+ctx.pitch()*radius),z);
          camera.fov=Math.min(106,Math.atan(Math.max(3.48,3.982/camera.aspect)/radius)*360/Math.PI);
          camera.lookAt(m.x,1.899,m.z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
          return true
        }
        if(stall.ribbon){
          // Keep the pair together under the enamel bow, clear of passers-by.
          const {offset=.31,fov=51,span=1.552,height=1.797}=m.portrait||{};
          const [x,z]=m.at(4.6*Math.sin(angle)+offset,2+4.6*Math.cos(angle)),[u,v]=m.at(offset,2);
          camera.position.set(x,1.249+ctx.pitch()*4.6,z);
          camera.fov=Math.max(fov,Math.atan(span/(4.6*camera.aspect))*360/Math.PI);
          camera.lookAt(u,height,v);camera.updateProjectionMatrix();camera.updateMatrixWorld();
          hero.visible=!ctx.state.hide;hero.userData.portraitPose(1,1);
          active.get(stall)?.userData.portraitPose(1,-1);
          return true
        }
        const portrait=camera.aspect<.79;
        const radius=stall.fair?6.6:stall.baker?12.03:m.index===2?7.19:8.03;
        const [x,z]=m.at(radius*Math.sin(angle),radius*Math.cos(angle)),[u,v]=m.at(0,0);
        camera.position.set(x,Math.max(.32,(stall.baker?2.95:1.334)+ctx.pitch()*radius),z);
        hero.visible=!ctx.state.hide;
        if(stall.garden){
          camera.fov=Math.min(105,Math.atan(Math.max(m.halfHeight??2.745,m.halfWidth/camera.aspect)/radius)*360/Math.PI);
          if(stall.goods){
            hero.userData.portraitPose(1,1);
            const seller=active.get(stall);
            if(seller){seller.rotation.y=m.angle;seller.userData.portraitPose(1,-1)}
          }
        }
        else if(stall.nightMarket||stall.fair)camera.fov=Math.min(104,Math.atan(Math.max(3.12,2.832/camera.aspect)/radius)*360/Math.PI);
        else if(stall.baker)camera.fov=Math.min(104,Math.atan(Math.max(4.42,5.19/camera.aspect)/radius)*360/Math.PI);
        else camera.fov=portrait?Math.min(99,Math.max(79,2*Math.atan(3.27/(camera.aspect*(radius-.5)))*180/Math.PI)):54;
        camera.lookAt(u,m.portraitHeight??(stall.nightMarket||stall.fair||stall.garden?1.699:stall.baker?3:2.389),v);camera.updateProjectionMatrix();camera.updateMatrixWorld();
        return true
      }
    }
    space.photoClosed=()=>{
      release?.();ctx.setLook(yaw,pitch);hero.rotation.y=rotation;
      if(m){space.lens=null;hero.position.copy(pos)}
      space.portrait=null;space.photoClosed=null
    };
    ctx.photo(true)
  }
  function greet(stall){
    pause();space.checkInAtStall(stall);
    if(stall.glass)return glassStudio(ctx,space,stall,pose);
    if(stall.companion)return openCounter(ctx,space,stall,pose);
    if(stall.chapter)return openChapter(ctx,space,stall,pose);
    if(stall.fair)return openFair(ctx,space,stall,pose);
    const [name,merchant,intro,...choices]=stall.goods?.dialog??stall.ribbon?.dialog??stall.nightMarket?.dialog??pondGifts[stall.title]??booths[stall.kind];
    const place=stall.title||space.road||name+' 노점';
    const panel=ctx.modal(merchant,'dialog',stall.title||place+' · '+name);
    if(stall.store?.key==='photostudio'){
      // The lane is narrower than the normal orbit. Frame the photographer
      // from along the pavement so the walker's hat never fills the card.
      space.lens=camera=>{
        if(ctx.state.tab!=='dialog'){space.lens=null;return false}
        camera.fov=camera.aspect<.8?53:42;camera.updateProjectionMatrix();
        camera.position.set(stall.x-.92,1.36,stall.z+2.37);
        camera.lookAt(stall.x,camera.aspect<.8?.55:.76,stall.z);
        camera.updateMatrixWorld();ctx.hero().visible=false;return true
      }
    }else if(stall.store?.entrance||stall.kind===22||stall.nightMarket){
      if(stall.store)panel.querySelector('small').classList.add('showtime');
      const a=Math.atan2(pos.x-stall.x,pos.z-stall.z);
      ctx.setLook(a+.313,.027);ctx.hero().rotation.y=a+Math.PI
    }
    if(stall.tea)return brewTea(ctx,panel,intro);
    if(stall.festival)return editFilm(ctx,panel,intro);
    if(stall.post)return mailDesk(ctx,stall.post,panel,intro);
    panel.append(el('p',intro));
    if(stall.maker){
      const m=stall.maker;
      if(diary.nightSigns?.[m.key])panel.append(el('p','걸어 둔 간판  ·  '+diary.nightSigns[m.key].line));
      btn('간판 만들기',()=>letterSign(ctx,m,caption=>pose(stall,caption)),panel,'main');
      if(diary.nightSigns?.[m.key])btn('내 간판과 사진 찍기',()=>pose(stall,m.title+' · '+diary.nightSigns[m.key].line),panel)
    }
    if(stall.printshop)btn('청계천 세 컷 만들기',()=>openCreekCard(ctx,()=>greet(stall)),panel,'main');
    if(stall.baker)btn('함께 굽기',()=>bake(ctx,caption=>pose(stall,caption)),panel,'main');
    if(stall.film)btn('필름 펼치기',()=>chooseFrame(ctx),panel,'main');
    if(stall.store)btn(stall.store.entrance||'가게 안으로 들어가기',()=>{
      // Loading the transit layer can rebuild the entire street while the
      // dialog is open. Match the refreshed entrance instead of the old lot.
      scan();
      const door=[...active.keys()].find(s=>s.store?.key===stall.store.key&&s.x===stall.x&&s.z===stall.z);
      if(!door){
        ctx.close();ctx.toast('가게 앞으로 다시 다가가 주세요.');return
      }
      ctx.enterStore(door,active.get(door),{merchant,choices})
    },panel,'main');
    if(!choices.length)return;
    const row=el('div','','reply');panel.append(row);
    choices.forEach(([item,line],i)=>btn(item,()=>{
      const fresh=!diary.collection.includes(item);
      if(stall.ribbon){
        if(!ctx.wearRibbon(item))return
      }else collect(item);
      const receipt=ctx.modal(item,'dialog',place);
      receipt.append(el('p',line),el('small',stall.ribbon?'머리에 달았어요. 메뉴의 내 리본 상자에서 바꿀 수 있어요.':fresh?'산책 수첩에 기념품을 담았어요.':'산책 수첩에 이미 담아 둔 기념품이에요.'));
      if(stall.streetCart||stall.hillside||stall.station?.sea!==undefined||stall.station?.craft!==undefined){
        const ahead=space.availableStops().map(s=>s.pin.title);
        const {stamp,total,count,next}=stall.streetCart?cartRecord(diary.collection,ahead):stall.hillside?shopRecord(stall.hillside.book,diary.collection,ahead):
          stall.station?.craft!==undefined?workRecord(diary.collection,ahead):seaRecord(diary.collection,ahead);
        if(!next)collect(stamp);
        const hint=ahead.includes(next)?'다음 가게':'남은 가게';
        receipt.append(el('p',stamp+'  '+count+' / '+total+(next?' · '+hint+'  '+next:' · 모두 모았어요!')))
      }
      if(stall.station?.craft!==undefined)receipt.append(el('small','세 가게에서 사진을 한 장씩 앨범에 담으면 전철 창가 사진을 만들 수 있어요.'));
      if(stall.title)btn('같이 사진 찍기',()=>pose(stall,place+' · '+merchant+' · '+item,i),receipt);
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
      const actor=actors[s.kind]??=person(s.cinema?6:s.goods?.skin??s.fair?.skin??[10,7,9,8,11,8,7,6,4,3,5,9,2,8,4,6,5,10,8,3,9,2,5,7,4,9,8,11,7,5,7,8,3,9,5,11,6,4,9,1,8,7,4,10,3,8,6,9,10][s.kind]);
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
    if(s.fishpaint){
      space.stall={title:s.title,label:'금붕어 색칠하기',open:()=>{
        pause();
        fishStudio(ctx,({spot:[x,z],name,target})=>{
          const path=space.planTo({x,z,title:name,range:1.05,aim:target});
          if(!path){ctx.toast('내 주변 지도에서 하늘 연못을 찾아보세요.');return}
          ctx.close();space.walkTo(path,true)
        })
      }};return
    }
    if(s.chapter){
      space.stall={title:s.title,label:s.title+' 들르기',open:()=>greet(s)};return
    }
    if(s.goods){
      space.stall={title:s.title,label:s.goods.dialog[0]+' 구경하기',open:()=>greet(s)};return
    }
    if(s.ribbon?.dialog){
      space.stall={title:s.title,label:s.ribbon.dialog[0]+' 고르기',open:()=>greet(s)};return
    }
    if(s.nightMarket?.dialog){
      space.stall={title:s.title,label:s.nightMarket.dialog[0]+' 고르기',open:()=>greet(s)};return
    }
    if(pondGifts[s.title]){
      space.stall={title:s.title,label:pondGifts[s.title][0]+' 구경하기',open:()=>greet(s)};return
    }
    if(s.cinema){
      space.stall={title:s.title,label:'별밤극장 포스터 고르기',open:()=>{pause();openCinema(ctx)}};return
    }
    if(s.fair){
      space.stall={title:s.title,label:s.fair.name+' 도장',open:()=>greet(s)};return
    }
    space.stall={title:s.garden?s.title:s.nightMarket?.title||s.tea?.name||s.festival?.name||s.post?.title||s.store?.title||s.maker?.title||s.baker?.title||s.printshop?.title,label:s.tea?'하람과 차 우리기':s.festival?'윤슬의 필름상회':s.post?'밤우편 창구':s.printshop?'은호의 등불 사진관':s.baker?'소미와 붕어빵 굽기':booths[s.kind][0]+' 구경하기',open:()=>greet(s)}
  }
  return t=>{
    if(t>=next){next=t+.12;scan()}
    for(const [s,actor] of active){
      const a=(s.store?.key==='photostudio'&&ctx.state.tab==='dialog'?-.35:space.portrait?.stall===s?ctx.yaw():Math.atan2(pos.x-s.x,pos.z-s.z))-actor.rotation.y;
      actor.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*.17;
      actor.userData.animate(t,0)
    }
  }
}
