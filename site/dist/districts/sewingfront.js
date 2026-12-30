import {face,brass,cream,wood,ink,blade,canopy,strand} from './streets.js';
import {needleShop,sewingRows} from './sindang.js';
import {catHoop} from './spoolcat.js';

const colors=[0xf57179,0xffb547,0x56cbc3,0x7d9ade,0xce80c2,0xffead0];
const panels=[0x22676c,0x943958,0x38476c,0x943b30,0x4c6a4c,0x53406a];
function button(p,x,y,v,r,c){
  p.rod([x,y,v],[x,y,v+.084],r,c);
  p.rod([x,y,v+.084],[x,y,v+.11],r*.79,cream);
  p.rod([x,y,v+.11],[x,y,v+.13],r*.703,c);
  for(const s of [-1,1])for(const t of [-1,1]){
    p.rod([x+s*r*.227,y+t*r*.227,v+.12],[x+s*r*.227,y+t*r*.227,v+.14],r*.122,ink)
  }
}
function pinwheel(p,x,y,v,r,c){
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    p.ball(x+.64*r*Math.cos(a),y+.64*r*Math.sin(a),v,.31*r,.363*r,.13*r,c,true)
  }
  p.ball(x,y,v+.052,.349*r,.349*r,.105*r,0xffcf60,true)
}
function spool(p,x,y,v,r,c){
  for(const s of [-1,1])p.cyl(x,y+s*r,v,.706*r,.182*r,0xf9c379);
  p.cyl(x,y,v,.596*r,1.88*r,c);
  for(let j=-1;j<=1;j++)p.cyl(x,y+j*.43*r,v,.615*r,.052*r,cream)
}
function display(p,style,i,u){
  p.box(u,1.55,.124,1.751,1.982,.163,0xffce85,0,0,0,true);
  p.box(u,1.527,.213,1.622,1.74,.044,0x513241);
  if(['한복','양장','비단','누비','조각보'].includes(style)){
    p.rod([u-.84,2.297,.401],[u+.84,2.297,.401],.027,brass);
    for(let j=0;j<5;j++){
      const x=u+(j-2)*.317,c=colors[(j+i)%6],h=1.293+.12*Math.sin(i+j);
      p.box(x,2.26-h/2,.32,.313,h,.124,c);
      p.box(x,2.26-h/2,.4,.034,h,.041,cream);
      for(let t=0;t<3;t++)p.box(x,2.3-h+.114*t,.395,.318,.051,.034,colors[(i+j+2)%6]);
      p.rod([x,2.229,.296],[x,2.351,.44],.028,brass)
    }
  }else for(let j=0;j<2;j++){
    const y=1.136+j*.783;
    p.box(u,y-.342,.37,1.788,.075,.43,wood);
    for(let a=-1;a<=1;a++){
      const x=u+a*.51,c=colors[(a+1+i+3*j)%6];
      if(style==='단추'||style==='리본')button(p,x,y,.308,.223,c);
      else if(style==='꽃실'||style==='구슬')pinwheel(p,x,y,.369,.234,c);
      else if(style==='털실'){
        p.ball(x,y-.083,.421,.216,.213,.182,c);
        p.rod([x-.058,y-.124,.41],[x+.144,y+.251,.444],.015,cream)
      }else if(style==='지퍼'||style==='매듭'){
        p.rod([x,y-.292,.369],[x,y+.324,.369],.04,c);
        p.ball(x,y,.429,.107,.107,.066,brass);
        for(let q=-1;q<=1;q++)p.rod([x,y-.064,.369],[x+q*.128,y-.297,.408],.029,c)
      }else spool(p,x,y,.441,.277,c)
    }
  }
}
export function sewingFront(k,f){
  const {x,z,angle,width:w,depth:d,metres:m,zone:title,trade}=f.booth;
  if(trade==='수틀'){catHoop(k);return}
  const p=face(k,x,z,angle),i=sewingRows.findIndex(t=>t[5]===m),color=panels[i%6],host=title===needleShop.title;
  p.shade(0,w,1.04);
  p.box(0,1.753,.044,w,3.506,.126,color);
  p.box(0,.433,.163,w,.813,.248,wood);
  p.box(0,.723,.215,w,.098,.48,brass);
  p.box(0,1.319,.212,1.452,2.621,.184,ink);
  p.box(0,1.478,.322,1.215,1.963,.056,0xffcb81,0,0,0,true);
  for(const s of [-1,1]){
    p.box(s*.61,1.339,.39,.071,2.673,.08,wood);
    p.box(s*.28,1.449,.37,.036,1.792,.04,wood);
    display(p,trade,i+(s>0?1:0),s*(w/4+.348));
    p.box(s*(w/2-.11),1.732,.281,.137,3.464,.171,brass);
    p.box(s*(w/2+.032),1.451,-d*.52,.091,2.531,d*.775,color);
    p.sign(title,s*(w/2+.087),2.026,-d*.52,d*.708,.678,color,'#ffebbc',true,s*Math.PI/2);
    for(let j=-1;j<=1;j++){
      const a=s*(w/2+.132),b=-d*.52+j*.781;
      p.rod([a,1.079,b],[a+s*.058,1.079,b],.277,colors[(i+j+1)%6]);
      for(const n of [-1,1])p.rod([a,1.079,b+n*.092],[a+s*.078,1.079,b+n*.092],.034,ink)
    }
  }
  p.rod([.427,.89,.447],[.427,1.35,.447],.027,brass);
  p.box(0,1.97,.391,1.24,.051,.06,wood);
  p.sign(title,0,3.118,.231,w-.49,.739,color,'#ffecba',true);
  blade(p,trade,(-1)**i*(w*.5-.44),3.805,.81,1.538,color,'#ffdd99');
  if(i%3===2){
    for(let j=-3;j<=3;j++){
      const u=j*w/7;
      p.box(u,2.55,.443,w/7-.035,.48,.074,color);
      p.box(u,2.36,.487,w/7-.041,.031,.037,brass)
    }
  }else canopy(p,0,2.773,.188,w-.15,color,.761,13);
  strand(k,p.point(-w*.455,2.354,1.031),p.point(w*.455,2.354,1.031),.148,13,[0xffce74,cream,0xff9567],.058);
  if(host){
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const r=.227+.068*j;
        p.ball(s*(.24+j*.209),4.168+j*.071,.311,.339,r,.21,s<0?0x39c6dc:0xf45782);
        p.rod([s*(.21+j*.209),4.168+r+j*.071,.421],[s*(.364+j*.209),4.168+r+j*.071,.421],.023,cream)
      }
      p.box(s*.518,3.941,.296,.49,.66,.216,s<0?0x39c6dc:0xf45782,0,0,s*.466)
    }
    button(p,0,4.168,.964,.38,0xffd95b);
    p.sign('리본을 골라 보세요',0,1.553,.433,1.174,.367,'#80334c','#ffe4a9',true);
    const [u,v]=needleShop.door;
    k.stalls.push({x:u,z:v,y:0,kind:needleShop.kind,ribbon:needleShop,title});
    k.pool(u,v,angle,8,8,0xffac63)
  }else if(i%2){
    for(let j=-1;j<=1;j++)button(p,j*.834,4.073,.186,.314,colors[(i+j+1)%6])
  }else{
    for(const s of [-1,1])pinwheel(p,s*1.367,3.99,.232,.329,colors[(i+2)%6])
  }
}
