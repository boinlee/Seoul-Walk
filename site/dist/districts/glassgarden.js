// A stained-glass butterfly on the forest trail. The lead seams and coloured
// panes share the same curved edges. Both sides catch the lantern light.
import * as T from 'three';
import {face,iron,cream,wood,brass} from './streets.js';
import {paintedModel} from './waterfront.js';
import {lineDistance,obstructed} from './geography.js';
import {border,fireflies} from './seoulforest.js';
import {alongGrove,butterfly,glassAngle} from './grovepath.js';

const {sin,cos,PI}=Math;
function wing(){
  const model=paintedModel(q=>{
    const edge=0x643350;
    const lobes=[
      [[[.05,.23],[.55,1.22],[1.63,2.11],[2.94,2.38],[3.31,2.05],[3.13,1.42],[2.73,.74],[2.32,.35],[1.64,.06],[.18,-.09]],
       [0x8e3d98,0xf47298,0xffcd78,0xffefd2]],
      [[[.16,-.09],[1.51,.038],[2.32,.28],[2.62,-.29],[2.32,-.76],[1.97,-.98],[1.49,-1.57],[.81,-1.44],[.32,-.84]],
       [0x375299,0x319bab,0x71ecc7,0xffed9e]]
    ];
    for(const [rim,colors] of lobes){
      const knot=[.16,-.064,.032],outer=rim.map(([x,y])=>[x,y,.06*x*x]);
      const pane=(v,t)=>v.map((n,j)=>knot[j]+(n-knot[j])*t);
      for(let i=0;i<outer.length-1;i++){
        const a=outer[i],b=outer[i+1];
        const strip=(u,v,c)=>{
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.Float32BufferAttribute([...pane(a,u),...pane(a,v),...pane(b,v),...pane(a,u),...pane(b,v),...pane(b,u)],3));
          g.computeVertexNormals();q.add(g,c,0,0,0,true)
        };
        strip(.02,.46,colors[0]);strip(.46,.85,colors[i%3===0?2:1]);strip(.85,1,colors[0]);
        q.tube(a,b,.047,edge);q.tube(knot,a,.022,edge);
        q.tube(pane(a,.85),pane(b,.85),.026,0xffd788,true);
        if(i>0&&i<outer.length-2){
          const [x,y,z]=pane(a.map((v,j)=>(v+b[j])*.5),.926);
          q.oval(x,y,z+.036,.065,.065,.052,colors[3],true)
        }
      }
    }
  });
  model.children.forEach(m=>m.material.side=T.DoubleSide);
  return model
}

function glass(k){
  const [x,z]=butterfly.target,a=glassAngle,p=face(k,x,z,a);
  p.cyl(0,.213,0,1.31,.426,0x426353,1.19);
  p.cyl(0,.459,0,1.22,.09,brass);
  p.cyl(0,1.57,0,.089,2.22,iron);
  p.wall(0,0,2.35,1.91,1.3);
  for(let i=0;i<7;i++)p.ball(0,2.14+i*.194,0,.18+.015*i,.196,.15,i%2?0x633445:brass);
  for(const side of [-1,1]){
    const mesh=wing();mesh.position.set(x,2.82,z);mesh.scale.x=side;k.group.add(mesh);
    k.tick(t=>mesh.rotation.y=a-side*(.117+.088*sin(t*1.54)));
    const tip=[side*.52,4.18,.02];
    p.rod([0,3.39,0],tip,.029,iron);p.ball(...tip,.105,.105,.105,cream,true);
    p.glow(...tip,1.5,0xffb687);
    for(let i=0;i<5;i++){
      const u=side*(1.81+i*.736),h=1.116+.39*sin(i*1.75),v=.36+.54*cos(i*3.15);
      p.rod([u,.08,v],[u,h,v],.036,0x45654e);
      for(let j=0;j<7;j++){
        const phi=j*2*PI/7;
        p.ball(u+.228*cos(phi),h+.23*sin(phi),v,.155,.16,.128,i%2?0xff9282:0xffcc98,true)
      }
      p.ball(u,h,v+.117,.149,.148,.086,cream,true);p.glow(u,h,v,1.37,0xffb06e)
    }
  }
  // Small groups of wildflowers grow behind the plaque, leaving the
  // view clear for the camera on the trail.
  for(let j=0;j<69;j++){
    const u=(j%2?1:-1)*(1.34+3.39*Math.abs(sin(4.22*j))),v=.99+cos(.92*j),h=.178+.27*cos(j*.86)**2;
    k.bud(...p.point(u,h/2,v),.394,h*.82,.42,j%2?0x557b50:0x3e765e);
    for(let i=0;i<3;i++)k.bud(...p.point(u+.137*sin(i*2+j),h+.064,v+.173*cos(i*2+j)),
      .076,.075,.078,[0xffb384,0xf77eb2,0xfff3c6,0x96d9de][(i+j)%4],j%4===0)
  }
  p.box(0,.74,.96,2.75,.58,.12,wood);
  p.sign('서울숲 나비 정원',0,.74,1.029,2.65,.49,'#375b59','#fff3bf',true);
  fireflies(k,x,z,6.5,87);k.pool(x,z,a,10.4,8.2,0xff9666)
}

