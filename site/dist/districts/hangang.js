import * as T from 'three';
import {lakeSurface,skyline,paintedModel,bench,fence,rng,TAU} from './waterfront.js';
const pine=0x295653,ink=0x332f44,sand=0xffebbb,coral=0xd75840;

// Red tied arches and a ribbon of lights across the water.
function bridge(k){
  const z=20.8,deck=2.327;
  k.box(0,deck,z,100,.38,2.84,0x545063);
  for(const side of [-1,1]){
    const q=z+1.35*side;
    for(const [y,h,c] of [[2.18,.14,0x8c373a],[2.6,.119,0xe87544],[2.88,.054,0xf7914c]]){
      k.box(0,y,q,100,h,.159,c);
    }
    k.box(0,2.573,q+.09*side,100,.047,.031,0xffc951,0,0,0,true);
  }
  for(let j=-3;j<=3;j++){
    const x=j*14.2;
    k.box(x,1.14,z,1.38,2.16,2.894,0x9b817b);
    k.box(x,2.015,z,2.942,.32,3.125,0xc2a499);
    k.box(x,.3,z,2.057,.49,3.41,0x6a6474);
    k.box(x,1.2,z-1.5,.39,1.38,.11,0xffb765,0,0,0,true);
    if(j===3)continue;
    for(let n=0;n<13;n++){
      const a=n/13,b=(n+1)/13;
      const rise=u=>3.34+(j===0||j===-1?2.49:1.86)*Math.sin(u*Math.PI);
      const X=x+14.2*a,X2=x+14.2*b;
      for(const dir of [-1,1]){
        const plane=z+dir*1.319;
        k.rod([X,rise(a),plane],[X2,rise(b),plane],.121,0xc23f35);
        if(dir===-1){
          k.rod([X,rise(a)+.076,plane-.084],[X2,rise(b)+.076,plane-.084],.033,0xffac4d,true);
          k.rod([X,rise(a),plane],[X,2.734,plane],.037,0xa9463e);
          if(n%2===0)k.box(X,2.574,plane-.142,.159,.097,.169,0xfff4c6,0,0,0,true);
        }
      }
      if(n%3===0)k.rod([X,rise(a),z-1.32],[X,rise(a),z+1.32],.063,0x973938);
    }
  }
  for(let i=-10;i<=10;i++){
    const x=i*4.5,q=z-1.25;
    k.cyl(x,3.096,q,.035,1.435,ink);
    k.rod([x,3.754,q],[x+.262,3.914,q],.03,ink);
    k.ball(x+.34,3.909,q,.174,.086,.082,0xffefbf,true);
    if(i%2===0)k.glow(x+.33,3.901,q-.179,1.65);
  }
}

// A low, two-deck pleasure ferry with a lit cabin and a wake.
function ferry(k){
  const ship=paintedModel(({box,oval,tube})=>{
    oval(0,.31,0,2.854,.433,1.054,0x294753);
    oval(0,.541,0,2.83,.202,1.069,0xeee4bd);
    box(0,.746,0,4.35,.267,1.56,0xf7f0da);
    box(0,1.056,0,4.01,.45,1.37,0x1e4d63);
    box(0,1.354,0,4.58,.147,1.76,0xffdfa4);
    box(.43,1.591,0,2.53,.355,1.21,0x9bc6ca);
    box(.43,1.836,0,2.74,.155,1.43,coral);
    for(const s of [-1,1])for(let j=0;j<9;j++){
      box(j*.42-1.68,1.076,s*.703,.33,.312,.039,0xffc765,true);
      box(j*.42-1.68,.671,s*.824,.407,.057,.036,0xb53230);
    }
    tube([-.73,1.91,0],[-.73,2.54,0],.036,ink);
    box(-.922,2.384,0,.387,.24,.041,0xe14638);
    for(let j=0;j<6;j++)oval(-2.39-.27*j,.083,(j%2?1:-1)*(.52+.11*j),.62,.039,.082,0xd0e0ce,true);
  });
  k.group.add(ship);
  k.tick(t=>{
    ship.position.set(29*Math.sin(t*.052-.018),.077+.032*Math.sin(t*1.88),10.8+1.231*Math.cos(t*.052));
    ship.rotation.y=Math.atan2(.064*Math.sin(t*.052-.018),Math.cos(t*.052-.018));
    ship.rotation.z=Math.sin(t*1.72)*.022
  });
}

