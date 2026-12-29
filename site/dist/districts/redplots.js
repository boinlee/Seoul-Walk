// Centres, orientations and footprints in the pedestrian loop (157147).
// Keep the same clearance for the scenery and for restoring an older walk.
export const stage=[2338.8,3718,.209,7.79,4.57];
export const stands=[
  [2350.7,3715.62,.3203,4.53,1.96],
  [2360.19,3712.47,.3203,4.53,1.96],
  [2370.84,3709.51,.1391,4.53,1.96],
  [2380.88,3709.12,.1391,4.53,1.96],
  [2390.79,3707.73,.1391,4.53,1.96],
  [2401.4,3705.6,0,4.53,1.96]
];
export function clearStage(x,z){
  for(const [a,b,angle,w,d] of [stage,...stands]){
    const c=Math.cos(angle),s=Math.sin(angle);
    if(Math.abs(x-a)<(w*c+d*s)/2+.2&&Math.abs(z-b)<(w*s+d*c)/2+.2){
      return [a+(d/2+1.66)*s,b+(d/2+1.66)*c]
    }
  }
  return [x,z]
}
