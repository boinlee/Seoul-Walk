// The display follows the south wall of footprint 1480300.
const angle=Math.atan2(1.8,14),c=Math.cos(angle),s=Math.sin(angle);
const at=(u,v)=>[7826+c*u+s*v,2167.5-s*u+c*v];
export const sealShop={
  name:'종로 낙관방',spot:[7826.8,2173.36],target:at(0,0),at,angle,radius:7.1,pose:[-2.37,2.34],
  view:'내 글자로 새긴 낙관',button:'내 낙관 새기기',start:['seal','종로 낙관방',...at(0,5.9),angle,-.054]
};
export const pigments=[['주홍','#b42c22'],['쪽빛','#27538a'],['먹빛','#303c39']];
export const firstSeal={text:'노을산책',ink:0};
export function sealText(value){
  return Array.from(String(value??'').normalize('NFC').replace(/[^\p{L}\p{N}]/gu,'')).slice(0,4).join('')
}
export function validSeal(mark){
  return typeof mark?.text==='string'&&mark.text.length>0&&sealText(mark.text)===mark.text&&
    Number.isInteger(mark.ink)&&mark.ink>=0&&mark.ink<pigments.length
}
export function paintSeal(canvas,mark){
  if(!validSeal(mark))mark=firstSeal;
  const [label,ink]=pigments[mark.ink],glyphs=Array.from(mark.text);
  canvas.width=1200;canvas.height=600;
  canvas.setAttribute('aria-label',label+' 낙관 · '+mark.text);
  const g=canvas.getContext('2d'),paper='#fff3d6';
  g.fillStyle=paper;g.fillRect(0,0,1200,600);
  const disc=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
  disc(496,219,94,'#ee875a');
  // Layered ink ridges and the tiled roofline just below the sun.
  g.save();g.beginPath();g.rect(0,0,1200,600);g.clip();
  for(let i=0;i<4;i++){
    g.beginPath();g.moveTo(0,600);
    for(let x=0;x<=820;x+=2){
      const hill=197+i*76+x*.17+51*Math.sin(x/147+i*.68)-22*Math.cos(x/52+i)+4*Math.sin(x*.15+i)+2*Math.cos(x*.92);
      g.lineTo(x,hill)
    }
    g.lineTo(820,600);g.fillStyle=['#d9d6b5','#a9ba9d','#759b88','#406f62'][i];g.fill()
  }
  for(let j=0;j<5;j++){
    const x=310+51*j,y=210-11*j+11*Math.sin(j*1.86);
    g.beginPath();g.moveTo(x-16,y-9);g.quadraticCurveTo(x-6,y-9,x,y+2);g.quadraticCurveTo(x+5,y-9,x+16,y-10);
    g.strokeStyle='#304742';g.lineWidth=3;g.stroke()
  }
  for(const [x,y,l] of [[326,518,.82],[545,556,.68],[107,535,1.19]]){
    g.save();g.translate(x,y);g.scale(l,l);
    g.fillStyle='#a46b42';g.fillRect(-120,-66,240,129);
    for(let j=-2;j<=2;j++){g.fillStyle='#ffd685';g.fillRect(j*44-16,-37,32,69)}
    for(let j=0;j<5;j++){
      const w=82+26*j;
      g.beginPath();g.moveTo(-w,-135+j*16);g.quadraticCurveTo(0,-112+j*19,w,-135+j*16);
      g.lineWidth=21;g.strokeStyle='#283f41';g.stroke();g.lineWidth=2;g.strokeStyle='#688177';g.stroke()
    }
    g.restore()
  }
  g.restore();
  g.fillStyle='#28443e';g.font='bold 57px "Noto Serif CJK KR",serif';g.fillText('종로 낙관방',62,91);
  g.font='bold 24px sans-serif';g.fillText('서 울 산 책     /     J O N G N O',65,137);
  g.save();g.translate(954,300);g.rotate(-.045);
  g.fillStyle=ink;g.beginPath();g.roundRect(-191,-191,382,382,32);g.fill();
  g.lineWidth=6;g.strokeStyle=paper;g.beginPath();g.roundRect(-172,-172,344,344,20);g.stroke();
  g.fillStyle=paper;g.textAlign='center';g.textBaseline='middle';
  const n=glyphs.length;
  g.font='900 '+(n===1?267:148)+'px "Noto Serif CJK KR","AppleMyungjo",serif';
  const places=[[],[[0,0]],[[0,-78],[0,78]],[[77,-78],[77,78],[-77,0]],[[77,-78],[77,78],[-77,-78],[-77,78]]];
  glyphs.forEach((ch,i)=>{const [x,y]=places[n][i];g.fillText(ch,x,y-6,n===1?295:153)});
  g.restore();
  // Repeatable paper fibres and flecks remain identical after a reload.
  let seed=391;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<4400;i++){
    g.fillStyle=i%3?'rgba(255,249,221,.38)':'rgba(93,61,32,.13)';
    g.fillRect(1200*random(),600*random(),1+6*random(),.58+1.8*random())
  }
}
