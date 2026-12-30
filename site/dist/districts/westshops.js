// Small fictional shops along the westbound/eastbound game corridor.
// A record store, a dressmaker and a bakery shouldn't sell the same jars.
import {wood,cream,brass} from './streets.js';

// Rows follow the mapped turns of Wausan-ro, Sinchon-ro, Myeongmul-gil,
// Ewha, Bugahyeon and Chungjeong-ro. These aren't administrative borders.
const quarters=[
  [1930,2440,2920,3480,'연남','숲길 레코드|기차와 기타|구름 음반점|딸기 파이|어제의 책|연남 스티커|골목 편집숍|동진 바느질|한 뼘 정원|골목 드로잉|필름 산책|철길 극장'],
  [1770,2510,3330,4360,'홍대','소리 레코드|파란 기타|새벽 음반점|연남 제과|고양이 만화방|와우 문구|투명 옷장|작은 의상실|초록 화분|무대 포스터|포켓 사진관|밤의 소극장'],
  [2510,3050,3330,4060,'동교','골목 음반사|기타 수리|동교 소리방|레몬 크림|창가 서점|모퉁이 화방|오후 셔츠|남색 재봉실|꽃과 잎|여행 엽서|동교 필름|마을 극장'],
  [3050,3750,3240,3980,'신촌','신촌 레코드|청춘 악기|명물 음반사|신촌 크림빵|연세로 헌책방|개강 문구|대학가 옷장|단추 수선실|명물길 꽃집|신촌 사진관|기차역 필름|청춘 극장'],
  [3750,4380,3080,3880,'이대','골목 레코드|가을 기타|낮달 음반|배꽃 과자점|이화 책방|물감 상점|이대 옷장|배꽃 양장점|하얀 꽃집|수채화 작업실|이화 사진실|골목 영화관'],
  [4380,5260,2630,3690,'북아현','다락 음반|동네 악기|느린 선율|고개 빵집|북아현 문고|언덕 문방구|봄날 옷장|아현 수선|소담 화원|그림 가게|언덕 사진관|작은 극장'],
  [5260,6140,2180,3250,'서대문','충정로 레코드|소리 공방|별밤 음반|충정 과자점|서대문 서림|경기 문구|남색 셔츠|바늘과 실|정원 꽃집|거리 사진전|서대문 필름|돌담 소극장']
].map(([a,b,c,d,place,signs])=>({a,b,c,d,place,signs:signs.split('|')}));
const variants=['달빛','오후','봄날','한밤','주말','여름','가을','무지개'];
const nouns=['레코드','기타','음반사','빵집','서점','문구','옷장','재봉실','꽃집','화실','사진관','극장'];
const palette=[0xe98167,0x4f8382,0xeeb351,0x537092,0xf1d6b0,0x9c5368];
const messages=['오늘의 음반','기타 수리','새 음반','갓 구운 빵','이달의 책','새 학기','가을 신상','맞춤 수선','꽃 한 다발','그림 전시','사진 인화','오늘 상영'];
export function westShop(x,z,n){
  const q=quarters.find(q=>q.a<=x&&x<q.b&&q.c<=z&&z<q.d);
  if(!q)return null;
  const seed=(Math.floor(x/32)*31+Math.floor(z/32)*17+n*5)%23;
  const name=seed<14?q.signs[n]:variants[seed%8]+' '+nouns[n];
  return {name,n,seed,caption:messages[n],blade:nouns[n],place:q.place}
}
function disc(p,u,y,v,r,paint){
  p.rod([u,y,v],[u,y,v+.039],r,0x292635);
  p.rod([u,y,v+.039],[u,y,v+.056],r*.43,paint);
  p.rod([u,y,v+.056],[u,y,v+.065],r*.094,cream)
}
function print(p,u,y,v,w,seed){
  const h=w*1.28,color=palette[seed%6];
  p.box(u,y,v,w,h,.045,cream);
  p.box(u,y+.05*w,v+.026,w*.865,h*.76,.02,color);
  p.rod([u+.136*w,y+.186*w,v+.035],[u+.136*w,y+.186*w,v+.051],w*.159,0xffdb92);
  for(const s of [-1,1])p.box(u+s*w*.154,y-w*.144,v+.053,w*.51,w*.164,.021,s>0?0x365269:0x4e6962,0,0,s*.34);
  p.box(u,y-.449*w,v+.067,w*.856,w*.163,.025,0x34405a);
  p.box(u,y-.564*w,v+.037,w*.541,.023,.021,wood)
}
function guitar(p,x,y,c){
  for(const [h,r] of [[0,.218],[.239,.17]])p.rod([x,y+h,.225],[x,y+h,.336],r,c);
  p.rod([x,y+.122,.339],[x,y+.122,.352],.077,0x422d39);
  p.box(x,y+.61,.323,.082,.799,.068,wood);
  p.box(x,y+1.05,.323,.124,.203,.065,c);
  for(const s of [-1,1])p.box(x+.018*s,y+.445,.366,.008,1.064,.019,cream)
}
function blouse(p,u,y,color,s){
  p.rod([u,y+.56,.253],[u,y+.38,.253],.019,brass);
  p.box(u,y+.055,.259,.438,.553,.114,color);
  for(const d of [-1,1]){
    p.box(u+d*.265,y+.142,.246,.186,.347,.106,color,0,0,d*.468);
    p.box(u+d*.066,y+.269,.33,.156,.097,.03,cream,0,0,d*.65)
  }
  for(let i=0;i<3;i++)p.box(u,y+.104-i*.117,.331,.026,.026,.016,cream);
  if(s)p.box(u,y-.31,.274,.485,.222,.106,0x334962)
}
export function windowStock(p,u,w,shop,side){
  const {n}=shop,seed=shop.seed+(side>0?3:0),color=palette[seed%6];
  // Recessed timber lining behind each item and a narrow strip light.
  p.box(u,1.286,.185,w-.118,1.398,.041,n===8?0x557475:0x563c43);
  p.box(u,1.953,.236,w-.094,.048,.131,0xffcd80,0,0,0,true);
  p.box(u,.605,.295,w+.008,.082,.369,wood);
  const two=w>1.43;
  if(shop.ribbon){
    for(const side of [-1,1])for(const j of [0,1]){
      const x=u+side*w*.221,y=1.04+j*.594;
      const tone=(side>0)===!!j?0xffb4b6:j?0xffebba:0xb789ce;
      for(const s of [-1,1]){
        p.ball(x+s*.136,y,.317,.148,.117,.049,tone);
        p.box(x+s*.102,y-.118,.314,.108,.285,.056,tone,0,0,s*.512)
      }
      p.ball(x,y,.39,.067,.078,.04,brass)
    }
  }else if(n===0||n===2){
    for(const d of [-1,1]){
      const x=u+d*w*.221;
      print(p,x,1.446,.224,Math.min(.527,w*.39),seed+d+3);
      disc(p,x,.899,.274,Math.min(.239,w*.191),palette[(seed+d+1)%6])
    }
    p.box(u,1.136,.301,w-.14,.043,.242,wood)
  }else if(n===1){
    for(const d of two?[-1,1]:[0])guitar(p,u+d*w*.209,.826,d===1?0xe7a24f:0xbd5d40)
  }else if(n===3){
    for(let j=0;j<2;j++){
      const y=.752+j*.532;p.box(u,y-.101,.31,w-.128,.063,.317,0xe5ae6f);
      for(let i=-1;i<=1;i++){
        const x=u+i*w*.29,r=Math.min(.248,w*.13);
        p.box(x,y,.325,1.83*r,.174,.182,j?0xe18d45:0xffbf6c);
        for(const d of [-1,0,1])p.box(x+r*d*.466,y+.034,.418,r*.185,.097,.023,0xffdf95,0,0,-.39)
      }
    }
  }else if(n===4||n===5){
    for(let j=0;j<2;j++){
      const y=.659+j*.633;
      p.box(u,y,.292,w-.167,.062,.261,wood);
      for(let i=-3;i<=3;i++){
        const h=.288+.068*((i+seed+j+4)%4),x=u+w*.116*i;
        p.box(x,y+h/2+.032,.285,w*.098,h,.122,palette[(seed+i+j+6)%6]);
        p.box(x,y+.129,.353,w*.081,.034,.017,cream)
      }
    }
  }else if(n===6||n===7){
    p.box(u,1.8,.243,w-.125,.029,.032,brass);
    for(const d of w>1.68?[-1,1]:[0])blouse(p,u+d*w*.224,1.262,d===1?0xd36b53:color,n===7)
  }else if(n===8){
    for(const d of [-1,0,1]){
      const x=u+d*w*.27,y=.868+(d===0?.244:0);
      p.cyl(x,.799,.333,.094,.287,0xcf7352,.14);
      for(let j=-1;j<=1;j++){
        p.rod([x,.914,.331],[x+.11*j,y+.411,.33],.018,0x769f57);
        p.ball(x+.11*j,y+.4+.119*(j===0),.338,.105,.116,.11,j?color:0xffcf7c)
      }
    }
  }else{
    for(const d of two?[-1,1]:[0])print(p,u+d*w*.235,1.302,.238,Math.min(.845,w*(two?.419:.68)),seed+d+2)
  }
}
