import * as T from 'three';
import {paintedModel,lakeSurface,bench,skyline,rng,TAU} from './waterfront.js';

const gold=0xffce71,linen=0xffedc7,berry=0xbd445a,steel=0x444b69;
const {cos,sin,PI}=Math;

function observationWheel(k){
  const x=-13,z=-3,h=7.7,r=6.25,n=12,period=24;
  const pigment=[0xff5958,0x3ab6ad,0xf6a23e,0x9580c7,0xf37e9c,0x4485b2];
  for(const s of [-1,1]){
    k.rod([x,h,z+1.015*s],[x-3.55,.28,z+1.66*s],.196,0x606580);
    k.rod([x,h,z+1.015*s],[x+3.55,.28,z+1.66*s],.196,0x606580);
    k.rod([x-2.03,3.59,z+1.35*s],[x+2.03,3.59,z+1.35*s],.128,0xf7b773);
    k.box(x,.252,z+1.66*s,8.51,.491,1.105,steel);
    for(const q of [-1,1])k.box(x+q*3.51,.491,z+1.66*s,.93,.825,.906,0xdbc8bd);
    k.rod([x,h,z+1.055*s],[x,h,z+1.3*s],.721,berry);
    k.rod([x,h,z+1.28*s],[x,h,z+1.4*s],.476,gold,true);
  }
  k.rod([x,h,z-1.32],[x,h,z+1.32],.298,steel);
  k.wall(x,z,14.622,4.94,3.14);
  const rim=paintedModel(({ring,tube,oval})=>{
    function polar(a,r,z){return [sin(a)*r,-cos(a)*r,z]}
    for(const s of [-1,1]){
      ring(0,0,s*.46,r,.089,0xd77955,false,0,72);
      ring(0,0,s*.46,r-.68,.061,linen,false,0,72);
      ring(0,0,s*.46,r-2.08,.031,0xffcf8d,false,0,60);
      for(let i=0;i<n;i++){
        let a=i*TAU/n,b=(i+.5)*TAU/n,c=(i+1)*TAU/n;
        const p=polar(a,r,s*.46),q=polar(b,r-.68,s*.46);
        tube([0,0,s*.39],p,.036,0xffdbb6);
        tube(p,q,.043,0xe47d5f);
        tube(q,polar(c,r,s*.46),.043,0xe47d5f);
        tube([0,0,s*.39],q,.017,0xf8ca88);
        if(s===1){
          tube(p,polar(a,r,-.46),.059,steel);
          for(let j=0;j<5;j++)oval(...polar((i+j/5)*TAU/n,r,.559),.095,.095,.079,j===0?0xfff6d9:gold,true);
        }
      }
    }
    for(let j=0;j<n;j++){
      const a=j*TAU/n;
      tube(polar(a,.75,.585),polar(a,2.13,.585),.159,pigment[j%pigment.length],true,.026);
    }
    ring(0,0,.662,1.36,.052,0xffcf6d,true);
  });
  rim.position.set(x,h,z);k.group.add(rim);
  const cabins=[];
  for(let j=0;j<n;j++){
    const c=pigment[j%pigment.length];
    const cabin=paintedModel(({box,oval,tube})=>{
      tube([0,0,0],[0,-.3,0],.05,steel);
      box(0,-.964,0,1.079,.892,.943,0x294355);
      oval(0,-1.31,0,.671,.264,.611,c);
      oval(0,-.518,0,.681,.178,.592,c);
      for(let s of [-1,1]){
        for(let i of [-1,1]){
          box(.261*i,-.865,s*.477,.435,.461,.021,0xffdf92,true);
          box(.542*s,-.865,i*.226,.02,.461,.369,0xffe8ab,true);
        }
        box(0,-1.185,s*.492,1.06,.129,.042,c);
        box(0,-1.11,s*.492,1.033,.049,.047,linen,true);
      }
    });cabins.push(cabin);k.group.add(cabin)
  }
  const spin=t=>t*TAU/period;
  k.group.userData.cabinPeriod=period;
  k.group.userData.cabinPose=(t,boardedAt=0)=>{
    const a=spin(t)-Math.round(boardedAt*n/period)*TAU/n;
    return [x+sin(a)*r,h-cos(a)*r-.64,z-1.91];
  };
  k.tick(t=>{
    const a=spin(t);rim.rotation.z=a;
    cabins.forEach((c,j)=>{
      const phi=a+j*TAU/n;
      c.position.set(x+sin(phi)*r,h-cos(phi)*r,z);
      c.rotation.z=.017*sin(t*1.1+phi);
    })
  });
  // The loading deck and its illuminated arch face the promenade.
  k.box(x,.146,-.38,7.4,.256,1.516,0x873f48);
  k.box(x,.07,.511,5.3,.117,.372,0xb77a5e);
  for(const s of [-1,1]){
    k.cyl(x+s*1.97,1.57,.336,.099,3.15,berry);
    k.ball(x+s*1.97,3.225,.336,.169,.189,.165,gold,true);
    k.glow(x+s*1.97,3.219,.442,1.63);
  }
  k.sign('달빛 대관람차',x,2.861,.441,4.304,.76,0,'#963749','#ffebaa',true);
  k.wall(x,-.16,6.97,1.42,1.15)
}

