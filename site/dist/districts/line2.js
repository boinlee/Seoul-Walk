// Map geometry and station references only. Usable by the offline audit
// without creating a renderer or importing the player.
import {tracks,columns,stationPins} from './line2-data.js';
const {min,max,hypot,atan2,abs}=Math;
const axes=tracks.map(points=>{
  let length=0;
  const spans=points.slice(1).map(([u,v],i)=>{
    const [a,b]=points[i],x=a/10,z=b/10,dx=(u-a)/10,dz=(v-b)/10,l=hypot(dx,dz);
    const segment={x,z,dx:dx/l,dz:dz/l,l,start:length};
    length+=l;return segment
  });
  return {spans,length}
});
export const railLength=axes[0].length;
export function onRail(d,lane=0){
  const {spans,length}=axes[lane];
  const s=spans.find(s=>d<=s.start+s.l)||spans.at(-1);
  const t=max(0,min(d,length))-s.start;
  return [s.x+t*s.dx,s.z+t*s.dz]
}
export function projectRail(x,z,lane=0){
  let distance=Infinity,metres=0;
  for(const s of axes[lane].spans){
    const u=x-s.x,v=z-s.z,t=max(0,min(s.l,u*s.dx+v*s.dz));
    const d=hypot(u-t*s.dx,v-t*s.dz);
    if(d<distance){distance=d;metres=s.start+t}
  }
  return {metres,distance}
}
export function centre(d){
  const [x,z]=onRail(d),[a,b]=onRail(projectRail(x,z,1).metres,1);
  return [(x+a)/2,(z+b)/2]
}
// Use the chord between the bogies so a car eases through a bend.
export function coach(d,lane=0,half=6.55){
  const [x,z]=onRail(d,lane),[a,b]=onRail(d-half,lane),[u,v]=onRail(d+half,lane);
  return {x,z,yaw:atan2(u-a,v-b)}
}
const outlines=[[5849800,12921.7,4718.7],[5849900,13690.2,5019.2],
  [6161300,14849.1,5468.8],[6161200,16344.3,5889]];
// The alighting and approach points are dry pavement near the marked exit.
// The first three lie on the Euljiro–Seongsu or Seongsu–Jamsil course.
const exits=[
  [12970.72,4709.37,-1.957,'2'],[13861.04,5091.79,-1.915,'3'],
  [14875.07,5491.04,-1.978,'6'],[16357.3,5912.6,-1.225,'4']
];
export const stops=stationPins.map(([name,u,v],i)=>{
  const x=u/10,z=v/10;
  return {name:name+'역',no:210+i,i,x,z,exit:exits[i],
    d:[0,1].map(lane=>projectRail(x,z,lane).metres)}
});
export function stationBuilding(f){
  const i=outlines.findIndex(([id,x,z])=>id===f.id&&x===f.p[0][0]&&z===f.p[0][1]);
  return stops[i]
}
// Match the original OSM pin, not the shifted marker of a roadside sign.
const entrances=new Map([
  [129703,0],[129627,0],[130814,0],[129256,0],[131601,0],[131360,0],
  [137036,1],[138722,1],[138621,1],[150562,2],[148761,2],[151085,2],
  [163510,3],[163579,3],[165176,3],[165285,3]
]);
export function entrance(u,v){
  const stop=stops[entrances.get(u)];
  if(stop&&hypot(stop.x-u/10,stop.z-v/10)<166)return stop
}
export const piers=columns.map(d=>{
  const [x,z]=centre(d);
  return {x,z,d,yaw:coach(d).yaw}
});
export function pillar(x,z){
  if(x<12811||x>16688||z<4620||z>5940)return;
  let a=0,b=piers.length;
  while(a<b){
    const mid=(a+b)>>1;if(piers[mid].x<x-1.4)a=mid+1;else b=mid
  }
  const p=piers[a];if(p&&abs(p.x-x)<1.4&&hypot(x-p.x,z-p.z)<1.34)return p
}
export function clearPillar(x,z){
  const p=pillar(x,z);
  return p?[p.x+Math.sin(p.yaw)*1.76,p.z+Math.cos(p.yaw)*1.76]:[x,z]
}

// A game timetable, not live transit. Offset the two directions so a train
// crosses the photo frame roughly every 15 seconds in one direction or the other.
const gap=460,speed=15.6;
export function service(t,lane,d){
  const centre=(lane?-1:1)*t*speed+176;
  return d+(((centre-d)%gap+gap)%gap)-gap/2
}
const photoDistance=projectRail(14144.4,5176.4).metres;
export function nextService(t){
  let nearest=Infinity;
  for(const lane of [0,1]){
    const offset=(lane?-1:1)*(service(t,lane,photoDistance)-photoDistance);
    if(abs(offset)<43)return 0;
    nearest=min(nearest,((offset>0?gap:0)-offset-43)/speed)
  }
  return Math.ceil(nearest)
}
