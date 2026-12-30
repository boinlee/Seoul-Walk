import * as T from 'three';
import {paintedModel,TAU} from './waterfront.js';
import {face} from './streets.js';
import {wingColors} from './creekpath.js';
import {diary} from '../journey.js';

const ink=0x322339,gold=0xffc252,cream=0xfff1bf,rose=0xff747c,teal=0x159799;
const {sin,cos}=Math;
function prop(parent,x,y,z,draw){
  const mesh=paintedModel(draw);
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
function curve(model,points,r,col,lit=true,steps=16){
  const c=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  model.add(new T.TubeGeometry(c,steps,r,6,false),col,0,0,0,lit)
}
function twinkle({tube,oval},x,y,z,r,c){
  oval(x,y,z,r*.27,r*.29,r*.27,c,true);
  for(const d of [-1,1]){
    tube([x,y,z],[x,y+d*r,z],r*.224,c,true,.005);
    tube([x,y,z],[x+d*r*.73,y,z],r*.233,c,true,.005)
  }
}
function clouds(m,x,y,z,s){
  for(const [u,v,r] of [[-1.3,0,.33],[-.86,.17,.38],[-.18,.331,.576],[.63,.094,.334],[1.186,0,.26]]){
    m.oval(x+u*s,y+v*s,z,r*s*1.462,r*s,.177*s,0xffdeb8,true)
  }
  m.oval(x,y-.133*s,z,1.753*s,.195*s,.203*s,0xffb189,true)
}
function hare(k,root){
  prop(root,0,0,0,m=>{
    m.tube([0,3.355,-1.654],[0,3.355,-1.251],2.945,0xffb441,true,2.976,72);
    m.tube([0,3.355,-1.239],[0,3.355,-1.211],2.812,0xffdf8c,true,2.812,72);
    m.ring(0,3.355,-1.369,3.113,.042,cream,true,0,76);
    for(const [x,y,r] of [[-2.3,4.48,.19],[-1.965,4.846,.096],[1.894,1.974,.223],[1.36,1.84,.114]])
      m.oval(x,y,-1.185,r,r,.042,0xffcb70,true);
    clouds(m,-2.616,1.648,-.717,.864);clouds(m,2.483,4.623,-.806,.712);
    for(const [x,y,r] of [[-3.243,4.442,.271],[3.676,2.645,.349],[2.688,5.661,.18],[-2.638,5.736,.33],[-3.486,3.751,.118]])twinkle(m,x,y,0,r,cream);
    // Rice mortar, banding, hollow rim and dough.
    for(const [a,b,r,t,c] of [[.315,.521,.876,.839,0x714042],[.53,1.157,.814,.69,0xb96534],[1.15,1.554,.719,.945,0xc17736],[1.554,1.68,.979,.98,0x713849],[1.692,1.709,.78,.78,0x4c2c43]])
      m.tube([1.16,a,.669],[1.16,b,.669],r,c,false,t,24);
    for(const y of [.588,1.416])m.ring(1.16,y,.669,y<1?.795:.849,.064,gold,true,Math.PI/2);
    m.oval(1.16,1.715,.675,.59,.168,.591,0xfff9e3,true);
    m.oval(1.16,1.012,1.438,.25,.259,.046,rose,true);
    twinkle(m,1.16,1.012,1.489,.201,cream)
  });
  const ivory=0xfff6db;
  const bunny=prop(root,-.684,.387,0,m=>{
    for(const d of [-1,1]){
      m.oval(d*.478,.23,.214,.423,.25,.541,ivory,true);
      m.tube([d*.34,3.012,-.11],[d*.708,4.469,-.207],.316,ivory,true,.275,16);
      m.oval(d*.708,4.472,-.207,.275,.391,.29,ivory,true);
      m.tube([d*.438,3.422,.166],[d*.705,4.477,.02],.149,0xff9ba2,true,.127,14);
      m.oval(d*.71,4.474,.026,.121,.19,.086,0xff9ba2,true)
    }
    m.oval(0,1.085,0,.832,1.082,.729,ivory,true);
    m.oval(0,.888,0,.911,.739,.837,0x0a8687,true);
    m.oval(0,1.591,0,.864,.557,.783,rose,true);
    curve(m,[[-.586,1.893,.418],[-.296,1.645,.744],[.246,1.255,.745]],.086,cream);
    curve(m,[[.634,1.883,.441],[.3,1.632,.736],[-.253,1.23,.729]],.084,cream);
    m.oval(0,2.757,0,1.201,1.064,.939,ivory,true);
    for(const d of [-1,1]){
      const x=d*.446;
      m.oval(x,2.814,.874,.122,.169,.094,ink,true);
      m.oval(x-.025,2.882,.961,.041,.043,.029,0xffffff,true);
      m.oval(d*.728,2.535,.72,.208,.119,.058,0xff9a93,true);
      curve(m,[[0,2.567,.973],[d*.119,2.456,.976],[d*.212,2.542,.95]],.028,ink)
    }
    m.oval(0,2.626,.951,.102,.071,.05,0x953e47,true);
    m.oval(-.72,1.425,.492,.279,.436,.312,ivory,true);
    for(let i=0;i<5;i++)m.oval(-.69+.227*cos(i*TAU/5),3.563+.227*sin(i*TAU/5),.476,.169,.169,.12,rose,true);
    m.oval(-.69,3.563,.623,.125,.125,.096,gold,true)
  });
  const mallet=prop(root,-.063,2.165,.787,m=>{
    m.tube([-.424,0,0],[1.63,0,0],.081,0x9d5738);
    m.tube([1.421,-.421,0],[1.421,.475,0],.271,0x873b2e,false,.291,16);
    for(const d of [-1,1])m.ring(1.421,d*.328,0,.288,.049,gold,true,Math.PI/2);
    m.oval(.069,0,.028,.27,.241,.27,ivory,true)
  });
  const pops=Array.from({length:8},(_,i)=>prop(root,0,0,0,m=>twinkle(m,0,0,0,.201,[rose,cream,0x77fce5][i%3])));
  k.tick(t=>{
    const time=k.showtime?.tap,age=time==null?99:t-time;
    const hit=Math.max(0,1-age/.47);
    mallet.rotation.z=.658+.113*sin(t*2.7)-hit*.67;
    bunny.rotation.z=-.06-.144*hit+.032*sin(t*2);
    bunny.position.y=.395+.036*cos(2.7*t)+.156*hit;
    for(const [i,o] of pops.entries()){
      o.visible=age<1.07;
      if(!o.visible)continue;
      o.position.set(1.164+(i%2?1:-1)*(.2+age*(.56+.37*i)),1.826+age*(3.8+.74*(i%4))-age*age*3.3,1.252+.246*cos(i));
      o.scale.setScalar(Math.max(.001,1-age*.9))
    }
  })
}

// Two layers of patterned silk, both pivoting at the thorax.
function butterfly(k,root){
  const wings=[];
  for(const side of [-1,1]){
    const wing=prop(root,0,3.567,0,m=>{
      const shape=new T.Shape();
      shape.moveTo(.087,0);shape.bezierCurveTo(.46,1.485,2.595,3.072,4.206,2.798);
      shape.bezierCurveTo(4.575,1.739,4.081,.372,3.42,-.033);
      shape.quadraticCurveTo(2.926,-.547,2.323,-.494);
      shape.bezierCurveTo(3.887,-1.516,2.135,-3.839,.846,-2.176);
      shape.quadraticCurveTo(.24,-1.548,.087,0);
      const outline=shape.getPoints(15);
      for(const [scale,z,c] of [[1,0,0xffd463],[.962,.043,ink],[.857,.088,0xff607c]]){
        const geo=new T.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:false,curveSegments:13});
        geo.scale(side*scale,scale,1);
        m.add(geo,c,0,0,z,true)
      }
      const along=(v,r,c)=>curve(m,v.map(([x,y])=>[x*side,y,.17]),r,c);
      for(const end of [[3.5,2.216],[3.515,1.225],[3.166,.384],[2.686,-.192],[2.28,-.968],[1.933,-1.801],[1.401,-2.064]]){
        const [x,y]=end;
        along([[.112,-.182],[x*.46,y*.35],[x*.821,y*.748],end],.055,ink);
        m.oval(x*.796*side,y*.818,.204,.193,.243,.052,0xffba52,true)
      }
      along([[.12,-.205],[1.05,-.119],[2.507,-.449]],.084,ink);
      for(const [x,y,r] of [[2.166,1.136,.54],[1.725,-1.203,.447]]){
        for(const [i,v] of [1,.792,.542,.292].entries())m.oval(x*side,y,.25+.04*i,v*r,v*r,.048,[ink,0xffed93,0xffba52,ink][i],true);
        m.oval(x*side-.046,y+.056,.452,.085,.085,.032,cream,true)
      }
      for(let i=2;i<outline.length-1;i+=3){
        const {x,y}=outline[i];
        if(x>.95)m.oval(side*x*.919,y*.919,.167,.067,.069,.052,cream,true)
      }
    });
    wing.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide});
    wings.push(wing)
  }
  const body=prop(root,0,3.567,.314,m=>{
    for(let i=0;i<8;i++){
      const r=.231-i*.016;
      m.oval(0,.257-i*.238,0,r,r*1.366,r,i%2?gold:ink,true)
    }
    m.oval(0,.58,0,.336,.357,.33,ink,true);
    for(const d of [-1,1]){
      curve(m,[[0,.742,0],[d*.203,1.148,0],[d*.482,1.441,0],[d*.599,1.281,0]],.037,gold);
      m.oval(d*.591,1.287,0,.083,.083,.083,cream,true);
      m.oval(d*.125,.645,.304,.05,.061,.027,cream,true)
    }
  });
  const flowers=prop(root,0,0,0,m=>{
    for(let i=-3;i<=3;i++){
      const x=i*.933,y=.528+.273*Math.abs(i)+.232*sin(i*4);
      curve(m,[[x,.331,0],[x+.15,.653,0],[x,y+.133,0]],.038,teal);
      for(let j=0;j<5;j++)m.oval(x+.207*sin(j*TAU/5),y+.207*cos(j*TAU/5),.211,.175,.182,.082,i%2?rose:cream,true);
      m.oval(x,y,.338,.143,.143,.118,gold,true)
    }
  });
  const colors=wingColors[0].slice(1).map(c=>new T.Color(c));
  const dye=[];
  for(const w of wings)w.traverse(o=>{
    if(!o.isMesh)return;
    const attr=o.geometry.getAttribute('color'),indices=colors.map(()=>[]);
    for(let j=0;j<attr.count;j++){
      const c=colors.findIndex(color=>Math.abs(color.r-attr.getX(j))+Math.abs(color.g-attr.getY(j))+Math.abs(color.b-attr.getZ(j))<.0001);
      if(c>=0)indices[c].push(j)
    }
    dye.push({attr,indices})
  });
  let painted;
  k.tick(t=>{
    const palette=wingColors[diary.creekWing]||wingColors[0];
    if(painted!==palette){
      const tint=palette.slice(1).map(c=>new T.Color(c));
      for(const {attr,indices} of dye){
        indices.forEach((list,i)=>{const {r,g,b}=tint[i];for(const j of list)attr.setXYZ(j,r,g,b)});
        attr.needsUpdate=true
      }
      painted=palette
    }
    const flutter=.281+.181*sin(t*2.44)+.34*Math.max(0,1-(t-(k.showtime?.tap??-20))/1.23)*sin(t*14);
    body.position.y=3.646+.193*cos(t*2.44);
    wings.forEach((w,i)=>{w.position.y=body.position.y;w.rotation.y=i?-flutter:flutter});
    flowers.rotation.y=.041*sin(t*2)
  })
}

