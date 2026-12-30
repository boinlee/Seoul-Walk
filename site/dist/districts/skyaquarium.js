import {diary} from '../journey.js';
import {inks,fishPrint} from './fishprint.js';
import * as T from 'three';
import {paintedModel,lakeSurface,rng,TAU} from './waterfront.js';
import {exhibits,ribs,tunnelPoint,tunnelAngle} from './transfer.js';
import {face,iron,brass,cream,strand} from './streets.js';

const {sin,cos,PI}=Math,aqua=0x70ffeb,peach=0xffc779,melon=0xff8788,navy=0x0e5263;
const dyes=[0xff542e,0xffbc2c,0xf26585,0x4fdacc];
// The tail is a pair of ruled surfaces. The displacement is zero at the
// root, strongest at the loose edge and phase-shifted between the lobes.
function veil(color,sign){
  const geo=new T.PlaneGeometry(1,1,16,12),pos=geo.attributes.position,uv=geo.attributes.uv;
  const rgb=[],tint=new T.Color(color),tip=new T.Color(0xfff0d2);
  for(let j=0;j<pos.count;j++){
    const u=uv.getX(j),v=uv.getY(j);
    pos.setXYZ(j,-1.185-u*(1.227+.676*v+.189*sin(PI*v)),sign*(.042+u*(.084+1.192*v)),.257*sin(u*PI)*sign);
    rgb.push(...tint.clone().lerp(tip,Math.min(1,u**4+.139*(1+cos(v*TAU*6)))).toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mat=new T.ShaderMaterial({
    uniforms:{t:{value:0}},vertexColors:true,side:T.DoubleSide,
    vertexShader:`uniform float t;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        p.z+=.58*uv.x*sin(t-uv.x*3.2+position.y*.44);
        p.y+=.139*uv.x*cos(t+uv.x*3.5);
        tint=color*(.881+.119*cos(uv.x*7.+t+uv.y*5.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(geo,mat)
}
function goldfish(color,crowned=false){
  const fish=paintedModel(p=>{
    const oval=(x,y,z,a,b,c,t,lit=false)=>p.add(new T.SphereGeometry(1,26,15).scale(a,b,c),t,x,y,z,lit);
    if(crowned){
      p.box(.548,1.018,0,.826,.141,.372,0xffb528,true);
      for(const d of [-1,0,1]){
        const x=.548+d*.368,y=d?1.35:1.542;
        p.tube([.548+d*.264,1.025,0],[x,y,0],.181,0xffc43a,true,.054);
        p.oval(x,y,0,.084,.084,.084,cream,true)
      }
    }
    oval(0,0,0,1.498,.894,.74,0xffefd8,true);
    oval(.79,.186,0,.741,.693,.66,color,true);
    oval(-.523,.144,0,.809,.724,.677,color,true);
    oval(-1.024,.023,0,.542,.405,.377,peach,true);
    p.oval(1.447,-.161,0,.139,.091,.232,0xee684a,true);
    p.oval(-.327,.863,0,.612,.27,.086,0xff9d44,true);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)for(let j=0;j<3;j++){
        const x=.294-i*.269-(j%2)*.087,y=.292-.232*j;
        const z=.737*Math.sqrt(1-(x/1.499)**2-(y/.893)**2);
        p.oval(x,y,z*s,.153,.121,.049,(i+j)%4===0?cream:color,true)
      }
      oval(1.013,.176,s*.605,.251,.257,.108,cream,true);
      oval(1.063,.17,s*.685,.173,.189,.076,0x311f39,true);
      p.oval(1.123,.231,s*.758,.058,.069,.023,0xffffff,true);
      p.oval(.997,-.115,s*.578,.187,.078,.067,0xffb1ac,true);
      p.add(new T.SphereGeometry(1,16,8).scale(.633,.222,.104).rotateZ(.48).rotateY(s*.416),peach,-.177,-.492,s*.682,true)
    }
  });
  const tails=[veil(color,-1),veil(color,1)];
  fish.add(...tails);
  fish.userData.swim=t=>{for(const m of tails)m.material.uniforms.t.value=t};
  return fish
}
function pond(k,e){
  const [x,z]=e.target,p=face(k,x,z,e.angle);
  const scene=new T.Group();scene.position.set(x,0,z);scene.rotation.y=e.angle;k.group.add(scene);
  const water=lakeSurface(k,x,z,12.48,12.48,true);water.position.y=.803;
  for(const [y,r,h,color] of [[.192,6.34,.384,navy],[.39,6.39,.096,brass],[.571,6.245,.26,navy]]){
    const m=new T.Mesh(new T.CylinderGeometry(r,r,h,64),new T.MeshLambertMaterial({color}));
    m.position.y=y;scene.add(m)
  }
  const rand=rng(811),moon=paintedModel(q=>{
    q.ring(0,.824,0,6.21,.214,navy,false,PI/2,86);
    q.ring(0,1.013,0,6.21,.035,aqua,true,PI/2,86);
    for(let i=0;i<3;i++)q.ring(0,5.877,-2.915,4.924+i*.176,i?.034:.109,i?peach:aqua,true,0,90);
    q.add(new T.SphereGeometry(1,46,24).scale(3.718,3.718,.313),0xffdd94,0,6.002,-3.034,true);
    for(let j=0;j<34;j++){
      const a=j*2.4;
      q.oval(5.261*cos(a),5.877+5.261*sin(a),-2.924,.127,.126,.121,j%2?aqua:cream,true)
    }
  });
  scene.add(moon);
  for(let n=0;n<21;n++){
    const a=n*TAU/21,r=5.067+sin(n*3.257)*.485,u=sin(a)*r,v=cos(a)*r;
    p.cyl(u,.841,v,.583,.04,0x24857c);
    if(n%3===1)continue;
    for(let j=0;j<8;j++){
      const b=j*PI/4;
      p.ball(u+.254*sin(b),1.002,v+.254*cos(b),.152,.232+.067*cos(j*PI),.144,n%2?0xff8ac1:cream,true)
    }
    p.ball(u,1.13,v,.183,.218,.183,peach,true);p.glow(u,1.204,v,2.392,0xff60ab)
  }
  for(let j=0;j<24;j++){
    const a=j*TAU/24;
    p.glow(5.2*sin(a),5.877+5.2*cos(a),-2.91,2.8,j%2?peach:aqua)
  }
  // Reflections and scattered petals fill the approach without adding a
  // collision volume outside the basin. The two fans flank the moon.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const u=side*(4.902+i*.324),v=-2.975+.637*i,h=5.1+2.42*sin(.581*i);
      p.rod([u*.931,0,v],[u,h,v],.048,brass);
      p.ball(u,h,v,.237,.241,.243,i%2?peach:aqua,true);
      p.glow(u,h,v,2.71,i%2?peach:aqua);
      for(let j=0;j<3;j++){
        const y=h-.55-j*1.169;
        p.rod([u,y+.369,v],[u,y-.382,v],.086,j%2?0x64fff5:0xf7a1c2,true)
      }
    }
    for(let j=0;j<5;j++){
      const a=side*(.747+j*.306);
      const u=6.994*sin(a),v=6.994*cos(a);
      for(let n=-4;n<=4;n++){
        const b=u+.163*n*cos(a),c=v-.163*n*sin(a);
        p.ball(b,.231,c,.39,.231,.34,n%2?0x166f68:0x2d9482);
        p.ball(b,.448,c+.097,.114,.118,.113,n%2?melon:peach,true)
      }
    }
  }
  p.sign('건대입구   ·   하늘 연못',0,.493,6.429,3.571,.526,'#0b4857','#e5ffdb',true);
  for(let j=0;j<120;j++){
    const a=rand(0,TAU),r=rand(7.22,11.627);
    p.box(sin(a)*r,.029,r*cos(a),.146,.016,.084,j%3?aqua:melon,a,0,0,true)
  }
  const school=dyes.map((tint,i)=>{
    const fish=goldfish(tint);fish.scale.setScalar([1.253,.844,.681,.547][i]);
    scene.add(fish);return fish
  });
  // The maker and the pool may be in different streamed blocks. The
  // journal is the single source of truth after recolouring or returning.
  let oldInk,guest;
  function syncGuest(){
    const ink=fishPrint(diary)?.ink;
    if(oldInk===ink)return;
    oldInk=ink;
    if(guest){
      guest.removeFromParent();
      guest.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
      guest=null
    }
    if(ink!==undefined){
      guest=goldfish(inks[ink][1],true);guest.scale.setScalar(.963);scene.add(guest)
    }
  }
  const bubbles=new T.InstancedMesh(new T.TorusGeometry(1,.054,4,16),new T.MeshBasicMaterial({color:0xa0fafa}),68);
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(.088,0),new T.MeshBasicMaterial({color:0xfff6bf}),24);
  const seeds=Array.from({length:68},()=>[rand(-6.87,6.87),rand(-2,3),rand(0,1),rand(.058,.245)]);
  const o=new T.Object3D();
  bubbles.frustumCulled=grains.frustumCulled=false;scene.add(bubbles,grains);
  k.tick(t=>{
    const dt=t-(k.showtime??-100);
    const feed=dt>0&&dt<11?Math.min(1,dt*.78,(11-dt)*.586):0;
    syncGuest();
    if(guest){
      const u=t*.551;
      guest.position.set(4.022*sin(u)*(1-feed),6.986+.387*cos(2*u)-feed*2.228,2.712+.488*cos(u)+feed*1.226);
      guest.rotation.set(0,(1-feed)*Math.atan2(.488*sin(u),4.022*cos(u))-.136*feed,.142*sin(3*u),'YXZ');
      guest.userData.swim(t*3.16)
    }
    const spread=guest?[3.355,3.197,3.969,3.508]:[2.486,2.073,3.43,2.151];
    const heights=guest?[6.784,3.129,2.33,7.583]:[5.343,3.421,2.43,7.383];
    for(const [i,fish] of school.entries()){
      const phase=t*(.439+.043*i)+i*1.777;
      const radius=4.506+.52*sin(i*3.64);
      let u=radius*sin(phase),v=1.851*cos(phase),h=[5.468,3.297,7.714,1.973][i]+.646*cos(phase*2.18);
      const side=i%2?1:-1;
      const baseline=Math.atan2(1.851*sin(phase),radius*cos(phase));
      const face=side>0?-2.933:-.219;
      const turn=Math.atan2(sin(face-baseline),cos(face-baseline));
      u+=feed*(side*(spread[i]+.377*sin(t*2))-u);
      h+=feed*(heights[i]+.451*sin(t*2+i)-h);
      fish.position.set(u,h,v+feed*(1.373-v));
      fish.rotation.set(.091*sin(phase),baseline+turn*feed,.142*cos(phase*3+i)+feed*.205*sin(t*2+i),'YXZ');
      fish.userData.swim(t*3.4+i)
    }
    for(const [i,[u,v,f,r]] of seeds.entries()){
      const phase=(t*(.087+.012*(i%6))+f)%1;
      o.position.set(u+.282*sin(t+i),.815+phase*9.31,v);
      o.scale.setScalar(r*sin(PI*phase));o.updateMatrix();bubbles.setMatrixAt(i,o.matrix);
      if(i<24){
        o.position.set(u*.149,1.18+6.987*(1-(f+t*.412)%1),1+v*.31);
        o.scale.setScalar(feed);o.updateMatrix();grains.setMatrixAt(i,o.matrix)
      }
    }
    bubbles.instanceMatrix.needsUpdate=grains.instanceMatrix.needsUpdate=true;grains.visible=feed>0
  });
  k.pool(x,z,0,22,22,0x45dfff)
}
function lanterns(k,p,i){
  for(const v of [-1.93,2.91]){
    p.cyl(0,2.37,v,.078,4.74,navy);
    p.cyl(0,.282,v,.173,.565,brass);
    p.cyl(0,2.271,v,.085,2.86,i%2?aqua:melon,.085,true);
    p.ball(0,4.818,v,.166,.187,.166,cream,true);
    p.glow(0,4.862,v,2.34,aqua)
  }
  for(let j=0;j<16;j++){
    const q=t=>[0,4.668+1.313*sin(PI*t/16),.49-2.42*cos(PI*t/16)];
    p.rod(q(j),q(j+1),.068,j%2?navy:aqua,true)
  }
  strand(k,p.point(0,4.78,-1.93),p.point(0,4.78,2.91),.296,18,[peach,aqua,cream],.079);
  const bell=paintedModel(q=>{
    for(let j=-1;j<=1;j++){
      const v=j*1.513,c=[0xff91d6,0x4beaff,0xb99eff,0xffbd6f][(i+j+1)%4],h=j?.141:-.23;
      q.oval(0,h,v,.514,.441,.514,c,true);
      q.ring(0,h-.136,v,.51,.045,cream,true,PI/2,21);
      for(let n=0;n<7;n++){
        const a=n*TAU/7,u=.39*sin(a),b=v+.39*cos(a);
        q.oval(u,h-.211,b,.143,.156,.149,cream,true);
        let point=[u,h-.194,b];
        for(let l=1;l<7;l++){
          const next=[u+.096*sin(l*1.327+n),h-.214-l*(.141+.032*sin(a*3)),b+.104*cos(l*1.19+n)];
          q.tube(point,next,.021,l%2?c:cream,true);point=next
        }
      }
      for(const s of [-1,1])q.oval(s*.47,h+.046,v+.164,.036,.053,.049,iron)
    }
  });
  const [x,y,z]=p.point(0,4.227,.49);bell.position.set(x,y,z);bell.rotation.y=tunnelAngle;
  k.group.add(bell);
  k.tick(t=>{bell.position.y=y+.105*sin(t*1.239+i);bell.rotation.z=.08*cos(t+i)});
  k.pool(x,z,tunnelAngle,10,8,i%2?0xf599ff:0x54f4fb)
}
export function skyAquarium(k,owns){
  const e=exhibits[2];
  if(owns(...e.target)){k.feature=e.key;pond(k,e)}
  for(const [i,u] of ribs.entries()){
    const [x,z]=tunnelPoint(u,0);if(owns(x,z))lanterns(k,face(k,x,z,tunnelAngle),i)
  }
}
