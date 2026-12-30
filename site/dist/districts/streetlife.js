import {wordCart,displayLetters} from './wordmarket.js';
import {cartCrown} from './cartportrait.js';
import {cartGoods} from './sindang.js';
// Small-shop frontage in local coordinates, shared by illustrated and OSM streets.
import {craftShop,craftWindow} from './northshops.js';
import {localTrade,tradeWindow} from './yongsan.js';
import {eastShop,eastWindow} from './eastshops.js';
import {westShop,windowStock} from './westshops.js';
import {face,ink,iron,wood,cream,brass,canopy,blade,planter,display,storefront,strand,half} from './streets.js';

export const rows=[
  ['도담 찻집','기와 문방구','자개 공방','소반과 차','꽃담 떡집','한지 서점'],
  ['궁 앞 사진관','다정한 한과','도자기 공방','서촌 화실','산수유 찻집','매듭 상점'],
  ['물결 다방','수표교 국수','오후 서점','시냇가 꽃집','한빛 안경','작은 레코드'],
  ['솔숲 매점','구름 우체국','남산 커피','별빛 사진관','나무 공방','달맞이 식당'],
  ['종로 양과점','익선 문구','모란 잡화점','달고나 상점','오늘의 그릇','필름 현상소'],
  ['세운 전파사','다온 인쇄','낮과 밤 조명','청록 필름','모퉁이 호프','활자 서림'],
  ['강변 매점','강바람 김밥','노을 피크닉','물빛 빵집','나루터 분식','여의도 꽃집'],
  ['소리 레코드','포스터 가게','작은 음반점','연남 베이커리','독립 출판소','파란 기타'],
  ['유리 공장','성수 커피','종이 실험실','공간 27','벽돌 작업실','가죽 공방'],
  ['호수 꽃집','별사탕 상점','달빛 서점','솜사탕 가게','잠실 사진관','석촌 양과점']
];
const more=[
  ['다래 한과','목련당','기와집 사진실','계동 매듭','아침 소반','옥색 공방'],
  ['필운 문구','곁 책방','하루 우리옷','자수와 모시','유리 찻잔','작은 다과점'],
  ['관수 수선실','청계 국밥','흐르는 책방','모전교 제과','보리밥집','시계 공방'],
  ['언덕 분식','산책 편지','노을 서재','소나무 식당','돌담 약과','산 아래 꽃집'],
  ['익선 사진관','온기 호떡','자두 사탕','꽃담 편지','오래된 찻집','안녕 상점'],
  ['은성 금속','서울 활판소','보라 타일','골목 맥주','을지 전구','부품 상가'],
  ['나들목 식당','물빛 다방','자전거 수리','나루 빙수','여울 잡화점','강가 슈퍼'],
  ['고양이 만화방','밤의 소극장','레몬 크림','공연 포스터','한 장 서점','홍대 문구'],
  ['작은 전시실','골목 목공소','구두 수선','붉은 창고','커피 연구소','차고 갤러리'],
  ['호수 미술관','송파 소풍','잠실 문고','오후 빵집','호수 과자점','초승달 카페']
];
const tones=[
  [0x326760,0xf0c990,'#254e4a','#ffebb6'],[0xbf5345,0xffb173,'#8e382d','#ffe1a0'],
  [0x3b5771,0xffcf91,'#273b51','#aae6e6'],[0xde953c,0xffe8ae,'#f5cc8e','#532b2a'],
  [0x934d65,0xefaa86,'#763951','#ffc6bb'],[0x49634c,0xffc671,'#354c34','#fff1bd']
];
const colorOf=(theme,n)=>tones[(theme*5+n)%tones.length];
const palette=[0xf36552,0xf4bf54,0x9ed3af,0x739eb5,0x794e74,0xf6d5b0];

function rack(p,u,n,product){
  for(let j=0;j<2;j++){
    const y=.605+j*.514;
    p.box(u,y,.262,1.22,.06,.366,wood);
    for(let i=0;i<5;i++){
      const a=u+(i-2)*.217,col=palette[(i+j*4+n)%6];
      if(product===0){
        const h=.2+(i+j*3)%4*.057;
        p.box(a,y+h/2+.04,.283,.18,h,.174,col);p.box(a,y+.158,.375,.126,.037,.018,cream)
      }else if(product===1){
        p.cyl(a,y+.139,.24,.064,.211,col,.084);p.cyl(a,y+.279,.24,.042,.099,wood)
      }else{
        p.ball(a,y+.107,.24,.111,.081,.118,j?0xd77b32:0xedb958);
        p.ball(a+.025,y+.169,.26,.045,.021,.04,cream)
      }
    }
  }
}

