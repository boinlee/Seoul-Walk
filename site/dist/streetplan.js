import {venues} from './districts/downtown.js';
import {destinations,eastDoors} from './districts/eastmarket.js';
import {docks} from './districts/cyclepath.js';
import {boardAt} from './districts/busway.js';
import {tracks} from './districts/line2-data.js';
import {launch,viewpoints} from './districts/views.js';
// North-up detail map. All geometry comes from the same nearby tiles as the
// scene, including the distinction between exposed water and bridge decks.
const W=960,H=498,SCALE=4;
const {atan2,cos,sin,hypot,abs,round,min,max}=Math;

export function nextTurn(route,step,x,z){
  const pts=route.points;
  let d=hypot(pts[step][0]-x,pts[step][1]-z);
  for(let i=step;i<pts.length-1;i++){
    const [u,v]=pts[i],a=pts[i-1],b=pts[i+1];
    const delta=atan2(b[1]-v,b[0]-u)-atan2(v-a[1],u-a[0]);
    const angle=atan2(sin(delta),cos(delta));
    if(abs(angle)>.64&&d>1.2)return {i,d,turn:abs(angle)>2.7?'뒤로':angle>0?'오른쪽':'왼쪽'};
    d+=hypot(b[0]-u,b[1]-v)
  }
  return {i:pts.length-1,d,turn:'도착'}
}
export function cueAt(route,step,x,z){
  const a=route.points[step-1],b=route.points[step],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=min(1,max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  const onLine=[a[0]+dx*t,a[1]+dz*t];
  const far=hypot(onLine[0]-x,onLine[1]-z);
  const {i,d,turn}=nextTurn(route,step,x,z);
  const message=far>6?'코스까지 '+round(far)+' m':d>140?'':round(d)+' m 앞 '+turn;
  return {onLine,i,message,offCourse:far>6}
}
function badge(g,x,y,text,bg,fg){
  const w=g.measureText(text).width+36;
  g.fillStyle=bg;g.beginPath();g.roundRect(x,y,w,53,19);g.fill();
  g.fillStyle=fg;g.fillText(text,x+w/2,y+27);
  return w
}
function labelRoads(g,features,xy,occupied){
  const candidates=new Map();
  for(const f of features){
    if(!f.name||f.name.length>13||f.stream)continue;
    for(const s of f.lines){
      const name=f.name;
      // Restrict label anchors to the part of each road actually in view.
      const [u,v]=xy([s.x,s.z]),dx=s.dx*SCALE,dz=s.dz*SCALE;
      const t=min(1,max(0,((W/2-u)*dx+(H/2-v)*dz)/(dx*dx+dz*dz)));
      const x=u+t*dx,y=v+t*dz;
      if(x<0||x>W||y<0||y>H)continue;
      const score=hypot(x-W/2,y-H/2)+f.type*16;
      if(!candidates.has(name)||score<candidates.get(name).score)candidates.set(name,{name,score,x,y,dx,dy:dz})
    }
  }
  g.font='bold 27px sans-serif';g.lineWidth=8;g.strokeStyle='#fff8e9';g.fillStyle='#594340';
  for(const r of [...candidates.values()].sort((a,b)=>a.score-b.score)){
    const hw=g.measureText(r.name).width/2+13;
    for(const off of [0,-.22,.22,-.38,.38]){
      const x=r.x+off*r.dx,y=r.y+off*r.dy;
      if(x<hw+8||x>W-hw-8||y<34||y>H-30)continue;
      if(occupied.some(([u,v,w,h])=>abs(x-u)<w+hw&&abs(y-v)<h+22))continue;
      g.strokeText(r.name,x,y);g.fillText(r.name,x,y);
      occupied.push([x,y,hw,21]);break
    }
    if(occupied.length>10)break
  }
}
function arrow(g,x,y,rotation,color,size){
  g.save();g.translate(x,y);g.rotate(rotation);g.scale(size,size);
  g.beginPath();g.moveTo(0,-1.28);g.lineTo(.79,.86);g.lineTo(0,.49);g.lineTo(-.79,.86);g.closePath();
  g.fillStyle=color;g.fill();g.lineWidth=.17;g.strokeStyle='#fff9ea';g.stroke();g.restore()
}
export function streetPlan(canvas,active,here,yaw,destination,choose,preview){
  const g=canvas.getContext('2d');canvas.width=W;canvas.height=H;
  const [x,z]=here,features=active.mapFeatures(x,z,W/(2*SCALE)+8);
  const xy=([a,b])=>[W/2+(a-x)*SCALE,H/2+(b-z)*SCALE];
  const targets=[],hits=[];
  function pin(title,[x,z],range,aim){
    const point={title,x,z,range};
    if(aim)point.aim=aim;
    targets.push(point);return point
  }
  function hit(point,u,v,a,b,w){
    hits.push([point,a,b,w/2,33],[point,u,v,22,22])
  }
  g.lineCap=g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#eddfc8';g.fillRect(0,0,W,H);
  function line(pts){
    for(let i=0;i<pts.length;i++)i?g.lineTo(...xy(pts[i])):g.moveTo(...xy(pts[i]))
  }
  function path(f){
    g.beginPath();line(f.p);
    if(f.holes){g.closePath();for(const hole of f.holes){line(hole);g.closePath()}}
  }
  function pen(col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  function area(kind,fill,edge){
    g.fillStyle=fill;
    for(const f of features)if(f.kind===kind){path(f);g.fill('evenodd');if(edge)pen(edge,1.65)}
  }
  area('p','#b3ca94');
  const roads=features.filter(f=>f.kind==='r');
  for(const bridge of [0,1]){
    if(bridge)area('a','#69b5c1');
    const ways=roads.filter(f=>f.bridge===bridge);
    for(const f of ways){path(f);pen(bridge?'#96735b':'#d5b99a',f.width*SCALE+4)}
    for(const f of ways){path(f);pen(['#fffefa','#fffbeb','#ffedca','#e69b7f','#f0d1a4'][f.type],f.width*SCALE)}
  }
  for(const f of roads)if(f.stones){
    g.save();g.lineCap='butt';path(f);pen('#246369',8);
    g.setLineDash([4.4,2.3]);pen('#fff4d6',6.1);g.restore()
  }
  area('b','#d5b79f','#bf9e88');
  if(x>12675&&x<16840&&z>4470&&z<6080){
    g.save();
    for(const f of features)if(f.metro){
      path(f);g.fillStyle='#b1cbb9';g.fill();pen('#347b6c',2.6)
    }
    g.beginPath();line(tracks[0].map(([a,b])=>[a/10,b/10]));
    pen('#fff9e6',15);pen('#218562',9);
    g.setLineDash([13,16]);pen('#94e4ac',3);g.restore()
  }
  g.fillStyle='#cf856a';
  for(const f of features)if(f.booth){path(f);g.fill()}
  for(const f of features)if(f.kind==='w'){path(f);pen('#805d4b',6)}
  const occupied=[[W/2,H/2,71,58],[W-56,62,48,54],[77,H-37,80,42]];
  let instruction='',photoLabel='';
  const route=preview||active.route;
  if(route){
    const step=preview?1:active.step,pts=route.points;
    const {onLine,i,message,offCourse}=cueAt(route,step,x,z);
    if(offCourse){
      g.save();g.setLineDash([10,13]);g.beginPath();line([here,onLine]);pen('#157390',6);g.restore()
    }
    g.beginPath();line(pts);pen('#fff7d9',22);pen('#cb9d87',12);
    g.beginPath();line([onLine,...pts.slice(step)]);pen('#b44433',13);
    const [u,v]=xy(pts[i]);
    if(u>24&&u<W-24&&v>24&&v<H-24&&hypot(u-W/2,v-H/2)>43){
      g.beginPath();g.arc(u,v,14,0,Math.PI*2);g.fillStyle='#fff1b8';g.fill();pen('#9e3d30',6);
      occupied.push([u,v,19,22])
    }
    instruction=preview?Math.ceil(route.length)+' m 걸어서 이동':message||destination+' 방면';
    g.font='bold 29px sans-serif';
    const w=badge(g,19,17,instruction,'#733c3b','#fff8db');occupied.push([19+w/2,44,w/2,30])
  }
  for(const c of viewpoints){
    const [u,v]=xy(c.spot);
    if(u<36||u>W-36||v<42||v>H-40)continue;
    g.font='bold 27px sans-serif';
    const target=pin(c.name,c.approach||c.spot,c.approach?0:1.05,c.target||c.aim);
    const text=c.name+' 사진',width=g.measureText(text).width+36;
    const where=[[-206,-78],[206,-78],[-206,78],[206,78],[0,-107],[0,107]]
      .map(([dx,dy])=>[min(W-width/2-8,max(width/2+8,u+dx)),v+dy])
      .find(([a,b])=>b>32&&b<H-32&&!occupied.some(([x,y,w,h])=>abs(x-a)<w+width/2&&abs(y-b)<h+29));
    if(!where)continue;
    const [x0,y0]=where;
    photoLabel+=' · '+text+' 지점';hit(target,u,v,x0,y0,width);
    g.beginPath();g.moveTo(u,v);g.lineTo(x0,y0);
    pen('#126465',5);
    g.beginPath();g.arc(u,v,12,0,Math.PI*2);g.fillStyle='#ffdb7d';g.fill();pen('#126465',5);
    badge(g,x0-width/2,y0-26,text,'#145e5f','#fff8d2');occupied.push([x0,y0,width/2,30])
  }
  // One short label per stop. Anchor the dot to the source node. Above
  // the player, tuck the label to one side so the direction arrow stays clear.
  const creek=[];
  const featuresAlongWater=roads.filter(f=>f.stream).map(f=>[f.name,[f.cx,f.cz],0]);
  const entries=[...venues.map(d=>[d.title,d.door,2.82]),...destinations.map((d,i)=>[d.title,eastDoors[i],2.82])];
  const sellers=active.stalls().filter(s=>s.title&&!entries.some(([name])=>s.title===name))
    .sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z));
  featuresAlongWater.unshift(...entries,['소원등',launch,1.1],...docks.map(d=>[d.name+' 자전거',d.door,1]),
    ...sellers.filter(s=>!s.wall).map(s=>[s.title,[s.x,s.z],2.92]));
  // Reserve label space for stations and crossings. The picker can show
  // more shops than will fit on a phone-sized map.
  const extras=sellers.filter(s=>s.wall);
  const shown=new Set();
  for(const s of extras){
    const [u,v]=xy([s.x,s.z]);
    if(u<20||u>W-20||v<20||v>H-20)continue;
    if(shown.size<2&&!shown.has(s.title)){
      featuresAlongWater.push([s.title,[s.x,s.z],3.14]);shown.add(s.title)
    }else pin(s.title,[s.x,s.z],3.14)
  }
  for(const [title,pt,range] of featuresAlongWater){
    const [u,v]=xy(pt);
    if(u<20||u>W-20||v<20||v>H-20)continue;
    const target=pin(title,pt,range);
    const hue=range>2.5?'#973d26':title==='소원등'?'#944156':'#21595e',side=u<W/2?-1:1;
    g.font='bold 25px sans-serif';
    const width=g.measureText(title).width+36;
    const offsets=[[0,-78],[side*84,-53],[0,83],[side*90,63],[side*84,-108],[-side*84,99]];
    const at=offsets.map(([dx,dy])=>[min(W-15-width/2,max(15+width/2,u+dx)),v+dy])
      .find(([a,b])=>b>34&&b<H-34&&!occupied.some(([x,y,w,h])=>abs(x-a)<w+width/2+6&&abs(b-y)<h+31));
    if(!at)continue;
    const [a,b]=at;hit(target,u,v,a,b,width);
    g.beginPath();g.moveTo(u,v);g.lineTo(a,b);pen(hue,3);
    g.beginPath();g.arc(u,v,7,0,Math.PI*2);g.fillStyle=hue;g.fill();pen('#fff9e6',2);
    badge(g,a-width/2,b-26,title,hue,'#fff8e9');
    occupied.push([a,b,width/2,27]);creek.push(title)
  }
  const stops=active.transit(x-W/(2*SCALE),z-W/(2*SCALE),W/SCALE)
    .filter(s=>!s.parts).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z));
  const labels=[];
  for(const s of stops){
    const [u,v]=xy(s.pin);
    if(u<16||v<16||u>W-16||v>H-16||labels.length>=5)continue;
    const metro=s.type===2,ink=metro?'#126459':'#295796';
    const name=s.station?s.station+' '+s.name+'번':metro?'지하철 '+s.name+'번':s.name.split(/[.·(]/)[0].slice(0,9);
    const bus=boardAt(s);
    const text=metro?name:bus?'노을버스 · '+bus.name:'버스 · '+name;
    g.font='bold 25px sans-serif';
    const target=pin(text,[s.x,s.z],3.3);
    const w=g.measureText(text).width+36;
    const offsets=[[0,-46],[0,46],[0,-106],[0,106],[w/2+78,-40],[-w/2-78,-40]];
    const at=offsets.map(([dx,dy])=>[min(W-w/2-8,max(w/2+8,u+dx)),v+dy])
      .find(([a,b])=>b>32&&b<H-32&&!occupied.some(([tx,ty,tw,th])=>abs(a-tx)<tw+w/2+7&&abs(b-ty)<th+30));
    if(!at)continue;
    const [a,b]=at;hit(target,u,v,a,b,w);
    g.beginPath();g.moveTo(u,v);g.lineTo(a,b);pen(ink,4);
    g.beginPath();g.arc(u,v,9,0,7);g.fillStyle=ink;g.fill();pen('#fff9e6',3);
    badge(g,a-w/2,b-26,text,ink,'#fffae5');occupied.push([a,b,w/2,29]);labels.push(text)
  }
  labelRoads(g,roads,xy,occupied);
  g.font='bold 25px sans-serif';
  g.beginPath();g.arc(W-53,53,36,0,7);g.fillStyle='#fff8e8';g.fill();
  arrow(g,W-53,44,0,'#853f36',15);g.fillStyle='#593530';g.fillText('N',W-53,72);
  g.fillStyle='#fffaec';g.beginPath();g.roundRect(16,H-67,133,52,14);g.fill();
  g.fillStyle='#644137';g.fillText('25 m',82,H-49);
  g.beginPath();g.moveTo(32,H-36);g.lineTo(32,H-27);g.lineTo(132,H-27);g.lineTo(132,H-36);pen('#644137',4);
  g.beginPath();g.arc(W/2,H/2,41,0,7);g.fillStyle='#13758d42';g.fill();
  arrow(g,W/2,H/2,-yaw,'#096684',29);
  canvas.setAttribute('aria-label','내 주변 240m 골목 지도 · 위쪽은 북쪽 · 파란 화살표는 보는 방향'+(instruction?' · '+instruction:'')+photoLabel+(creek.length?' · '+creek.join(' · '):'')+(labels.length?' · '+labels.join(' · '):''));
  if(route?.local){
    const [a,b]=xy(route.points.at(-1));
    g.beginPath();g.arc(a,b,21,0,Math.PI*2);g.fillStyle='#ae392e';g.fill();pen('#fff7d9',5);
    g.beginPath();g.arc(a,b,8,0,Math.PI*2);g.fillStyle='#fff1be';g.fill()
  }
  canvas.onclick=choose?e=>{
    const box=canvas.getBoundingClientRect();
    const u=(e.clientX-box.left)*W/box.width,v=(e.clientY-box.top)*H/box.height;
    const hit=hits.find(([,a,b,w,h])=>abs(u-a)<w&&abs(v-b)<h);
    if(hit){choose(hit[0]);return}
    choose({x:x+(u-W/2)/SCALE,z:z+(v-H/2)/SCALE,range:0,title:'지도에 찍은 곳'})
  }:null;
  return targets
}