function dragon(k,root){
  const blue=0x216db7,jade=0x36dcc7,pale=0xaffde4;
  // Articulated lantern hoops follow a travelling wave from head to tail.
  const sections=Array.from({length:21},(_,i)=>prop(root,0,0,0,m=>{
    const scale=1-.65*Math.pow(i/20,3);
    m.oval(0,0,0,.574,.631*scale,.538*scale,i%2?0x126c9d:blue,true);
    m.oval(0,-.216*scale,.182*scale,.483,.405*scale,.393*scale,0xffc674,true);
    m.oval(0,.103*scale,.102*scale,.464,.442*scale,.468*scale,i%2?teal:jade,true);
    m.tube([0,scale*.344,0],[-.346,1.035*scale,0],.221*scale,i%2?0xff8f48:gold,true,.008);
    m.oval(0,.161*scale,.566*scale,.124*scale,.144*scale,.043,cream,true)
  }));
  const head=prop(root,0,0,0,m=>{
    for(const d of [-1,1]){
      const horn=[[.411*d,.665,-.131],[.667*d,1.076,-.143],[1.029*d,1.259,-.135],[1.222*d,1.843,-.109]];
      curve(m,horn,.12,gold);
      m.tube(horn[2],[1.489*d,1.406,-.142],.102,gold,true,.035);
      m.tube(horn[1],[.579*d,1.61,-.135],.105,gold,true,.029);
      for(let i=0;i<6;i++){
        const a=i*.39-.83,x=d*.817*cos(a),y=.979*sin(a);
        m.tube([x,y,-.153],[x+d*(.574+.155*cos(i*4)),y*1.38+.083,-.184],.333,i%2?gold:0xff693b,true,.011,10)
      }
      m.tube([d*.565,.441,.057],[d*1.333,.898,.059],.291,pale,true,.023,12)
    }
    m.oval(0,.043,0,1.035,1.005,.819,teal,true);
    m.oval(0,.23,.23,.911,.896,.747,jade,true);
    for(const d of [-1,1]){
      m.oval(d*.502,.218,.881,.289,.325,.153,cream,true);
      m.oval(d*.457,.199,1.014,.166,.212,.085,ink,true);
      m.oval(d*.401,.273,1.095,.053,.065,.042,0xffffff,true);
      curve(m,[[d*.199,.598,1],[d*.574,.716,.983],[d*.845,.706,.773],[d*1.015,.926,.587]],.087,gold);
      m.oval(d*.722,-.114,.819,.159,.092,.075,rose,true)
    }
    m.oval(0,-.675,.787,.721,.396,.58,cream,true);
    m.oval(0,-.535,.944,.677,.33,.519,0x8c3045,true);
    m.oval(0,-.683,1.395,.383,.125,.124,rose,true);
    m.oval(0,-.19,.957,.781,.386,.661,pale,true);
    for(const d of [-1,1]){
      m.oval(d*.331,-.114,1.565,.098,.071,.046,ink,true);
      m.tube([d*.406,-.405,1.399],[d*.426,-.661,1.4],.091,cream,true,.006);
      curve(m,[[d*.581,-.268,1.289],[d*1.323,-.33,1.283],[d*1.784,.128,1.182],[d*1.997,-.142,1.113],[d*1.74,-.279,1.125]],.041,0xffdb83)
    }
    twinkle(m,0,.793,.852,.219,cream)
  });
  const pearl=prop(root,0,0,0,m=>{
    m.oval(0,0,0,.412,.412,.412,0xff9184,true);
    m.oval(-.102,.096,.126,.266,.262,.269,0xffecb7,true);
    m.ring(0,0,0,.546,.031,cream,true);
    for(let i=0;i<4;i++)twinkle(m,.737*cos(i*1.57),.737*sin(i*1.57),0,.135,gold)
  });
  k.tick(t=>{
    const show=k.showtime,dt=t-(show?.tap??-10),fly=Math.min(1,dt/1.534);
    const side=(show?.count||0)%2?-1:1;
    const turn=side*(1-2*Math.sin(Math.min(.5,fly)*Math.PI));
    const drift=show?-turn:cos(t*.611);
    const u=2.046*drift,v=4.241+.296*sin(t*1.46)+.829*sin(fly*Math.PI);
    head.position.set(u,v,0);head.rotation.y=-.273*drift;head.rotation.z=.105*sin(t*1.88);
    const theta=t*1.54;
    pearl.position.set(-2.19*drift,5.039+1.369*sin(fly*Math.PI)+.416*sin(theta),1.15);
    pearl.rotation.z=theta*.63;
    let last=head.position;
    for(const [i,o] of sections.entries()){
      const f=(i+1)/sections.length;
      const a=f*Math.PI*2.39;
      const x=u*(1-f)+sin(a)*2.249+.39*sin(f*4.3-theta)*f;
      const y=v*(1-f)+.679*f-.563*sin(a*.738);
      o.position.set(x,y,-.33+.641*cos(a+t*.685));
      o.rotation.z=Math.atan2(last.y-y,last.x-x);
      last=o.position
    }
  })
}
export function lanternShow(k,e){
  k.feature=e.key;
  const root=new T.Group(),p=face(k,...e.target,e.angle),color=[0xffae53,0xff7c9d,0x75f7de][e.index];
  root.position.set(e.target[0],0,e.target[1]);root.rotation.y=e.angle;k.group.add(root);
  prop(root,0,0,0,m=>{
    m.oval(0,.134,0,3.214,.194,1.499,0x204972,true);
    for(let i=0;i<2;i++){
      const g=new T.TorusGeometry(3.13-.12*i,.061,6,58).rotateX(Math.PI/2).scale(1,1,.464);
      m.add(g,i?cream:color,0,.175+i*.126,0,true)
    }
    for(let i=0;i<9;i++){
      const x=i*.727-2.902,y=.294+.11*cos(i*4.46),z=1.412*Math.sqrt(1-(x/3.23)**2);
      m.oval(x,y,z,.264,.154,.132,color,true);
      m.oval(x,y+.072,z+.014,.142,.123,.131,cream,true)
    }
  });
  [hare,butterfly,dragon][e.index](k,root);
  for(const d of [-1,1]){
    p.glow(d*1.72,2.719,-.914,6.704,color);
    p.glow(d*2.273,.461,.797,3.312,color)
  }
}
