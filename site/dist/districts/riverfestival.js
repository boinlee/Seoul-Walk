// A temporary light festival on the modern walkway, and the separate
// stone road on the older crossing. All moving parts share the lot lifetime.
import * as T from 'three';
import {face,brass,cream,iron,planter,strand} from './streets.js';
import {reedLamp} from './reedlights.js';
import {railMaterial} from './riverart.js';
import {diary} from '../journey.js';
import {wingTints} from './jungnang.js';
const {sin,cos,atan2,ceil,PI}=Math;
const tea=0x205553,bronze=0x925a35,gold=0xffd583;
const paper=()=>wingTints[diary.windPaper]||wingTints[0];

// Folded paper vanes rotate around their own hubs, batched across a block.
// The pivot and phase belong to the instance, independent of refresh order.
function pinwheel(k,x,y,z,ry,r){
  if(!k.rotor){
    const points=[],colors=[];
    for(let j=0;j<4;j++){
      const a=j*PI/2,point=(u,v,w)=>[u*cos(a)-v*sin(a),v*cos(a)+u*sin(a),w];
      const base=point(.01,.01,0),tip=point(.79,.62,0),foot=point(.12,.68,0);
      const fold=point(.344,.437,.294),edge=point(.075,.34,.213);
      for(const [a,b,c,ink] of [[base,foot,tip,.68],[tip,fold,base,1],[fold,edge,base,.84],[foot,edge,fold,.95],[tip,foot,fold,.83]]){
        points.push(...a,...b,...c);
        for(let i=0;i<3;i++)colors.push(ink,j%2,0)
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('paper',new T.Float32BufferAttribute(colors,3));
    const uniforms={clock:{value:0},one:{value:new T.Color()},two:{value:new T.Color()}};
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader='attribute vec3 paper; uniform float clock; uniform vec3 one,two; varying vec3 tint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        float phase=mod(instanceMatrix[3].z+instanceMatrix[3].x,6.28);
        float a=clock*1.8+phase+sin(clock*1.17+phase)*.84;
        vec3 transformed=vec3(mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy,position.z);
        tint=mix(one,two,paper.y)*paper.x;
      `);
      shader.fragmentShader='varying vec3 tint;\n'+shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=tint;')
    };
    k.rotor={g,mat};
    k.tick(t=>{
      const [,a,b]=paper();
      uniforms.clock.value=t;uniforms.one.value.setHex(a);uniforms.two.value.setHex(b)
    })
  }
  k.shape(k.rotor.g,x,y,z,r,r,r,0xffffff,ry,0,0,k.rotor.mat);
  k.ball(x,y,z,.104,.104,.104,gold,true);
  k.glow(x,y,z,r*1.73,0xffbd80)
}

function windGate(k,p,a,no){
  for(const side of [-1,1]){
    p.cyl(0,1.97,side*1.206,.063,3.94,tea);
    p.cyl(0,.51,side*1.206,.122,1.02,bronze,.096);
    p.cyl(0,3.426,side*1.206,.114,.077,brass);
    p.rod([0,3.179,side*1.206],[0,3.86,side*.567],.045,tea);
    p.rod([0,2.11,side*1.206],[0,2.11,side*1.649],.036,bronze);
    p.rod([0,2.11,side*1.649],[0,2.93,side*1.649],.04,tea);
    pinwheel(k,...p.point(0,2.914,side*1.649),a+PI/2,.634);
    p.ball(0,3.971,side*1.206,.134,.134,.134,cream,true);
    p.glow(0,3.971,side*1.206,2.11,gold)
  }
  // A shallow vaulted metal rib with warm bulbs facing both directions.
  let last;
  for(let i=0;i<=16;i++){
    const q=[0,3.613+.747*sin(i*PI/16),1.21*cos(i*PI/16)];
    if(i)p.rod(last,q,.049,tea);
    if(i%2===1){
      p.ball(0,q[1]-.085,q[2],.047,.062,.048,cream,true);
      p.glow(.032,q[1]-.072,q[2],.672,gold)
    }
    last=q
  }
  if(no%3===1){
    p.box(0,3.781,0,.133,.55,1.52,bronze);
    for(const side of [-1,1])p.sign('성 동 교',side*.079,3.79,0,1.45,.478,'#174847','#ffdd9c',true,side*PI/2)
  }else pinwheel(k,...p.point(0,3.828,0),a+PI/2,.459);
  const [x,,z]=p.point(0,0,0);k.pool(x,z,a,6.2,2.76,gold)
}
function modern(k,s,owns,last){
  const a=atan2(-s.dz,s.dx),n=ceil(s.l/2.95),span=s.l/n;
  const mat=railMaterial(k);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const p=face(k,x,z,a),m=s.offset+s.l*t;
    p.box(0,-.057,0,span+.19,.067,2.225,0x556a74);
    // Leave the final dry bay open at both right-angle approaches.
    // The collision line already stops three metres before each landing.
    if(m<3||m>last.offset+last.l-3)continue;
    for(const side of [-1,1]){
      const v=side*1.05;
      p.box(0,.078,v,span+.052,.188,.129,tea,0,0,0,mat);
      p.box(0,.596,v,.074,1.062,.077,tea,0,0,0,mat);
      for(const y of [.36,.647,.94,1.079])p.box(0,y,v,span+.053,.039,.058,y>1?0xbf8546:tea,0,0,0,mat);
      p.box(0,.19,v-side*.04,span-.029,.038,.045,side>0?0x8effec:gold,0,0,0,true);
      p.box(0,1.11,v,.121,.131,.136,brass);
      if(i%2===0){
        p.ball(0,1.244,v,.082,.114,.082,cream,true);p.glow(0,1.236,v,1.42,gold)
      }
      if(i%3===1&&Math.abs(m-107.5)>4){
        p.cyl(0,1.472,v,.032,.809,bronze);
        pinwheel(k,...p.point(0,1.882,v),a+PI/2,.371)
      }
    }
  }
  for(let j=0;j<18;j++){
    const t=(7.8+j*14.16-s.offset)/s.l;
    if(t<0||t>=1)continue;
    const x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(owns(x,z))windGate(k,face(k,x,z,a),a,j)
  }
}

function granite(k,s,owns){
  const a=atan2(-s.dz,s.dx),n=ceil(s.l/2.72),span=s.l/n,mat=railMaterial(k);
  const stone=[0x928783,0xaaa19b,0xb9ab9a,0x998e86,0xa2968b];
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,a),m=s.offset+t*s.l,old=s.offset===0;
    for(let j=0;j<4;j++){
      const v=(j-1.5)*1.442;
      p.box(0,-.066+j*.0004,v,span-.028,.126,1.42,stone[(i*23+j*17)%5]);
      p.box(0,-.0005,v+.672,span-.124,.006,.049,0xbdb0a4);
      for(let h=0;h<5;h++)p.box(((j*9+h*7+i)%19-9)*.119,.001,v+(h*7+i*9)%13*.083-.53,.073+(h%3)*.103,.004,.034,stone[(i+h)%5],h)
    }
    for(const side of [-1,1]){
      const v=side*2.859;
      p.box(0,.035,v,span-.025,.11,.17,0x8b7771);
      if(Math.abs(m-100)>11&&Math.abs(m-32.62)>6.8){
        if(i%5===(side>0?4:2)){
          // The dry section has no railing to support the lamp.
          if(old){
            p.cyl(0,.51,v,.108,.94,tea,.077);
            for(const y of [.12,.91])p.cyl(0,y,v,.139,.096,brass)
          }
          reedLamp(p,v,i)
        }
        if(!old){
          const c=side>0?0x7eddd8:gold;
          p.box(0,.452,v-.046*side,span-.09,.021,.036,c,0,0,0,true);
          for(let j=-1;j<=1;j++)p.ball(j*.48,.684+.046*cos(i+j),v-.076*side,.051,.046,.051,j?cream:c,true)
        }
      }
      if(old)continue;
      p.box(0,.521,v,.152,.991,.146,0x666573,0,0,0,mat);
      for(const y of [.27,.48,.692,.96])p.box(0,y,v,span+.035,y<.93?.037:.092,.097,y>.93?0x956451:0x505966,0,0,0,mat);
      if(i%5===0&&Math.abs(m-100)>6){
        p.cyl(0,1.206,v,.112,.562,iron);
        p.cyl(0,1.559,v,.162,.336,cream,.134,true);
        p.cyl(0,1.776,v,.247,.127,iron,.072);p.glow(0,1.52,v,2.739,gold);
        k.pool(x,z,a,5,7)
      }
    }
  }
}

export function riverDeck(k,f,s,owns){
  if(f.riverWalk==='seongdong')modern(k,s,owns,f.lines.at(-1));
  else granite(k,s,owns)
}

// Park end first, then the bend toward Yeouinaru. Keep the hubs clear
// of the walking line and reuse the paper colour chosen in Seongsu.
const breezes=[
  [2972.8,6817.4,34.9,45.7,[11,24,38,51]],
  [3007.7,6863.1,26,24.1,[7,19]]
].flatMap(([x,z,dx,dz,offsets])=>{
  const a=atan2(dx,dz);
  return offsets.map(d=>[x+d*sin(a),z+d*cos(a),a])
});
export function windLane(x,z){
  if(x<2970||x>3035||z<6815||z>6893)return false;
  return breezes.some(([u,v,a])=>Math.abs((x-u)*cos(a)-(z-v)*sin(a))<3.82&&
    Math.abs((x-u)*sin(a)+(z-v)*cos(a))<8.1)
}
export function parkBreeze(k,owns,occupied){
  breezes.forEach(([x,z,a],i)=>{
    const arch=i===0||i===breezes.length-1,p=face(k,x,z,a);
    // Adjacent tiles reserve the same planting beds before placing carts.
    for(const side of [-1,1]){
      const [u,,v]=p.point(2.39*side,0,0);
      occupied.push([u,v])
    }
    if(!owns(x,z))return;
    const h=arch?4.22:4.45+(i%2)*.37;
    for(const side of [-1,1]){
      const u=2.39*side;
      p.cyl(u,h*.5,0,.067,h,tea);
      p.cyl(u,.48,0,.137,.96,bronze,.093);
      for(const y of [.9,1.13,h-.18])p.cyl(u,y,0,.094,.089,brass);
      p.ball(u,h+.088,0,.136,.152,.136,cream,true);p.glow(u,h+.1,0,1.42,gold);
      for(const d of [-1,1]){
        planter(p,u,d*.61,.38,(i+side)%2?0xff8976:0xffc859);
        p.rod([u,1.51,0],[u,1.87,d*.72],.026,tea);
        p.rod([u,1.87,d*.72],[u,2.37,d*.72],.028,tea);
        pinwheel(k,...p.point(u,2.37,d*.72),a+(d===1?0:PI),.574)
      }
      if(arch)p.rod([u,2.91,0],[u*.64,h-.24,0],.049,tea)
    }
    strand(k,p.point(-2.39,h-.21,0),p.point(2.39,h-.21,0),arch?.44:.69,11,[gold,cream,0xff918b,0x72dfda],.089);
    if(arch){
      p.box(0,h,0,4.83,.19,.165,tea);
      p.box(0,h+.128,0,3.95,.833,.18,brass);
      for(const side of [-1,1])p.sign(side===1?'여의도한강공원  ↑':'여의나루 대여소  ↑',0,h+.128,.1*side,3.87,.756,
        side===1?'#195154':'#754335','#fff0c5',true,side===1?0:PI)
    }else{
      for(let j=-1;j<=1;j++){
        const y=h-1.43+j*j*.28;
        p.rod([j*1.31,h-.57,0],[j*1.31,y,0],.013,brass);
        pinwheel(k,...p.point(j*1.31,y,0),a,.397)
      }
    }
    k.pool(x,z,a,7.4,8.6,i%2?0xffb252:0x6fdfde)
  })
}