export function lantern(p,u,y,v,hue=0xff8a50){
  p.cyl(u,y+.386,v,.023,.329,ink);
  p.ball(u,y,v,.203,.299,.203,hue,true);
  for(let s of [-1,1])p.cyl(u,y+s*.283,v,.128,.079,ink);
  p.cyl(u,y-.38,v,.025,.118,brass);p.glow(u,y,v+.16,1.52,hue)
}
export function shop(k,x,z,angle,w,n,theme,full=true,stock){
  const p=face(k,x,z,angle),[c,glass,bg,fg]=colorOf(theme,n);
  const local=stock||localTrade(x,z,n)||eastShop(x,z,n)||westShop(x,z,n);
  const trad=!local&&[0,1,4].includes(theme),neon=theme===5||theme===7||!!local;
  const craft=trad&&k.awnings&&craftShop(x,z,n,angle,k.craftNames??=new Set());
  const name=local?.name||craft?.name||(n%12<6?rows:more)[theme][n%6];
  k.pool(x+Math.sin(angle)*.75,z+Math.cos(angle)*.75,angle,w*1.78,6.13,neon?(n%2?0xff705e:0x76becc):0xffae52);
  const frame=trad?0x5e332a:theme===8?iron:c;
  p.box(0,1.652,-.042,w,3.304,.164,frame);
  storefront(p,frame,glass);
  const width=(w-1.81)/2;
  for(const s of [-1,1]){
    const a=s*(.829+width/2);
    display(p,a,width,frame,glass);
    k.rainSources?.push([...p.point(a,1.457,.211),width,2.191,glass,angle]);
    // Illustrated displays are built as a pair in the facade renderer.
    if(local?.sea===undefined&&!local?.illustrated){
      if(local?.yongsan)tradeWindow(p,a,width,local,s);
      else if(local?.item)eastWindow(p,a,width,local,s);
      else if(local)windowStock(p,a,width,local,s);
      else if(craft)craftWindow(p,a,width,craft.kind,s,n);
      else if(full&&width>1.26)rack(p,a,n+(s>0?2:0),(n+theme+(s>0?1:0))%3)
    }
    p.box(s*(w*.5-.071),1.568,.151,.137,3.135,.223,trad?wood:iron);
    if(full&&s===-1)planter(p,s*(w/2-.31),.482,.288,palette[n%6])
  }
  // The projecting canvas can hide the walker even when the wall is clear.
  // Store its exact orientation for the camera. Leave the pavement walkable.
  const reach=trad?1.13:local&&[0,2,6,7,9,11].includes(n)?1.03:n%3!==1?1.126:.862;
  p.shade(0,w,reach);
  const signWidth=Math.min(w-.242,4.81);
  p.box(0,2.942,.142,w-.092,.915,.232,ink);
  if(!local?.ribbon&&!local?.customSign)p.sign(name,0,2.945,.274,signWidth,.801,bg,fg,neon);
  if(trad){
    // Scalloped ends to the tile courses, with a lifted edge at each corner.
    const count=Math.floor(w/.187);
    for(let i=0;i<=count;i++){
      const a=w*(i/count-.5),up=.22*(a*2/w)**6;
      p.rod([a,3.74+up,-.01],[a,3.42+up,.93],.111,i%3===0?0x4a4556:0x353443);
      p.ball(a,3.416+up,.937,.087,.09,.059,0x716578)
    }
    p.box(0,3.348,.579,w+.1,.147,.61,wood);
    lantern(p,w*.408,2.789,.844,n%2?0xff8a46:0xffc65d)
  }else if(local&&[0,2,6,7,9,11].includes(n)){
    p.box(0,2.463,.512,w+.056,.156,.897,frame);
    p.box(0,2.379,.958,w-.048,.073,.076,0xffc379,0,0,0,true);
    for(const s of [-1,1])p.rod([s*(w/2-.142),2.386,.861],[s*(w/2-.142),2.032,.137],.026,brass)
  }else if(n%3!==1){
    canopy(p,0,2.53,.21,w-.136,c,.854,Math.floor(w/.383)|1)
  }else{
    p.box(0,2.472,.394,w+.08,.118,.861,iron);
    p.box(0,2.416,.789,w-.12,.052,.086,0xffdf9c,0,0,0,true)
  }
  if(local?.place==='서울숲'){
    const edge=w/2-.16;
    strand(k,p.point(-edge,2.346,.93),p.point(edge,2.346,.93),.245,9,[0xffd79b,0xffeecc],.045);
    for(const s of [-1,1])for(let j=0;j<9;j++){
      const u=s*(edge-.064*j),y=3.37-.041*j+.117*Math.sin(j*5);
      k.bud(...p.point(u,y,.33),.152,.138,.126,j%2?0x58744d:0x86a54c);
      if(j%2)k.bud(...p.point(u,y+.03,.407),.082,.061,.071,n%2?0xfdb194:0xeaccff,true)
    }
  }
  if(local?.ribbon||local?.customSign)return;
  if(full&&neon)blade(p,(local?.blade||name.split(' ').at(-1).slice(-3)).split('').join('\n'),w*.411,3.92,.749,2.22,'#362640',n%2?'#ff7398':'#66eae4');
  if(full&&n%4===2){
    const u=w*.317;
    p.box(u,.558,.605,.85,1.114,.082,wood);
    p.sign(local?.caption||craft?.caption||'새로 나온\n이야기',u,.661,.665,.749,.815,'#824444','#ffecb9')
  }
  if(full&&n%3===0){
    const u=w*.338;
    p.box(u,.499,.68,.62,.944,.092,wood,0,-.126);
    p.sign(local?.caption||craft?.caption||['오늘의 메뉴\n커피  ·  차','문 열었어요','골목 전시\n무료 관람','오늘의 추천'][Math.floor(n/3)%4],u,.56,.82,.557,.726,'#263f3c','#fff4cf');
    for(const s of [-1,1])p.rod([u+.26*s,.91,.648],[u+.26*s,.022,.322],.034,wood)
  }
}

