import {picnics} from './mapo-data.js';
export const parkPlots=picnics.map(([x,z,a,m,gap],i)=>{
  const food=m===3989||m!==3796&&i%3===1;
  return {x,z,a,m,i,gap,food,c:Math.cos(a),s:Math.sin(a)}
});
export function parkObstacle(x,z){
  if(x<2040||x>2970||z<6290||z>6790)return;
  return parkPlots.find(p=>{
    if(Math.abs(x-p.x)>4||Math.abs(z-p.z)>4)return false;
    const u=(x-p.x)*p.c-(z-p.z)*p.s,v=(x-p.x)*p.s+(z-p.z)*p.c;
    if(p.food)return Math.abs(u)<2.47&&v<.46&&v> -2.06;
    return p.i%2?Math.abs(u)<1.61&&v<.03&&v> -2.31:Math.hypot(u+1.453,v+.154)<.26
  })
}
export function parkExit(x,z){
  const p=parkObstacle(x,z);
  return p?[p.x+p.s*1.23,p.z+p.c*1.23]:[x,z]
}
