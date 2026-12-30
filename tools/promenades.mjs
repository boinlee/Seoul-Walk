// Bake short pavement walks from the game's packed OpenStreetMap courses.
// Run with node tools/promenades.mjs. No map downloads or runtime routing.
import {readFileSync,writeFileSync} from 'node:fs';
import {decode,unpack,segments,nearest,lineDistance,slice,obstructed} from '../site/dist/districts/geography.js';
import {marketLayer} from '../site/dist/districts/marketplots.js';
import {visibleRoads} from '../site/dist/districts/busway.js';
import {cartExit} from '../site/dist/districts/sunsetmarket.js';
import {restoreRoute} from '../site/dist/courseplan.js';
const root=new URL('../site/dist/assets/seoul/',import.meta.url);
const read=id=>JSON.parse(readFileSync(new URL(id+'.json',root)));
const {courses,points}=read('courses');
const {hypot,round,min,max}=Math;
const tiles=new Map(),rows=[],bins=new Map(),areas=points.map(()=>0);
function environment(x,z){
  const local=new Map();
  for(const a of new Set([(x-19)>>10,(x+19)>>10]))for(const b of new Set([(z-19)>>10,(z+19)>>10])){
    const id=a+'-'+b;
    if(!tiles.has(id))tiles.set(id,[...decode(read(id)),...marketLayer(id)]);
    for(const f of slice(tiles.get(id),x-19,z-19,38))local.set(f.kind+':'+f.id,f)
  }
  const fs=[...local.values()];
  const roads=fs.filter(f=>f.kind==='r'&&(f.type===0||f.type===3));
  return (x,z)=>{
    if(obstructed(fs,x,z)||cartExit(x,z)[0]!==x)return false;
    for(const f of roads)if(f.lines.some(l=>lineDistance(x,z,l)<f.width*.5+.27))return false;
    return !visibleRoads(x,z,3.55).size
  }
}
function neighbors(x,z){
  const found=[];
  for(let i=(x-26)>>5;i<=(x+26)>>5;i++)for(let j=(z-26)>>5;j<=(z+26)>>5;j++)found.push(...bins.get(i*1000+j)??[]);
  return found
}
function bake(label,pointsIn){
  const before=rows.length,lines=segments(pointsIn);
  const length=lines.at(-1).offset+lines.at(-1).l;
  let n=0;
  const point=d=>{
    while(n<lines.length-1&&lines[n].offset+lines[n].l<d)n++;
    const s=lines[n],f=min(1,max(0,(d-s.offset)/s.l));
    return [s.x+f*s.dx,s.z+f*s.dz]
  };
  for(let m=6.3;m<length;m+=12.73){
    const [a,b]=point(m-3.4),[x,z]=point(m),[u,v]=point(m+3.4);
    const d=hypot(u-a,v-b);if(d<5.84)continue;
    const dx=(u-a)/d,dz=(v-b)/d,others=neighbors(x,z);
    if(others.some(s=>hypot(x-s.x,z-s.z)<9.8))continue;
    const clear=environment(x,z);
    const index=rows.length,side=index%2?1:-1;
    let best;
    for(const offset of [1.06,-1.06,1.48,-1.48,.774,-.774,2.05,-2.05,3.31,-3.31]){
      const xx=x-dz*offset*side,zz=z+dx*offset*side;
      if(!clear(xx,zz))continue;
      const ray=sign=>{
        let dist=0;
        for(let i=1;i<=20;i++){
          const f=i*sign*.45;
          if(!clear(xx+f*dx,zz+f*dz))break;
          dist=i*.45
        }
        return dist
      };
      const l=ray(-1),r=ray(1);
      if(l+r<5.1||l+r<=(best?.span??0))continue;
      const sx=round((xx-l*dx)*10),sz=round((zz-l*dz)*10),ex=round((xx+r*dx)*10),ez=round((zz+r*dz)*10);
      const seg={x:sx/10,z:sz/10,dx:(ex-sx)/10,dz:(ez-sz)/10,len:((ex-sx)**2+(ez-sz)**2)/100};
      let safe=true;
      for(let i=0;i<=100;i++){
        const px=seg.x+i*seg.dx/100,pz=seg.z+i*seg.dz/100;
        if(!clear(px,pz)||others.some(o=>lineDistance(px,pz,o)<1.29)){safe=false;break}
      }
      if(!safe)continue;
      best={row:[sx,sz,ex-sx,ez-sz],seg,span:l+r};
      if(l+r>14.1)break
    }
    if(!best)continue;
    const area=nearest(points,x,z);areas[area]++;
    rows.push([...best.row,area]);
    const key=(x>>5)*1000+(z>>5);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(best.seg)
  }
  console.log(label,rows.length-before)
}
for(const [a,b,,path] of courses)bake(a+'-'+b,unpack(path));
for(const [from,id] of [[8,'yeonmu'],[8,'ilgam'],[8,'forest'],[8,'jungnang'],[7,'yeonnam'],[5,'bangsan']]){
  const trip=restoreRoute(courses,{from,id});if(trip)bake(id,trip.points)
}
const output={attribution:'© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright',rows};
writeFileSync(new URL('promenades.json',root),JSON.stringify(output)+'\n');
console.log('Total',rows.length,'by district',areas);
