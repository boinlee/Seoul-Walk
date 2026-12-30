// Match each edited facade by building ID and segment origin. A new OSM
// extract must not silently move a film theatre onto an unrelated wall.
export const venues=[
  {key:'jongnocinema',title:'종로 달극장',label:'종로 달극장 가는 길',entrance:'극장에 들어가기',kind:20,
    spawn:[7669.4,2215.35,Math.PI/2,.004],door:[7603.26,2217.42],district:4},
  {key:'euljiprint',title:'을지 활판소',label:'을지 활판 골목',entrance:'인쇄소에 들어가기',kind:21,
    spawn:[7618.3,2626.34,-1.55168,.023],door:[7665.03,2623.03],district:5}
];
export const venueStarts=i=>venues.filter(d=>d.district===i).map(d=>[d.key,d.label,...d.spawn]);
const rows=[
  [1794100,7615.9,2219.2,'cinema'],
  [1794300,7672.6,2219.2,'종로 보석함|금빛 시계|보름 결혼반지'],
  [14357100,7657.1,2219.1,'오래된 필름|경성 양복점'],
  [14357000,7645.9,2219.2,'종각 인화실'],
  [14356900,7637.2,2219.2,'극장 앞 다방'],
  [14356800,7628.8,2219.3,'인사 만년필'],
  [1794200,7621.7,2219.4,'은빛 반지'],
  [2062400,7614,2622.3,'을지 문고|종이 창고|삼일 카메라|청록 조명|다정 제본소|연필과 잉크|필름 한 컷|활판소|색지 상회|을지 공구'],
  [2062200,7593.7,2491.1,'청계 유리등|거울 조명|빛그림 연구소|전구 상가'],
  [2062500,7562,2567.9,'종이 숲|청계 국수|고요한 서점|점심 다방|활자 수리|건너편 사진관|냇가 꽃집|그림과 책'],
  [2062500,7565,2497,'물빛 재즈|수표 필름|세운 카메라|문구 창고|내일의 책|바람 양장점'],
  [2063200,7563.2,2512,'작은 화원|잔물결 다실'],
  [2065100,8023.8,2455.6,'세운 전구|번개 전파사'],
  [2065200,8023.1,2467.7,'조명 수리|작은 스피커'],
  [5072900,8020.7,2509.6,'우주 라디오|오후 현상소|나사 공구|기술 서림'],
  [13209500,7888.3,2151.8,'수표 찻집|종로 수선|잎새 서점'],
  [13210000,7908.8,2130.2,'금빛 인장|모퉁이 사진관']
];
export const facades=rows.map(([id,x,z,list])=>({id,x,z,names:list.split('|')}));
export function matchFront(id,line){
  return facades.find(r=>r.id===id&&r.x===line.x&&r.z===line.z)
}
// The shopfront on building 2062400 runs from (7614,2622.3) to (7682,2621).
// The closest district centroid is across the block, towards Cheonggyecheon.
export function inPrintLane(x,z){
  const offset=z-2622.3+(x-7614)*1.3/68;
  return x>=7614&&x<=7682&&offset>0&&offset<8.6
}
export function clearVenue(x,z){
  return fair(x,z)||x>7587&&x<7676&&z>2212.48&&z<2219.59||
    x>7612&&x<7685&&z>2620&&z<2630||
    venues.some(d=>Math.abs(d.door[0]-x)<11&&Math.abs(d.door[1]-z)<10)
}

// Temporary installations on an open paved patch east of Euljiro 11-gil.
// Keep all fixed obstacles available even if a 48 m block is still loading.
export const orrery=[8052,2474],lookout=[8035.4,2474];
export const tentSites=[
  [8042,2448,0],[8042,2457,1],[8042,2466,2],
  [8041,2484,1],[8040,2494,0],[8039,2504,2],
  [8065,2466,0],[8065,2475,2],[8065,2484,1]
];
export const kiosks=[[8055,2455],[8055,2494]];
export const lights=[
  ['살구별',0xffba63,0xff5f84],['바다별',0x49eacc,0x6b93ff],['보랏빛 별',0xd794ff,0xff7fc9]
];
export function fair(x,z){return x>8031&&x<8073&&z>2438&&z<2513}
export function fairExit(x,z){
  if(!fair(x,z))return [x,z];
  if(Math.hypot(x-orrery[0],z-orrery[1])<2.82)return [8048.7,2474];
  for(const [a,b] of tentSites)if(Math.abs(x-a)<1.55&&Math.abs(z-b)<2.72)return [a-2.02,z];
  for(const [a,b] of kiosks)if(Math.abs(x-a-.61)<1.04&&Math.abs(z-b)<3.1)return [a-.8,z];
  return [x,z]
}
