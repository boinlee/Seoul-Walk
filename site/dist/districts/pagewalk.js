// Metres in the existing Seoul extract. The book runs along the facade of
// 5487400. The sewing machine fits the green strip north of the Wangsimni path.
function scene(props){
  const {angle,target:[x,z],spot}=props;
  const s=Math.sin(angle),c=Math.cos(angle);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  return {...props,s,c,at,paper:true,radius:8.45,grove:true,
    start:[props.key,props.name,...spot,angle,props.pitch]}
}
export const bookScene=scene({key:'moonbook',name:'새문안 달빛서가',short:'달빛서가',view:'펼친 책 속 서울',button:'책 속에 한 줄 남기기',
  spot:[6675.4,2040.35],target:[6675.2,2052.85],angle:Math.atan2(.5,-16.4),pitch:-.145,
  span:7.97,depth:1.14,base:3.51,caption:'오늘도 서울을 한 장 넘겼다'});
export const sewingScene=scene({key:'moonstitch',name:'행당 별빛 재봉소',short:'별빛 재봉소',view:'밤하늘을 잇는 조각보',button:'나만의 조각보 만들기',
  spot:[12165.87,3449.97],target:[12170.95,3443.15],angle:Math.atan2(-5.08,6.82),pitch:-.127,
  span:6.47,depth:1.49,base:2.81,caption:'한 땀씩 이어진 우리 동네'});
export const paperScenes=[bookScene,sewingScene];
export const pairStamp='책 한 장, 천 한 조각 · 두 골목의 책갈피';
export function nearPaper(x,z){
  if(x>6642&&x<6709&&z>2026&&z<2066)return bookScene;
  if(x>12132&&x<12209&&z>3409&&z<3476)return sewingScene
}
export function clearPaper(e,u,v){
  // Keep the gate and the approach clear of stalls. Reserve the space
  // behind the walker too, where the phone camera trails the shoulder.
  if(e===bookScene)return v>-2.45&&v<18.3&&Math.abs(u)<e.span+(v>8?6.8:1.28);
  return v>-2.45&&v<15.7&&Math.abs(u)<11.97
}
export const tones=[
  ['살구빛','#963e46','#ffbd81','#ffebbe','#15706e'],
  ['쪽빛','#164d65','#84e6d4','#fff0bc','#ef7668'],
  ['라일락','#5d416e','#f8abe2','#fff1cb','#689ede']
];
export function inscription(e,record={}){
  const tone=Number.isInteger(record?.tone)&&tones[record.tone]?record.tone:e===bookScene?1:0;
  const t=typeof record?.text==='string'?record.text.replace(/\s+/g,' ').trim():'';
  return {tone,text:Array.from(t).slice(0,16).join('')||e.caption}
}
