// The facade's u-axis runs along the storefront. Positive v points out into
// the lane, allowing the same fittings on either side of a corner.
export function face(k, x, z, angle=0) {
  const c=Math.cos(angle), s=Math.sin(angle);
  const point=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
  return {
    point,
    box(u,y,v,w,h,d,col,ry=0,rx=0,rz=0,lit=false){
      k.box(...point(u,y,v),w,h,d,col,angle+ry,rx,rz,lit)
    },
    rod(a,b,r,color,lit=false){k.rod(point(...a),point(...b),r,color,lit)},
    cyl(u,y,v,r,h,color,rt=r,lit=false){k.cyl(...point(u,y,v),r,h,color,rt,lit)},
    ball(u,y,v,r,h,d,color,lit=false){
      k.ball(...point(u,y,v),Math.abs(c)*r+Math.abs(s)*d,h,Math.abs(c)*d+Math.abs(s)*r,color,lit)
    },
    glow(u,y,v,...params){k.glow(...point(u,y,v),...params)},
    sign(t,u,y,v,w,h,bg,fg,lit=false,rotation=0){k.sign(t,...point(u,y,v),w,h,angle+rotation,bg,fg,lit)},
    // Projecting decorations can intercept a camera orbit even though the
    // wall itself is clear. Keep this envelope out of foot and NPC collision.
    shade(u,width,reach,eye=Math.min(reach,.24)){
      if(!k.awnings)return;
      const [a,,b]=point(u,0,0);
      k.awnings.push({x:a,z:b,c,s,width:width/2+.072,reach,eye})
    },
    canopy(u,v,r){
      if(!k.awnings)return;
      const [a,,b]=point(u,0,v);
      k.awnings.push({x:a,z:b,radius:r})
    },
    wall(u,v,w,d,h=3){
      const [a,,b]=point(u,0,v);
      k.wall(a,b,Math.abs(c)*w+Math.abs(s)*d,Math.abs(c)*d+Math.abs(s)*w,h)
    }
  }
}

// At eye level the lens can pass under a canopy, but not through the
// parasol post, the print on a wall or the glass front of a display.
export function lensBlocked(shades,x,z,near){
  for(const a of shades){
    const dx=x-a.x,dz=z-a.z;
    if(a.radius){
      const radius=near ? .16 : a.radius;
      if(dx*dx+dz*dz<radius*radius)return true;
      continue
    }
    const v=dx*a.s+dz*a.c;
    if(v>-.12&&v<(near?a.eye:a.reach)&&Math.abs(dx*a.c-dz*a.s)<a.width)return true
  }
  return false
}

export const ink=0x392d3d, iron=0x414151, wood=0x814836, brass=0xe49546, cream=0xffedc9;
export const half=Math.PI/2;

export function canopy(p,u,y,v,width,color,depth=.94,n=11){
  const dw=width/n;
  for(let j=0;j<n;j++){
    const x=u+(j-(n-1)/2)*dw,c=j%2?cream:color;
    p.box(x,y-.14,v+depth/2,dw+.004,.061,depth*1.05,c,0,.29);
    p.box(x,y-.38,v+depth,dw+.004,.211,.066,c);
    p.ball(x,y-.485,v+depth,dw/2,.079,.037,c)
  }
  for(const s of [-1,1]){
    const edge=u+s*(width/2-.06);
    p.rod([edge,y-.78,v],[edge,y-.29,v+depth],.028,iron)
  }
}

// Slim illuminated blade signs with separate sides for people facing
// either direction along a lane.
export function blade(p,t,u,y,width,height,bg,fg){
  const a=.21+width/2;
  if(y-height/2<2.86)p.shade(u,.231,.29+width);
  for(const s of [-1,1])p.box(u,y+s*height*.35,a,.055,.066,width+.5,iron);
  p.box(u,y,a,.2,height+.123,width+.123,ink);
  for(const s of [-1,1])p.sign(t,u+.105*s,y,a,width,height,bg,fg,true,s*half);
  p.glow(u,y+.22,.36+width,.98,parseInt(fg.slice(1),16))
}

