// A fitted art lightbox for paths too close to a wall for a shop awning.
// All of the fittings stay within 15 cm of the footprint.
import {face,iron,ink,brass,cream} from './streets.js';

const prints=[
  ['을지로 인쇄전','EULJIRO PRINTS','#423556','#de807c','#ffd890'],
  ['동대문 옷감전','TEXTILE STUDIO','#4b3657','#aa5074','#efcc92'],
  ['신당 골목 영화제','SINDANG CINEMA','#2a4665','#e07858','#ffdb7d'],
  ['왕십리 밤 산책','WANGSIMNI','#1c4e63','#4b9999','#ffd798'],
  ['한양 사진 동아리','PHOTO CLUB','#204054','#d45356','#ffdb9f'],
  ['서울숲 그림전','FOREST PRINTS','#345961','#619474','#fccc7e'],
  ['화양 아트마켓','ART MARKET','#292754','#7961a3','#f29886'],
  ['자양 강변음악회','RIVER CONCERT','#175576','#539d9a','#fbce6d'],
  ['석촌호수 산책','LAKE WALK','#314365','#5b91c2','#f6ab7f']
];
function draw(g,w,h,theme,n){
  const [title,sub,sky,middle,sun]=prints[theme];
  g.scale(w/600,h/320);
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const txt=(s,x,y,size,c)=>{
    g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.textAlign='left';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,382)
  };
  const paper='#fff3d4';
  rect(0,0,600,320,sky);rect(12,12,576,296,paper);rect(17,17,566,286,sky);
  const x=446+n*17;
  disc(x,129,85,sun);disc(x,129,72,n===1?sky:middle);disc(x,129,61,sun);
  for(let k=0;k<2;k++){
    g.beginPath();g.moveTo(17,303);
    for(let j=0;j<=80;j++)g.lineTo(17+j*566/80,181+k*45+23*Math.sin(.177*j+k*3+n)+8*Math.sin(.43*j+k));
    g.lineTo(583,303);g.fillStyle=k?sky:middle;g.fill()
  }
  for(let i=0;i<16;i++){
    const u=243+i*20,y=221-((i*31+n*87)%70);
    rect(u,y,17,234-y,sky);rect(u+4,y+9,3,6,sun);rect(u+9,y+9,3,6,paper)
  }
  if(n===1){
    rect(408,109,6,87,sky);rect(398,103,26,11,sky);rect(402,99,18,5,sky);rect(410,52,2,47,sky)
  }else{
    for(let i=0;i<3;i++){
      const a=266+i*106;
      rect(a,178,6,82,sky);rect(a-7,185,20,4,sky)
    }
    rect(242,206,320,6,sun);rect(242,214,320,4,sky)
  }
  for(let i=0;i<54;i++)rect(40+(i*91%511),238+i*31%51,3+i*7%18,2,i%3?middle:sun);
  rect(27,37,344,90,sky);
  txt(title,36,69,39,paper);txt(sub,39,109,18,sun);txt('0'+(n+1),41,193,69,paper)
}
export function exhibit(k,x,z,angle,w,id){
  const theme=[9040,9890,11020,12300,12700,14400,15480,16870,18700].findIndex(end=>x<end);
  if(theme<0)return;
  const p=face(k,x,z,angle),v=id%3,width=Math.min(w-.27,3.79);
  p.box(0,1.565,.004,w-.057,3.053,.07,0x463d4b);
  p.box(0,1.57,.058,width+.17,2.15,.056,brass);
  k.sign('전시 '+theme+'-'+v,...p.point(0,1.57,.096),width,2,angle,null,null,false,
    (g,w,h)=>draw(g,w,h,theme,v));
  for(const s of [-1,1]){
    p.box(s*(w-.207)/2,1.559,.06,.086,3.11,.088,iron);
    p.box(0,1.564+s*1.223,.067,width+.08,.047,.089,s<0?iron:0xffd592,0,0,0,s>0)
  }
}

// Recessed platform glazing and green fascia follow the long mapped faces of
// Konkuk University station. Numbered entrance interactions use OSM nodes.
export function stationBay(k,x,z,angle,w,i){
  const p=face(k,x,z,angle);
  p.box(0,4.976,.008,w+.018,9.968,.156,0x4a5666);
  p.box(0,2.052,.134,w,4.105,.132,0x31465c);
  p.box(0,2.088,.211,w-.275,3.51,.047,i%3===1?0x81959e:0x546b7c);
  p.box(0,3.357,.24,w-.32,.211,.031,0xffce88,0,0,0,true);
  p.box(0,.675,.247,w,.917,.073,0x46505e);
  for(let j=0;j<6;j++){
    const u=w*((j+.5)/6-.5);
    p.box(u,7.184,.122,w/6-.088,2.389,.076,(j+i)%4?0x82a6b3:0xd6b095);
    p.box(u,8.083,.175,w/6-.127,.087,.049,0xffdea0,0,0,0,true);
    p.box(u,2.05,.271,.059,3.88,.125,0x293f54)
  }
  p.box(0,9.388,.128,w+.02,1.019,.29,0xb1c5ce);
  p.box(0,5.396,.241,w+.02,.786,.284,0x188465);
  p.box(0,4.552,.512,w+.01,.393,1.14,0x445360);
  p.box(0,4.362,.946,w+.01,.062,.099,0xffde97,0,0,0,true);
  p.box(-w/2+.143,2.184,.292,.413,4.302,.427,0xadaba4);
  if(i%3===1){
    p.box(0,2.342,.327,w*.74,1.48,.138,ink);
    p.sign('건대입구역',0,2.556,.411,w*.694,.93,'#106455','#fff9de',true);
    p.sign('KONKUK UNIV.',0,1.893,.409,w*.694,.371,'#f0ead8','#254657')
  }else{
    p.box(0,2.07,.314,w-.36,.171,.089,cream);
    if(i%3===0)p.sign('건대입구',0,5.391,.396,w*.57,.69,'#15544b','#fbfadc')
  }
}
