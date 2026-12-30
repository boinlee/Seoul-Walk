import {stands} from './redplots.js';

// OSM footprint, wall origin and the picture this wall displays.
export const panels=new Map([
  [2235400,[2358.2,3720.9,0]],[2239800,[2365.4,3718.3,2]],
  [2240000,[2380.7,3716.7,3]],[2240400,[2384.6,3715.3,1]],[2240500,[2410.7,3715.1,6]],
  [2233300,[2429,3713.9,4]],[10749800,[2536,3578.3,5]]
]);
export const panelNumber=(id,x,z)=>{
  const entry=panels.get(id);
  if(entry&&entry[0]===x&&entry[1]===z)return entry[2]
};

const merchants=[
  ['거리 음반전','다온','첫 공연에서 받은 음반이에요. 한 바퀴 돌 때마다 다른 노을빛이 나죠.',2,'#b33a4e'],
  ['한 장의 서울','지후','옥상에서 본 서울을 종이에 겹겹이 찍었어요. 남산 위로 달이 떴네요.',9,'#236989'],
  ['종이꽃 상점','봄이','어제 공연 전단을 접어 만든 꽃이에요. 빗방울이 닿아도 활짝 피어 있어요.',7,'#bb5237'],
  ['오늘의 만화','윤슬','이 고양이는 매일 밤 무대 아래서 꾸벅꾸벅 졸아요. 오늘은 주인공이 됐죠.',5,'#544484'],
  ['골목 사진전','현수','비가 그친 뒤 골목을 찍었어요. 물웅덩이 속 간판에도 불이 들어왔어요.',10,'#196759'],
  ['기타와 엽서','나래','오늘 공연의 마지막 장면을 그렸어요. 엽서 뒷면엔 누구 이름을 적을까요?',3,'#924457']
];
export const fair=stands.map(([x,z,angle],index)=>{
  const [name,who,line,skin,ink]=merchants[index],s=Math.sin(angle),c=Math.cos(angle);
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],door=at(0,3.18);
  const pin={x:door[0],z:door[1],title:'레드로드 · '+name,aim:[x,z],range:0,story:who+'의 그림 도장 모으기'};
  return {index,angle,at,name,who,line,skin,ink,pin}
});
export const fairStart=['redfair','레드로드 여섯 가게',...fair[0].at(0,3.972),fair[0].angle+.49,.071];
export const fairTitle='레드로드 여섯 가게';
export const fairPrize='홍대 레드로드 · 여섯 가게 그림엽서';
export function marks(book){
  const a=book.redMarks;
  return fair.map((_,i)=>Array.isArray(a)&&(a[i]===1||a[i]===2)?a[i]:0)
}
export const countMarks=book=>marks(book).filter(Boolean).length;
export function mark(book,i,color){
  if(!Number.isInteger(i)||i<0||i>=fair.length||![1,2].includes(color))return false;
  const values=marks(book);values[i]=color;book.redMarks=values;return true
}
export function unvisited(book,index){
  const a=marks(book);
  return fair.filter(f=>!a[f.index]&&f.index!==index)
    .sort((a,b)=>Math.abs(a.index-index)-Math.abs(b.index-index)||b.index-a.index)
}
const paper='#fff1cf',red='#cb4149',blue='#126b77',black='#362134';
export const dye=choice=>choice===1?red:blue;

