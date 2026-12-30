// A fictional outdoor reading room beside mapped way 62124. Local u runs
// towards the station, v from the back of the shelves towards the cycleway.
const {sin,cos,atan2,PI}=Math;
const spot=[17422.6,8134.78],angle=atan2(-37.2,29),s=sin(angle),c=cos(angle);
const at=(u,v)=>[spot[0]+c*u+s*(v-5.17),spot[1]-s*u+c*(v-5.17)];
export const ginkgo={
  key:'ginkgo',name:'송파 은행잎 서가',short:'은행잎 서가',view:'가로수 아래 한 편',button:'서가에서 시 고르기',
  spot,angle,at,target:at(0,0),radius:8.8,start:['ginkgo','송파 은행잎 서가',...spot,angle,-.02]
};
export function shelfSpace(x,z){
  if(x<17403||x>17444||z<8115||z>8155)return false;
  const dx=x-spot[0],dz=z-spot[1];
  return Math.abs(c*dx-s*dz)<14.8&&Math.abs(s*dx+c*dz)<7.1
}
export function shelfHit(x,z){
  if(x<17420||x>17432||z<8127||z>8137)return false;
  const dx=x-spot[0],dz=z-spot[1],u=c*dx-s*dz,v=s*dx+c*dz+5.17;
  return Math.abs(u)<3.79&&v>-.74&&v<1.15
}
export const poems=[
  ['강물','다리 아래로 지나간 구름이','강물 속에서 한 번 더 흘러간다','#174d62','#87dccb','#ffa268'],
  ['은행잎','봄에 다시 펼친 책에서','지난가을이 한 장 떨어졌다','#763c39','#ffca53','#ec8460'],
  ['밤길','창마다 불이 켜질 때마다','돌아갈 집이 하나씩 늘어난다','#262855','#d8b9ff','#e66e81']
];
export const poemIndex=n=>Number.isInteger(n)&&poems[n]?n:1;
function leaf(g,x,y,a,r,color){
  g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
  g.beginPath();g.moveTo(0,0);
  g.bezierCurveTo(-.16,-.48,-.92,-.47,-.86,-.73);
  g.quadraticCurveTo(-.57,-1.16,-.13,-1.12);g.lineTo(0,-.81);g.lineTo(.12,-1.13);
  g.quadraticCurveTo(.61,-1.12,.86,-.71);g.bezierCurveTo(.89,-.48,.25,-.42,0,0);
  g.fillStyle=color;g.fill();
  g.strokeStyle=color;g.lineWidth=.04;g.beginPath();g.moveTo(0,-.07);g.quadraticCurveTo(.05,.24,-.19,.51);g.stroke();
  g.lineWidth=.013;g.strokeStyle='#84433955';
  for(let j=-5;j<=5;j++){
    const n=j*.175;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(n*.34,-.51,sin(n),-cos(n)-.04);g.stroke()
  }
  g.restore()
}
// The same artwork is drawn on the street lightbox, in the reader and on
// the downloadable keepsake. Only the chosen poem number needs saving.
export function poemCard(canvas,index){
  const i=poemIndex(index),[title,line1,line2,bg,hue,mist]=poems[i],g=canvas.getContext('2d');
  canvas.width=1200;canvas.height=600;
  canvas.setAttribute('aria-label',title+' · '+line1+' '+line2);
  g.fillStyle=bg;g.fillRect(0,0,1200,600);
  g.strokeStyle=hue;g.lineWidth=3;g.strokeRect(21,21,1158,558);
  const disc=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=col;g.fill()};
  g.save();g.beginPath();g.arc(264,302,194,0,2*PI);g.clip();
  const sky=g.createLinearGradient(0,110,0,486);
  sky.addColorStop(0,bg);sky.addColorStop(.67,mist);sky.addColorStop(1,hue);
  g.fillStyle=sky;g.fillRect(48,90,430,420);disc(290,250,68,'#ffefb8');
  for(let j=0;j<24;j++){
    const h=44+24*sin(7*j)+(j===6?80:0),x=59+18*j;
    g.fillStyle=bg;g.fillRect(x,383-h,19,h);
    if(i===2){
      g.fillStyle=hue;
      for(let n=0;n<h-12;n+=14)if((n+j)%3)g.fillRect(x+4,374-n,6,7)
    }
  }
  g.fillStyle=bg;g.fillRect(48,379,430,128);
  if(i===0){
    g.lineWidth=7;g.beginPath();g.moveTo(54,322);g.lineTo(465,322);g.stroke();
    for(let j=0;j<6;j++)g.fillRect(78+j*68,324,9,68)
  }
  for(let j=0;j<24;j++){
    g.fillStyle=j%2?mist:hue;g.fillRect(120+(j*193)%250,390+j*4,10+20*(j%3),3)
  }
  g.restore();
  g.lineWidth=3;g.beginPath();g.arc(264,302,194,0,2*PI);g.stroke();
  leaf(g,145,206,-.5,72,hue);leaf(g,384,473,.64,94,hue);
  leaf(g,1095,113,.66,45,hue);leaf(g,543,454,-.56,28,mist);
  g.textAlign='center';g.fillStyle=hue;g.font='bold 33px sans-serif';g.fillText('송 파   ·   은 행 잎   서 가',810,138);
  g.fillStyle='#fff2d6';g.font='bold 49px sans-serif';
  g.fillText(line1,810,277,654);g.fillText(line2,810,352,654);
  g.fillStyle=hue;g.font='bold 34px sans-serif';g.fillText('—   '+title+'   —',810,481)
}

// Way 62125 connects two parallel paths. A selected book stop used to
// suppress both turn hints on approach. Match the complete short link so
// nearby walks can share a vertex without receiving the wrong guidance.
const bends=new WeakMap();
const west=([x,z])=>x===17427&&z===8167.2,east=([x,z])=>x===17440&&z===8157.1;
export function shelfSpan(route,step){
  if(!route||!step||route.local)return;
  if(!bends.has(route)){
    const points=route.points;
    const j=points.findIndex((p,i)=>i>1&&i+1<points.length&&
      (west(p)&&east(points[i-1])||east(p)&&west(points[i-1])));
    bends.set(route,j<0?null:{start:j-2,end:j})
  }
  const bend=bends.get(route);
  if(bend&&step>bend.start&&step<=bend.end)return bend
}
export function shelfCue(route,step,left,stop){
  const span=shelfSpan(route,step);
  if(!span||stop&&stop.remaining>route.remaining[step])return '';
  const d=Math.max(1,Math.round(left-route.remaining[step]));
  if(step===span.end)return d+' m 앞 왼쪽 보도';
  if(d<36)return d+' m 앞 오른쪽 건너기';
  return ''
}
