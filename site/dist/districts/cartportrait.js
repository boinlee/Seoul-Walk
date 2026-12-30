import {face,brass,cream,ink} from './streets.js';

const patch=[0x468f92,0xd66469,0xf7c768,0x6170ab,0x933565,0x99be89];
function bundle(p,size,second){
  const palette=second?[0x414778,0x6d8dc3,0xefe9c2,0x32737e,0x6863a4,0xb75882]:patch;
  p.box(0,0,0,.91*size,.683*size,.52*size,palette[2]);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const u=(i-1.5)*.22*size,h=(j-1)*.219*size;
    p.box(u,h,.263*size,.212*size,.209*size,.01*size,palette[(i+j*2)%6]);
    if((i+j)%2===0)p.box(u,h,.273*size,.097*size,.097*size,.018*size,cream,0,0,.785)
  }
  for(const d of [-1,1]){
    p.rod([0,.347*size,0],[d*.257*size,.48*size,0],.083*size,palette[1]);
    p.ball(d*.276*size,.49*size,0,.119*size,.103*size,.067*size,palette[1])
  }
  p.ball(0,.365*size,0,.122*size,.097*size,.079*size,0xfcc264)
}
function mochi(p,size,second){
  p.box(0,-.194*size,0,1.04*size,.119*size,.642*size,0xe99a60);
  for(const d of [-1,1]){
    const x=d*.224*size;
    p.ball(x,0,0,.239*size,.225*size,.243*size,second?0x99bc76:cream);
    if(second){
      for(let j=0;j<5;j++)p.ball(x+size*(j-2)*.055,.097*size,.199*size,.021*size,.02*size,.022*size,0xc4935d)
    }else{
      p.ball(x,.179*size,.02*size,.132*size,.18*size,.119*size,0xf44753);
      for(const i of [-1,1])p.ball(x+i*.046*size,.323*size,.02*size,.096*size,.04*size,.069*size,0x488463)
    }
  }
}
function skewer(p,size,second){
  for(const side of [-1,1]){
    const end=side*.264*size;
    p.rod([0,-.49*size,0],[end,.616*size,0],.021*size,brass);
    for(let i=0;i<4;i++){
      const h=.013+.134*i,u=side*(h+.49)*.236;
      if(second)p.cyl(u*size,h*size,0,.088*size,.124*size,cream);
      else p.box(u*size,h*size,0,.28*size,.128*size,.192*size,i%2?0xe28b49:0xffc465,0,0,i%2?.34:-.34)
    }
  }
}
const shapes=[bundle,mochi,skewer];
// Reuse the same geometry at mascot and hand size.
export function cartGift(k,cart,second){
  const [x,y,z]=[.393,cart===2?.629:.51,.273];
  shapes[cart](faceAt(k,x,y,z,0),cart===2?.561:.435,second)
}
function faceAt(k,x,y,z,angle){
  const p=face(k,x,z,angle);
  return {
    box:(u,h,...args)=>p.box(u,h+y,...args),
    cyl:(u,h,...args)=>p.cyl(u,h+y,...args),
    ball:(u,h,...args)=>p.ball(u,h+y,...args),
    rod:([u,h,v],[a,b,c],...args)=>p.rod([u,h+y,v],[a,b+y,c],...args)
  }
}
export function cartCrown(k,x,z,rotation,goods){
  // The skewer stand is on the side street. Face east, away from the
  // neighbouring parasol. The other two face south over the sidewalk.
  const {i,dialog}=goods,angle=rotation;
  const p=face(k,x,z,angle);
  const bg=['#693858','#923952','#195461'][i];
  p.box(0,3.105,0,2.88,.641,.149,ink);
  for(const side of [-1,1]){
    p.cyl(side*.972,2.855,0,.032,.719,brass);
    p.sign(dialog[0],.386*side,3.099,.081*side,1.98,.558,bg,'#ffe8a6',true,side>0?0:Math.PI);
    p.ball(1.43*side,3.105,0,.087,.092,.087,cream,true)
  }
  const [u,h,v]=p.point(-.916,3.276,.121);
  shapes[i](faceAt(k,u,h,v,angle),i===2?1.084:.976,false);
  for(const side of [-1,1])p.glow(side*1.399,3.105,.101,1.027,0xffad66);
  return {cart:i,angle,goods,at:(u,v)=>{const [a,,b]=p.point(u,0,v);return [a,b]}}
}
