import {mainZebra,sideZebras} from './sangwon.js';
import {creek} from './marketwalk.js';
import {namCrossings} from './namwalk.js';
import {jongCrossings} from './jongno.js';
// Source positions and game-side furniture positions are kept separate.
// Index the overlay once per page, not on every move or district change.
import {chung} from './euljiwalk.js';
import {entrance} from './line2.js';
import {cell,segments,source,unpack} from './geography.js';

export const gameCrossings=[
  {path:mainZebra,signal:0},...sideZebras.map(path=>({path,signal:0})),
  {path:creek.slice(0,2),signal:0},
  ...[namCrossings[0],namCrossings[2]].map(path=>({path,signal:0})),
  {path:chung.slice(2,4),signal:1},
  ...jongCrossings.slice(1).map(path=>({path,signal:0}))
];
export function indexTransit({walks,stops},gamePaths=[]){
  const buckets=new Map();
  function visit(x1,z1,x2,z2,fn){
    for(let i=Math.floor(x1/cell);i<=Math.floor(x2/cell);i++)
      for(let j=Math.floor(z1/cell);j<=Math.floor(z2/cell);j++)fn(i*128+j)
  }
  function record(f,x1,z1,x2,z2){
    Object.assign(f,{x1,z1,x2,z2});
    visit(x1,z1,x2,z2,id=>{
      if(!buckets.has(id))buckets.set(id,[]);
      buckets.get(id).push(f)
    })
  }
  function crossing(path,signal,authored){
    const parts=segments(path),xs=path.map(p=>p[0]),zs=path.map(p=>p[1]);
    if(!parts.length)return;
    const last=parts.at(-1),length=last.offset+last.l;
    record({signal,parts,path,length,authored},Math.min(...xs)-4,Math.min(...zs)-4,Math.max(...xs)+4,Math.max(...zs)+4)
  }
  for(const [signal,line] of walks)crossing(unpack(line),signal,false);
  // The game connection is not part of the source crossing inventory.
  for(const {path,signal} of gamePaths)crossing(path,signal,true);
  for(const [type,u,v,x,z,yaw,name] of stops){
    const pt={type,name,pin:[u/10,v/10],x:x/10,z:z/10,angle:yaw/1000};
    const platform=type===2&&entrance(u,v);
    if(platform){pt.station=platform.name;pt.line2=platform}
    // Entrance node 3404991268 belongs to the station building.
    if(type===2&&[59362,59342,58446,58498,58919,59141,58798,59075].includes(u)&&v>26000&&v<27500)pt.station='서대문역';
    if(type===2&&[22352,22932,23842,24185,21103,21310,20034].includes(u)&&v>34500&&v<37500)pt.station='홍대입구역';
    if(type===2&&[113775,114090,114759].includes(u)&&v>28000&&v<28500)pt.station='상왕십리역';
    if(type===2&&[120140,119349,119597,119196,120280,119631,120044,119164].includes(u)&&v>31400&&v<32600)pt.station='왕십리역';
    if(type===2&&u===63008&&v===53654)pt.station='남영역';
    record(pt,pt.x-7,pt.z-7,pt.x+7,pt.z+7)
  }
  return (x,z,width)=>{
    const found=new Set();
    visit(x,z,x+width,z+width,id=>{
      for(const f of buckets.get(id)||[])if(x<=f.x2&&z<=f.z2&&x+width>=f.x1&&z+width>=f.z1)found.add(f)
    });
    return [...found]
  }
}
let pending;
export function loadTransit(){
  return pending??=source('transit').then(data=>indexTransit(data,gameCrossings)).catch(()=>{pending=null;return null})
}

// Draw the markings above the base road paint, clipped to dry paving. A
// single distance axis keeps the bars in phase through bends and tile seams.
export function markings(g,items){
  g.save();g.setLineDash([]);g.globalCompositeOperation='source-atop';
  for(const f of items){
    if(!f.parts)continue;
    const {parts,length}=f;
    const width=length>16?4.55:length>9?3.61:2.89;
    const count=Math.max(2,Math.round((length-1)/.985)),step=(length-1)/count;
    const paint=(d,w,h,color)=>{
      const line=parts.find(s=>d<=s.offset+s.l)||parts.at(-1);
      const t=(d-line.offset)/line.l;
      g.save();g.translate(line.x+t*line.dx,line.z+t*line.dz);g.rotate(Math.atan2(line.dz,line.dx));
      g.fillStyle=color;g.fillRect(-w/2,-h/2,w,h);g.restore()
    };
    for(const s of parts){
      g.beginPath();g.moveTo(s.x,s.z);g.lineTo(s.x+s.dx,s.z+s.dz);
      g.lineCap='butt';g.lineWidth=width+.32;g.strokeStyle='#716a75';g.stroke()
    }
    for(let i=0;i<count;i++)paint(.5+step*(i+.5),step*.52,width,'#fff5da');
    for(const d of [.18,length-.18]){
      paint(d,.53,width+.39,'#d8b68b');
      paint(d,.41,width-.16,'#efb54d')
    }
  }
  g.restore()
}
