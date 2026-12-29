// Fictional shop names. The number within a block chooses the trade, the
// street block and neighbourhood give it a local name across tile boundaries.
import {wood,ink,brass,cream,iron} from './streets.js';
const districts=[
  ['북촌','윤슬','초승달','은행잎','달항아리','담장 너머','도담','해오름'],
  ['계동','작은뜰','나무곁','곶감','정겨운','사월','목련','감나무'],
  ['안국','낮달','바람결','수요일','초록문','동백','가을빛','고운'],
  ['익선','종로','백일홍','느린 오후','오래된','효자손','앵두','별밤']
];
const kinds=[
  ['다실','찻잎 시향\n우전 · 세작'],['한지 공방','한지 엽서\n손으로 뜬 종이'],
  ['사진관','필름 현상\n흑백 인화'],['보자기','조각보\n원데이 수업'],
  ['떡집','오늘의 떡\n쑥설기'],['책방','독립 출판\n동네 작가'],
  ['도예방','물레 체험\n작은 찻잔'],['문구점','수제 노트\n만년필'],
  ['필름 상점','컬러 필름\n카메라 대여'],['우리옷','고운 비단\n생활 한복'],
  ['한과','선물 포장\n유과 · 약과'],['헌책방','오래된 시집\n교환해요']
];
export function craftShop(x,z,n,angle=0,used=new Set()){
  if(x<7130||x>8400||z<305||z>2040)return null;
  const zone=z<1000?0:z<1310?1:z<1615?2:3;
  const direction=(Math.round(angle*2/Math.PI)+4)%4;
  // Opposite shopfronts can share a seed on the two sides of a block seam.
  // Rotate the trade with the facade, then check the actual names in this lot.
  for(let j=0;j<96;j++){
    const i=(n+direction*5+j)%12;
    const prefix=districts[zone][(Math.floor(x/48)+Math.floor(z/48)*3+i*5+Math.floor(j/12))%8];
    const name=prefix+' '+kinds[i][0];
    if(used.has(name))continue;
    used.add(name);
    return {name,caption:kinds[i][1],kind:i%6}
  }
}
const swatches=[0x47877f,0xf0a748,0xb34852,0xfae2c0,0x446585,0xd98b83];
export function craftWindow(p,u,width,kind,side,n){
  const w=width-.16,trim=swatches[(n+side+6)%6];
  const count=w>1.54?4:3;
  p.box(u,.706,.278,w,.284,.242,wood);
  p.box(u,.866,.284,w+.07,.056,.338,0xd79754);
  p.box(u,.672,.402,w-.056,.08,.015,brass);
  // A short silk valance on one side of the door.
  if(side<0)for(let j=0;j<count;j++){
    const a=u+w*((j+.5)/count-.5),d=w/count-.013;
    p.box(a,1.861,.213,d,.298,.026,trim);
    p.box(a,1.76,.229,d,.026,.012,cream);
    p.box(a,1.89,.23,.077,.077,.013,cream,0,0,Math.PI/4)
  }
  if(kind===2){
    // A film camera and a line of instant prints hung from a brass rail.
    p.box(u,1.074,.297,.53,.357,.177,ink);p.box(u,1.233,.303,.535,.084,.189,cream);
    p.box(u-.09,1.313,.31,.154,.085,.191,iron);
    p.rod([u,1.059,.38],[u,1.059,.439],.153,brass);
    p.rod([u,1.059,.44],[u,1.059,.458],.116,ink);
    p.box(u+.039,1.1,.46,.047,.024,.02,cream);
    p.box(u,1.646,.263,w,.015,.025,brass);
    for(let j=-1;j<=1;j++){
      const a=u+j*w*.306;
      p.box(a,1.521,.271,.205,.233,.02,cream,0,0,j*.07);
      p.box(a,1.536,.288,.17,.158,.015,swatches[3+j+side],0,0,j*.07);
      p.box(a,1.632,.301,.029,.084,.028,wood)
    }
  }else if(kind===3){
    // Draped fabric rolls in alternating colours with a woven border.
    for(let j=0;j<count;j++){
      const a=u+w*((j+.5)/count-.5),h=.59+.088*((n+j)%3),d=w/count-.04;
      p.box(a,.895+h/2,.288,d,h,.183,swatches[(j+n+side+6)%6]);
      for(const y of [.97,1.025])p.box(a,y,.386,d,.022,.015,cream);
      p.box(a,1.17,.385,.075,.075,.02,brass,0,0,Math.PI/4)
    }
  }else if(kind===4){
    for(let j=0;j<2;j++){
      const y=.93+j*.293;
      p.box(u,y,.293,w*(j?.7:.97),.073,.251,ink);
      for(let i=-2+j;i<=2-j;i++){
        const a=u+w*.176*i;
        p.box(a,y+.146,.29,w*.161,.205,.206,swatches[(j+i+3)%6]);
        p.box(a,y+.146,.291,.042,.211,.212,cream);
        p.box(a,y+.268,.29,.096,.042,.069,0xb84837)
      }
    }
  }else if(kind===0){
    for(let j=-1;j<=1;j++){
      const a=u+w*.311*j,h=j===0?.413:.274,col=j===0?cream:trim;
      p.cyl(a,.895+h*.31,.275,.095,h*.62,col,.149);
      p.cyl(a,.895+h*.81,.275,.149,h*.38,col,.069);
      p.cyl(a,.961+h,.275,.066,.138,col);
      p.cyl(a,1.024+h,.275,.079,.037,brass)
    }
  }else{
    const m=Math.floor(w/.157),step=w/m;
    for(let j=0;j<m;j++){
      const a=u+step*(j+.5)-w/2,h=.317+((j*7+n)%5)*.056;
      p.box(a,.895+h/2,.289,step-.009,h,.205,swatches[(j+n+side+6)%6]);
      p.box(a,.807+h,.4,step*.69,.054,.022,cream)
    }
    if(kind===1)for(let j=-1;j<=1;j++){
      const a=u+w*.281*j;
      p.box(a,1.556,.257,w*.218,.211,.04,cream);
      p.box(a,1.556,.281,.087,.087,.014,swatches[j+3],0,0,Math.PI/4)
    }
  }
}
