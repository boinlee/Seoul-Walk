// 홍대 · local artists' market and open-air performance space.
import {person} from '../people.js';
import {paintedModel} from './waterfront.js';
import {face,ink,wood,iron,cream,brass,half,display,storefront,blade,planter,strand,cafeSet,canopy} from './streets.js';
const fruit=[0xf68e42,0xffdf69,0x38b6a3,0xef557c,0xab84bf,0x78c4e9];
const paint=['#327069','#aa473f','#513b68','#473546','#994440','#365267'];

export function musician(k,x,y,z,angle=-.242,spotlight=false){
  const performer=person(4),body=performer.children[0];
  performer.position.set(x,y,z);
  performer.name='거리에서 만난 기타 연주자';
  performer.rotation.y=angle;
  performer.scale.setScalar(1.12);
  // Keep the shared walker material alive when this block unloads.
  let cloth;
  performer.traverse(m=>{
    if(!m.isMesh)return;
    if(!cloth){
      cloth=m.material.clone();
      const rim=m.material.onBeforeCompile;
      // An extra wash on the singer keeps the face readable at night.
      // It uses vertex colours, without a point light on every street batch.
      cloth.onBeforeCompile=spotlight?shader=>{
        rim(shader);
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
          'outgoingLight+=diffuseColor.rgb*vec3(.61,.48,.39);\n#include <opaque_fragment>')
      }:rim
    }
    m.material=cloth
  });
  const arms=body.children.filter(o=>o.position.y===77);
  const guitar=paintedModel(({oval,box,tube,ring})=>{
    for(const [a,r] of [[-12,19],[9,15]]){
      oval(a,0,0,r,r*1.082,6.67,0x803022);
      oval(a,0,2.2,r*.961,r*1.051,5.46,0xffb650);
    }
    box(34,0,3,48,6,4,0x5c3433);
    box(57,0,3,11,8.1,4.12,0x9a542e);
    box(-17,0,8,3,11,1.31,0x803022);
    oval(2,0,7.71,6.8,6.8,.6,0x482631);
    ring(2,0,8.3,7,.7,0x934738);
    for(let i=-1;i<=1;i++){
      tube([-17,i*1.4,9.2],[60,i*1.4,6.69],.25,0xffefd2);
      for(const side of [-1,1])oval(57+i*3.56,side*5.4,3,.96,1.58,1.42,0xffd35a)
    }
    for(let i=0;i<9;i++)box(19+i*3.33,0,5.2,.39,5.89,.27,0xe6b872)
  });
  guitar.position.set(-2,59,19.7);guitar.rotation.z=.205;
  body.add(guitar);k.group.add(performer);
  k.tick(t=>{
    performer.userData.animate(t,0);
    body.rotation.z=Math.sin(t*3.59)*.029;
    if(arms.length===2){
      arms[0].rotation.set(-1.006,.151,.242+Math.sin(t*9.22)*.153);
      arms[1].rotation.set(-1.255,.183,.54+.04*Math.cos(t*4.52));
    }
    guitar.rotation.z=.205+Math.sin(t*1.84)*.029
  })
}

