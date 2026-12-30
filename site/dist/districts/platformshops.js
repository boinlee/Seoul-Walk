import {walls} from './platforms.js';
import {face,iron,brass,cream,strand} from './streets.js';
import {shop} from './streetlife.js';

// Refit the bays on measured walls, without changing any building footprint.
export function platformShop(k,f,s,angle,owns,occupied){
  if(!(s.x>10770&&s.x<12110&&s.z>2690&&s.z<3380||s.x>14310&&s.x<16180&&s.z>5210&&s.z<5960))return false;
  const row=walls.get([f.id,s.x,s.z].join(':'));
  if(!row)return false;
  const {stores,zone}=row,w=s.l/stores.length-.057;
  const trim=[0x733b3a,0x214153,0x165663,0x633748][zone];
  for(const [j,stock] of stores.entries()){
    const t=(j+.5)/stores.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),n=stock.seed;
    shop(k,x,z,angle,w,stock.n??n%12,zone?8:5,f.h>5.63&&n%4!==2,stock);
    occupied.push([x,z]);
    if(f.h<5.8)continue;
    p.box(0,4.491,.036,w+.037,2.318,.12,trim);
    for(const side of [-1,1]){
      const u=w*.229*side;
      p.box(u,4.521,.126,w*.402,1.731,.073,cream);
      p.box(u,4.521,.176,w*.377,1.596,.04,(n+side)%4?0xffbb81:0x584657,0,0,0,true);
      for(let m=-1;m<2;m++)p.box(u+m*w*.095,4.521,.213,.044,1.633,.05,iron);
      p.box(u,4.898,.21,w*.385,.054,.056,trim);
      if(n%3===0){
        p.box(u,3.806,.388,w*.419,.266,.453,brass);
        for(let i=-3;i<=3;i++){
          const b=u+i*w*.054;
          k.bud(...p.point(b,4.038,.396),.234,.204,.22,i%2?0x527e51:0x87994c);
          k.bud(...p.point(b,4.151,.551),.084,.107,.086,i%2?0xff8c7a:0xffce65,true)
        }
      }
    }
    p.box(0,5.641,.186,w+.055,.145,.569,iron);
    if((n+zone)%3===0)strand(k,p.point(-w*.46,5.641,.542),p.point(w*.46,5.641,.542),.731,10,[0xffab66,0xffda93,0xadffea],.074);
    if(zone===0){
      const u=-w*.375;
      p.rod([u,4.267,.32],[u,4.267,.415],.482,brass);
      p.rod([u,4.267,.414],[u,4.267,.468],.393,cream,true);
      p.rod([u,4.267,.475],[u+.219,4.37,.475],.031,iron);
      p.rod([u,4.267,.475],[u-.072,4.592,.475],.024,iron)
    }
  }
  return true
}
