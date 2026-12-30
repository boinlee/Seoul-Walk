// Mapped walkway past Heunghwamun, the museum forecourt and Seoul tram 381.
// These bends are from the same 6-2 OSM extract as the street mesh.
import {historicViews,tram} from './historyplots.js';
export const tramView=historicViews[1];
export const museumPath=[[6165.9,2285.7],[6219.5,2250],[6239.5,2244.5],[6262.2,2229],tramView.spot];
export const tramDesk={
  name:'돈의문 전차 매표소',short:'전차 매표소',spot:[6065.45,2358.2],target:[6065.54375,2359],
  button:'기념 승차권 고르기',view:'골목을 따라 달린 전차',pitch:.016,radius:3.84
};
export const onTramWalk=id=>id==='tramwalk'||id==='tramwalkback';
export function tramFrame(u,v){
  const [x,z,a]=tram,c=Math.cos(a),s=Math.sin(a);
  return [x+c*u+s*v,z-s*u+c*v]
}
