// A fictional cinema facing the ticket stalls. Attach only to the west edge
// of the source footprint. The south wall already has its own storefronts.
import {face,ink,brass,cream} from './streets.js';
export const screenEdge=[10870200,11696.5,2938.2];
export const posterNames=['한강의 아침','지붕 위의 달','왕십리 막차'];
const front=Math.atan2(-25.2,-13.9);
export const cinemaName='왕십리 별밤극장';
export const cinemaStart=['marquee',cinemaName+' 매표소',
  11689.55+4.066*Math.cos(front)+4.915*Math.sin(front),
  2950.8-4.066*Math.sin(front)+4.915*Math.cos(front),front+.49,-.071];
const red=0x912436,dark=0x25283b,gold=0xffbd62,teal=0x4cd7d1;

export function poster(g,w,h,i){
  g.save();g.scale(w/500,h/560);
  const paper='#ffedbb',deep='#28213c',hue=['#207d91','#c85056','#48568b'][i];
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const type=(word,x,y,size,c)=>{g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(word,x,y,423)};
  const sky=g.createLinearGradient(0,43,0,402);
  sky.addColorStop(0,[hue,'#8d3054','#212756'][i]);sky.addColorStop(1,['#ffdc89','#ffb359','#dc6b85'][i]);
  rect(0,0,500,560,paper);rect(11,11,478,538,deep);rect(22,21,456,417,sky);
  for(let j=0;j<62;j++)disc(41+(j*123)%417,47+(j*43)%196,1+j%3,paper);
  disc(250+i*26,177,99,paper);
  if(i===1)disc(311,147,73,'#c5565e');
  for(let j=0;j<22;j++){
    const y=214+(j*71+i*43)%99,x=22+j*21;
    rect(x,y,15+j%4,339-y,j%2?'#5b425d':deep);
    for(let q=0;q<4;q++)rect(x+5,y+5+q*13,6,4,'#ffbf77')
  }
  rect(22,326,456,112,hue);
  for(let j=0;j<65;j++)rect(26+(j*81)%427,338+(j*157)%96,7+j%18,3,j%2?paper:'#dd9b74');
  if(i===0){
    rect(89,275,17,99,deep);rect(389,275,17,99,deep);
    g.strokeStyle=deep;g.lineWidth=7;g.beginPath();g.moveTo(22,319);g.lineTo(98,272);
    g.quadraticCurveTo(249,353,396,272);g.lineTo(477,319);g.stroke();
    rect(22,322,456,12,deep);rect(22,335,456,5,paper);
    g.fillStyle=paper;g.beginPath();g.moveTo(235,336);g.lineTo(235,399);g.lineTo(178,399);g.fill();
    rect(174,405,88,8,deep)
  }else if(i===1){
    rect(58,328,386,110,deep);
    for(let j=0;j<10;j++){
      rect(87+j*34,348,26,73,paper);rect(99+j*34,348,4,73,'#a94a35')
    }
    g.fillStyle=deep;g.beginPath();g.moveTo(23,286);g.quadraticCurveTo(133,335,249,226);
    g.quadraticCurveTo(369,335,477,286);g.quadraticCurveTo(438,352,250,326);
    g.quadraticCurveTo(66,352,23,286);g.fill();rect(58,372,386,6,'#a94a35')
  }else{
    for(let j=0;j<3;j++){
      const x=34+j*144;
      rect(x,260,141,72,deep);rect(x+4,267,133,57,paper);rect(x+4,306,133,11,'#148478');
      for(let q=0;q<5;q++)rect(x+8+26*q,274,21,26,deep);
      rect(x+57,342,15,55,deep)
    }
    rect(22,333,456,14,deep);rect(22,347,456,4,paper)
  }
  type(posterNames[i],250,507,61,paper);type('SEOUL     •     '+('0'+(i+1)),250,61,21,paper);
  for(let j=0;j<18;j++)rect(29+25*j,525,14,9,paper);
  g.restore()
}

