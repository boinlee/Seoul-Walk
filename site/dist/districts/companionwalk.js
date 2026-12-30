// © OpenStreetMap contributors. Keep the existing facade bay and its sign.
// The owners, their stories and the little animals are fictional.
import {parkWalk} from './forestpath.js';
export const charmTitle='신촌 인형 산책',charmStamp='신촌 · 다섯 단짝을 만난 날';
const walls=[
  [19489100,2843.9,3662.6,2857.6,3667,1,2,'catrecord','강의실 레코드','혜림',6,'고양이가 헤드폰을 쓰고 창밖을 봐요. 오늘은 누구랑 같이 걸을까요?',
    ['치즈 고양이','귤빛 털 사이로 파란 헤드폰이 살짝 보여요.',0xffb654,0x2288ac],
    ['새벽 고양이','문 닫을 때까지 졸지 않고 저랑 놀아 주던 친구예요.',0x706993,0xff838d]],
  [10691100,2916.7,3691.7,2924.4,3694.9,0,1,'comicbun','파랑 만화방','재이',8,'책장이 넘어갈 때마다 귀가 쫑긋해요. 작은 독자 한 명 데려가세요.',
    ['딸기 토끼','분홍 귀 사이에 꽂은 건 어제까지 읽은 쪽의 책갈피예요.',0xffafbd,0xcd4259],
    ['구름 토끼','마지막 장을 읽으면 다음 권부터 같이 보자고 해요.',0xfff7db,0x218b98]],
  [19013200,2996.1,3725.9,3011.1,3733,2,3,'bearguitar','하교 기타','민호',7,'기타를 안고 하굣길에 나선 꼬마 곰이에요. 누구를 불러 줄까요?',
    ['밤꿀 곰','나무색 털과 꿀빛 기타가 꼭 한 세트 같죠?',0xb76b38,0xffc451],
    ['눈송이 곰','작은 빨간 기타는 첫눈 온 날 선물로 받았대요.',0xfff5e5,0xed5956]],
  [6302100,3129.7,3739.7,3135.4,3728.7,1,2,'owlbooks','연세로 고서','지후',9,'헌책 사이에 작은 안경이 보여서 들여다봤더니 부엉이 두 마리였어요.',
    ['솔잎 부엉이','솔잎 사이에 숨으면 동그란 안경만 보일 거예요.',0x469388,0xffdc72],
    ['자두 부엉이','밤을 새워 읽고도 또 읽을 책을 찾고 있어요.',0x98577c,0xffaf72]],
  [1541300,3210.4,3653.8,3221.1,3646.3,1,2,'pencilpup','오늘의 공책','서하',10,'연필을 손에서 놓지 않는 강아지예요. 오늘 걸은 길을 그려 줄 거래요.',
    ['살구 강아지','공책 맨 앞장에는 노을 진 동교동을 그렸어요.',0xffbc77,0xf15c50],
    ['우유 강아지','하얀 발로 구석구석 눌러 가며 색칠해요.',0xfff6d4,0x318cab]]
];
export const charmShops=walls.map(([building,x0,z0,x1,z1,bay,count,key,title,who,skin,intro,...options],i)=>{
  const dx=x1-x0,dz=z1-z0,t=(bay+.5)/count,angle=Math.atan2(-dz,dx),c=Math.cos(angle),s=Math.sin(angle);
  const offset=i>=3 ? .089 : 0,x=x0+dx*t+s*offset,z=z0+dz*t+c*offset;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v],door=at(.48,1.33);
  const styles=options.map(([name,line,fur,accent])=>({name,line,fur,accent,animal:i,title}));
  const pin={title,x:door[0],z:door[1],range:3.12,maxGap:12,story:who+'와 함께 가방에 달 인형 고르기'};
  return {title,key,building,bay,count,angle,x,z,at,door,styles,pin,kind:77+i,
    start:[key,title,...at(-.55,4.27),angle+.182,-.106],
    goods:{skin,dialog:[title,who,intro,...options.map(v=>v.slice(0,2))]}}
});
export const charmStops=charmShops.map(b=>b.title);
export const charmByShop=new Map(charmShops.map(b=>[b.title,b]));
const toys=charmShops.flatMap(b=>b.styles);
export const charmCase=diary=>toys.filter(t=>diary.collection.includes(t.name));
export const wornCharm=diary=>charmCase(diary).find(t=>t.name===diary.charm);
export const friends=diary=>charmShops.filter(b=>b.styles.some(v=>diary.collection.includes(v.name)));
export function clasp(diary,name,save,acquire=false){
  if(name!==null&&(!toys.some(t=>t.name===name)||!acquire&&!diary.collection.includes(name)))return false;
  const before=diary.charm,items=diary.collection;
  diary.charm=name;
  if(acquire&&name){
    diary.collection=[...new Set([...items,name])];
    if(friends(diary).length===charmShops.length&&!diary.collection.includes(charmStamp))diary.collection.push(charmStamp)
  }
  if(save())return true;
  if(before===undefined)delete diary.charm;else diary.charm=before;
  diary.collection=items;return false
}
export function charmClear(x,z){
  if(x<2830||x>3240||z<3630||z>3760)return false;
  return charmShops.some(b=>{
    const u=x-b.x,v=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle),d=u*s+v*c;
    return d>0&&d<11.2&&Math.abs(u*c-v*s)<4.44
  })
}
// Three consecutive sections are independent walks. Joining a full-length
// route halfway along it would give a stamp for streets never visited.
export const charmGates=[[2741.7,3661.7],[3374.4,3545.3],[4041.1,3465.8]];
export const charmRoute=id=>id==='charmwalk'||id==='charmwalkback';
const sections=[
  ['westtoy','홍대','레드로드','동교동'],
  ['charmwalk','동교동','신촌로','명물길'],
  ['easttoy','명물길','대학가','이대 옷장길']
];
export const companionStarts=sections.flatMap(([key,a,via,b])=>[
  [key,a+' → '+via+' → '+b],[key+'back',b+' → '+via+' → '+a]
]);
export function charmWalk(rows,id,unpack){
  const row=rows.find(([a,b])=>a===7&&b===1);
  const n=sections.findIndex(([key])=>id===key||id===key+'back');
  if(!row||n<0)return null;
  const line=unpack(row[3]);
  const cuts=[0,...charmGates.map(([x,z])=>line.findIndex(([a,b])=>a===x&&b===z))];
  if(!cuts.every((v,i)=>!i||v>cuts[i-1]))return null;
  const path=line.slice(cuts[n],cuts[n+1]+1);
  const mark=n===0?[2333.9,3732]:n===1?[3109.2,3782.4]:path[Math.floor(path.length/2)];
  const mid=path.find(([x,z])=>x===mark[0]&&z===mark[1]);
  if(!mid)return null;
  const [key,...labels]=sections[n];
  const walk=parkWalk(path,labels,mid,7,key,'신촌 인형길',id!==key);
  // A shop on the previous or following leg can lie within the ordinary
  // detour radius. Keep it on its own leg instead of pinning it to a gate.
  walk.interiorStops=true;
  return walk
}