function carousel(k){
  const x=13,z=.42;
  k.cyl(x,.204,z,3.495,.39,0xaa3945,3.51);
  k.cyl(x,.421,z,3.415,.115,0xffc483,3.4);
  k.cyl(x,1.97,z,.765,3.097,0x985f53,.735);
  k.cyl(x,3.25,z,3.669,.362,0xb3414a,3.645);
  k.cyl(x,3.05,z,3.664,.075,0xffdf8e,3.642,true);
  k.wall(x,z,6.985,6.988,3.765);
  const roof=paintedModel(({add})=>{for(let i=0;i<18;i++){
    const a=i*TAU/18;
    const wedge=new T.CylinderGeometry(.139,3.893,1.868,4,1,true,a,TAU/18+.001);
    add(wedge,i%2?0xd43e56:0xffe0b2,x,4.37,z);
    k.ball(x+3.605*cos(a),3.29,z+3.605*sin(a),.118,.123,.122,gold,true);
  }});
  roof.children[0].material.side=T.DoubleSide;k.group.add(roof);
  k.cyl(x,5.72,z,.052,1.12,0x884442);
  k.ball(x,5.28,z,.222,.231,.218,gold);
  k.box(x+.539,6.072,z,1.02,.428,.044,0xe25058);
  const merry=new T.Group();k.group.add(merry);merry.position.set(x,0,z);
  const horses=[];
  for(let i=0;i<7;i++){
    const a=i*TAU/7,col=[berry,0x458789,0xe99547][i%3],coat=i%2?0xffe3a2:0xfdf0d9;
    const horse=paintedModel(({oval,tube})=>{
      tube([0,-1.703,0],[0,1.662,0],.034,gold);
      oval(0,0,0,.624,.299,.218,coat);
      oval(0,.211,0,.333,.134,.239,col);
      tube([.351,.031,0],[.631,.522,0],.195,coat,false,.121);
      oval(.71,.523,0,.271,.167,.148,coat);
      for(let s of [-1,1]){
        oval(.73,.579,s*.134,.035,.04,.023,0x362e33);
        tube([.556,.617,s*.073],[.529,.833,s*.079],.065,coat,false,.01);
        for(const f of [-1,1]){
          tube([.291*f,-.127,.108*s],[.517*f,-.53+.096*s,.136*s],.073,coat);
          oval(.517*f,-.53+.096*s,.136*s,.087,.073,.073,0x664142)
        }
      }
      tube([-.441,.14,0],[-.84,-.159,0],.122,0x98554b,false,.066);
    });
    horse.position.set(2.46*cos(a),1.485,2.46*sin(a));horse.rotation.y=-a-PI/2;
    merry.add(horse);horses.push(horse);
  }
  k.tick(t=>{merry.rotation.y=-t*.31;horses.forEach((m,i)=>m.position.y=1.542+.139*sin(t*1.937+i))});
  k.sign('회전목마',x,3.343,z+3.704,2.34,.643,0,'#b23d4b','#ffe6a4',true)
}