const palettes=[[0xffad4e,0xffe597,0xff8467],[0xff769e,0xffd4d5,0xc99cff],[0x41d9bc,0xffefa1,0x76c9ff]];
function trellis(k,x,z,a,style,width){
  const p=face(k,x,z,a),palette=palettes[style];
  const arc=t=>[width*cos(t),3.26+1.56*sin(t),0];
  for(const s of [-1,1]){
    const u=s*width;
    p.cyl(u,1.64,0,.085,3.28,iron);
    p.cyl(u,.42,0,.169,.84,0x29615a,.133);
    p.cyl(u,.879,0,.156,.083,brass);
    p.wall(u,0,.22,.22);
    p.rod([u,2.79,0],[u-.38*s,3.96,0],.035,brass);
    p.cyl(u,2.4,0,.132,.447,cream,.132,true);p.glow(u,2.37,0,1.81,palette[0])
  }
  for(let i=0;i<16;i++){
    const t=PI*(i+.5)/16,[u,y,v]=arc(t);
    p.rod(arc(i*PI/16),arc((i+1)*PI/16),.062,0x305952);
    if(style!==2)for(let j=-1;j<=1;j++)
      k.bud(...p.point(u+.108*j,y+.124*cos(j*3+i),v+.126*sin(i+j)),.25,.182,.247,j===1?0x4b8c58:0x326558);
    if(i%2===0){
      const h=y-.37-.34*sin(t*5)**2,tint=palette[i%3];
      p.rod([u,y,0],[u,h,0],.013,brass);
      p.ball(u,h,0,.123,.186,.123,tint,true);p.glow(u,h,0,1.31,tint);
      p.cyl(u,h-.236,0,.026,.193,brass)
    }
  }
  k.pool(x,z,a,6,6,0xffaa77)
}

function fingerpost(k,x,z,a,d){
  const p=face(k,x,z,a);
  p.cyl(0,1.61,0,.089,3.22,wood);
  p.ball(0,3.21,0,.132,.149,.132,cream,true);p.glow(0,3.21,0,1.54,0xffca83);
  for(const h of [2.04,2.69])p.box(0,h,0,2.78,.606,.154,wood);
  for(const s of [-1,1]){
    const forward=s>0,flowers=forward?d<675:d>675;
    const title=forward?'한강  ↑':'서울숲 호수  ↑';
    const detail=flowers?'나비 정원':forward?'성수 강변 대여소':'서울숲 남산길';
    p.sign(title,0,2.69,.082*s,2.69,.521,'#175850','#fff5cf',true,forward?0:PI);
    p.sign(detail,0,2.04,.082*s,2.69,.521,'#6b393f','#fff1bb',true,forward?0:PI)
  }
  p.wall(0,0,.235,.235)
}

export function glassGarden(k,features,roads,owns,occupied){
  if(owns(...butterfly.target))glass(k);
  const clear=(x,z,gap)=>!obstructed(features,x,z)&&roads.every(r=>lineDistance(x,z,r.line)>r.f.width/2+gap);
  for(const d of [202,265,398,554,644,704,854,972,1054]){
    const sign=d===398?1:-1,[x,z,a]=alongGrove(d,3.05*sign);
    if(owns(x,z)&&clear(x,z,1.29)){fingerpost(k,x,z,a,d);occupied.push([x,z])}
  }
  for(const d of [216,231,246,467,482,497,652,666,686,700,974,990,1006,1022,1038,1082,1106,1130,1154,1177]){
    const [x,z,a]=alongGrove(d),bridge=d>=1082,w=bridge?1.38:2.41;
    if(!owns(x,z))continue;
    if(!bridge&&![-w,w].every(v=>clear(...alongGrove(d,v).slice(0,2),.5)))continue;
    trellis(k,x,z,a,d<410?0:d<971?1:2,w)
  }
  for(let i=0;i<168;i++){
    const d=178+5.32*i,[cx,cz,a]=alongGrove(d);
    if(Math.abs(k.cx-cx)>36||Math.abs(k.cz-cz)>36)continue;
    const glade=d>641&&d<708,style=d<375?0:d<715?1:2;
    if(owns(cx,cz)&&i%6===2)fireflies(k,cx,cz,5.06,38);
    for(const s of [-1,1]){
      const [x,z]=alongGrove(d,s*2.43),[bx,bz]=alongGrove(d,s*4.76);
      if(owns(bx,bz)&&i%2===0&&Math.abs(d-675)>9&&clear(bx,bz,1.22))k.tree(bx,bz,.91+.155*sin(i),i%3);
      if(!owns(x,z)||!clear(x,z,1.18))continue;
      occupied.push([x,z]);
      if(glade||i%4!==1&&i%4!==2)border(k,x,z,a+PI/2,i+5*style);
      if(i%3===(s>0?0:1)){
        const p=face(k,x,z,a),h=glade?1.18:.921,light=palettes[style][i%3];
        p.cyl(0,h/2,0,.042,h,iron);
        p.ball(0,h,0,.127,.142,.127,light,true);
        p.glow(0,h,0,1.67,light);k.pool(x,z,a,3.43,3.43,light)
      }
    }
  }
}
