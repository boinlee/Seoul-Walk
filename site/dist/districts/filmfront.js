import {face,ink,cream,brass,strand} from './streets.js';
import {shop} from './streetlife.js';
import {poster} from './reel.js';

// Endpoints are measured wall vertices. Divide the long commercial blocks
// into individual bays, leaving the cross streets and station exits alone.
export const filmWalls=[
  [14274000,5770.2,2830.8,'영사기 수리','camera'],
  [14179800,5830.3,2729.7,'정동 녹음실','radio'],
  [14179900,5840.1,2658.4,'연극 소품실|분장실 꽃집','bag flower'],
  [14538600,5819.5,2644.5,'영화인의 서가','book'],
  [6015400,5870.8,2618.7,'서대문 조명|마차 시계점|오후 세 시|은막 사진관|양철 과자점|필름 서점','light clock coffee camera bread book'],
  [6015400,5899.7,2596.4,'노란 천막|객석 다방|목마 인쇄소|정동 구두|실크 원단|첫 장면|눈꽃 제과|금성 전파사|산책자의 가방|매표소 옆 화원','roll coffee paper shoe silk print bread radio bag flower'],
  [4196400,5890.3,2535.8,'키네마 서림|버터 소금빵|은빛 스크린|경교장 꽃방|표지 디자인|한밤의 커피|카메라 창고|영화 의상실','book bread roll flower print coffee camera dress'],
  [6015400,5857.1,2548.9,'잔상 갤러리|석양 시계방','print clock'],
  [6015400,5849,2538.4,'배우의 옷장','dress'],
  [6015400,5843,2543.1,'문안 음향|노을 등불|연두 책방|새벽 제과','radio light book bread'],
  [6015400,5824.3,2528.2,'은하 문구|영사실 커피|찰칵 사진실','paper coffee camera'],
  [4196600,5832.9,2508.5,'얼그레이|대본 서점|은별 양장|수제 트렁크|조각 케이크|푸른 장미|제비 구둣방|감독의 방','coffee book dress bag bread flower shoe print'],
  [4196600,5851.5,2484,'오래된 필름|별빛 한지|밤하늘 커피|그림자 공방|아침 우체통','camera silk coffee light paper'],
  [14536900,5878.3,2437.9,'무대 전등|솜사탕 양장|대추꽃 다방','light dress coffee'],
  [14536900,5899.5,2414.6,'빛의 상점|장미 화원|리본과 실|고양이 구두|토요일 낮','camera flower roll shoe book'],
  [14536900,5911.3,2393.3,'창가의 편지|레몬 제과점|서울 소리사|별자리 시계','paper bread radio clock'],
  [4195500,5921.4,2384.6,'극장 다방|고운 옷감','coffee roll'],
  [4195500,5957.7,2355.4,'가을 양화|초점 사진기|해 질 녘|달빛 옷장|봄날의 꽃|문안 제과|산책길 공방|금박 서점','shoe camera print dress flower bread bag book'],
  [4195600,6008.4,2334.8,'돈의문 유리등|밤양갱|극장 시간표|정동 필름','light bread clock camera'],
  [4195600,6009.1,2345.9,'모퉁이 활판|필사 노트','print paper'],
  [7816800,6039.7,2340,'여관 옆 커피','coffee']
];
const blade={radio:'음향',camera:'사진',bag:'가방',flower:'꽃집',book:'책방',light:'조명',clock:'시계',coffee:'커피',bread:'제과',roll:'원단',paper:'문구',shoe:'구두',silk:'한지',print:'전시',dress:'양장'};
const walls=new Map(filmWalls.map(([id,x,z,names,goods],i)=>[[id,x,z].join(':'),names.split('|').map((name,j)=>{
  const item=goods.split(' ')[j],seed=i*13+j*7;
  return {item,name,seed,blade:blade[item],caption:name+'\n'+blade[item],n:({flower:8,book:4,print:10,dress:7,bread:3})[item]}
})]));
export function filmFront(k,f,s,a,owns,occupied){
  if(s.x<5750||s.x>6045||s.z<2330||s.z>2840)return false;
  const bays=walls.get([f.id,s.x,s.z].join(':'));
  if(!bays)return false;
  const w=s.l/bays.length-.05;
  for(const [j,item] of bays.entries()){
    const t=(j+.5)/bays.length,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    occupied.push([x,z]);
    const p=face(k,x,z,a),n=item.seed;
    shop(k,x,z,a,w,item.n??n%12,n%2?7:5,n%4!==3,item);
    if(f.h<6.53)continue;
    if(n%3===0){
      p.box(0,5.121,.094,w,3.21,.145,0x293948);
      for(const d of [-1,0,1]){
        const u=d*w*.313;
        p.box(u,5.027,.181,w*.272,2.274,.12,brass);
        const i=(n+d+1)%4;
        k.sign('filmlobby'+i,...p.point(u,5.027,.252),w*.261,2.208,a,null,null,false,(g,W,H)=>poster(g,W,H,i))
      }
      strand(k,p.point(-w*.46,6.387,.49),p.point(w*.46,6.387,.49),.387,11,[cream,0xff8c74,brass],.064)
    }else{
      p.box(0,4.996,.087,w,3.053,.096,n%2?0x904245:0x2e5456);
      for(const s of [-1,1]){
        p.box(w*.231*s,4.975,.167,w*.414,2.014,.09,cream);
        p.box(w*.231*s,4.975,.222,w*.387,1.886,.065,n%4?0xffba78:0xa5716c,0,0,0,true);
        for(let j=-1;j<=1;j++)p.box(w*(s*.231+j*.097),4.975,.273,.062,1.882,.072,ink);
        p.box(w*.231*s,5.343,.273,w*.392,.062,.065,ink)
      }
      p.box(0,3.93,.28,w,.117,.49,brass);
      for(let j=0;j<13;j++){
        const u=(j-6)*w*.071;
        k.bud(...p.point(u,4.089+.055*Math.sin(j*2.79),.366),.248,.205,.204,j%2?0x42644a:0x86a64e);
        if(j%3)k.bud(...p.point(u,4.202,.516),.089,.1,.108,n%2?0xffbc64:0xff9e95,true)
      }
    }
  }
  return true
}
