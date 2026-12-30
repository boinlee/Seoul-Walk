import {arcade,lane,chung} from './euljiwalk.js';
import {face,iron,cream,brass,canopy,blade,planter} from './streets.js';
const {hypot,atan2}=Math;
export function arcadePaint(g,x,z,size,paving){
  const west=x<=8217&&x+size>=8123&&z<=2670&&z+size>=2606;
  const east=x<=8619&&x+size>=8339&&z<=2627&&z+size>=2577;
  if(!west&&!east)return;
  g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([]);
  // Keep both ends of the offset lane continuous. The existing transit
  // layer paints the actual crossing on top of this pavement.
  const stroke=(pts,w,c)=>{
    g.beginPath();for(const pt of pts)g.lineTo(...pt);
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
  };
  if(east){stroke(lane,6.5,'#716976');stroke(lane,.14,'#f3c980')}
  const paths=west?[chung.slice(1,3),chung.slice(3,6)]:[arcade.slice(1,3),arcade.slice(3,7)];
  for(const path of paths){
    stroke(path,3.31,'#e7bd8b');stroke(path,3.02,paving)
  }
  g.restore()
}
export function arcadeSpace(x,z){
  if(x<8386||x>8619||z<2577||z>2620)return false;
  return x<8443&&Math.abs(z-2616.4+(x-8390.6)*.062)<2.45||
    x>8436&&Math.abs(z-2595.3+(x-8439.6)*.062)<3.46
}
export function arcadeLights(k,owns){
  for(const i of [1,2,3,4,5]){
    const [x,z]=arcade[i],[a,b]=arcade[i+1],length=hypot(a-x,b-z),angle=atan2(a-x,b-z),n=Math.ceil(length/2.12);
    for(let j=0;j<n;j++){
      const d=length*(j+.5)/n,px=x+(a-x)*d/length,pz=z+(b-z)*d/length;
      if(!owns(px,pz))continue;
      const p=face(k,px,pz,angle);
      for(const u of i===2?[-2,2]:[i===1?1.18:-1.32]){
        const c=i===2?0x88ffd9:i===1?0xffc676:0xffac91;
        if(i!==2)p.box(u,.014,0,.258,.064,length/n-.047,0xab8a75);
        p.box(u,.057,0,.149,.034,.384,c,0,0,0,true);
        if(j%2===0)p.glow(u,.076,0,.978,c)
      }
    }
  }
}