export function planter(p,x,z,size=.36,rose=0xe66a74,y=0){
  p.cyl(x,y+size*.48,z,size*.69,size*.96,0xae5b42,size);
  p.cyl(x,y+size*.91,z,size*1.068,size*.19,0xde8763);
  p.cyl(x,y+size,z,size*.9,size*.052,ink);
  for(let i=0;i<9;i++){
    const a=i*2.399,h=(1.42+(i%3)*.26)*size,
      u=x+Math.cos(a)*size*.77,v=z+Math.sin(a)*size*.77;
    p.rod([x,y+size*.82,z],[u,y+h,v],size*.079,0x556336);
    p.ball(u,y+h,v,size*.4,size*.49,size*.38,i%2?0x52754c:0x859349);
    if(i%2===0)p.ball(u,y+h+size*.369,v,size*.32,size*.28,size*.31,i%4?rose:0xffcf69)
  }
}
export function strand(k,start,end,sag,n,colors,r=.077){
  let last=start;
  for(let i=1;i<=2*n;i++){
    const t=i/(2*n),[x,y,z]=end.map((v,j)=>start[j]*(1-t)+v*t-(j===1?4*sag*t*(1-t):0));
    k.rod(last,[x,y,z],.012,ink);
    if(i%2){
      const tone=colors[((i-1)/2)%colors.length];
      k.cyl(x,y-r*.65,z,r*.455,r*1.36,ink);
      k.ball(x,y-r*1.84,z,r,r*1.27,r,tone,true);
      if(i%4===1)k.glow(x,y-r*1.9,z,r*12.3,tone)
    }
    last=[x,y,z]
  }
}
export function cable(k,start,end,sag,r=.018,col=0x302834){
  let q=start;
  for(let i=1;i<=9;i++){
    const t=i/9;
    const b=start.map((a,j)=>a+(end[j]-a)*t-(j===1?sag*t*(1-t)*4:0));
    k.rod(q,b,r,col);q=b
  }
}

// Fitted entry and a recessed display window, with fluted kick plates.
// The point (u=0,v=0) is the centre of the threshold.
export function storefront(p,trim,glass=0xffbf73){
  p.box(0,1.24,.036,1.47,2.48,.103,trim);
  p.box(0,1.46,.098,1.165,1.77,.051,glass,0,0,0,true);
  for(let s of [-1,1]){
    p.box(s*.619,1.29,.131,.083,2.42,.08,trim);
    p.box(s*.303,1.463,.136,.028,1.79,.052,trim)
  }
  p.box(0,1.966,.131,1.27,.051,.055,trim);
  p.box(0,.56,.133,1.27,.075,.057,trim);
  p.box(0,.29,.104,1.05,.345,.057,ink);
  p.rod([.452,.78,.221],[.452,1.266,.221],.028,brass);
  p.box(0,.069,.272,1.77,.141,.671,0xb2a09a)
}

export function display(p,u,width,trim,glass,lit=true){
  p.box(u,1.408,.034,width,1.922,.117,trim);
  p.box(u,1.408,.106,width-.167,1.743,.059,glass,0,0,0,lit);
  const n=Math.max(2,Math.round(width/.72));
  for(let j=1;j<n;j++)p.box(u-width/2+width*j/n,1.395,.15,.047,1.777,.077,trim);
  p.box(u,1.997,.145,width,.075,.079,trim);
  p.box(u,.461,.144,width+.147,.13,.36,trim);
  p.box(u,.177,.012,width,.348,.157,trim)
}

export function cafeSet(p,x,z,parasol=true){
  p.cyl(x,.516,z,.068,1.025,iron);
  p.cyl(x,.086,z,.26,.123,ink);
  p.cyl(x,.93,z,.683,.109,wood);
  p.cyl(x,.995,z,.662,.046,0xe1a66b);
  for(let s of [-1,1]){
    const a=x+s*.991;
    p.cyl(a,.274,z,.077,.538,iron);
    p.cyl(a,.057,z,.241,.073,ink);
    p.cyl(a,.528,z,.326,.073,0xa95744);
    p.cyl(x+s*.353,1.048,z,.164,.036,cream);
    p.cyl(x+s*.353,1.139,z,.085,.172,cream,.119);
    p.cyl(x+s*.353,1.226,z,.104,.008,0x6a402a)
  }
  if(parasol){
    // The umbrella extends beyond both chairs. Only the lens needs
    // clearance around its rim. Keep pedestrian collision at table height.
    p.canopy(x,z,1.64);
    p.cyl(x,1.736,z,.037,1.565,brass);
    p.cyl(x,2.535,z,1.52,.445,0xb84638,.129);
    p.cyl(x,2.294,z,1.542,.091,cream);
    p.cyl(x,2.813,z,.045,.183,brass);
    for(let j=0;j<8;j++)p.rod([x,2.794,z],[x+Math.sin(j*Math.PI/4)*1.469,2.35,z+Math.cos(j*Math.PI/4)*1.469],.014,cream)
  }
  p.wall(x,z,2.61,1.16,1)
}
