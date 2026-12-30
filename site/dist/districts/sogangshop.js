import {iceShop} from './sogang.js';
import {face,brass,cream,wood,iron,canopy,strand,planter} from './streets.js';

const berry=0xf05365,blue=0x48cbe5,green=0x118076;
function pop(p,u,y,v,r,soda){
  p.box(u,y-r*.76,v,r*.175,r*.77,r*.116,0xe9b987);
  p.box(u,y,v,r*.67,r*1.03,r*.285,soda?blue:berry);
  p.ball(u,y+.51*r,v,r*.335,r*.249,r*.143,soda?blue:berry);
  p.box(u,y-.45*r,v,r*.685,r*.15,r*.294,soda?cream:green);
  if(soda){
    for(let i=0;i<3;i++)p.ball(u+(i-1)*r*.174,y+r*.24,v+.13*r,.152*r,(i%2?.21:.12)*r,.061*r,cream)
  }else for(let i=-1;i<=1;i++)p.ball(u+r*i*.17,y+r*(i?.121:.348),v+r*.15,.034*r,.076*r,.031*r,0x492d3b);
  p.box(u-.238*r,y+.316*r,v+.15*r,.039*r,.329*r,.01*r,cream,0,0,0,true)
}
export function riverShop(k,owns,occupied){
  const [x,z]=iceShop.at(0,0);
  if(!owns(x,z))return;
  const p=face(k,x,z,iceShop.angle);
  p.shade(0,9.51,1.076);
  p.box(0,1.778,.063,9.55,3.556,.18,green);
  p.box(0,1.4,.19,9.26,2.48,.11,0xffd895,0,0,0,true);
  p.box(0,.389,.25,9.42,.71,.31,0xb95d41);
  p.box(0,.766,.316,9.548,.119,.57,wood);
  for(const side of [-1,1]){
    p.box(side*2.91,1.721,.278,3.37,1.517,.084,0x194e58);
    for(let n=0;n<2;n++){
      p.box(side*2.91,1.044+n*.703,.388,3.4,.078,.282,brass);
      for(let j=-4;j<=4;j++){
        const u=side*2.91+j*.356;
        if(n)pop(p,u,2.157,.466,.319,(j+side>0));
        else{
          p.cyl(u,1.279,.45,.108,.36,[berry,0xffb536,blue,cream][(j+4)%4],.094);
          p.cyl(u,1.494,.45,.077,.082,cream);
          p.cyl(u,1.341,.45,.112,.081,0xffe0a4)
        }
      }
    }
    for(const d of [1.116,4.61])p.box(side*d,1.68,.316,.119,2.559,.23,wood);
    planter(p,side*4.32,.73,.406,side<0?berry:0xffb332);
    pop(p,side*2.702,4.276,.184,1.114,side<0);
    p.box(side*2.352,3.478,.144,4.62,.114,.221,brass)
  }
  p.box(0,4.225,.089,4.163,1.15,.215,0xffcb80);
  p.sign(iceShop.title,0,4.225,.208,4.026,1.066,'#11535b','#fff0bc',true);
  p.sign('수박바   ·   소다바',0,1.908,.28,1.918,.56,'#964259','#ffefc6',true);
  canopy(p,0,3.089,.223,9.51,green,.855,23);
  strand(k,p.point(-4.64,2.578,1.127),p.point(4.64,2.578,1.127),.204,23,[cream,0xff9c65,0xffda66],.064);
  k.pool(...iceShop.door,iceShop.angle,11,9,0xffaa55);
  k.stalls.push({x:iceShop.door[0],z:iceShop.door[1],kind:iceShop.kind,title:iceShop.title,nightMarket:iceShop,y:0});
  occupied.push(iceShop.door)
}