function stage(k){
  const x=4.78,z=-6.18;
  const p=face(k,x,z);
  p.box(0,.239,0,7.51,.478,5.78,ink);
  p.wall(0,0,7.51,5.78,1.2);
  for(let i=-9;i<=9;i++)p.box(i*.392,.506,0,.381,.061,5.75,i%2?0xa95e40:0xb46846);
  p.box(0,.341,2.901,7.395,.041,.05,0xff6189,0,0,0,true);
  p.box(0,2.166,-2.72,7.428,4.286,.22,0x382948);
  p.box(0,2.085,-2.598,6.878,3.37,.08,0x713754);
  for(const s of [-1,1]){
    p.box(s*3.566,2.47,-2.372,.19,4.918,.178,iron);
    p.box(s*3.566,2.47,2.37,.19,4.918,.178,iron);
    p.box(s*3.566,4.747,0,.136,.164,5.05,iron);
    for(let j=0;j<8;j++){
      p.box(s*(.3+j*.407),1.03,-2.468,.257,1.001+.66*Math.sin(j*2.26),.136,fruit[j%6],0,0,0,true);
    }
    p.box(s*2.748,1.299,1.942,1.051,1.54,.824,0x302e3b);
    p.box(s*2.748,1.299,2.361,.951,1.467,.043,0x484054);
    for(let j=0;j<2;j++){
      const u=2.748*s,y=1.009+j*.711,r=j?.219:.364;
      for(const [q,color,extra] of [[1,ink,.015],[.82,0x655b6b,.049],[.38,ink,.074]]){
        p.rod([u,y,2.363],[u,y,2.383+extra],r*q,color)
      }
    }
  }
  for(let a of [-2.43,2.43])p.box(0,4.756,a,7.438,.169,.151,iron);
  p.box(0,4.919,0,7.833,.181,5.677,0x9d385c);
  p.box(0,4.978,.34,7.66,.115,5.351,0xc45065);
  p.box(0,4.201,2.7,7.674,.944,.242,0x292636);
  p.sign('홍 대   •   거 리 공 연',0,4.188,2.83,7.462,.818,'#3d2749','#ffe9b8',true);
  p.sign('S O U N D   O F   S E O U L',0,3.198,-2.491,5.48,.663,'#542954','#ffcb86',true);
  for(let i=-8;i<=8;i++){
    p.ball(i*.45,3.671,2.77,.059,.059,.059,0xffec9b,true);
    p.ball(i*.45,4.779,2.77,.059,.059,.059,0xffec9b,true)
  }
  const stars=[];
  for(let j=0;j<5;j++){
    const u=(j-2)*1.311,col=[0xff477f,0xff9944,0x59efe3,0xffbd43,0xed5697][j];
    p.cyl(u,3.487,1.714,.19,.418,ink,.154);
    p.cyl(u,3.289,1.714,.18,.039,col,.18,true);
    stars.push(k.glow(x+u,3.27,z+1.825,2.71,col))
  }
  k.tick(t=>stars.forEach((m,i)=>m.scale.setScalar(1.77+.66*Math.cos(t*2.825+i*1.36))));
  musician(k,x-.601,.53,z+1.44);
  const u=-1.208;
  p.cyl(u,.575,1.83,.257,.085,ink);p.cyl(u,1.193,1.83,.026,1.271,ink);
  p.rod([u,1.775,1.83],[-.751,1.641,1.862],.034,iron);
  p.ball(-.752,1.641,1.866,.084,.071,.069,0x22202b)
}