// One small woodcut per counter. The window, market signs and keepsake
// all use the same illustration with the ink chosen by the player.
export function badge(g,x,y,size,i,color){
  g.save();g.translate(x,y);g.scale(size/200,size/200);
  const disk=(a,b,r,c)=>{g.beginPath();g.arc(a,b,r,0,2*Math.PI);g.fillStyle=c;g.fill()};
  const line=(a,b,u,v,r,c)=>{g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(a,b);g.lineTo(u,v);g.stroke()};
  const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
  g.lineCap='round';disk(0,0,98,color);disk(0,0,93,paper);disk(0,0,88,color);
  for(let j=0;j<36;j++)disk(82*Math.sin(j*Math.PI/18),82*Math.cos(j*Math.PI/18),1.8,paper);
  if(i===0){
    for(const r of [64,58,53,47,42,37,27,8])disk(-5,3,r,[64,53,42,27].includes(r)?paper:color);
    line(59,-43,59,-5,12,paper);line(59,-5,35,32,9,paper);line(35,32,20,35,12,paper)
  }else if(i===1){
    disk(29,-37,18,paper);
    for(let j=-5;j<=5;j++){
      const h=11+Math.abs(j*17)%25;rect(j*11-5,43-h,9,h,paper)
    }
    rect(-17,-46,7,81,paper);rect(-28,-27,29,19,paper);rect(-22,-22,16,6,color);
    line(-14,-62,-14,-38,3,paper);line(-39,51,39,51,5,paper)
  }else if(i===2){
    line(-4,-6,9,60,6,paper);disk(22,31,13,paper);disk(-17,43,12,paper);
    for(let j=0;j<8;j++)disk(-6+Math.cos(j*Math.PI/4)*32,-16+Math.sin(j*Math.PI/4)*32,18,paper);
    disk(-6,-16,19,color);disk(-6,-16,13,paper)
  }else if(i===3){
    g.fillStyle=paper;g.beginPath();g.moveTo(-57,0);g.lineTo(-48,-58);g.lineTo(-4,-28);
    g.lineTo(48,-58);g.lineTo(57,0);g.bezierCurveTo(69,77,-69,77,-57,0);g.fill();
    for(const d of [-1,1]){
      disk(d*23,0,7,color);line(d*41,17,d*66,13,4,color);line(d*41,24,d*61,31,4,color)
    }
    disk(0,13,5,color);g.beginPath();g.arc(-9,14,9,0,Math.PI);g.arc(9,14,9,Math.PI,0,true);g.stroke()
  }else if(i===4){
    rect(-58,-32,116,72,paper);rect(-26,-46,47,21,paper);rect(-46,-42,14,19,paper);
    disk(0,4,32,color);disk(0,4,25,paper);disk(0,4,20,color);disk(-7,-3,6,paper);rect(37,-25,12,8,color)
  }else{
    g.rotate(.71);
    disk(-4,30,34,paper);disk(-4,3,25,paper);rect(-10,-58,12,68,paper);rect(-16,-67,24,23,paper);
    disk(-4,17,13,color);line(-18,42,10,42,6,color);
    for(const d of [-1,1])for(const y of [-62,-53])disk(-4+d*16,y,4,paper)
  }
  g.restore()
}

export function stampSheet(canvas,book){
  canvas.width=1320;canvas.height=884;
  const g=canvas.getContext('2d'),a=marks(book),n=countMarks(book);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(t,x,y,h,c,max)=>{g.fillStyle=c;g.textAlign='center';g.font='bold '+h+'px sans-serif';g.fillText(t,x,y,max)};
  rect(0,0,1320,884,paper);rect(0,0,1320,154,red);
  for(let i=0;i<56;i++)rect(i*24,139,12,15,paper);
  text('홍대  ·  레드로드 여섯 가게',660,96,65,paper,1040);
  for(const {name,index:i} of fair){
    const x=257+i%3*403,y=307+Math.floor(i/3)*306;
    g.save();g.translate(x,y);g.rotate((i%2?.026:-.029)*(1+i%3));
    badge(g,0,0,216,i,a[i]?dye(a[i]):'#d7c8ae');g.restore();
    text(name,x,y+147,32,a[i]?black:'#897464',324);
    if(i%3<2)for(let j=0;j<19;j++)rect(x+201,y-109+j*14,3,7,'#d3b992')
  }
  rect(0,813,1320,71,blue);
  text(n===6?'여섯 가게를 걸어 모은 나의 서울   ★   HONGDAE':'홍대 앞 플리마켓     '+n+' / 6',660,861,34,paper,1200)
}
