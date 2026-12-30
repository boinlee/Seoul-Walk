// The long south face is divided into 29 bays. Between entrances and line
// signs, a series of linocut-style prints leads up to the model railway.
const prints=new Map([
  [0,'연무장길'],[3,'구두 한 켤레'],[4,'바늘과 실'],[7,'서울숲의 아침'],
  [8,'은행나무 아래'],[11,'느린 우편'],[12,'다리 위로'],[15,'창가의 오후'],
  [16,'여행 가방'],[20,'다음 역, 한강'],[23,'종이 비행기'],[24,'자양의 달'],
  [27,'어느 막차'],[28,'잠실의 별']
]);
const inks=[
  ['#194450','#25877e','#efa949'],['#552f43','#b94a43','#ffb077'],
  ['#31365f','#4466a4','#ed9471'],['#2f463d','#608661','#f3ba50']
];
function print(g,w,h,i,title){
  const [ink,mid,sun]=inks[(i+Math.floor(i/4))%4],paper='#fff0c9';
  g.save();g.scale(w/960,h/392);
  const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const line=(x,y,a,b,r,c)=>{g.lineWidth=r;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
  const label=(s,x,y,size,c)=>{g.fillStyle=c;g.textBaseline='middle';g.font='bold '+size+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';g.fillText(s,x,y,489)};
  box(0,0,960,392,ink);box(12,12,936,368,paper);box(18,18,924,356,ink);
  g.beginPath();g.rect(18,18,924,356);g.clip();
  const x=743,y=179,r=122;
  dot(x,y,r+8,mid);dot(x,y,r,sun);
  for(let j=0;j<34;j++)dot(42+j*137%860,44+j*51%249,j%4===0?3:1.3,paper);
  if(i===3||i===4||i===16){
    // The cobbler's boot, cotton reel and buckled case.
    if(i===3){
      box(645,98,105,113,ink);box(645,188,178,61,ink);dot(818,218,31,ink);
      box(645,242,207,11,paper);
      for(let q=0;q<4;q++)line(713,123+17*q,756,123+17*q,6,paper)
    }else if(i===4){
      box(677,106,130,145,ink);
      for(let j=0;j<9;j++)line(677,147+j*12,805,120+j*12,7,paper);
      for(const v of [89,243])box(659,v,168,24,mid);
      line(753,199,873,58,7,ink)
    }else{
      box(701,94,82,64,ink);box(712,106,60,43,sun);box(616,133,250,125,ink);
      box(623,141,236,60,mid);for(const u of [665,806]){box(u,133,12,125,paper);box(u-7,193,26,18,sun)}
    }
  }else if(i===7||i===8||i===0){
    for(const u of [604,769,884]){
      const v=97+(u*i)%94;
      box(u-6,v,12,245,ink);dot(u,v,58,mid);dot(u-38,v+26,37,mid);dot(u+36,v+18,41,mid);
      line(u,v+72,u,v-13,7,ink);line(u,v+35,u+29,v+8,5,ink)
    }
  }else if(i===11||i===23){
    g.beginPath();g.moveTo(596,171);g.lineTo(873,80);g.lineTo(789,277);g.lineTo(707,206);g.fillStyle=paper;g.fill();
    line(707,206,873,80,7,mid);line(707,206,677,253,7,mid)
  }else{
    for(let k=0;k<12;k++){
      const u=523+37*k,v=139+(i*29+53*k)%86;
      box(u,v,35,170,mid);
      for(let j=0;j<3;j++)box(u+6,v+9+j*21,22,6,paper)
    }
    if(i===28){
      g.beginPath();g.moveTo(710,329);g.lineTo(759,39);g.lineTo(770,39);g.lineTo(802,329);g.fillStyle=ink;g.fill()
    }else{
      box(536,254,423,17,ink);
      for(let j=0;j<3;j++){
        const u=602+100*j;
        box(u,202,96,52,paper);box(u,237,96,8,ink);box(u+42,267,13,84,ink);
        for(let k=0;k<3;k++)box(u+7+k*29,211,23,20,mid)
      }
    }
  }
  for(let j=0;j<2;j++){
    g.beginPath();g.moveTo(0,395);
    for(let u=0;u<=965;u+=5)g.lineTo(u,291+j*46+23*Math.sin(u*.011+i+j));
    g.lineTo(960,395);g.fillStyle=j?sun:mid;g.fill()
  }
  label('SEONGSU    /    211     +     '+String(i+1).padStart(2,'0'),61,79,25,sun);
  label(title,52,181,79,paper);
  line(64,253,304,253,4,sun);dot(65,253,7,paper);dot(305,253,7,paper);
  g.restore()
}
export function stationGallery(k,p,angle,w,i){
  const title=prints.get(i);
  if(!title)return false;
  const width=w-1.118;
  p.box(0,2.064,.336,width+.19,2.594,.121,0x202f41);
  p.box(0,2.064,.397,width+.087,2.485,.037,0xe0a04e);
  k.sign('성수 판화 '+i,...p.point(0,2.064,.425),width,2.407,angle,null,null,true,
    (g,W,H)=>print(g,W,H,i,title));
  return true
}
