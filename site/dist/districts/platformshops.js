import {seaByName} from './seabays.js';
import {glassBay} from './glassfront.js';
import {walls} from './platforms.js';
import {face,iron,brass,cream,strand} from './streets.js';
import {shop} from './streetlife.js';

// Refit the bays on measured walls, without changing any building footprint.
export function platformShop(k,f,s,angle,owns,occupied,seaFront){
  if(!(s.x>10770&&s.x<12110&&s.z>2690&&s.z<3380||s.x>14310&&s.x<16180&&s.z>5210&&s.z<5960))return false;
  const row=walls.get([f.id,s.x,s.z].join(':'));
  if(!row)return false;
  const {stores,zone}=row,w=s.l/stores.length-.057;
  const trim=[0x733b3a,0x214153,0x165663,0x633748][zone];
  for(const [j,stock] of stores.entries()){
    const t=(j+.5)/stores.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),n=stock.seed;
    if(!zone&&glassBay(k,f,s,j,angle,p,w,x,z,stock)){occupied.push([x,z]);continue}
    const host=zone===1?seaByName.get(stock.name):null;
    shop(k,x,z,angle,w,stock.n??n%12,zone?8:5,!!host||f.h>5.63&&n%4!==2,stock);
    if(host)seaFront(k,p,w,host);
    occupied.push([x,z]);
    if(host||f.h<5.8)continue;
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
    if(f.id===6283100)flowerGallery(k,p,w,n,stock.item);
    else if(zone===0){
      const u=-w*.375;
      p.rod([u,4.267,.32],[u,4.267,.415],.482,brass);
      p.rod([u,4.267,.414],[u,4.267,.468],.393,cream,true);
      p.rod([u,4.267,.475],[u+.219,4.37,.475],.031,iron);
      p.rod([u,4.267,.475],[u-.072,4.592,.475],.024,iron)
    }
  }
  return true
}

// Centras, across the forecourt from the steam train. A brass flower
// frieze ties the five separate walls together above the shop signs.
function flowerGallery(k,p,w,n,item){
  const frame=0x215456,petal=[0xff9785,0xffb6bf,0xffcb56,0xffefc1,0xf995ab][n%5];
  p.box(0,5.94,.04,w,.586,.193,frame);
  p.box(0,6.27,.118,w,.098,.416,brass);
  p.box(0,5.623,.565,w,.055,.1,0xffdfa1,0,0,0,true);
  for(const s of [-1,1]){
    p.box(s*w*.486,4.72,.226,.108,2.976,.24,brass);
    p.rod([s*w*.486,4.912,.215],[s*w*.486,5.57,.762],.044,frame);
    p.box(s*w*.284,5.922,.156,w*.291,.047,.057,brass)
  }
  for(let j=0;j<7;j++){
    const a=j*2*Math.PI/7;
    p.ball(.353*Math.cos(a),5.949+.343*Math.sin(a),.362,.174,.177,.104,petal,true)
  }
  p.rod([0,5.951,.329],[0,5.951,.499],.222,0xffde67,true);
  p.glow(0,5.931,.561,2.269,petal);
  if(item!=='flower'){
    if(n%2===0)p.sign('상왕십리  ·  꽃길',0,3.592,.335,2.85,.363,'#1b4a4a','#ffedba',true);
    return
  }
  for(const side of [-1,1]){
    const u=side*w*.29;
    p.box(u,.251,.946,w*.311,.493,.646,frame);
    p.box(u,.462,.95,w*.32,.086,.682,brass);
    for(let j=0;j<18;j++){
      const dx=(j%6-2.5)*w*.047,h=.7+(17-j)*.021+.13*Math.sin(j*3.6),v=.75+.191*Math.floor(j/6);
      p.rod([u+dx,.482,v],[u+dx,h,v],.018,0x589756);
      k.bud(...p.point(u+dx-.052,h-.108,v),.089,.116,.086,0x7b9c41);
      k.bud(...p.point(u+dx,h,v),.096,.116,.091,[petal,0xffb563,0xffeedd,0xff738d][j%4],true)
    }
    p.wall(u,.846,w*.31,.832,1.04)
  }
}
