import {frame,duration} from './reel.js';
export const palettes=[
  ['별밤','#213059','#ffdb87'],['벚꽃','#812b54','#ffc7bd'],['숲길','#124741','#d7f59f']
];
const type='"Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
const paper='#ffedca';
function label(g,t,x,y,h,w,c){
  g.font='bold '+h+'px '+type;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y,w)
}
function perforate(g,x,y,n,dx,dy,w,h,c){
  g.fillStyle=c;
  for(let i=0;i<n;i++)g.fillRect(x+i*dx,y+i*dy,w,h)
}
// Fit, including the original map attribution, in either orientation.
// Missing and deleted frames are replaced by the in-game illustrated tram.
function still(g,img,i,x,y,w,h,t){
  const ratio=Math.min(w/(img?.width||960),h/(img?.height||540));
  g.save();g.translate(x+w/2,y+h/2);g.scale(ratio,ratio);
  if(img)g.drawImage(img,-img.width/2,-img.height/2);
  else{
    g.translate(-480,-270);g.beginPath();g.rect(0,0,960,540);g.clip();frame(g,5+i*6.19+t*.38,true)
  }
  g.restore()
}
export function project(g,t,show){
  if(!show?.film){frame(g,t%duration);return}
  const {film,images}=show,[,base,accent]=palettes[film.color];
  const count=images.length,i=Math.floor(t/4)%count,part=t%4;
  g.save();g.fillStyle=base;g.fillRect(0,0,960,540);
  for(let j=0;j<60;j++){
    const x=(j*127+17*t)%960,y=(j*59+12*t)%540;
    g.globalAlpha=.42+.35*Math.sin(j+t*3);
    g.fillStyle=accent;g.fillRect(x-1,y-4,2,9);g.fillRect(x-4,y-1,9,2)
  }
  g.globalAlpha=1;
  for(const x of [0,912]){
    g.fillStyle='#17172a';g.fillRect(x,0,48,540);
    perforate(g,x+11,t*30%32-32,19,0,32,26,17,accent)
  }
  g.globalAlpha=show.paused?1:Math.min(1,.28+part*3,.28+(4-part)*3);
  still(g,images[i],i,64,77,832,401,part);
  g.globalAlpha=1;label(g,film.title,480,39,42,726,paper);
  label(g,'서울 산책     ✦     '+(i+1)+'  /  '+count,480,508,24,704,accent);
  g.fillStyle=accent;g.fillRect(48,535,864*(i+part/4)/count,5);
  g.restore()
}
export function ticket(film,images){
  const c=document.createElement('canvas');c.width=1200;c.height=624;
  const g=c.getContext('2d'),[,base,accent]=palettes[film.color];
  g.fillStyle=base;g.fillRect(0,0,1200,624);
  g.strokeStyle=accent;g.lineWidth=3;g.strokeRect(21,21,1158,582);
  g.strokeRect(31,31,1138,562);
  label(g,'✦   서 대 문    골 목    영 화 제   ✦',494,92,31,778,accent);
  label(g,film.title,494,181,62,840,paper);
  const n=images.length;
  g.fillStyle='#161727';g.fillRect(59,249,870,242);
  for(const y of [259,466])perforate(g,74,y,35,24,0,15,14,accent);
  for(let i=0;i<n;i++)still(g,images[i],i,68+852*i/n,282,852/n-8,175,.3);
  label(g,'충정로 필름상회   ·   서대문역 회전목마   ·   경교장길 별빛극장',494,543,25,824,paper);
  perforate(g,953,45,28,0,19,4,11,accent);
  g.fillStyle=accent;g.beginPath();g.arc(1061,141,74,0,Math.PI*2);g.fill();
  g.fillStyle=base;
  for(let i=0;i<6;i++){g.beginPath();g.arc(1061+44*Math.sin(i*Math.PI/3),141+44*Math.cos(i*Math.PI/3),16,0,7);g.fill()}
  for(const [i,s] of [...'시사회'].entries())label(g,s,1061,281+60*i,47,139,accent);
  label(g,'한 사람',1061,470,25,139,paper);
  g.fillStyle=paper;
  for(let i=0;i<22;i++)g.fillRect(984+i*7,507,2+i*19%5,44);
  return c
}
