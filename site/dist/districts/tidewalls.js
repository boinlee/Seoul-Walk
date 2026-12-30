import {face,cream,iron,brass,ink} from './streets.js';
import {returns} from './tideline.js';
import {tidePrint} from './tideprints.js';

const walls=new Map(returns.map(row=>[[row[0],row[1],row[2]].join(':'),row]));
const blue=0x174055,ochre=0xffbd68;
const ticketNames=['아차산로의 밤','첫 번째 물결','구름에 잠긴 선로','물속의 정거장','파도를 넘어','건대입구 도착'];
function printRun(k,p,a,w,i){
  // From the west the six linocuts tell the story of a train going under
  // the waves. They run in reverse order along the outward-facing wall.
  const tone=i%2?blue:0x743640;
  p.box(0,1.959,.025,w,3.919,.055,tone);
  for(const y of [.264,.842,3.092,3.72])p.box(0,y,.065,w,.046,.027,brass);
  p.box(0,1.983,.068,w-.492,2.083,.039,cream);
  k.sign('물결 판화 '+i,...p.point(0,1.981,.092),w-.607,1.984,a,null,null,true,(g,W,H)=>{
    g.save();g.scale(W/600,H/242);
    const box=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)};
    const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
    const cream='#ffedbb',navy='#242d4e';
    const sky=g.createLinearGradient(0,0,0,210);sky.addColorStop(0,['#7d415c','#b56262','#348e9d','#234976','#8e739a','#483766'][i]);sky.addColorStop(1,['#ffce7a','#ffd67e','#99ecd9','#499db7','#ffbc8d','#ff9879'][i]);
    box(0,0,600,242,sky);
    disc(482-64*i,66,44,cream);
    for(let j=0;j<15;j++){
      const y=96+31*Math.cos(j*1.54+i);
      box(39*j,y,38,101,navy);for(let h=0;h<3;h++)box(39*j+8,y+7+13*h,14,6,'#efa871')
    }
    for(let b=0;b<2;b++){
      const x=-91+71*i+158*b;
      box(x,109,155,65,cream);box(x,146,155,12,'#13866e');box(x+6,102,143,7,navy);
      for(let j=0;j<6;j++)box(x+7+24*j,116,19,24,navy);
      for(const j of [22,126])disc(x+j,176,9,navy)
    }
    box(0,183,600,6,cream);
    for(let j=0;j<3;j++){
      g.fillStyle=['#60c8c7','#397e9d',navy][j];g.beginPath();g.moveTo(0,242);
      for(let u=0;u<610;u+=4)g.lineTo(u,[186,143,81,62,135,190][i]+20*j+9*Math.cos(u*.061+i*2+j));
      g.lineTo(610,242);g.fill()
    }
    if(i>0&&i<5)for(let q=0;q<7;q++){
      const x=53+74*q,y=186+22*Math.sin(q+i);
      g.save();g.translate(x,y);g.fillStyle=q%2?cream:'#fb915d';g.fill(new Path2D('M-15 0 Q-3 -15 16 0 Q0 14 -15 0 M-13 0 L-23 -9 L-23 8Z'));g.restore()
    }
    g.restore()
  });
  p.sign(ticketNames[i],0,3.409,.078,3.172,.429,'#162e43','#fff2c2',true);
  p.sign('물결 인쇄소   /   0'+(i+1),0,.559,.077,2.534,.328,tone,cream,true);
  for(const s of [-1,1])p.box(s*(w/2-.092),1.94,.069,.086,3.875,.054,ink)
}
export function tideWall(k,f,s,a,owns,occupied){
  if(f.cx<14260||f.cx>15050||f.cz<5200||f.cz>5650)return false;
  const row=walls.get([f.id,s.x,s.z].join(':'));if(!row)return false;
  const [,,,title,j]=row,n=j===-1?6:1,w=s.l/n;
  for(let i=0;i<n;i++){
    const r=(i+.5)/n,x=s.x+s.dx*r,z=s.z+s.dz*r;if(!owns(x,z))continue;
    const p=face(k,x,z,a);
    if(j===-1){printRun(k,p,a,w,n-1-i);continue}
    const width=Math.min(w-.384,6.73),h=Math.min(width*.473,f.h-1.26),y=h*.5+.286;
    p.box(0,y,.039,width+.157,h+.166,.097,blue);
    p.box(0,y,.093,width+.055,h+.065,.036,brass);
    k.sign('물빛 옆벽 '+j,...p.point(0,y,.115),width,h,a,null,null,true,(g,W,H)=>tidePrint(g,W,H,j));
    p.sign(title,0,h+.782,.101,width*.86,.696,'#213657','#ffe9b5',true);
    p.box(0,h+1.173,.071,width+.094,.056,.111,ochre,0,0,0,true);
    for(const d of [-1,1]){
      p.box(d*width*.49,h+.768,.071,.092,.717,.092,iron);
      p.glow(d*width*.402,h+1.079,.166,1.891,0xffce68)
    }
    occupied.push([x,z])
  }
  return true
}