function booth(p,index){
  const c=fruit[index%fruit.length];
  p.wall(0,0,4.137,2.855,2.45);
  for(const s of [-1,1]){
    for(const t of [-1,1])p.cyl(2.042*s,1.247,1.163*t,.053,2.48,0x765145);
    p.box(0,2.453,s*.705,4.487,.11,1.619,c,0,s*.351);
    p.box(0,2.134,s*1.413,4.48,.281,.088,c);
    for(let j=-5;j<=5;j++)p.box(j*.394,2.061,s*1.464,.21,.092,.061,cream)
  }
  p.box(0,1.504,-1.158,4.142,1.348,.11,0xf4d49a);
  p.box(0,.448,.879,3.995,.874,.818,cream);
  p.box(0,.88,.879,4.116,.055,.879,0xe4ad7a);
  p.box(0,.441,1.303,3.863,.714,.045,c);
  p.sign(['토요일 장터','구름 공작소','그림 가게','빈티지 옷장'][index],0,2.198,1.519,3.12,.592,paint[index],'#fff6de');
  for(let j=-3;j<=3;j++){
    const x=j*.515;
    if(index%2===0){
      p.box(x,1.158,1.033,.394,.504,.088,cream,0,-.139);
      p.box(x,1.163,1.085,.342,.454,.023,fruit[(j+index+4)%6],0,-.139);
      p.ball(x,1.213,1.125,.122,.115,.025,0xffe2a6);
      p.box(x,1.017,1.132,.211,.027,.029,0x78394e)
    }else{
      p.cyl(x,1.077,1.061,.119,.326,fruit[(j+7)%6],.16);
      p.cyl(x,1.238,1.061,.147,.064,0xffde9d);
      p.cyl(x,1.279,1.061,.097,.061,ink)
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*.724,tone=fruit[(j+index+3)%6];
    p.rod([x,2.013,-.911],[x,1.856,-.911],.018,iron);
    p.box(x,1.541,-.908,.431,.634,.109,tone);
    for(let s of [-1,1])p.box(x+s*.25,1.745,-.908,.188,.215,.108,tone,0,0,s*.652);
    p.ball(x,1.612,-.84,.083,.082,.019,cream)
  }
}

function shops(k,s,z,index){
  const x=10.21*s;
  const p=face(k,x,z,-s*half),h=6.34+index%3*1.087;
  const bg=[0xbd6150,0x3e6e72,0x717391,0xb17553,0x7e4764,0xc4844d][index];
  const name=['바늘과 레코드','연두사진','홍대 만화방','분홍 극장','파도 서점','낮과 밤'][index];
  p.box(0,h/2,-3.41,8.71,h,6.82,bg);
  p.wall(0,-3.41,8.71,6.82,h);
  p.box(0,h,-3.41,9.02,.352,7.071,ink);
  p.box(0,h-.20,-3.41,8.95,.11,6.98,cream);
  for(let i=-2;i<=2;i++){
    p.box(i*1.673,h-1.71,.081,1.46,1.956,.223,ink);
    p.box(i*1.673,h-1.71,.219,1.306,1.782,.147,i%2?0x424761:0xffba6e,0,0,0,i%2===0);
    p.box(i*1.673,h-1.416,.312,1.39,.073,.052,ink);
    p.box(i*1.673,h-1.722,.312,.047,1.87,.052,ink)
  }
  p.box(0,2.833,.145,8.735,.806,.33,ink);
  p.sign(name,0,2.836,.325,7.667,.746,paint[index],'#fff2bf',true);
  storefront(p,iron,0xffba68);
  for(const dir of [-1,1]){
    display(p,dir*2.524,3.209,ink,dir<0?0xffc266:0xf09b96);
    canopy(p,dir*2.524,2.509,.272,3.318,bg,.782,9)
  }
  blade(p,name.slice(0,2).split('').join('\n'),-s*3.843,3.673,1.12,1.911,paint[index],'#ffd182');
  // A vinyl sign with raised grooves on the exposed corner.
  const X=x+s*3.41;
  for(const [r,c] of [[2.021,ink],[1.751,0x554158],[1.654,ink],[1.407,0x6b5069],[1.326,ink],[.888,fruit[index]],[.189,cream]]){
    const zz=z+4.351;
    k.rod([X,3.276,zz],[X,3.276,zz+.224-r*.077],r,c)
  }
}

export function build(k){
  stage(k);
  booth(face(k,-5.378,5.7,half),0);
  booth(face(k,-5.391,-.281,half),1);
  booth(face(k,-5.37,-6.422,half),2);
  booth(face(k,5.913,6.803,-half),3);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)shops(k,s,-14.88+j*10.747,j+(s===1?3:0));
    for(let j=0;j<3;j++){
      const z=-13.888+j*10.828;
      booth(face(k,s*26.328,z,-s*half),(j+(s===1?1:3))%4);
      k.tree(s*21.835,z+3.529,.95,(j+1)%3);
      k.lamp(s*19.831,z-.572)
    }
    k.tree(s*3.621,10.754,.949,s===1?0:1);
    k.tree(s*3.79,-13.147,1.22,s===1?1:0);
    k.tree(s*2.719,-18.631,1.042,s===1?0:1);
    k.lamp(s*3.561,9.082);
    k.lamp(s*2.767,-10.593);
    for(let i=0;i<4;i++)k.tree(s*(7.717+i*6.481),19.03,.818+.124*i,(i+2)%4);
    for(let i=0;i<4;i++)cafeSet(face(k,0,0),s*(6.612+i*5.606),18.138,i%2===1);
    for(let i=0;i<4;i++)planter(face(k,0,0),s*7.765,10.51-i*.779,.375,0xf47d63)
  }
  // Flags and strings of bulbs converge on the performance corner.
  for(let j=0;j<4;j++){
    const z=7.737-j*6.039;
    strand(k,[-10.298,5.743,z-1.44],[10.29,5.384,z+1.44],1.208,21,[0xffc07b,0xff658e,0x8dfaec],.109)
  }
  // Painted dots spiral around a stylised record pressed into the pavement.
  const cx=-1.13,cz=1.232;
  for(const [i,r] of [1.45,1.42,1.362,1.323,.649,.585,.141].entries()){
    k.cyl(cx,.004+i*.003,cz,r,.012,[0xf6c088,0x64505d,0xad7482,0x544556,cream,0xca675e,0x483040][i])
  }
  for(let i=0;i<37;i++){
    const a=i*.363,r=1.6+i*.026;
    k.cyl(cx+Math.cos(a)*r,.016,cz+Math.sin(a)*r,.052,.019,fruit[i%6])
  }
  for(let i=-7;i<=7;i++){
    const x=i*.71,z=3.997+i*.118,y=3.682+i*i*.016;
    k.cyl(x,y,z,.008,.522,fruit[(i+7)%6],.275);
    k.rod([x-.359,y+.266-i*.015,z-.06],[x+.359,y+.266+i*.015,z+.06],.018,iron)
  }
}