function glassSpire(k){
  // Two pale fins split the tapered crown. The window bands are procedural,
  // so the entire facade and the animated reflections fit in one draw call.
  const x=5.85,z=-23.41,y=19.84,n=48,levels=30,verts=[],uv=[],tris=[];
  function point(a,h){
    const w=2.97*Math.pow(1-.851*h,.674),b=.71+.24*h;
    const mod=q=>Math.sign(q)*Math.pow(Math.abs(q),b);
    return [w*mod(cos(a)),h*y,w*.865*mod(sin(a))]
  }
  for(let j=0;j<=levels;j++)for(let i=0;i<=n;i++){
    verts.push(...point(i*TAU/n,j/levels));
    uv.push(i/n,j/levels);
    if(i&&j){
      const b=j*(n+1)+i,a=b-n-1;
      tris.push(a-1,b-1,b,a-1,b,a);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tris);
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{night:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float night;
    void main(){
      vec2 q=vec2(v.x*76.,v.y*57.);
      float s=pow(abs(cos(v.x*12.5664+.71)),4.);
      float sky=.5+.5*sin(v.x*39.+v.y*3.9);
      vec3 c=mix(vec3(.084,.126,.226),vec3(.235,.502,.648),.52+sky*.42);
      c=mix(c,vec3(.945,.612,.465),s*.7*(1.-v.y*.59));
      c=mix(c,vec3(.839,.863,.889),.51*s+.084);
      c*=1.-.69*night;
      float random=fract(sin(dot(floor(q),vec2(72.27,61.2)))*451.59);
      float bars=step(fract(q.y),.19)+step(fract(q.x),.138);
      c=mix(c,vec3(.992,.557,.235),step(.696,random)*(.33+.5*night));
      c=mix(c,vec3(.31,.292,.353)*(.65-.39*night),min(1.,bars)*.72);
      c+=vec3(.128,.12,.11)*step(.858,fract(v.x*12.));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const tower=new T.Mesh(g,mat);tower.position.set(x,0,z);k.group.add(tower);
  k.tick((t,night)=>mat.uniforms.night.value=night);
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    const at=h=>{let [u,v,w]=point(a,h);return [x+u*1.009,v,z+w*1.009]};
    for(let i=0;i<9;i++)k.rod(at(i/9),at((i+1)/9),.042,j%3?0xb9c9cc:0xece4d9);
  }
  for(let s of [-1,1]){
    const u=x+s*.654;
    k.rod([u,19.34,z],[x+s*.476,21.468,z],.18,0xb0c9d1);
    k.rod([u,19.26,z+.117],[x+s*.476,21.43,z+.136],.061,0xffebcc,true);
    k.ball(x+s*.476,21.496,z,.079,.084,.074,0xff6d4a,true)
  }
  k.wall(x,z,6.21,5.676,21.5)
}

function concession(k,x,z,i,back=true){
  const c=[0xb9434e,0x38787f,0xe98e46,0x6d5694][i%4],s=back?-1:1,angle=back?PI:0;
  k.box(x,1.254,z,3.132,2.357,1.973,c);
  k.box(x,1.659,z+s*.997,2.72,1.131,.087,0x5b3644);
  k.box(x,1.067,z+s*1.129,3.02,.142,.516,0xdc9157);
  k.box(x,.246,z+s*.036,3.224,.351,1.98,0xf0cd97);
  for(let j=0;j<9;j++){
    const u=x+(j-4)*.362;
    k.box(u,2.502,z+s*.13,.362,.122,2.791,j%2===0?c:linen,0,s*.103);
    k.box(u,2.268,z+s*1.515,.361,.218,.084,j%2===0?c:linen);
    k.ball(u,2.136,z+s*1.552,.052,.059,.059,0xffe7aa,true);
    if(j>0&&j<8){
      const col=[0xe57355,0xfbe37f,0xe5a7b3,0x70c1ac][j%4];
      k.cyl(u,1.271,z+s*1.166,.092,.246,0xf0b064,.128);
      k.ball(u,1.433,z+s*1.166,.133,.121,.134,col)
    }
  }
  k.sign(['호수 아이스크림','달빛 매표소','솜사탕','레몬 소다'][i%4],x,2.924,z+s*.458,3.061,.746,angle,'#40364d','#ffedb1',true);
  k.wall(x,z,3.16,2.355,2.799);
}

function plaza(k,r){
  for(let s of [-1,1]){
    for(let j=0;j<3;j++){
      concession(k,s*(6.991+7.527*j),22.526,j+(s>0?1:0));
      k.lamp(s*(9.475+7.514*j),21.586)
    }
    for(let j=0;j<3;j++){
      const z=-6.464+j*7.612;
      const x=s*21.458;k.lamp(x+s*2.41,z);
      concession(k,x,z,j+(s>0?1:0),false)
    }
    for(let j=0;j<8;j++){
      const x=s*(2.183+j*.322),z=1.21+.331*cos(j*.443);
      k.ball(x,.187,z,.457,.306,.421,j%3===0?0x647441:0x6a8b4c);
      k.ball(x+.018,.446,z,.083,.071,.077,j%2===0?0xffc34e:0xf77a84);
    }
    for(let j=0;j<44;j++){
      const x=s*r(2.202,7.264),z=r(1.705,11.23);
      k.box(x,.015,z,.078,.008,.105,j%2?0xf79e3c:0xffcb5b,r(-PI,PI));
    }
    // An arc of fairground bulbs gives riders a view over the promenade.
    for(let j=0;j<15;j++){
      const u=i=>s*(4.41+i*1.371),h=i=>4.009-.893*sin(i*PI/5);
      k.rod([u(j),h(j),18.29],[u(j+1),h(j+1),18.29],.022,steel);
      k.ball(u(j),h(j)-.099,18.29,.105,.109,.106,j%3===1?0xffaa77:0xffe8b2,true);
      if(j%5===0){
        k.cyl(u(j),2.002,18.29,.069,4.107,steel);
        k.wall(u(j),18.29,.153,.153,3.67)
      }
    }
  }
  for(let i=0;i<42;i++){
    const a=i*TAU/42,b=(i+1)*TAU/42;
    for(let radius of [4.096,4.368]){
      const x=13+radius*cos(a),z=.42+radius*sin(a);
      k.rod([x,.016,z],[13+radius*cos(b),.016,.42+radius*sin(b)],.029,0xc78964);
    }
  }
}

export function build(k){
  const r=rng(19);
  lakeSurface(k,3.24,-10.52,22.8,17.3,true);
  const n=60,x=3.24,z=-10.52,rx=11.4,rz=8.65;
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n;
    const at=(a,h)=>[x+rx*cos(a),h,z+rz*sin(a)];
    k.rod(at(a,.069),at(b,.069),.142,0xc79f82);
    if(i%2===0){
      const [u,,v]=at(a,0);
      k.cyl(u,.378,v,.048,.641,steel);
      k.cyl(u,.693,v,.082,.132,0xffe6b8,.082,true);
      if(i%6===0)k.glow(u,.715,v,1.394)
    }
    k.rod(at(a,.55),at(b,.55),.027,0x7c5c57)
  }
  for(let i=0;i<20;i++){
    const t=(i+.5)/10-1;
    k.wall(x,z+rz*t,2*rx*Math.sqrt(1-t*t),rz*.101,.88)
  }
  observationWheel(k);carousel(k);glassSpire(k);plaza(k,rng(485));
  const buildings=[];
  for(let i=0;i<18;i++){
    const u=-27+i*3.173;
    if(Math.abs(u-5.85)<4.35||Math.abs(u)<3.7)continue;
    buildings.push([u,-25.65,r(2.4,3.371),r(4.2,8.26),1.824]);
    k.wall(u,-25.65,3.03,1.86,7);
  }
  skyline(k,buildings,73);
  for(let s of [-1,1]){
    for(let i=0;i<6;i++){
      k.tree(s*(24.3+r(-1.62,1.71)),-21.15+i*5.94,r(.835,1.167),i%3?0:1);
      if(i%2===0)k.lamp(s*19.77,-19+i*6.91)
    }
    for(let i=0;i<5;i++){
      const u=s*(4.46+i*5.61);k.tree(u,19.48,r(.837,1.038),i%3);
      if(i>0)bench(k,u,18.18,PI)
    }
    k.lamp(s*6.57,5.01);k.lamp(s*9.53,12.173);
    k.tree(s*8.02,9.864,1.017,s===1?0:1);
    for(let i=0;i<4;i++)k.tree((s===1?17.09:-10.05)+r(-.85,.85),-9.6-i*3.51,r(.742,.965),i%3);
  }
  for(let i=0;i<6;i++)k.tree(-17.24+i*3.55,-21.455,r(.701,.89),i%2);
  k.box(-5.523,.902,1.335,.145,1.861,.153,0x4f4642);
  k.sign('석촌호수',-5.523,1.916,1.385,2.317,.684,0,'#294d59','#fce4b4');
  k.wall(-5.523,1.335,.29,.26,2.13);
  bench(k,5.175,.106,PI);bench(k,-1.564,.231,PI);
  // A swan boat crossing its own narrow wake.
  const swan=paintedModel(({oval,tube})=>{
    oval(0,.311,0,.997,.386,.552,0xffeee4);
    oval(-.223,.576,0,.602,.104,.356,0x6d596a);
    tube([.477,.422,0],[.657,1.157,0],.182,0xffeee4,false,.128);
    oval(.812,1.154,0,.263,.189,.18,0xfffaf1);
    oval(1.067,1.096,0,.169,.091,.139,0xe99744);
    for(let s of [-1,1]){
      oval(.875,1.19,.168*s,.035,.041,.039,0x362b40);
      oval(-.407,.429,s*.416,.639,.215,.142,0xf6dbc9)
    }
  });
  k.group.add(swan);
  k.tick(t=>{swan.position.set(1.879+4.53*sin(t*.097),.068+.029*cos(t*1.18),-6.48+1.072*cos(t*.097));swan.rotation.y=Math.atan2(.24*sin(t*.097),cos(t*.097))});
}