function bikes(k){
  const bike=paintedModel(({ring,tube,oval,box})=>{
    const A=[-.588,.371,0],B=[.588,.371,0],C=[-.093,.399,0],D=[-.274,.872,0],E=[.429,.847,0];
    for(const x of [-.588,.588]){
      ring(x,.371,0,.321,.036,ink,false,0,28);
      ring(x,.371,0,.285,.019,0xd9d5b5,false,0,24);
      for(let i=0;i<4;i++){
        const a=i*TAU/8,c=.289*Math.cos(a),s=.289*Math.sin(a);
        tube([x+c,.371+s,0],[x-c,.371-s,0],.008,0xbfbdb1);
      }
      oval(x,.371,0,.051,.051,.048,0xe9c5a7);
    }
    for(const [a,b] of [[A,D],[A,C],[C,D],[C,E],[D,E],[B,E]])tube(a,b,.032,0x329e78);
    tube(D,[-.311,1.031,0],.022,ink);
    oval(-.322,1.056,0,.173,.051,.099,0x503944);
    tube(E,[.392,1.162,0],.028,ink);tube([.376,1.15,-.219],[.376,1.15,.219],.027,ink);
    box(.682,.926,0,.388,.212,.351,0xd7ad71);
    box(.682,1.045,0,.389,.052,.354,0x95613a);
    ring(-.093,.398,.067,.119,.021,0xf6d197,false,0,12);
    tube([-.1,.4,0],[-.15,.26,.12],.019,ink);box(-.151,.26,.184,.149,.04,.16,ink);
  });
  for(let i=0;i<4;i++){
    const m=bike.clone();m.position.set(-5.996,0,-11.9+1.115*i);m.rotation.y=-.215;
    k.group.add(m);
  }
  for(const end of [-12.512,-8.091])k.cyl(-6.529,.43,end,.065,.86,0x506566);
  k.box(-6.526,.68,-10.3,.075,.081,4.543,0x405763);
  k.wall(-6.077,-10.3,2.22,4.337,1.43);
  k.cyl(-4.79,.95,-7.41,.053,1.9,pine);
  k.wall(-4.79,-7.41,.184,.181,2.24);
  k.sign('자전거 대여소',-4.79,1.952,-7.462,2.102,.56,Math.PI,'#135c50','#ffedcd',true);
}

function picnic(k,x,z,tint){
  k.box(x,.047,z,3.85,.051,2.63,tint);
  for(let j=-4;j<=4;j++)k.box(x+.419*j,.077,z,.137,.012,2.59,0xf7cda4);
  for(let j=-3;j<=3;j++)k.box(x,.084,z+.39*j,3.827,.014,.104,0xffe7c7);
  for(let j=0;j<16;j++)for(let s of [-1,1])k.box(x+.239*j-1.806,.064,z+1.362*s,.052,.019,.157,sand);
  k.box(x+1.019,.315,z+.398,.73,.44,.524,0xc78448);
  for(let j=0;j<4;j++)k.box(x+1.019,.183+j*.105,z+.398,.749,.025,.549,0x975236);
  k.box(x+1.019,.559,z+.398,.798,.072,.596,0xffca73);
  for(const s of [-1,1])k.cyl(x+1.019+.195*s,.683,z+.398,.033,.297,0x7c4736);
  k.box(x+1.019,.818,z+.398,.431,.065,.065,0x7c4736);
  k.cyl(x-.883,.133,z+.499,.356,.055,0xffebda);
  for(let j=0;j<3;j++)k.ball(x-1.042+.148*j,.244,z+.488+.126*(j%2),.105,.106,.104,j===0?0xe5a638:0xf04f40);
  for(const s of [-1,1]){
    k.cyl(x+.327*s,.223,z+.677,.094,.246,0xffefe1,.127);
    k.cyl(x+.327*s,.352,z+.677,.13,.043,ink);
  }
  k.ball(x+.593,.157,z-.66,.49,.151,.33,0xf49276);
  k.ball(x+.926,.192,z-.684,.324,.18,.349,0xffdf95);
}