function reel(p,u){
  p.rod([u,5.05,.352],[u,5.05,.697],1.084,ink);
  p.rod([u,5.05,.707],[u,5.05,.744],.976,gold,true);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,x=u+.623*Math.cos(a),y=5.05+.623*Math.sin(a);
    p.rod([x,y,.748],[x,y,.771],.229,dark)
  }
  p.rod([u,5.05,.746],[u,5.05,.826],.24,red);
  p.rod([u,5.05,.829],[u,5.05,.855],.125,cream,true)
}
function marquee(k,p){
  p.box(0,5,.349,9.7,2.382,.435,red);
  p.box(0,5.06,.631,9.382,1.914,.236,brass);
  p.sign('왕십리 별밤극장',0,5.044,.772,9.223,1.794,'#8b203f','#fff0a2',true);
  p.box(0,3.627,.864,10.38,.436,1.779,dark);
  p.sign('오늘 상영   ·   서울 단편선',0,3.654,1.776,7.83,.455,'#ffe094','#722439',true);
  for(const d of [-1,1]){
    p.box(0,3.639+d*.283,.877,10.59,.082,1.871,brass);
    for(let n=-17;n<=17;n++)p.ball(n*.289,3.641+d*.291,1.835,.043,.052,.047,n%2?cream:gold,true);
    p.box(d*4.737,3.644,1.768,.756,.302,.091,red);
    p.box(d*4.825,5.111,.688,.153,2.392,.11,gold,0,0,0,true);
    p.box(d*4.066,1.699,.27,1.756,3.216,.432,red);
    p.box(d*4.066,1.765,.52,1.392,1.558,.154,dark);
    p.box(d*4.066,1.781,.623,1.181,1.376,.077,0xffbb75,0,0,0,true);
    p.box(d*4.066,1.086,.708,1.823,.172,.671,brass);
    p.sign(d>0?'매 표 소':'팝 콘',d*4.066,2.912,.579,1.718,.591,'#192b42','#ffdb97',true);
    for(const j of [-2,2])p.box(d*4.066+j*.272,1.87,.687,.048,1.172,.031,brass);
    if(d>0){
      const [x,,z]=p.point(4.066,0,.839);
      p.box(4.066,.545,.834,1.718,1.08,.667,red);
      p.box(4.066,1.073,.917,1.818,.143,.727,brass);
      p.sign('포스터',4.066,.59,1.178,1.196,.463,'#213648','#ffeb94',true);
      p.wall(4.066,.733,1.76,1.063,2.59);
      const wall=k.walls.at(-1);
      k.stalls?.push({x,z,y:.468,kind:120,cinema:true,title:cinemaName,wall});
      k.restoreStart=(a,b)=>a>wall[0]-.19&&a<wall[2]+.19&&b>wall[1]-.19&&b<wall[3]+.19?
        cinemaStart.slice(2,4):[a,b]
    }else{
      for(let j=-1;j<=1;j++){
        const x=d*4.066+j*.352;
        p.cyl(x,1.357,.915,.113,.352,cream,.159);
        for(let r=-1;r<=1;r++){
          p.box(x+r*.082,1.351,1.029,.042,.341,.033,red);
          p.ball(x+r*.086,1.542+.056*Math.cos(r*2),.914,.097,.103,.096,gold)
        }
      }
    }
    p.glow(d*3.631,3.305,1.721,3.555,0xffab57)
  }
  for(let j=-2;j<=2;j++){
    const x=j*1.175;
    p.box(x,1.641,.341,1.163,3.266,.411,brass);
    p.box(x,1.63,.571,1.041,3.037,.079,0x472c45);
    p.box(x,1.99,.662,.894,2.115,.113,0xbc6652);
    p.box(x,2.477,.721,.771,.865,.045,0xffab62,0,0,0,true);
    p.box(x+.364,1.274,.783,.069,.551,.177,cream)
  }
  p.shade(0,10.612,1.916);
  const [x,,z]=p.point(0,0,1.71);k.pool(x,z,0,11,6,0xff8050)
}
export function cinemaFront(k,s,angle,owns,occupied){
  const x=s.x+s.dx*.5,z=s.z+s.dz*.5;
  if(!owns(x,z))return true;
  const p=face(k,x,z,angle),w=s.l-.13;
  p.box(0,3.229,.099,w,6.452,.243,dark);
  for(const y of [.205,3.376,6.368]){
    p.box(0,y,.246,w+.078,.188,.294,brass);
    p.box(0,y+.01,.407,w+.081,.079,.057,teal,0,0,0,true)
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const u=d*(6.617+j*3.008),i=j;
      p.box(u,1.786,.29,2.912,3.042,.159,red);
      if(d>0)k.sign('별밤극장 포스터 '+i,...p.point(u,1.779,.384),2.618,2.89,angle,null,null,true,(g,W,H)=>poster(g,W,H,i));
      else{
        k.sign('별밤극장 명장면 '+i,...p.point(u,1.995,.384),2.704,2.185,angle,null,null,true,(g,W,H)=>{
          g.save();g.scale(W/408,H/329);g.translate(-46,-98);poster(g,500,560,i);g.restore()
        });
        p.sign(['강바람이 불던 아침','기와 끝에 걸린 달','우리의 마지막 역'][i],u,.617,.391,2.741,.534,'#1c334b','#ffdda9',true)
      }
      p.box(u,3.316,.539,2.443,.119,.759,ink);
      p.box(u,3.248,.755,2.313,.064,.136,cream,0,0,0,true)
    }
    reel(p,d*6.667);
    p.sign(d>0?'오늘의 영화':'추억의 명장면',d*10.922,4.977,.325,5.733,1.349,'#16485a','#adffe8',true);
    for(let n=0;n<19;n++)for(const y of [3.84,6.006])p.box(d*(7.984+n*.326),y,.28,.199,.135,.089,cream,0,0,0,true);
    const [u,,v]=p.point(9*d,0,0);occupied.push([u,v])
  }
  marquee(k,p);occupied.push([x,z]);p.shade(0,w,.459);return true
}