// Shallow glass cabinets fit within the clear strip at the south end of
// the crossing. The row faces the old bulb shops across Euljiro.
const trades=[
  ['한빛 계측기','전압계  ·  정밀 수리',0x324c66,'#7ae5d6'],
  ['청춘 비디오','테이프 변환',0x643555,'#ffc897'],
  ['도심 전기','조명  ·  배선',0x154e59,'#ffe993'],
  ['을지 음향','스피커 수리',0x713633,'#ffeece'],
  ['진공관 상회','오래된 라디오',0x212f54,'#ffa5b9']
];
const charcoal=0x262435,wood=0x9e5538;
function dial(p,x,y,r,c){
  // A short rod along the window normal forms a round dial on the wall.
  p.rod([x,y,.257],[x,y,.326],r,charcoal);
  p.rod([x,y,.332],[x,y,.342],r*.77,c);
  p.rod([x,y,.343],[x,y,.364],r*.22,brass)
}
function stock(p,x,index,j){
  if(index===3){
    p.box(x,1.319,.19,.892,1.441,.25,wood);
    p.box(x,1.319,.248,.791,1.318,.114,iron);
    dial(p,x,1.616,.224,charcoal);dial(p,x,1.018,.332,0x656477)
  }else if(index===2){
    const h=1.672+.353*Math.cos(j*4.2),c=[0xff7a86,0xffd068,0x87fff0,0xf9ba83][j];
    p.rod([x,2.345,.242],[x,h+.126,.242],.019,iron);
    p.cyl(x,h,.236,.331,.263,c,.086);
    p.ball(x,h-.185,.284,.157,.177,.154,cream,true);
    p.glow(x,h-.155,.348,1.367,c)
  }else if(index===1){
    p.box(x,1.31,.211,1.086,.963,.21,j%2?wood:iron);
    p.box(x-.087,1.317,.337,.815,.754,.086,charcoal);
    p.box(x-.087,1.317,.381,.72,.652,.031,0x487286);
    for(let i=0;i<6;i++)p.box(x-.373+.115*i,1.314,.405,.115,.49,.021,
      [0xffefc5,0xfad772,0x6fe1cc,0x5c9aba,0xed79a5,0xef6a61][i],0,0,0,true);
    for(const y of [1.17,1.443])dial(p,x+.429,y,.081,cream);
    for(const side of [-1,1])p.rod([x,1.787,.14],[x+.258*side,2.112,.14],.013,cream)
  }else{
    for(let i=0;i<2;i++){
      const y=.947+i*.783;
      p.box(x,y,.167,1.075,.684,.181,index?wood:iron);
      p.box(x,y,.268,.978,.584,.054,index?0x613a39:0xc0b7a2);
      if(index){
        for(let h=-2;h<=2;h++)p.box(x-.147,y+h*.071,.314,.499,.037,.026,charcoal);
        p.box(x+.274,y+.137,.321,.287,.103,.034,0xffcc87,0,0,0,true);
        dial(p,x+.269,y-.086,.102,cream)
      }else{
        p.box(x-.122,y,.312,.491,.368,.029,cream,0,0,0,true);
        p.rod([x-.122,y-.126,.337],[x-.272+.068*j,y+.133,.337],.017,0xaa252d);
        dial(p,x+.288,y,.123,wood)
      }
    }
  }
}
const lamps=[
  ['무궁화 전파사',0x7d3443,'#ffdca8',0xff956c],
  ['밤의 전구',0x174654,'#ffefb3',0xffd376],
  ['달무리 조명',0x39345c,'#ffb3d5',0xff85a9],
  ['을지 스탠드',0x365658,'#abffdf',0x8ef3da]
];
function lightWindow(p,i,w){
  const [name,trim,sign,bulb]=lamps[i];
  p.box(0,1.775,.046,w-.04,3.55,.1,trim);
  p.box(.57,1.426,.149,w-1.69,2.043,.124,charcoal);
  p.box(-2.178,1.387,.152,1.119,2.424,.119,wood);
  p.box(-2.178,1.493,.228,.925,1.895,.044,0xffdb91,0,0,0,true);
  p.box(-1.82,1.256,.269,.055,.361,.073,brass);
  p.box(.57,.47,.238,w-1.59,.131,.373,brass);
  p.sign(['수리 접수','백열등','주문 제작','탁상등'][i],-2.184,1.649,.26,.732,.331,trim,sign,true);
  for(const side of [-1,1]){
    p.box(side*(w/2-.087),1.843,.127,.114,3.669,.205,wood);
    p.box(0,3.14+.471*side,.167,w-.143,.053,.105,brass)
  }
  p.box(0,3.741,.29,w,.108,.689,iron);
  p.box(.57,2.452,.285,w-1.6,.041,.219,cream,0,0,0,true);
  if(i!==0){
    planter(p,2.244,.418,.284,bulb,.539);
    p.box(-.796,.76,.334,.818,.413,.078,wood);
    p.sign(['','전구 교환','한지 조명','독서등'][i],-.796,.76,.383,.741,.312,trim,'#ffe8c6',true)
  }
  p.sign(name,0,3.139,.169,w-.247,.817,trim,sign,true);
  if(i%2===1)canopy(p,0,2.79,.108,w-.127,trim,.817);
  else{
    p.box(0,2.673,.447,w,.178,.913,trim);
    p.box(0,2.618,.913,w,.056,.051,bulb,0,0,0,true);
    blade(p,i?'조\n명':'전\n파',-2.728,3.697,.81,1.428,trim,sign)
  }
  for(let j=0;j<4;j++){
    const u=-.965+j*1.018,h=1.639+.282*Math.sin(j*4+i),col=j%2?bulb:cream;
    if(!i){
      stock(p,u,0,j);
      continue
    }
    if(i===3){
      p.cyl(u,.627,.347,.281,.142,wood);
      p.rod([u,.655,.347],[u,h,.347],.033,brass);
      p.cyl(u,h,.347,.392,.413,col,.22,true)
    }else{
      p.rod([u,2.524,.33],[u,h,.33],.022,brass);
      p.ball(u,h,.336,.296,i===2?.305:.421,.23,col,true);
      if(i===2){
        for(const y of [-.181,0,.181])p.cyl(u,h+y,.336,y?.252:.306,.031,brass)
      }else p.cyl(u,h+.388,.336,.146,.181,brass)
    }
    p.glow(u,h,.51,1.503,col)
  }
}
export function electronics(k,f,s,angle,owns,occupied){
  if(f.id===7644100&&s.x===8427.2&&s.z===2593.3){
    lamps.forEach((_,i)=>{
      const t=(i+.5)/lamps.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
      if(!owns(x,z))return;
      occupied.push([x,z]);
      lightWindow(face(k,x,z,angle),i,s.l/lamps.length);
      k.pool(x,z,angle,6.1,3.3,lamps[i][3])
    });
    return true
  }
  if(f.id!==10147300||s.x!==8458.4||s.z!==2613.3)return false;
  const w=s.l/trades.length;
  trades.forEach(([name,caption,color,light],i)=>{
    const t=(i+.5)/trades.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))return;
    occupied.push([x,z]);
    const p=face(k,x,z,angle);
    p.box(0,1.821,.051,w-.037,3.634,.104,color);
    p.box(0,1.471,.131,w-.25,2.048,.075,charcoal);
    p.box(0,.432,.161,w-.092,.14,.34,brass);
    p.box(0,2.397,.221,w-.28,.083,.29,cream,0,0,0,true);
    for(let j=0;j<4;j++)stock(p,-2.366+1.186*j,i,j);
    p.box(2.385,1.48,.209,1.056,2.031,.136,wood);
    p.box(2.382,1.607,.296,.908,1.598,.053,0x426071);
    p.box(2.062,1.244,.335,.052,.371,.075,brass);
    p.sign(caption,2.378,1.834,.339,.876,.398,'#4a2936','#ffda8d',true);
    p.sign(name,0,3.136,.124,w-.343,.851,color,light,true);
    for(const dir of [-1,1]){
      p.box(dir*(w/2-.09),1.9,.177,.096,3.56,.202,brass);
      p.box(0,3.12+.49*dir,.148,w-.088,.042,.102,cream,0,0,0,true)
    }
    p.box(0,3.74,.344,w,.103,.78,iron);
    if(i%2===0){
      p.box(2.656,3.644,.773,.187,1.63,1.052,charcoal);
      for(const d of [-1,1])p.sign(['계측','','전기','','수리'][i].split('').join('\n'),2.656+.108*d,3.644,.773,.932,1.496,color,light,true,d*Math.PI/2)
    }
    k.pool(x,z,angle,6.296,3.762,0xffac67)
  });
  return true
}
