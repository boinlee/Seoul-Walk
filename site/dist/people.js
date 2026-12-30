// Stylized Seoul walkers. All modelling dimensions below are in centimetres.
// Rigid details (embroidery, clips, shoelaces, hair etc.) are batched per joint.
import * as T from 'three';
import {mergeGeometries} from './utils/BufferGeometryUtils.js';

const TAU = Math.PI*2, vec = (x,y,z)=>new T.Vector3(x,y,z);
const cloth = new T.MeshStandardMaterial({vertexColors:true, roughness:.77, metalness:0});
// Warm edge light on the hair, cloth and bag, like a rim of sunset ink.
cloth.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.15);
    outgoingLight+=edge*vec3(.76,.27,.076)*(.17+.83*max(dot(normal,normalize(vec3(.44,.89,.1))),0.));
    #include <opaque_fragment>
  `);
};
const warm = [0xffd4b0,0xffd7be,0xf8c195,0xffd4b6,0xf1b48d,0xffd9b8];
const styles = [
  // hair, midtone, silk highlights, upper garment, lower garment, accents, shoes
  [0x4d2925,0x69372c,0xa5613f,0xffeccc,0x20546a,0xd33137,0x7b3929],
  [0x412329,0x5b3030,0x9f614b,0xf7d3a3,0x205e59,0xd97836,0x61352b],
  [0x211d29,0x363142,0x594352,0x2a686e,0x222e47,0xa73531,0x262339],
  [0x673421,0x934c2c,0xe19653,0xe2a134,0x364666,0xb63646,0x7a362a],
  [0x2b2737,0x403546,0x705264,0x466ca0,0x323453,0xe77335,0x592d26],
  [0x29233a,0x3d3044,0x734154,0xe696aa,0x782c5b,0xffc672,0x782c45]
];
const caches = new Map();
function tone(c,f) {return new T.Color(c).multiplyScalar(f);}
function node(parent,...pos) {
  const n=new T.Group();
  if(pos.length)n.position.set(...pos);
  parent.add(n);return n;
}
function paint(parent,geometry,color,x=0,y=0,z=0,rot=null) {
  if(rot)geometry.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));
  geometry.translate(x,y,z);
  const c = new T.Color(color), count=geometry.attributes.position.count;
  const colors=new Float32Array(count*3);
  // Slight cool shadow in the undersides of each separate shape.
  for(let k=0;k<count;k++){
    const t=Math.max(0,-geometry.attributes.normal.getY(k));
    colors[k*3]=c.r*(1-.23*t);colors[k*3+1]=c.g*(1-.24*t);colors[k*3+2]=c.b*(1-.14*t);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.deleteAttribute('uv');
  (parent.userData.pieces ||= []).push(geometry);
}
function egg(g,c,x,y,z,a,b,d,rot=null,n=10) {
  const key=n;
  if(!caches.has(key))caches.set(key,new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.65))));
  paint(g,caches.get(key).clone().scale(a,b,d),c,x,y,z,rot);
}
// A loft has independent radii and an offset centre at each level. The optional
// exponent rounds rectangular cross-sections, or folds the pleats of a skirt.
const signPow=(p,v)=>Math.sign(p)*Math.pow(Math.abs(p),v);
function loft(g,c,rows,n=16,power=1,wave=0,x=0,y=0,z=0,rot=null) {
  const vs=[],fs=[];
  for(let j=0;j<rows.length;j++){
    const [h,rx,rz,ox=0,oz=0,pleat=1]=rows[j];
    for(let i=0;i<n;i++){
      const a=TAU*i/n, f=1+wave*pleat*Math.cos(12*a);
      vs.push(ox+rx*signPow(Math.sin(a),power)*f,h,oz+rz*signPow(Math.cos(a),power)*f);
      const k=i+n*j,l=(i+1)%n+n*j;
      if(j)fs.push(k-n,l-n,k,k,l-n,l);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(fs);geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals();
  paint(g,geo,c,x,y,z,rot);
}
function puff(g,c,x,y,z,w,h,d,rot=null,n=16) {
  loft(g,c,[[-h,0,0],[-h,.75*w,.72*d],[-.89*h,.94*w,.94*d],[-.66*h,w,d],[.66*h,w,d],[.89*h,.94*w,.94*d],[h,.75*w,.72*d],[h,0,0]],n,.54,0,x,y,z,rot);
}
function line(g,c,r,points,n=6,sides=5){
  const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
  paint(g,new T.TubeGeometry(curve,n,r,sides,false),c);
}
function hoop(g,c,x,y,z,rad,r,sx=1,sy=1,rot=null,n=16){
  paint(g,new T.TorusGeometry(rad,r,5,n).scale(sx,sy,1),c,x,y,z,rot);
}
function pack(g){
  const parts=g.userData.pieces;
  if(!parts)return;
  const geo=mergeGeometries(parts);
  const m=new T.Mesh(geo,cloth);
  m.castShadow=false;m.receiveShadow=true;
  g.add(m);delete g.userData.pieces;
}

function backpack(body,swing) {
  const leather=0xb4602e,sole=0x6e3124,dark=0x803822,flap=0xce783b,thread=0xf8c787,brass=0xffc861;
  for(const s of [-1,1]){
    line(body,dark,2.8,[[s*12,54,10],[s*15,68,11],[s*14,80,7],[s*13,82,-3],[s*14,76,-16]],9,7);
    line(body,leather,2.2,[[s*12,54,11],[s*15,68,12],[s*14,80,8],[s*13,83,-3],[s*14,77,-16]],9,7);
    puff(body,brass,s*14.8,66,14,2.7,1.8,.7,[0,s*.18,0],8);
    puff(body,dark,s*14.8,66,14.6,1.9,.9,.5,null,8);
  }
  line(body,sole,1.65,[[-6,79,-21],[-5,85,-21],[0,86,-21],[5,85,-21],[6,79,-21]],8);
  puff(body,sole,0,63,-21,19.6,17.2,9.4);
  puff(body,leather,0,63,-22,18.7,16.5,9.8);
  puff(body,dark,0,57,-30,14.3,8.9,4.4);
  puff(body,flap,0,57,-31,13.9,8.2,4.1);
  // Raised piping around the satchel, rolled seams and double brass tabs.
  line(body,thread,.35,[[-11,63,-34.7],[-12,59,-35],[-11,51,-34.8],[0,50,-34.7],[11,51,-34.8],[12,59,-35],[11,63,-34.7]],19,4);
  puff(body,dark,0,72,-28,19.9,9,6.9);
  puff(body,flap,0,73,-28.5,19.7,8.5,7);
  line(body,thread,.33,[[-17,76,-34.3],[-16,67,-34.8],[-9,66,-35.2],[0,65.7,-35.3],[9,66,-35.2],[16,67,-34.8],[17,76,-34.3]],18,4);
  for (const s of [-1,1]){
    puff(body,sole,s*9.8,65.2,-35.3,2.1,11.7,1,null,10);
    puff(body,leather,s*9.8,66,-36.1,1.65,11,.55,null,8);
    puff(body,brass,s*9.8,62.5,-36.8,2.5,2,.55,null,10);
    puff(body,dark,s*9.8,62.5,-37.2,1.6,1.2,.3,null,8);
    egg(body,brass,s*9.8,57,-36.7,.65,.65,.4,null,7);
  }
  puff(body,sole,0,73,-35.5,5.1,2.6,.65,null,12);
  puff(body,thread,0,73,-36,4.3,1.9,.5,null,12);
  line(body,dark,.35,[[-3,72.6,-36.7],[-1,74,-36.7],[1,72.3,-36.7],[2,73.5,-36.7],[3,72.7,-36.7]],4,4);
  // Little rabbit charm on a swinging eyelet. It can be seen from the back.
  hoop(swing,brass,0,-1,0,2,.55,1,1,null,10);
  line(swing,brass,.43,[[0,-2,0],[.7,-4,0],[1,-7,0]],3,4);
  egg(swing,0xffefcd,0,-12,0,4.6,4.2,3.5);
  for(const s of [-1,1]){
    egg(swing,0xffefcd,s*2.2,-7.7,0,1.4,3.6,1.5,[0,0,-s*.18],8);
    egg(swing,0xef987b,s*2.3,-7.6,-1, .7,2,.6,[0,0,-s*.18],7);
    egg(swing,0x382432,s*1.7,-12,-3.15,.49,.7,.53,null,7);
  }
  egg(swing,0xe35b4f,0,-13,-3.4,.55,.43,.45,null,7);
  egg(swing,0xd63736,0,-15.3,0,3.4,1.4,2.7,null,8);
}

function makeFace(g,eyes,id,skin,hair){
  const girl=id===0||id===1||id===3||id===5;
  loft(g,skin,[[88,0,0,0,4],[89,8,10,0,4],[91,15,16,0,4],[94,21,21,0,3],[98,26.5,24.7,0,2],[103,30.7,27.4,0,1.3],[110,33.2,29.3,0,.45],[119,34,29.6],[128,33.8,29.1],[139,30,26],[148,21,19],[152,8,8],[153,0,0]],32);
  for (const s of [-1,1]){
    egg(g,skin,32.1*s,108,-.1,5.4,6.3,4.4,null,12);
    egg(g,0xf09979,34*s,108,3.4,2.6,3.7,1.3,null,10);
    if (girl) egg(g,0xffdb85,s*34,102.7,2.8,1.6,1.9,1.5,null,8);
    const angle=s*.36;
    egg(eyes,0x281b28,s*12.4,112.7,27.5,4.6,girl?6.5:5.9,1.69,[0,angle,0],14);
    egg(eyes,0x784128,s*12.6,111.2,28.3,3.3,girl?4.6:4,1.3,[0,angle,0],12);
    egg(eyes,0x2e1c23,s*12.85,112.5,28.85,2.75,girl?4.45:3.9,1.08,[0,angle,0],12);
    egg(eyes,0xfffeed,s*13.1-1.25,115.2,30.05+s*.42,1.55,1.6,.62,[0,angle,0],9);
    egg(eyes,0xffdd9e,s*13.15+1.2,109.2,29.35-s*.46,.85,.85,.42,[0,angle,0],7);
    line(eyes,0x261a24,.98,[[s*8.5,115.7,28.65],[s*11,118,28.4],[s*15.8,117,26.5],[s*(girl?19:17),118,24.4]],7);
    line(g,hair,1.01,[[s*8.3,123.7,28.7],[s*13.8,125.3,26.7],[s*18.8,124,24.2]],5);
    egg(g,0xfb9c86,s*19,105.55,23.35,5.2,2.15,1.03,[0,s*.59,0],12);
    if (girl)for(let i=0;i<3;i++)line(g,0xe87868,.3,[[s*(16+i*2),104.8,26-i*1.26],[s*(16.7+i*2),106.2,25.85-i*1.26]],1,4);
  }
  egg(g,tone(skin,.91),0,106,29,1.31,1.02,1.2,null,9);
  if (id===1 || id===4) {
    egg(g,0x8a3b38,0,100.5,27.7,4.1,2.4,.76,null,12);
    egg(g,0xf88982,0,99.7,27.95,2.8,1.25,.61,null,9);
  } else {
    line(g,0x9a493e,.73,[[-3.8,101,27.7],[-2,99.9,27.5],[0,99.63,27.4],[2,99.9,27.5],[3.8,101,27.7]],8,6);
  }
  if (id===3){
    for(const s of [-1,1]){
      hoop(g,0x502933,s*13.25,112,31.3,10.4,.94,1,.93,[0,.24*s,0],22);
      line(g,0x502933,.76,[[s*23.3,114,28.5],[s*30,114,22],[s*34,112,3]],6);
    }
    line(g,0x502933,.84,[[-3,113,33], [0,114,33.5],[3,113,33]],4);
  }
}
function makeHair(head,locks,id,hair,mid,hi) {
  const bob=id===0||id===3, tied=id===1||id===5;
  // Large back mass and irregular tips. Lofting each lock separately leaves
  // actual creases along the hair silhouette instead of painted stripes.
  loft(head,hair,[[bob?91:99,0,0,0,-14],[bob?93:101,23,13,0,-13],[bob?96:108,32,18,0,-12],[112,36.5,23,0,-10],[126,37,29,0,-5],[140,33.5,29.4,0,-2],[149,26,24],[155,16,16],[157,0,0]],26);
  egg(head,hair,0,134,-1,36.1,23,32,null,24);
  const tip=bob?91:tied?102:105;
  for(let j=-4;j<=4;j++) {
    const a=j*.321, s=Math.sin(a), b=Math.cos(a), m=Math.abs(j);
    const y=tip+Math.sin(j*4.4)*2.1;
    const roots=[s*24,-b*24], end=[s*34,-b*29-1];
    const rows=[
      [y,0,0,end[0]*.89+1.6,end[1]*.93],
      [y+3,4.4,3.6,end[0]*.92+.7,end[1]*.96],
      [y+10,7.7,6,end[0]*.94,end[1]],
      [119,8.25,6.3,s*31,-b*30.4],
      [132,9.1,7.4,s*30,-b*29],
      [144,8.1,6.2,roots[0],roots[1]],
      [152,0,0,s*15,-b*18]];
    loft(head,j%2===0?tone(mid,.84):mid,rows,12);
    line(head,tone(hi,.64),.46,[[s*36.4,134,-b*35.8],[s*38,129,-b*36.4],[s*38.5,123,-b*36.6]],3,4);
  }
  for(const s of [-1,1]){
    const bot=bob?97:tied?102:111;
    loft(locks,mid,[[bot,0,0,25*s,16],[bot+4,3.2,3.5,29*s,16],[bot+12,4.8,6,31.5*s,14],[124,6.2,9,31*s,13],[137,7,10,27*s,12],[149,3.4,6,18*s,8],[152,0,0,14*s,7]],12);
    line(locks,tone(hi,.64),.53,[[s*29,134,20],[s*31.7,126,20.1],[s*32.7,119,18.3]],4);
    if(bob){
      loft(locks,hair,[[91,0,0,s*33,4],[95,3.6,4,s*35,4],[105,6.4,8,s*34,3],[121,5.7,8.2,s*33,5],[140,4,6,s*30,0],[146,0,0,s*22,0]],10);
    }
  }
  // Side-swept fringe, each lock with its own point and glint.
  const fringe=(c,a,b,d,w,y0,side=1)=>{
    loft(head,c,[[y0,0,0,a,d],[y0+2,3.2,2,a-side*2,d+1],[y0+7,w*.87,4.2,a-side*5,d+2],[138,w,6.5,b,d-.4],[147,w*.9,7,b-3*side,d-6],[153,5.6,4.5,b-4*side,d-13],[155,0,0,0,4]],14);
  };
  if(id===2 || id===4){
    fringe(mid,-24,-13,19,10.5,120,-1);
    fringe(mid,28,17,18,10.6,121);
    fringe(hair,18,7,26,12,124);
    fringe(mid,-9,-10,27,10,128,-1);
  }else {
    fringe(hair,-25,-18,19,11,116,-1);
    fringe(mid,-20,-9,24,11.5,121,-1);
    fringe(mid,28,18,17.5,10,116);
    fringe(tone(mid,.93),22,11,24,11,120);
    fringe(mid,11,0,28.4,11.4,122);
    fringe(tone(mid,1.03),-4,-8,28,8.4,124);
    line(head,tone(hi,.8),.58,[[2,139,34],[5,136,34.4],[8,133,33.6]],4);
    line(head,tone(hi,.8),.5,[[-14,137,30],[-15,134,30],[-17,132,29.7]],3);
  }
  if(tied){
    egg(head,mid,0,132,-34,17,17,16,null,16);
    for(const s of [-1,1])egg(head,id===1?0xb34633:0xdf6c73,s*9,127,-44,11,6.5,5,[0,0,s*.4],10);
    egg(head,0xffbc55,0,127,-47,4.5,4,4.5);
    line(head,0xf8b857,.9,[[-30,125,-33],[0,136,-36],[31,146,-36]],6);
    egg(head,0xffbd53,31,146,-36,2.6,2.6,2.6);
  }
}
function beret(head) {
  const h=node(head,0,144,0);h.rotation.set(-.055,0,-.088);
  loft(h,0x88202d,[[-7,0,0],[-7,33,30],[-6,35,32],[-3,36.2,33.4],[1,35,32.3],[1,0,0]],32);
  loft(h,0xd72d37,[[-3.6,0,0],[-3.5,34,31],[-2,39,35,1],[1,42.5,38,2],[5,42.9,38.5,2.2],[9.5,39.3,35.3,2.2],[13,32,29,1],[15.6,22,20],[17,10,9],[17.4,0,0]],36);
  for(let i=0;i<6;i++){
    const a=TAU*i/6+.21,s=Math.sin(a),c=Math.cos(a);
    line(h,0xbe2731,.34,[[0,17.3,0],[22*s,15.6,20*c],[32*s+1,13,29*c],[39.3*s+2.2,9.5,35.3*c],[42.9*s+2.2,5,38.5*c]],8,4);
  }
  egg(h,0xaa202c,0,18.3,0,3.2,3.7,3.1,[0,0,-.26],12);
  // Two golden ginkgo leaves pinned to the side of the beret.
  for(const s of [-1,1]){
    const x=28+s*3;
    egg(h,s<0?0xffb740:0xffda67,x,4,31.4-s*2.25,4.45,3.5,1.5,[0,.67,s*-.66],12);
  }
  egg(h,0xffe098,27,.1,31.1,1.82,1.82,1.85,null,10);
  // Small grosgrain bow at the nape, visible from the follow camera.
  for (const s of [-1,1]) {
    egg(h,0x951d2c,s*5.4,-6.4,-34.4,6.2,4.05,2.6,[0,-s*.14,s*.27],12);
    egg(h,0xd33239,s*5.7,-6,-35.5,5.9,3.45,2.1,[0,-s*.14,s*.27],12);
    line(h,0x941b2b,.42,[[s*2,-7,-37.2],[s*5,-6.1,-37.75],[s*9.5,-5.1,-36.95]],4);
    puff(h,0xb42334,s*4.65,-11.8,-35,2.3,6,1.15,[.24,0,s*.48],10);
  }
  egg(h,0x831a2a,0,-6.8,-36.6,3.35,3.2,2.4,null,12);
  egg(h,0xffc868,0,-6.8,-38.7,2.15,2.1,.9,null,12);
}
// A full bow covers the small red knot at the nape. Its matching barrette
// faces the portrait camera. Both are baked into one mesh on the head joint.
function hairRibbon(head,hanbok,{silk,edge,fold,bloom,button}){
  const bow=node(head),back=hanbok?-37:-39;
  function flower(x,y,z,scale,angle){
    if(button){
      const c=Math.cos(angle),s=Math.sin(angle);
      const disk=(u,v,w,r,d,col)=>egg(bow,col,x+(c*u+s*w)*scale,y+v*scale,z+(c*w-s*u)*scale,
        r*scale,r*scale,d*scale,[0,angle,0],14);
      disk(0,0,0,7.2,2.2,fold);disk(0,0,1.4,6.62,1.94,bloom);
      for(const u of [-1.94,1.94])for(const v of [-1.94,1.94])disk(u,v,3.09,1.16,.52,fold);
      return
    }
    for(let i=0;i<5;i++){
      const a=i*TAU/5,dx=Math.sin(a)*scale*3.9;
      egg(bow,bloom,x+dx*Math.cos(angle),y+Math.cos(a)*scale*3.9,z-dx*Math.sin(angle),
        2.98*scale,4.28*scale,2.2*scale,[0,angle,-a],10)
    }
    egg(bow,0xffb642,x,y,z+Math.sign(Math.cos(angle))*2.19*scale,3.44*scale,3.44*scale,2.34*scale,[0,angle,0]);
    egg(bow,0xfff5bc,x-.88*scale,y+.94*scale,z+Math.sign(Math.cos(angle))*4.19*scale,1.33*scale,1.21*scale,.83*scale)
  }
  for(const s of [-1,1]){
    // Each loop flares from a gathered waist and rolls back into a dark fold.
    loft(bow,silk,[[0,3,2],[6,6,3.7],[14,10,4.6],[21,11.42,4.1],[24,10.2,3.6],[25,7,2.5],[25.1,0,0]],14,.69,
      0,0,138,back,[0,0,-s*1.32]);
    line(bow,edge,.82,[[s*3,143,back-1],[s*14,151.1,back-1.88],[s*19,153.6,back-2],[s*21.7,152.6,back-2]],7);
    line(bow,fold,.9,[[s*3,138,back-3.6],[s*11,140.3,back-4.55],[s*19,143,back-4.35]],7);
    line(bow,edge,.7,[[s*3,136,back-3.3],[s*10,136.6,back-4.61],[s*18,137.1,back-4.28]],7);
    loft(bow,silk,[[111,5.8,1.2,s*14,-3],[116,5.6,1.7,s*12,-2.3],[126,5,2.5,s*10,-1.9],[134,5,1.69,s*7,-.5],[138,3,1,s*4,0]],10,.52,0,0,0,back);
    line(bow,edge,.84,[[s*9,114,back-4.3],[s*13,114,back-4.52],[s*18,114,back-4.1]],4);
    puff(bow,silk,-30+s*6,hanbok?132:146,hanbok?24+s*4.5:27+s*4.5,7,5,2.8,[0,-.62,s*.35],10)
  }
  flower(0,138,back-6,1.04,Math.PI);
  flower(-30,hanbok?132:146,hanbok?27:30,.74,-.62);
  pack(bow);return bow
}

function hat(head,id,shirt,detail) {
  if(id===0)beret(head);
  if(id===1){
    const h=node(head,0,142,-1);h.rotation.z=.055;
    loft(h,0xf5ddb1,[[-5,0,0],[-5,34,32],[-2,37,34],[1,36,34],[5,39,36],[10,36,34],[15,30,28],[18,20,18],[20,0,0]],26);
    loft(h,0x286960,[[-4.8,35,34.7],[-4.4,37.3,35.6],[-1,38,36.2],[1.4,37.7,35.5],[1.6,35,33.7]],24);
    egg(h,0xc98037,-22,-1,29,3.1,3.1,1.8,[0,-.73,0]);
  }
  if(id===2){
    const ink=0x201c2d;
    loft(head,ink,[[135,0,0],[136,36,36],[138.1,48,48],[140.1,50,50],[141.3,49,49],[140.6,42,42],[140.6,35,35],[148,30,30],[161,25,25],[163,22,22],[163.2,0,0]],36);
    loft(head,0x79323b,[[140.7,35.9,35.9],[145,33.5,33.5],[146,32.7,32.7]],30);
    for(const s of [-1,1]) {
      line(head,ink,.68,[[s*36,139,12],[s*35,115,15],[s*28,94,18],[s*14,86,19],[0,84,19]],10);
      for(let i=0;i<7;i++)egg(head,i%2?0x9f3731:0xc17c49,s*(35-i*.4),123-i*3.7,15+i*.4,1.65,1.8,1.6,null,7);
    }
  }
  if(id===3){
    hoop(head,0xf7d99c,0,127,0,34.5,2.4,1.05,.88,[0,0,0],24);
    for(const s of [-1,1]){
      egg(head,0x7f3945,s*36,114,1,5.3,10,10);
      egg(head,0xefc28d,s*38.7,114,1,5,8,8);
    }
  }
  if(id===4){
    loft(head,detail,[[136,0,0],[136,36,33],[138,39.5,37],[144,37.3,35],[152,32,29],[157,22,21],[160,0,0]],24);
    loft(head,0xb94932,[[133,35,33],[134,39.5,37],[140,39.7,37.5],[142,37,34]],26);
    egg(head,0xffd98a,0,161,0,5,5,5);
    puff(head,0xf6d89c,0,137,37.3,4,2.3,.7);
  }
  if(id===5) {
    for(let j=0;j<5;j++)egg(head,0xffc9ca,26+Math.cos(j*TAU/5)*4,132+Math.sin(j*TAU/5)*4,24-Math.cos(j*TAU/5)*3.4,3.5,3.5,2.5,[0,.67,0]);
    egg(head,0xffce5b,27,132,25,3,3,2.5);
  }
}

function clothing(g,tail,id,shirt,pants,accent,skin) {
  const white=0xffedce,brass=0xffc464;
  egg(g,skin,0,87,0,11,12,10);
  loft(g,shirt,[[48,0,0],[48,16,11],[50,19.5,14],[55,20.8,15.1],[65,19.8,15.2],[74,20,14.25],[80,18,12],[83,13,10],[84,0,0]],20);
  if(id===0 || id===1 || id===5){
    const y=id===5?14:id===1?22:32;
    const r=id===5?31:24.9;
    loft(g,pants,[[y,0,0],[y,r-2,17],[y+1,r,19],[y+4,r-.3,18.6],[46,21.3,16.2,0,0,.6],[53,17.9,13.4,0,0,.2],[54,0,0]],48,1,.048);
    loft(g,tone(pants,1.6),[[y+1,r+.08,19.15],[y+2.5,r+.13,19.05]],48,1,.048);
  }
  if(id===0){
    loft(g,0xe9c295,[[49,17.2,13.3],[49,20,14.8],[53,20.7,15.3],[54,19,14]],22);
    for(let j=0;j<18;j++){
      const a=TAU*j/18;line(g,white,.45,[[20*Math.sin(a),49.4,14.9*Math.cos(a)],[20.7*Math.sin(a),53.5,15.3*Math.cos(a)]],1,4);
    }
    for(let j=0;j<3;j++)egg(g,0x9d582d,0,58+j*7,15.5,1.5,1.5,.8,null,8);
    // Thick layered knitted scarf and trailing ends.
    loft(g,0x992339,[[76,0,0],[76,17,14],[78,21,17],[83,19,15],[87,0,0]],22);
    loft(g,accent,[[78,0,0],[78,19,15],[80,22,18.2],[86,22,18.8],[90,19,16],[91,15,13],[91,0,0]],26,1,0,8.2,0,0,[0,0,.1]);
    hoop(g,0xb31d34,0,85,0,17.25,2.64,1.21,1,[Math.PI/2,.06,.15],24);
    puff(g,accent,-14,81,14,6.2,6.8,4.3,[.16,-.32,.22]);
    puff(g,accent,-13.5,69,16,5,12,2.1,[-.08,-.18,-.15]);
    puff(g,0xffb16e,-15,61,18.15,4.9,.9,.42,[-.08,-.18,-.15],10);
    puff(tail,accent,0,-12,0,5.2,13.2,2.3,[0,0,.03]);
    for(const h of [-20,-22.5])puff(tail,0xffba74,0,h,-2.3,5,.6,.34,null,8);
    for(let i=-2;i<=2;i++)line(tail,accent,.72,[[i*2,-24.5,0],[i*2+.6,-28,0]],2,4);
  } else if(id===1){
    // Linen apron, wooden buttons and coffee bean patch.
    for(const s of [-1,1]){
      line(g,pants,2.35,[[s*13,82,-8],[s*12,82,6],[s*9,75,13],[s*8.2,67,15]],7);
      egg(g,brass,s*8.9,71,16,1.1,1.1,.72);
    }
    puff(g,pants,0,58,14.1,12.3,14,2.1);
    puff(g,0x397d72,0,42,17.6,15.8,13,1.85,[-.13,0,0]);
    puff(g,0xe4b47c,0,42,19.6,9.4,5.2,.54,[-.13,0,0]);
    egg(g,0xffe7b8,0,61,16,6.1,6.2,1.3);
    egg(g,0x703927,0,61,17.1,2.3,4,.75,[0,0,-.4]);
    line(g,0xc68a4c,.46,[[-1,58.5,18],[-.55,60,18],[.64,62,18],[1,63,18]],5);
  } else if(id===2 || id===5){
    if (id===2)loft(g,shirt,[[22,0,0],[22,24,17],[25,24,17],[49,19,14],[55,20,15],[55,0,0]],24);
    line(g,white,2.5,[[-10,85,5],[-6,78,12],[2,70,15],[7,66,15]],7);
    line(g,white,2.65,[[10,86,5],[7,79,11],[1,71,15.5],[-5,66,15],[-10,65,14]],8);
    loft(g,id===2?0x312337:accent,[[51,0,0],[51,21.3,16],[58,21.3,16],[58,0,0]],22);
    puff(g,brass,0,54.5,16.2,4,3.5,1.12);
    puff(g,accent,0,54.5,17,2.8,2.4,.95);
    if(id===5){
      for(const s of [-1,1])puff(g,accent,6+s*5.2,62,16,6,2.8,1.5,[0,0,s*.33]);
      puff(g,accent,10,48,18,2.6,13,1,[0,0,.28]);
    }
  } else {
    loft(g,pants,[[39,0,0],[39,18,14],[50,19,13],[52,17,13],[53,0,0]],18);
    loft(g,tone(shirt,.77),[[48,18,13],[48,20,14.7],[51,20.4,15],[52,19.7,14.5]],22);
    line(g,white,.7,[[0,52,15],[0,68,15.5],[0,81,13]],6);
    loft(g,accent,[[77,0,0],[77,17,14],[80,20,15.2],[86,19,15],[87,0,0]],22);
    if(id===3){
      for(const s of [-1,1])line(g,0x613627,1.18,[[s*13,84,0],[s*15,76,10],[s*11,61,19]],6);
      puff(g,0x272636,0,57,19,12.9,8.3,5.35);
      puff(g,0xa8aca8,0,62.4,19,13.15,2.9,5.6);
      puff(g,0x2c2937,1,65,19,5.4,2.6,5.2);
      egg(g,0x212139,1,57,24,7.5,7.5,5);
      hoop(g,0xb6a895,1,57,27,5.3,.95);
      egg(g,0x27455d,1,57,28.5,4.6,4.6,1.4);
      egg(g,0x88cac7,-.3,58,29.9,1,1,.42);
      egg(g,0xff6146,-9,61.5,24.8,1,1,.7);
    }else{
      puff(g,0x8e4528,0,62,-18,20,20,10);
      puff(g,0xdf743d,0,61,-21,18.9,18.8,9.4);
      puff(g,0xf0ba62,0,81,-21,21,6,6);
      for(const s of [-1,1]){
        line(g,0x3a333e,2.54,[[s*14,54,10],[s*15,74,11],[s*14,83,0],[s*13,78,-20]],9);
        puff(g,0xced3ca,s*15,65,13,2.8,2,.8);
      }
    }
  }
}
function ankleBoot(f,shoes){
  // Leather ankle boots, stitched soles, dark welt and crossed laces.
  puff(f,0x3e2930,0,-22.15,2.15,7.65,1.86,11.6,null,14);
  puff(f,0xb06b43,0,-20.74,2.15,7.6,.93,11.48,null,14);
  puff(f,shoes,0,-17.8,2.55,7.45,4.62,10.9,null,14);
  loft(f,shoes,[[-18,7.4,8.7,0,.7],[-13,7.1,7.6],[-9.4,7.5,7.7],[-8.3,6.4,6.6]],14);
  loft(f,tone(shoes,1.5),[[-11,7.55,7.8],[-9.1,7.72,8.02],[-8.4,6.85,7.1]],14);
  for(let j=0;j<2;j++)line(f,0xffca82,.48,[[-3,-11-j*2,7.2+j*.7],[0,-12-j*2,8+j*1.5],[3,-11-j*2,7.2+j*.7]],3,4);
}
// The counter sample and both feet share this pattern. The small boot is
// in centimetres relative to the knee. Only the player swaps this piece.
export function bootMesh(pair){
  const g=new T.Group();
  if(!pair)ankleBoot(g,styles[0][6]);
  else{
    const {body:c,thread:t}=pair,brown=0x543236,rim=0xffc56c;
    puff(g,brown,0,-22.75,2.15,7.88,1.23,11.69,null,20);
    puff(g,0xffdeac,0,-21.31,2.15,7.91,.796,11.72,null,20);
    loft(g,c,[[-20.7,7.62,11.41,0,2.12],[-18.5,7.64,11.54,0,2.17],[-16.6,7.48,11.36,0,2.13],
      [-15.3,7.06,10.51,0,1.73],[-14.6,6.92,9.23,0,.94],[-13,7.1,7.94],[-8.7,7.29,7.77]],24,.71);
    loft(g,t,[[-10.25,7.48,7.99],[-9.42,7.73,8.18],[-8.36,7.53,8.01],[-8.26,6.16,6.63],[-11.85,6.11,6.58]],24,.79);
    egg(g,brown,0,-11.54,0,6.44,1.02,6.85);
    for(const side of [-1,1]){
      // Welt stitches on the outer edges, lacing eyelets, contrast heel tab.
      for(let j=0;j<7;j++)puff(g,t,side*7.646,-19.84,-3.6+j*1.87,.168,.184,.586,null,6);
      for(let j=0;j<3;j++){
        const z=7.97+.68*j*j,y=-10.95-1.86*j;
        egg(g,rim,side*3.3,y,z,.704,.69,.381);
        line(g,t,.375,[[side*3.3,y,z+.3],[0,y-.598,z+1.144],[-side*3.3,y-1.55,z+.71+j*.681]],6,6)
      }
      // Embroidered four-point star on each side of the ankle.
      for(const a of [-1,1])puff(g,t,side*7.341,-14.251,-1.562,.319,.347,2.261,[a*.786,0,0],8);
      line(g,t,.351,[[0,-11,8.3],[side*3.83,-9.4,9.5],[side*3.71,-10.95,9.84],[0,-11,8.3]],10,6)
    }
    puff(g,t,0,-12.42,-7.911,1.395,4.604,.465,null,8);
    egg(g,rim,0,-14.41,-8.228,.724,.731,.353)
  }
  pack(g);
  const mesh=g.children[0];mesh.removeFromParent();return mesh
}
function limbs(body,id,shirt,pants,shoes,skin,accent,separate){
  const arms=[],legs=[],feet=[];
  for(const s of [-1,1]){
    const g=node(body,s*18,77,0);
    g.rotation.z=s*.15; arms.push(g);
    loft(g,shirt,[[-26,0,0],[-25,6.8,7.5],[-22,8,8.8],[-15,8.4,8.8],[-11,7.9,8.2],[-6,8.8,8.5],[0,8,7.6],[4,5.3,6],[5.5,0,0]],14);
    const cuff=id===0?0xe8c39b:id===2?0x923332:id===5?0xf6e7c6:accent;
    loft(g,cuff,[[-29,0,0],[-28.5,6.4,7],[-23.8,7.6,8],[-23,6.5,6]],14);
    egg(g,skin,0,-31,.8,5.9,6.4,6.6,null,12);
    egg(g,skin,-s*3.3,-31.5,5.7,2.65,3.5,2.8,[.38,0,0]);
    const l=node(body,s*9.3,43,0);legs.push(l);
    const long=id===2||id===3||id===4;
    loft(l,long?pants:skin,[[-22,0,0],[-22,long?7.3:5.7,6.3],[-13,long?8.3:6.1,7],[-1,8,8],[3,7.8,7.6],[5,0,0]],12);
    const f=node(l,0,-18.7,0);feet.push(f);
    loft(f,long?pants:0xffe5be,[[-15,0,0],[-14,5.95,6.5],[-8,6,6.4],[-2,6.5,7],[.4,6,6],[.8,0,0]],12);
    if(!long){
      loft(f,0xfff1d5,[[-3,6.25,7],[-2,7,7.2],[.65,6.7,7],[.7,5.9,6]],12);
      loft(f,accent,[[-2.8,7,7.3],[-1.8,7.1,7.4]],12);
    }
    if(!separate)ankleBoot(f,shoes);
  }
  return {arms,legs,feet};
}
// For people across the street, batch the hair, hat, face and torso as
// one mesh. Keep the stride joints and the real garment colours. Skip
// buttons, laces and embroidery that are smaller than a few screen pixels.
function walkingLOD(root,body,arms,legs){
  root.updateMatrixWorld(true);
  const batches=[body,...arms,...legs],distant=[],near=[];
  const groups=batches.map(()=>[]),size=new T.Vector3();
  body.traverse(g=>{
    if(!g.userData.pieces)return;
    let parent=g;
    while(!batches.includes(parent))parent=parent.parent;
    const transform=parent.matrixWorld.clone().invert().multiply(g.matrixWorld);
    for(const geo of g.userData.pieces){
      geo.computeBoundingBox();geo.boundingBox.getSize(size);
      if(Math.max(size.x,size.y,size.z)<9.3||size.x+size.y+size.z<17)continue;
      groups[batches.indexOf(parent)].push(geo.clone().applyMatrix4(transform))
    }
  });
  root.traverse(pack);
  body.traverse(g=>{if(g.isMesh)near.push(g)});
  for(const [i,parts] of groups.entries()){
    if(!parts.length)continue;
    const mesh=new T.Mesh(mergeGeometries(parts),cloth);
    mesh.receiveShadow=true;mesh.visible=false;batches[i].add(mesh);distant.push(mesh)
  }
  let far=false;
  root.userData.detail=distance=>{
    const next=distance>(far?14:17);
    if(next===far)return;
    far=next;
    for(const m of near)m.visible=!far;
    for(const m of distant)m.visible=far
  }
}
export function person(index=0,hanbok=false,wardrobe=false,streetLOD=false) {
  const id=((index%6)+6)%6;
  const palette=styles[id].slice();
  if(index>=6){
    const [jacket,trim]=[[0xc3dfa3,0x966557],[0xa19ad6,0xf4cf69],[0xf1a172,0x4f6e5e],[0x6e899f,0xf2c277],[0x9c5561,0x4a2c35],[0x65988e,0x41527c]][index-6];
    palette[3]=jacket;palette[5]=trim;palette[4]=0x43334f
  }
  const [hair,mid,hi,shirt,pants,accent,shoes]=palette,skin=warm[id];
  const root=new T.Group(), body=node(root),neck=node(body,0,92,0),head=node(neck,0,-92,0);
  root.name=['봄','하나','도윤','수아','시우','윤슬'][id];
  body.scale.setScalar(.01);
  const blink=node(head,0,113,0),eyes=node(blink,0,-113,0);
  const lockAnchor=node(head,0,131,0),locks=node(lockAnchor,0,-131,0);
  makeFace(head,eyes,id,skin,hair);makeHair(head,locks,id,hair,mid,hi);if(!hanbok)hat(head,id,shirt,accent);
  const tail=node(body,-16,82,-15),swing=node(body,17,69,-33.8);
  clothing(body,tail,hanbok?5:id,hanbok?0xffc7ac:shirt,hanbok?0xc64b5b:pants,accent,skin);
  if(!id&&!hanbok)backpack(body,swing);
  const {arms,legs,feet}=limbs(body,hanbok?5:id,hanbok?0xffc7ac:shirt,hanbok?0xc64b5b:pants,shoes,skin,accent,wardrobe);
  if(streetLOD)walkingLOD(root,body,arms,legs);else root.traverse(pack);
  if(wardrobe){
    // Parent the grip to the torso after mesh batching. Follow the palm's
    // transformed centre as the body leans, without swinging the shaft.
    root.userData.grip=item=>{
      const arm=arms[1];arm.rotation.set(-1.197,0,.977);
      if(item.parent!==body)body.add(item);
      item.position.set(0,-31,.8).applyQuaternion(arm.quaternion).add(arm.position)
    };
    root.userData.kiteGrip=(item,height)=>{
      // The reel sits on the far side of the left palm so the line clears
      // the coat. The head follows the kite independently of the shoulders.
      const arm=arms[0];arm.rotation.set(-1.58-height*.35,0,-.978);
      neck.rotation.set(-.18-.17*height,.128,-.069);
      if(item.parent!==body)body.add(item);
      item.position.set(-2,-34,1).applyQuaternion(arm.quaternion).add(arm.position)
    };
    // Keep the familiar rabbit when no workshop charm is selected.
    // A hanbok carries its ornament at the waist instead of on the satchel.
    const original=swing.children[0];
    if(hanbok)swing.position.set(18,59,-18);
    const clip=node(swing);
    hoop(clip,0xffc560,0,-1,-1,2.38,.67,1,1,null,10);
    line(clip,0xffcb70,.54,[[0,0,0],[0,-4,-3],[0,-9,-5]],5,5);
    pack(clip);clip.visible=false;
    let companion;
    root.userData.clip=toy=>{
      if(original)original.visible=!toy;
      const old=companion;companion=toy;clip.visible=!!toy;
      if(toy){
        toy.rotation.y=Math.PI;toy.scale.setScalar(18.7);
        toy.position.set(1.5,-16.2,-6.1);clip.add(toy)
      }
      return old
    };
    let ribbon;
    root.userData.pin=style=>{
      if(ribbon){
        ribbon.removeFromParent();
        ribbon.children[0].geometry.dispose()
      }
      ribbon=style&&hairRibbon(head,hanbok,style)
    };
    let boots=[];
    root.userData.wear=pair=>{
      for(const mesh of boots){mesh.removeFromParent();mesh.geometry.dispose()}
      boots=feet.map(foot=>{const mesh=bootMesh(pair);foot.add(mesh);return mesh})
    }
  }
  const phase=id*1.47;
  // Keep an independent stride clock so changes of speed never reset the gait.
  let last=0,tick=0;
  root.userData.animate=(t,strength=0)=>{
    const k=T.MathUtils.clamp(strength,0,1),delta=Math.max(0,Math.min(.1,t-last));last=t;
    tick+=delta*(6.4+5.6*k);
    const a=t+phase,step=Math.sin(tick)*k,sway=Math.cos(tick)*k,breathe=Math.sin(a*2.6);
    const riding=root.userData.cycling;
    if(wardrobe)root.userData.planted=!riding&&k>.36?(Math.cos(tick)>0?1:-1):0;
    body.position.z=riding?-.125:0;
    body.position.y=riding?.47:.001+.001*breathe+.014*k-.038*step*step;
    body.rotation.z=riding?.007*Math.sin(root.userData.pedal||0):.009*Math.sin(a*1.83)+.036*step;
    body.rotation.y=riding?0:sway*.073;
    neck.rotation.y=.104*Math.sin(a*.93)*(1-k)-sway*.082;
    neck.rotation.x=.026*Math.sin(a*1.67)-.08*k;
    neck.rotation.z=.024*Math.sin(a*1.61)-.043*step;
    lockAnchor.rotation.x=.024*breathe+.089*sway;
    lockAnchor.rotation.z=.011*Math.sin(a*2.1)+.054*step;
    tail.rotation.z=-.47+.12*Math.sin(a*2.83)+.17*step;
    tail.rotation.x=.18+.58*k+.15*sway;
    tail.rotation.y=.29+.14*breathe;
    swing.rotation.z=.23+.11*Math.sin(a*3.46)+.38*step;
    swing.rotation.x=.14+.08*Math.sin(a*2.7)+.19*k;
    const cycle=(t+phase)%(3.54+.21*id);
    blink.scale.y=.048+.952*T.MathUtils.smoothstep(Math.abs(cycle-1.3),.019,.096);
    for(let j=0;j<2;j++) {
      const s=j?1:-1;
      arms[j].rotation.x=-.07+s*(.54*step+.036*Math.sin(a*2.35));
      arms[j].rotation.z=s*(.16+.032*breathe+.06*k);
      legs[j].rotation.z=feet[j].rotation.z=0;
      legs[j].rotation.x=-s*(id===0?.64:.43)*step-.057*k;
      if(riding){
        // Two-link inverse kinematics, targeting the opposite crank pins.
        const t=root.userData.pedal||0,down=.281-s*.083*Math.cos(t),forward=.078+s*.083*Math.sin(t);
        const knee=Math.acos(T.MathUtils.clamp((down*down+forward*forward-.187**2-.224**2)/(2*.187*.224),-1,1));
        legs[j].rotation.x=-Math.atan2(forward,down)-Math.atan2(.224*Math.sin(knee),.187+.224*Math.cos(knee));
        feet[j].rotation.x=knee;arms[j].rotation.x=-1.3;arms[j].rotation.z=s*.184;
        continue
      }
      feet[j].rotation.x=.48*Math.max(0,-s*sway)+.059*k;
    }
  };
  // Lift the knees clear of the saddle and turn the head toward the camera.
  root.userData.saddlePose=()=>{
    neck.rotation.y=-.42;
    for(let j=0;j<2;j++){
      const s=j?1:-1;
      legs[j].rotation.set(-.64,0,s*1.04);
      feet[j].rotation.set(.91,0,-s*.57);
      arms[j].rotation.set(-1.02,0,s*.205)
    }
  };
  // Apply these gestures after the stride so a hand can hold the
  // umbrella handle while the opposite arm still swings naturally.
  root.userData.greet=(t,rain,wave)=>{
    if(rain)arms[1].rotation.set(-1.131,0,.196);
    if(wave)arms[0].rotation.set(-.61,0,-2.18+.197*Math.sin(5.7*t))
  };
  // A fixed shutter pose leaves the independent stride clock untouched.
  root.userData.portraitPose=(frame,side)=>{
    body.position.set(0,0,0);body.rotation.set(0,0,frame===2?side*.069:0);
    blink.scale.y=1;
    neck.rotation.set(frame===3?-.064:0,frame===1?-.17*side:0,[0,-.129,.19,-.06][frame]*side);
    for(const [j,arm] of arms.entries()){
      const s=j?1:-1,raised=frame===3||frame===1&&s===side;
      arm.rotation.set(raised?-.405:frame===2?-.749:-.09,0,s*(raised?2.12:frame===2?-.32:.19));
      legs[j].rotation.x=feet[j].rotation.x=0
    }
  };
  root.userData.animate(0,0);
  return root;
}
