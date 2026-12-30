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

// Under the four real station footprints the base stays solid up to the
// platform. A separate open shed above it lets both tracks pass through.
const latin=['TTUKSEOM','SEONGSU','KONKUK UNIV.','GUUI'];
export function stationBay(k,x,z,angle,w,i,s){
  const p=face(k,x,z,angle);
  p.box(0,3.736,.005,w+.02,7.47,.153,0x4b5b67);
  p.box(0,1.928,.12,w,3.859,.136,0x274156);
  p.box(0,2.018,.202,w-.202,3.535,.057,i%4===1?0x708893:0x495877);
  p.box(0,3.452,.24,w-.32,.201,.037,0xffce88,0,0,0,true);
  p.box(0,.508,.249,w,.776,.078,0x425569);
  p.box(0,5.029,.221,w+.02,1.167,.273,0x16765d);
  p.box(0,4.255,.443,w+.025,.331,.956,0x334154);
  p.box(0,4.083,.877,w+.01,.063,.112,0xffdb8d,0,0,0,true);
  p.box(0,6.537,.172,w+.027,1.708,.236,0x91a4aa);
  for(let j=-2;j<=2;j++)p.box(0,6.554+.31*j,.304,w+.01,.093,.097,0x667982);
  for(let j=0;j<6;j++)p.box(w*((j+.5)/6-.5),2.05,.264,.062,3.88,.123,0x293f54);
  p.box(-w/2+.143,2.014,.311,.394,4.018,.38,0x9a9696);
  if(i%4===1&&w>3.2){
    p.box(0,2.121,.333,w*.779,1.732,.135,ink);
    p.sign(s.name,0,2.321,.412,w*.747,1.056,'#0a6d4e','#fff9e2',true);
    p.sign(latin[s.i],0,1.593,.411,w*.747,.397,'#f5e8c6','#264c5b');
    p.glow(w*.38,3.44,.381,2.461,0xffbc67)
  }else if(i%4===2){
    p.sign('②   '+s.no+'   '+s.name,0,5.041,.378,w-.072,.966,'#116649','#fff9dc',true);
    p.box(0,2.19,.338,w*.417,2.597,.106,0x222939);
    for(let j=-2;j<=2;j++)p.box(j*w*.072,2.177,.402,w*.065,2.478,.023,j%2?0xffc575:0xba8064,0,0,0,true);
    p.sign('↑  타는 곳',0,3.257,.455,w*.478,.512,'#26495c','#fff4b5',true)
  }else{
    p.box(0,1.922,.32,w-.286,.122,.089,cream);
    if(w>4.3){
      const theme=[5,5,6,7][s.i],v=(i+s.no)%3;
      k.sign('고가길 전시'+s.no+'-'+v,...p.point(0,2.173,.394),3.28,1.878,angle,null,null,false,
        (g,W,H)=>draw(g,W,H,theme,v))
    }
  }
}