function lawn(k,r){
  // Scattered seed heads and short blades break up the otherwise broad turf.
  const c=document.createElement('canvas');c.width=c.height=384;
  const pen=c.getContext('2d');pen.fillStyle='#80934e';pen.fillRect(0,0,384,384);
  for(let i=0;i<8244;i++){
    const x=r(0,384),y=r(0,384);
    pen.strokeStyle=i%3===0?'#b5bc7180':i%3===1?'#465e3c80':'#dfa45870';
    pen.lineWidth=r(.426,1.486);pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+r(-3.152,2.96),y+r(1.475,4.232));pen.stroke()
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(11,2.75);tex.anisotropy=4;
  const mat=new T.MeshLambertMaterial({map:tex});
  for(const s of [-1,1]){
    k.box(s*25.94,.014,-10.15,47.246,.042,10.544,0xffffff,0,0,0,mat);
    k.box(s*26.21,.021,-23.87,47.411,.056,7.351,0xffffff,0,0,0,mat);
    for(let j=0;j<9;j++){
      let z=-8.402-j*.602,x=s*(2.653+.32*Math.sin(j*1.441));
      for(let i=0;i<7;i++){
        const a=x+r(-.236,.246),b=z+r(-.29,.31),h=r(.167,.52),lean=r(-.14,.14);
        k.rod([a,.034,b],[a+lean,h,b-.057],.021,i%2?0x75883b:0x5d6f3b);
        if(i<4)k.ball(a+lean,h,b-.051,.068,.054,.065,i%3===0?0xffefd8:0xffa841)
      }
    }
    for(let j=0;j<7;j++){
      const x=s*(2.965+j*8.018),z=-4.812;
      for(let i=0;i<7;i++){
        const a=x+r(-.442,.442),b=z+r(-.18,.16);
        if(a>2&&a<6.58)continue;
        k.ball(a,.176,b,.218,.17,.246,i%3===1?0x658549:0x496538);
        k.ball(a,.332,b,.067,.052,.067,i%2?0xffccb5:0xffaf3a)
      }
    }
    for(let j=0;j<42;j++)k.box(s*r(.26,6.3),.067,r(-4.49,-.06),r(.071,.152),.009,.064,j%3===0?0xdf7648:0xffc051,r(0,TAU));
  }
}
export function build(k){
  const r=rng(23897),riverWidth=100;
  lakeSurface(k,0,17.501,riverWidth,35.01);
  k.wall(0,17.59,riverWidth,35.35,.41);
  k.box(0,.115,34.15,100,.256,1.72,0x666678);
  const slots=[];
  for(let i=0;i<35;i++){
    let x=i*2.84-48.22;
    const h=r(3.01,7.24)+6*Math.sin(i*.451)**4;
    slots.push([x,33.28+r(-.55,.55),r(2.27,3.04),h,r(1.178,2.3)]);
  }
  skyline(k,slots);bridge(k);ferry(k);
  // Park planting, boardwalk and the unobstructed shared bicycle path.
  k.box(0,.01,-17.76,100,.034,4.334,0x9a5147);
  for(let i=-17;i<=17;i++)k.box(i*2.82,.035,-17.76,1.63,.013,.07,0xf1dfae);
  for(const s of [-1,1])k.box(0,.033,-17.76+2.046*s,100,.016,.117,0xf8d7c0);
  for(let i=0;i<16;i++)k.box(0,.028,-.186-i*.293,100,.047,.282,i%2===0?0xad7852:0xb78159);
  k.box(0,.059,.013,100,.093,.135,0xefca95);
  lawn(k,rng(963));
  for(let s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(5.31+j*8.13),z=-14.46+r(-.372,.3);
      k.tree(x,z,r(.872,1.26),j%3===2?1:0);
      k.tree(x+s*2.4,-24.54,r(.911,1.28),j%2===0?2:3);
      if(j!==0)k.tree(x+s*2.8,-7.41,r(.846,1.027),j%2);
      if(j%2===0)k.lamp(x,-4.407);
      if(j>0)bench(k,x,-5.593,0);
      for(let p=0;p<11;p++){
        const q=x+r(-2.93,2.9),h=r(.15,.43),u=z+r(-.57,.58);
        k.ball(q,h*.553,u,h*1.492,h,h*1.093,p%3===0?0x4f6b3d:0x7f954b);
        if(p%2)k.ball(q+.12,h*1.512,u,.083,.094,.075,p%3?0xf3b744:0xf77961)
      }
    }
    for(let i=0;i<10;i++){
      const x=s*(3.424+i*4.912);
      k.cyl(x,.5,-.162,.093,.951,pine);
      k.cyl(x,1.012,-.162,.122,.1,0xdeb068);
      k.ball(x,1.104,-.162,.124,.13,.12,0xffeca8,true);
      k.glow(x,1.129,-.251,1.423);
    }
    fence(k,[s*3.424,-.154],[s*47.632,-.154],18);
  }
  bikes(k);
  picnic(k,4.4,-6.48,0xb64c45);
  picnic(k,-17.64,-10.27,0x6e8a9b);picnic(k,21.06,-10.18,0x934452);
  for(const s of [-1,1]){
    k.cyl(s*8.18,2.039,-8.45,.061,4.096,ink);
    k.wall(s*8.18,-8.45,.176,.176,4.1);
  }
  for(let i=0;i<26;i++){
    const y=u=>4.061-.723*Math.sin(Math.PI*u/26),x=u=>-8.18+16.36*u/26;
    k.rod([x(i),y(i),-8.45],[x(i+1),y(i+1),-8.45],.014,ink);
    k.cyl(x(i),y(i)-.069,-8.45,.032,.139,ink);
    k.ball(x(i),y(i)-.178,-8.45,.074,.093,.074,0xffefa6,true);
    if(i%2===1)k.glow(x(i),y(i)-.178,-8.59,1.213);
  }
  // Small colour-blocked river park wayfinding at the east edge.
  k.cyl(7.427,1.037,-3.31,.071,2.196,pine);
  k.sign('한강  피크닉 공원',7.427,1.943,-3.396,2.833,.646,Math.PI,'#254b50','#ffeabb');
  k.sign('물빛 산책로',7.427,1.356,-3.4,2.233,.443,Math.PI,'#cc6744','#fff3cf');
  k.wall(7.427,-3.31,.183,.186,2.45);
}