function counter(p,kind){
  // Two displays with a gap in the middle for a merchant. Both long sides
  // face the street on different approaches, so the stock reads either way.
  for(const side of [-1,1]){
    const x=side*.823;
    p.box(x,1.139,0,.756,.079,1.13,kind===0||kind===3?ink:wood);
    if(kind===0){
      for(let i=-2;i<=2;i++){
        const z=i*.207;
        p.ball(x-.052,1.218,z,.197,.064,.085,0xd78c3e);
        p.box(x+.15,1.218,z,.12,.072,.141,0xf5b156,0,0,.09);
        p.ball(x-.163,1.273,z,.019,.013,.019,wood);
        for(let k=-1;k<=1;k++)p.box(x+k*.048,1.281,z,.012,.01,.092,0xb56831,.24)
      }
    }else if(kind===1){
      for(let i=-1;i<=1;i++){
        const z=i*.338;
        p.cyl(x,1.29,z,.111,.229,0x7c9b94,.153);
        for(let j=-1;j<=1;j++){
          const u=x+.126*j,y=1.607+(j===0?.129:0);
          p.rod([x,1.354,z],[u,y,z],.017,0x46704a);
          p.ball(u,y-.105,z+.04,.095,.043,.058,0x629046);
          p.ball(u,y,z,.092,.094,.098,[0xffd764,0xff8d88,0xf7dfda][(i+j+3)%3])
        }
      }
    }else if(kind===2){
      for(let i=-1;i<=1;i++)for(const j of [-1,1]){
        const u=x+j*.149,z=i*.35,color=j===side?0xf2aa3b:0xbb4454;
        p.cyl(u,1.356,z,.126,.353,color);
        p.cyl(u,1.349,z,.129,.114,cream);p.cyl(u,1.559,z,.135,.063,brass)
      }
    }else{
      p.cyl(x,1.267,0,.321,.21,iron,.369);
      for(let i=0;i<11;i++){
        const a=i*2.4,d=i*.025;
        p.ball(x+d*Math.sin(a),1.466-.079*i/10,d*Math.cos(a),.092,.076,.093,i%2?0x813a2a:0xa25938)
      }
      for(const z of [-.46,.46])p.box(x,1.33,z,.312,.324,.166,0xddac74)
    }
  }
}
export function cart(k,x,z,a,n=0,stand=null){
  const goods=cartGoods(x,z,n)??wordCart(x,z,n);
  const kind=n%4,p=face(k,x,z,a),c=goods?.color??[0xd75c42,0x28706a,0xc25468,0xbe7829][kind];
  p.box(0,.63,0,2.671,.766,1.326,c);
  for(const side of [-1,1]){
    p.box(0,1.057,side*.542,2.838,.104,.387,0xf0c58b);
    p.box(.904*side,1.057,0,1.029,.104,.706,0xf0c58b);
    for(const d of [-1,1]){
      p.cyl(1.211*side,1.603,d*.506,.037,2.048,ink);
      p.rod([side*.982,.256,.61*d],[side*.982,.256,.723*d],.242,ink);
      p.rod([side*.982,.256,.726*d],[side*.982,.256,.742*d],.119,brass)
    }
    p.box(0,2.48,side*.36,2.98,.14,.917,c,0,.293*side);
    p.sign(stand?.title??goods?.dialog[0]??['붕 어 빵','계 절 꽃','과 일 청','군 밤'][kind],0,.685,side*.676,2.36,.48,'#ffdea4','#60312c',false,side>0?0:Math.PI);
    for(let i=-4;i<=4;i++)p.box(i*.332,2.274,side*.801,.321,.24,.086,i%2?cream:c);
    for(let j=-2;j<=2;j++)p.ball(.392*j,2.124,.685*side,.042,.052,.042,0xffedaa,true);
    lantern(p,side*1.238,1.786,side*.744,kind%2?0xffc979:0xff8d42)
  }
  if(goods?.word!==undefined)displayLetters(p,goods.word);
  else if(goods){
    for(const d of [-1,1]){
      const u=d*.87;
      if(goods.i===0){
        for(let j=0;j<5;j++){
          p.box(u,1.167+j*.115,0,.581,.103,.862,palette[j]);
          p.box(u,1.176+j*.115,0,.063,.108,.878,cream)
        }
        for(const v of [-1,1])p.box(u,1.434,v*.449,.216,.216,.022,brass,0,0,.785)
      }else if(goods.i===1){
        p.box(u,1.163,0,.644,.106,.95,wood);
        for(let i=-1;i<=1;i++)for(const s of [-1,1]){
          const v=i*.28;
          p.ball(u+s*.146,1.317,v,.139,.114,.139,d>0?0x98b47a:cream);
          if(d<0)p.ball(u+s*.146,1.402,v,.062,.084,.059,0xff5954)
        }
      }else{
        p.box(u,1.267,0,.63,.311,1.061,iron);
        p.box(u,1.424,0,.596,.016,.994,0xd17832);
        for(let i=-1;i<=1;i++){
          p.rod([u,1.428,i*.282],[u+.122*d,2,i*.282],.017,cream);
          for(let j=0;j<4;j++)p.box(u+d*.017*j,1.489+j*.079,i*.282,.218,.087,.147,d>0?cream:0xf7b552,0,0,j%2?.31:-.31)
        }
      }
    }
  }else counter(p,kind);
  k.pool(x,z,a,5.58,5.58,0xffb861);
  p.wall(0,0,2.77,1.41,2.4);
  if(stand)k.stalls.push({x:stand.door[0],z:stand.door[1],kind:stand.kind,y:0,goods:stand.goods,title:stand.title,hillside:stand,wall:k.walls.at(-1)});
  else if(goods?.i!==undefined&&goods.word===undefined){
    const streetCart=cartCrown(k,x,z,a,goods);
    k.stalls?.push({x,z,kind:goods.kind,goods,title:goods.dialog[0],streetCart,wall:k.walls.at(-1)})
  }else k.stalls?.push({x,z,kind:goods?.kind??kind,goods,wall:k.walls.at(-1)})
}

export function lightWalk(k,x,z,dx,dz,width,n=0,flag=false){
  const a=Math.atan2(dx,dz),p=face(k,x,z,a),h=4.86;
  for(let side of [-1,1]){
    p.cyl(side*width/2,h/2,0,.063,h,iron);
    p.cyl(side*width/2,.25,0,.117,.497,ink);
    p.ball(side*width/2,h,0,.089,.135,.089,brass,true);
    p.wall(side*width/2,0,.124,.124)
  }
  strand(k,p.point(-width/2,h-.06,0),p.point(width/2,h-.06,0),.53,Math.round(width*1.31),n%2?[0xffce73,0xffeb9f]:[0xff8b69,0xffe9b7,0xffb343],.074);
  if(flag)for(let i=1;i<=9;i++){
    const t=i/10,u=width*(t-.5);
    p.box(u,h-.39-2.12*t*(1-t),0,.33,.529,.046,palette[(i+n)%6],0,0,.054*Math.sin(i));
    p.box(u,h-.47-2.12*t*(1-t),.026,.138,.111,.014,cream)
  }
}
