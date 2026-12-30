import {localRoute,clearLine} from '../nearby.js';
import {hangangRoad,wonhyoRoad} from './namyeong-data.js';
import {span,onNewEdge,project} from './walksection.js';
export const east=hangangRoad[1],west=wonhyoRoad[1];
const sections=[hangangRoad,wonhyoRoad].map(([old,path])=>({old,path,match:span(path)}));
export function namSpan(route,step){
  return sections[0].match(route,step)||sections[1].match(route,step)
}
export function resumeNam(route,saved){
  if(!saved||saved.namVersion||saved.nearby)return saved;
  for(const {old,path,match} of sections){
    const s=match(route,saved.step);
    if(s)return onNewEdge(saved,s,old,path,'namVersion')
  }
  return saved
}
// Kerb extensions of the short mapped crossing and an in-game link west
// of the underpass. The north–south crossing is already in the OSM layer.
export const namCrossings=[east.slice(2,4),[[6405.3,5310],east[4]],[[6264.8,5362.1],[6247,5361.9]]];
export function namCue(route,step,left){
  const s=namSpan(route,step);if(!s)return '';
  const j=(step-s.a)*s.dir-Number(s.dir>0),d=Math.max(1,Math.round(left-route.remaining[step]));
  if(route.points[s.a][0]===west[0][0]){
    if(j===0)return '청파로 건너기 · '+d+' m';
    if(j===1&&s.dir<0)return '남영역 철길 쪽으로';
    return ''
  }
  if(j===2)return '한강대로 횡단보도 · '+d+' m';
  if(j===3){
    const toEnd=d-(s.dir<0?15:0);
    if(toEnd>30)return '건널목까지 '+(toEnd-30)+' m';
    if(toEnd>0)return '한강대로77길 · '+toEnd+' m';
    return '한강대로 횡단보도까지 '+d+' m'
  }
  if(j===1&&s.dir>0)return '한강대로 횡단보도까지 '+d+' m';
  if(j===5&&s.dir>0&&d<40)return '남영역 철길까지 '+(d+4)+' m';
  return ''
}
const edges=[east,west].flatMap(path=>path.slice(1).map((p,i)=>[path[i],p]));
export function namSpace(x,z){
  if(x<6209||x>6504||z<5253||z>5378)return false;
  if(x>6400&&x<6413&&z>5298&&z<5311)return true;
  return edges.some(([a,b])=>project({x,z},a,b).d<2.31)
}

// Bakery on the original market footprint, facing the pavement.
const angle=1.7043,target=[6400.9,5305.1],c=Math.cos(angle),s=Math.sin(angle);
const at=(u,v)=>[target[0]+u*c+v*s,target[1]-u*s+v*c];
export const bakery={
  name:'남영 빵열차',spot:at(0,3.83),target,at,angle,radius:6.2,pose:[-1.92,2.26],
  view:'빵을 싣고 달리는 기차',button:'빵열차에 빵 싣기',start:['breadtrain','남영 빵열차',...at(0,5.82),angle,.01]
};

// For a free walk or a resumed ticket, stay on the same painted crossing
// as the main course, even when a diagonal straight line looks shorter.
export const stationPin={title:'남영역 철길',x:6328.6,z:5345.8,range:0,aim:[6305,5354],breadWalk:true};
const spur=[...east.slice(3),[stationPin.x,stationPin.z]];
export function stationPath(blocked,pos){
  let nearest;
  for(let i=1;i<spur.length;i++){
    const p=project(pos,spur[i-1],spur[i]);
    if(!nearest||p.d<nearest.d)nearest={...p,i}
  }
  if(nearest.d>9)return null;
  const points=[[pos.x,pos.z]];
  const {x,z,i}=nearest;
  for(const p of [[x,z],...spur.slice(i)]){
    const [u,v]=points.at(-1);
    if(Math.hypot(u-p[0],v-p[1])<.08)continue;
    if(!clearLine(blocked,[u,v],p))return null;
    points.push(p)
  }
  return points.length>1?localRoute(stationPin,points):null
}
