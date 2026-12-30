// Shared artwork for the outdoor panels, the stamp press and photo cards.
// Each album entry can keep its paper even after a different one is picked.
export const papers=[
  ['도토리 우편','가을빛 편지를 물고 온 숲 우체국 다람쥐','#943c37','#f18851','#ffcf83'],
  ['별밤 비행','별을 배달하는 뚝섬의 빨간 복엽기','#233e68','#5558a1','#ffa17a'],
  ['달빛 기구','한강 너머 보름달로 가는 열기구','#15555a','#258b94','#a3dcc4']
];
export const completeSheet='뚝섬 우표길 · 그림 우표 세 장';
export const validPaper=i=>Number.isInteger(i)&&i>=0&&i<papers.length;
export const ownedPapers=book=>new Set(Array.isArray(book.cloudPapers)?book.cloudPapers.filter(validPaper):[]);
export function pickPaper(book,i,save){
  if(!validPaper(i))return false;
  const prev=[book.cloudStamp,book.cloudPapers,book.collection];
  const owned=ownedPapers(book);
  owned.add(i);
  const collection=new Set(book.collection);
  collection.add('구름 우표 정원 · '+papers[i][0]);
  if(owned.size===papers.length)collection.add(completeSheet);
  book.cloudPapers=[...owned];book.cloudStamp=i;book.collection=[...collection];
  if(save())return true;
  [book.cloudStamp,book.cloudPapers,book.collection]=prev;return false
}
export function paperArt(g,w,h,i){
  const [name,,navy,ink,sky]=papers[i],cream='#fff3d4',red='#eb4c39',brown='#603842';
  g.save();g.scale(w/360,h/400);
  const oval=(x,y,a,b,c,r=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fillStyle=c;g.fill()
  };
  const dot=(x,y,r,c)=>oval(x,y,r,r,c);
  function poly(c,...points){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fillStyle=c;g.fill()
  }
  function line(x,y,u,v,c,t){
    g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  function label(t,x,y,font,c){
    g.textAlign='center';g.fillStyle=c;g.font=font+' "Noto Sans CJK KR",sans-serif';g.fillText(t,x,y,278)
  }
  function letter(x,y,r){
    g.save();g.translate(x,y);g.rotate(r);
    g.fillStyle=cream;g.fillRect(-45,-28,90,56);
    for(const s of [-1,1])line(s*44,-26,0,4,'#cb8161',3);
    dot(0,5,8,red);g.restore()
  }
  g.fillStyle=cream;g.fillRect(9,9,342,382);
  for(let j=0;j<18;j++)for(const s of [9,391])dot(10+j*20,s,8,cream);
  for(let j=0;j<20;j++)for(const s of [9,351])dot(s,10+j*20,8,cream);
  const gradient=g.createLinearGradient(0,23,0,326);
  gradient.addColorStop(0,navy);gradient.addColorStop(.53,ink);gradient.addColorStop(1,sky);
  g.fillStyle=gradient;g.fillRect(22,22,316,356);
  g.save();g.beginPath();g.rect(27,27,306,343);g.clip();
  for(let j=0;j<55;j++){
    const x=31+j*79%302,y=33+(j*131)%191;
    if(j%7===1)poly(cream,[x,y-7],[x+2,y-1],[x+6,y],[x+2,y+1],[x,y+7],[x-2,y+1],[x-6,y],[x-2,y-1]);
    else dot(x,y,1+j%3*.54,cream)
  }
  dot(i===2?230:99,128,i===2?71:49,'#ffdf8f');
  for(const [u,v] of [[78,201],[284,155],[253,240]]){
    for(let j=-1;j<2;j++)oval(u+j*21,v-Math.abs(j-1)*4,28,12+j*3,'#fff3d580')
  }
  for(let j=0;j<19;j++){
    const y=263+20*Math.cos(j*1.761+i),x=21+17*j;
    g.fillStyle=navy;g.fillRect(x,y,18,326-y);
    for(let l=0;l<3;l++)for(let n=0;n<2;n++){
      g.fillStyle=(n+l+j)%3===1?'#e7955e':cream;g.fillRect(x+n*6+4,y+l*10+5,3,5)
    }
  }
  if(!i){
    // Curled tail, peaked cap and sealed letter.
    oval(118,204,56,72,brown,-.74);oval(120,200,50,65,'#ed8e51',-.74);
    oval(115,181,33,33,'#ffcc8c');oval(125,191,23,23,'#c06343');
    oval(191,229,53,58,brown);oval(195,224,51,56,'#dd7343');
    for(const u of [171,241]){oval(u,125,18,34,brown);oval(u,127,11,24,'#ffb577')}
    oval(208,161,63,53,'#df7744');oval(212,185,56,30,cream);
    for(const x of [188,237]){
      dot(x,157,8,brown);dot(x+2,155,2.6,cream);oval(x,177,10,5,'#ee9573')
    }
    oval(216,174,8,5,brown);line(216,177,216,182,brown,2.5);
    oval(201,109,58,21,'#254c5c',-.08);oval(215,123,56,9,'#233451',-.08);dot(211,107,9,'#ffcf64');
    letter(206,236,-.18);
    for(const s of [-1,1])oval(204+42*s,239-s*8,14,11,'#dc7842',-.36)
  }else if(i===1){
    g.save();g.translate(182,170);g.rotate(-.23);
    for(const x of [-26,42])line(x,-47,x,42,cream,5);
    oval(-80,-22,12,40,red,-.42);oval(-85,-3,37,8,'#f59758');
    oval(0,3,104,29,red);oval(0,11,96,8,'#ffb352');
    oval(0,-22,27,13,brown);dot(8,-34,17,'#ffdeaa');oval(7,-42,20,10,brown);
    dot(18,-35,7,navy);dot(18,-36,3,'#d7fff7');
    for(const y of [-54,37]){oval(6,y,91,12,'#fdac46');oval(7,y-4,90,8,red)}
    oval(82,2,16,29,cream);oval(101,2,5,53,'#fff3d4cd',.14);dot(101,2,8,red);
    for(const x of [-4,25]){line(x,35,x+10,57,brown,6);dot(x+10,59,11,brown);dot(x+10,59,4,cream)}
    g.restore()
  }else{
    for(const s of [-1,1])line(146+s*49,175,146+s*17,245,cream,3);
    poly('#e3493d',[81,150],[211,150],[165,218],[127,218]);
    for(const [r,c] of [[71,red],[51,cream],[30,'#f99445'],[12,red]])oval(146,135,r,72,c);
    g.fillStyle='#8f4033';g.fillRect(123,235,46,32);
    g.fillStyle='#fd9c55';g.fillRect(119,234,54,10);
    for(let j=0;j<4;j++)line(127+j*11,249,132+j*11,262,'#ffb865',3);
    letter(248,212,.26)
  }
  g.fillStyle=navy;g.fillRect(23,301,314,78);
  label('SEOUL   •   0'+(i+1),180,57,'bold 17px',cream);
  label(name,180,349,'bold 31px',cream);
  g.restore();
  g.strokeStyle=cream;g.lineWidth=2;g.strokeRect(30,30,300,340);
  g.restore()
}
export function postmark(g,x,y,id){
  g.save();g.translate(x,y);g.rotate(-.084);
  g.save();g.translate(-73,-81);paperArt(g,146,162,id);g.restore();
  g.translate(-56,30);g.rotate(-.15);g.strokeStyle='#642e37';g.fillStyle=g.strokeStyle;g.lineWidth=3.1;g.globalAlpha=.79;
  for(const r of [48,42]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
  for(let j=-1;j<=1;j++){g.beginPath();g.moveTo(-44,j*12);g.bezierCurveTo(-72,j*12-20,-99,j*12+18,-139,j*12);g.stroke()}
  g.textAlign='center';g.font='bold 23px serif';g.fillText('뚝섬',0,7);g.restore()
}
