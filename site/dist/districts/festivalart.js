import * as T from 'three';
import {makeKit} from './kit.js';
import {filmLots,booth,carousel,cinema,orbit,showTime} from './filmwalk.js';
import {face,ink,cream,brass,strand,planter} from './streets.js';
import {poster} from './reel.js';
import {project} from './projection.js';

const red=0xb52746,gold=0xffbd56,lit=0xffecac,jade=0x195454,iris=0x49345e;
const {PI,cos,sin}=Math;
function bulbs(p,a,b,n,r=.078){
  for(let i=0;i<=n;i++){
    const v=b.map((q,j)=>a[j]+(q-a[j])*i/n);
    p.ball(...v,r,r,r,lit,true);
    if(i%3===0)p.glow(...v,r*13,0xffaf62)
  }
}
function reel(k,x,y,z,r,spin){
  const q=makeKit(new T.Group());
  k.group.add(q.group);q.group.position.set(x,y,z);
  for(const [d,size,tint] of [[0,1,ink],[.085,.95,gold],[.16,.89,0xd38343],[.21,.82,cream],[.28,.194,ink]])
    q.rod([0,0,d],[0,0,d+.086],r*size,tint);
  for(let i=0;i<6;i++){
    const a=i*PI/3,u=.536*r*sin(a),v=.536*r*cos(a);
    q.rod([u,v,.25],[u,v,.324],.188*r,ink)
  }
  q.finish();k.tick(t=>q.group.rotation.z=t*spin)
}
function projector(k,p,x,y,v,d){
  p.box(x,y,v,2.23*d,1.06*d,.77*d,ink);
  p.box(x,y,v+.393*d,2.03*d,.884*d,.071*d,brass);
  for(let i=-3;i<=3;i++)p.box(x+i*d*.191,y,v+.441*d,.091*d,.61*d,.031*d,ink);
  for(const s of [-1,1]){
    const [a,b,c]=p.point(x+s*.61*d,y+.86*d,v+.36*d);
    reel(k,a,b,c,.587*d,s*.74);
    p.rod([x+s*.2*d,y-.425*d,v],[x+s*.869*d,.18,v],.068*d,gold)
  }
  p.rod([x+1.1*d,y,v],[x+1.63*d,y,v],.24*d,gold);
  p.rod([x+1.61*d,y,v],[x+1.73*d,y,v],.334*d,lit,true);
  p.glow(x+1.74*d,y,v,d*2.78)
}
// Posts and pots sit inside the footprint or on the very edge of a bed.
// The red runners are flush with the square, so the centre stays walkable.
function forecourt(k,e){
  const p=face(k,...e.target,e.angle);
  const theatre=e===cinema,ride=e===carousel;
  const start=ride?5.26:e.depth-.031,len=ride?5.54:theatre?10.95:3.72,w=theatre?5.76:3.67;
  p.box(0,.023,start+len/2,w,.026,len,ride?0x32546a:0x92314a);
  for(const s of [-1,1]){
    for(const d of [.081,.197])p.box(s*(w/2-d),.041,start+len/2,.046,.01,len,gold,0,0,0,true);
    const u=s*(ride?4.85:theatre?8.12:3.93),v=ride?1.42:theatre?2.063:1.96;
    if(!ride)planter(p,u,v,.546);
    const edge=ride?8.09:theatre?12.29:7.294;
    const [x,z]=e.at(s*edge,2.42);
    k.tree(x,z,ride?1.39:1.13,s<0?0:1);
    for(let i=0;i<4;i++)planter(p,s*(edge-.76+.472*i),3.48,.431,i%2?red:cream);
    const top=ride?5.75:theatre?8.6:4.473;
    const hook=p.point(s*(ride?4.372:theatre?8.11:3.93),top,ride?2.96:v);
    strand(k,hook,p.point(s*edge,4.04,2.42),.925,9,[0xffbd7e,lit,0xff8888],.093);
    if(ride)continue;
    const h=theatre?8.67:4.54;
    p.rod([u,.14,v],[u,h,v],.061,brass);
    p.ball(u,h,v,.193,.216,.193,lit,true);p.glow(u,h,v,2.527)
  }
  for(let i=1;i<len-.1;i++){
    const v=start+i;
    p.box(0,.042,v,.138,.008,.138,gold,.786,0,0,true)
  }
  // One warm source per plaza, with a short falloff under the canopy.
  const light=new T.PointLight(0xffc480,0,ride?8:12,1.53);
  light.position.set(...p.point(0,ride?4.53:4.07,ride?0:3.862));k.group.add(light);
  k.tick((t,n)=>{
    light.intensity=.72+n*(ride?8.4:4.72);
    if(ride){
      const {u,v}=orbit(showTime(t,k.showtime));
      light.position.set(...p.point(u*1.21,4.21,v*1.21))
    }
  })
}
function marquee(k,e){
  const p=face(k,...e.target,e.angle);
  p.box(0,1.87,0,8.98,3.74,3.78,jade);
  p.box(0,1.68,1.912,8.52,2.791,.06,ink);
  for(let i=-2;i<=2;i++){
    const x=i*1.633;
    p.box(x,1.89,1.965,1.49,2.32,.075,0xffbc79,0,0,0,true);
    p.box(x,1.89,2.015,.065,2.32,.075,jade);
    p.box(x,2.56,2.015,1.5,.079,.08,jade);
    if(i){
      k.sign('filmlobby'+i,...p.point(x,1.77,2.066),1.15,1.603,e.angle,null,null,false,(g,w,h)=>poster(g,w,h,i+2-(i>0?1:0)))
    }else for(let j=-2;j<=2;j++){
      p.cyl(j*.284,1.21,2.159,.115,.424,j%2?ink:red);
      p.cyl(j*.284,1.27,2.159,.119,.159,gold)
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)p.cyl(s*(4.32-i*.099),1.73,2,.049,3.46,i===1?lit:brass,.049,true);
    p.box(s*3.74,4.02,1.44,1.47,1.48,.86,brass);
    p.sign(s<0?'현 상':'인 화',s*3.74,4.03,1.885,1.37,1.23,'#812c3e','#ffeba8',true)
  }
  p.box(0,.517,2.015,8.81,1.034,.568,jade);
  p.box(0,1.013,2.04,8.97,.096,.573,gold);
  for(let i=-19;i<=19;i++)p.box(i*.215,.484,2.303,.047,.772,.054,0x488274);
  for(let i=0;i<3;i++)p.box(0,3.19+i*.119,1.55,9.14-i*.12,.107,1.73,i===1?lit:ink,0,0,0,i===1);
  p.box(0,4.096,1.09,6.15,1.57,1.93,brass);
  p.sign('충 정 로   필 름 상 회',0,4.073,2.062,5.98,1.23,'#12403c','#fff0bd',true);
  bulbs(p,[-4.41,3.223,2.475],[4.41,3.223,2.475],26);
  for(const s of [-1,1])strand(k,p.point(s*4.34,5.15,1.113),p.point(0,6.927,.56),1.28,10,[gold,lit,0xff8685],.103);
  // The roof-top machine sits in its own coordinate frame.
  const prop=makeKit(new T.Group());k.group.add(prop.group);
  prop.group.position.set(...p.point(0,0,.01));prop.group.rotation.y=e.angle;
  projector(prop,face(prop,0,0),0,5.509,.6,1.55);
  prop.finish();k.tick((t,n)=>prop.update(t,n));
  const [x,z]=e.door;k.stalls.push({x,z,y:0,kind:36,title:e.name,festival:e});
  k.pool(x,z,e.angle,14,9,0xffc75d)
}
function horse(k,i){
  const q=makeKit(new T.Group());k.group.add(q.group);
  const coat=[0xfff2d5,0x9de2d5,0xffafbe,0xfde2ab,0xd7c1ff,0xffeaec][i];
  const mane=[0xd25453,0x286d83,0x953b6a,0x914335,0x7146a2,0x355b6e][i];
  q.ball(0,0,0,.766,.382,.306,coat);
  for(const s of [-1,1]){
    const x=.456*s;
    for(const d of [-1,1]){
      const z=d*.143,dx=d*.17+s*.118;
      const knee=[x+dx,-.399+s*.105,z],hoof=[x+dx-.129,-.735+.127*s,z];
      q.rod([x,0,z],knee,.1,coat);q.ball(...knee,.103,.11,.102,coat);
      q.rod(knee,hoof,.078,coat);q.cyl(...hoof,.108,.153,mane,.083)
    }
  }
  for(let j=0;j<6;j++){
    const x=-.61-.094*j,y=.154-j*j*.027;
    q.ball(x,y,0,.19,.195,.108,j%2?mane:gold)
  }
  q.rod([.395,.02,0],[.677,.63,0],.216,coat);
  for(let j=0;j<6;j++)q.ball(.26+j*.06,.246+.106*j,0,.16,.149,.234,mane);
  q.ball(.739,.695,0,.317,.263,.219,coat);
  q.ball(1.003,.564,0,.245,.155,.18,coat);
  for(const s of [-1,1]){
    q.cyl(.622,1.002,s*.12,.076,.26,coat,0);
    q.ball(.845,.745,.21*s,.056,.07,.027,ink);
    q.ball(.862,.773,.233*s,.018,.018,.012,cream,true);
    q.rod([.603,.876,.18*s],[1.02,.417,.153*s],.032,red);
    q.rod([1.05,.443,.151*s],[.12,.338,.285*s],.019,brass);
    q.ball(-.036,.114,.257*s,.338,.253,.082,mane);
    q.ball(0,.126,.331*s,.072,.078,.026,lit,true)
  }
  q.ball(-.023,.32,0,.363,.104,.307,0x783139);
  q.finish();return q.group
}
function merryGoRound(k,e){
  const [x,z]=e.target;
  k.feature=e.key;
  const ring=makeKit(new T.Group());k.group.add(ring.group);
  ring.group.position.set(x,0,z);
  for(const [h,r,d,c] of [[.157,5.27,.314,iris],[.341,5.142,.126,gold],[.446,5.04,.091,red],[.52,4.92,.062,0xd89057],[5.18,5.31,.176,gold],[5.42,5.34,.407,red],[5.753,5.39,.19,gold],[5.892,5.309,.132,lit]]){
    ring.cyl(0,h,0,r,d,c,r,c===lit)
  }
  ring.cyl(0,3,0,1.52,5,0x336579);
  const vertices=[],colors=[];
  for(let i=0;i<24;i++){
    const a=i*PI/12,b=a+PI/12,mid=(a+b)/2,c=i%2?cream:red;
    for(const v of [[5.36*sin(a),5.966,5.36*cos(a)],[5.36*sin(b),5.966,5.36*cos(b)],[0,8.267,0]]){
      vertices.push(...v);colors.push(...new T.Color(c).toArray())
    }
    const p=face(ring,0,0,mid);
    p.rod([0,5.96,5.352],[0,8.29,0],.039,gold);
    p.ball(0,5.942,5.344,.101,.125,.101,lit,true);
    p.box(0,5.414,5.261,1.314,.513,.125,i%2?iris:jade);
    p.box(0,5.436,5.347,.277,.277,.071,gold,0,0,.785,true);
    p.ball(0,5.024,5.083,.479,.243,.458,red);
    p.ball(0,4.875,5.185,.105,.139,.105,lit,true);
    for(const y of [.204,5.765])for(const u of [-.442,0,.442])p.ball(u,y,5.28,.076,.081,.076,lit,true);
    if(i%2)continue;
    p.glow(0,5.246,5.413,1.981);
    p.box(0,2.857,1.501,.783,3.969,.133,gold);
    p.box(0,2.857,1.58,.656,3.77,.112,i%4?0x7db9bd:0xa85e76);
    for(const s of [-1,1])p.cyl(s*.328,2.84,1.67,.041,3.91,lit,.041,true);
    p.ball(0,4.475,1.66,.24,.239,.24,lit,true);
    p.rod([0,4.98,1.39],[0,5.12,5.184],.071,brass);
    bulbs(p,[0,4.957,1.884],[0,5.07,4.907],7,.067);
    if(i%4===0)continue;
    p.cyl(0,2.85,3.55,.047,4.62,gold)
  }
  const roof=new T.BufferGeometry();
  roof.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  roof.setAttribute('color',new T.Float32BufferAttribute(colors,3));roof.computeVertexNormals();
  const canopy=new T.Mesh(roof,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  canopy.castShadow=true;ring.group.add(canopy);
  ring.cyl(0,8.697,0,.069,1.521,brass);
  ring.ball(0,8.298,0,.282,.316,.282,lit,true);
  ring.box(.637,9.037,0,1.243,.542,.05,red);
  ring.box(.61,9.037,.044,.268,.268,.046,gold,0,0,.786,true);
  // Star inlays and gilded radial seams turn with the floor.
  for(let j=0;j<24;j++){
    const p=face(ring,0,0,PI*j/12);
    p.box(0,.559,3.231,.024,.009,3.18,brass);
    for(const r of [2.08,4.645])p.box(0,.571,r,.16,.014,.16,lit,.785,0,0,true)
  }
  const rides=Array.from({length:6},(_,i)=>{
    const p=face(ring,0,0,i*PI/3);
    p.cyl(-.41,2.846,3.66,.052,4.623,gold);
    return horse(ring,i)
  });
  ring.finish();k.pool(x,z,0,21,21,0xffb853);
  k.tick((t,n)=>{
    const time=showTime(t,k.showtime);
    ring.group.rotation.y=e.angle+orbit(time).a;ring.update(time,n);
    rides.forEach((q,i)=>{
      const {u,v,a}=orbit(0,i);
      q.position.set(u,orbit(time,i).h,v);q.rotation.y=a
    })
  })
}
function theatre(k,e){
  const p=face(k,...e.target,e.angle);
  k.feature=e.key;
  p.box(0,4.84,-.56,18.265,9.28,1.34,ink);
  p.box(0,.358,.163,19,.716,4.84,0x713249);
  for(let i=0;i<3;i++)p.box(0,.72+i*.18,.47,18.886-i*.54,.189,3.989-i*.36,i%2?gold:ink);
  p.box(0,5.03,.13,13.451,7.74,.198,brass);
  p.box(0,5.03,.246,13.161,7.54,.105,ink);
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const u=s*(6.851+j*.235);
      p.cyl(u,5.276,.351+(j%2)*.126,.209,8.139,j%2?0xb12447:0x812344);
      p.cyl(u,4.096,.418,.214,.263,gold)
    }
    for(let j=0;j<3;j++){
      p.box(s*(8.76+j*.245),5.46-j*.646,.061,.245,10.5-j*1.3,1.52,j%2?ink:gold);
      p.box(s*(8.76+j*.245),5.46-j*.646,.837,.066,10.34-j*1.3,.051,lit,0,0,0,true)
    }
    bulbs(p,[s*6.647,1.341,.432],[s*6.647,8.697,.432],22);
    p.sign(s===1?'영\n화\n제':'골\n목',s*7.647,6.723,.863,1.19,3.481,'#6f243f','#ffecac',true);
    for(let j=0;j<5;j++){
      p.box(s*(5.51+j*.668),9.46-j*.119,.25,.676,1.107-j*.045,1.58,j%2?jade:ink);
      p.box(s*(5.51+j*.668),9.61-j*.119,1.066,.687,.104,.096,gold,0,0,0,true)
    }
    for(let j=0;j<3;j++){
      const u=s*(4.98+j*1.513);
      p.cyl(u,1.529,1.776,.26,.529,ink);
      p.cyl(u,1.816,1.776,.206,.096,lit,.216,true);p.glow(u,1.935,1.776,2.431)
    }
  }
  p.box(0,9.78,.31,10.681,1.787,1.94,brass);
  p.sign('✦   별 빛 극 장   ✦',0,9.79,1.301,10.21,1.436,'#1f454e','#ffeb9e',true);
  for(const y of [8.946,10.579])bulbs(p,[-5.241,y,1.347],[5.241,y,1.347],30);
  for(const s of [-1,1]){
    p.rod([s*3,10.671,0],[0,11.917,0],.091,gold);
    strand(k,p.point(s*8.807,10.652,1.162),p.point(s*4.95,10.52,1.527),.891,8,[lit,gold,0xff99a2],.093)
  }
  p.ball(0,11.954,0,.36,.362,.365,lit,true);p.glow(0,11.985,0,3.7);
  const cv=document.createElement('canvas');cv.width=960;cv.height=540;
  const g=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const screen=new T.Mesh(new T.PlaneGeometry(12.8,7.2),new T.MeshBasicMaterial({map}));
  screen.position.set(...p.point(0,5.03,.354));screen.rotation.y=e.angle;k.group.add(screen);
  k.pool(...e.at(0,3),e.angle,27,14,0xff9746);
  let prev,last,paused;
  k.tick(t=>{
    const show=k.showtime,time=showTime(t,show),step=Math.floor(time*(show?15:7));
    if(prev===step&&last===show&&paused===show?.paused)return;
    paused=show?.paused;
    prev=step;last=show;project(g,time,show);map.needsUpdate=true
  })
}
function posters(k,e){
  const p=face(k,...e.target,e.angle);
  p.box(0,.207,0,19.21,.414,2.53,ink);
  for(const s of [-1,1]){
    p.cyl(9.16*s,3.22,0,.123,6.44,brass);p.ball(9.16*s,6.48,0,.24,.24,.24,lit,true);
    p.glow(9.16*s,6.48,.128,2.169);
    p.box(8.527*s,2.875,0,1.057,4.925,.16,0x792443);
    p.sign(s===1?'포\n스\n터\n전':'전\n차\n극\n장',s*8.527,2.875,.106,.916,4.74,'#913346','#ffe29d',true)
  }
  for(let i=0;i<4;i++){
    const u=(i-1.5)*3.943;
    p.box(u,2.992,0,3.779,5.212,.36,brass);
    k.sign('filmlobby'+i,...p.point(u,2.992,.193),3.61,5.036,e.angle,null,null,false,(g,w,h)=>poster(g,w,h,i));
    p.box(u,5.744,0,3.991,.247,.975,jade);
    bulbs(p,[u-1.814,5.73,.544],[u+1.814,5.73,.544],9);
    for(const d of [-1,1])planter(p,u+1.433*d,.812,.359,0xff727f,.415)
  }
  p.box(0,6.508,-.043,7.182,1.258,.483,brass);
  p.sign('서대문   ✦   전차의 밤',0,6.496,.217,6.97,1.101,'#204452','#ffefc0',true);
  for(const d of [-1,1])strand(k,p.point(d*9.164,6.37,0),p.point(d*3.577,6.902,.071),.638,12,[lit,0xffa378],.069);
  k.pool(...e.at(0,1),e.angle,26,10)
}
function popcorn(k,e){
  const p=face(k,...e.target,e.angle);
  p.box(0,1.068,0,7.21,1.331,3.721,red);
  p.box(0,1.757,0,7.44,.178,3.906,gold);
  for(let i=-6;i<=6;i++)p.box(i*.538,1.125,1.88,.247,1.05,.05,cream);
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const u=s*2.763;
      p.rod([u,.687,d*1.791],[u,.687,d*2.039],.663,ink);
      p.rod([u,.687,d*2.046],[u,.687,d*2.076],.442,brass);
      p.cyl(s*3.386,3.16,d*1.62,.127,2.98,jade)
    }
    p.ball(3.47*s,3.446,1.666,.314,.471,.34,lit,true);p.glow(3.47*s,3.446,1.711,3.521)
  }
  for(let i=-5;i<=5;i++){
    const u=i*.724,c=i%2?red:cream;
    p.box(u,4.779,0,.724,.244,4.319,c);p.ball(u,4.574,1.926,.361,.339,.239,c)
  }
  for(let i=-3;i<=3;i++){
    const u=i*.79;
    p.cyl(u,2.275,1.216,.249,.899,i%2?red:jade,.344);
    p.cyl(u,2.47,1.216,.337,.154,cream);
    for(let j=0;j<19;j++){
      const r=.062*Math.sqrt(j);
      k.bud(...p.point(u+r*sin(j*2.4),2.976-r+.065*cos(j),1.216+r*cos(j*2.4)),.137,.136,.144,j%2?lit:cream,true)
    }
  }
  p.box(0,5.586,0,5.474,1.628,.619,ink);
  p.sign('송 월 길   팝 콘',0,5.61,.321,5.229,1.437,'#a2343e','#ffedb2',true);
  bulbs(p,[-3.832,4.86,2.16],[3.832,4.86,2.16],21);
  k.pool(...e.at(0,2),e.angle,13,11)
}
export function festivalArt(k,owns){
  if(owns(...filmLots[3].target))posters(k,filmLots[3]);
  if(owns(...filmLots[4].target))popcorn(k,filmLots[4]);
  for(const [e,draw] of [[booth,marquee],[carousel,merryGoRound],[cinema,theatre]])if(owns(...e.target)){draw(k,e);forecourt(k,e)}
}
