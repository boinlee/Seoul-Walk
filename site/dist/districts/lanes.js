// The long walks between the authored districts. Keep the centre of the
// crosswalks open and switch the small details off outside the player's block.
import * as T from 'three';
import {face,cafeSet,brass,cream,ink,wood,half,planter,strand} from './streets.js';
import {shop,lightWalk,cart,lantern} from './streetlife.js';
import {makeKit} from './kit.js';

export function lanes(scene,models,cache){
  const blocks=[];
  function block(x,z,create){
    const group=new T.Group(),k=makeKit(group,models,cache);
    create(k);k.finish();scene.add(group);
    group.name='골목 '+x+' '+z;
    blocks.push({x,z,k})
  }
  function direction(k,x,z,a,label,tag){
    const p=face(k,x,z,a);
    p.cyl(0,1.526,0,.055,3.043,wood);
    p.box(0,2.676,0,2.169,.64,.143,ink);
    p.box(0,2.179,0,1.879,.38,.151,wood);
    for(const dir of [0,Math.PI]){
      const s=dir?-1:1;
      p.sign(label,0,2.68,.083*s,2.109,.558,'#226061','#ffeab4',false,dir);
      p.sign(tag,0,2.179,.091*s,1.822,.331,'#794138','#fff5ca',false,dir)
    }
    p.ball(0,3.115,0,.097,.1,.097,brass);p.wall(0,0,.125,.125)
  }
  // Paper lanterns and painted shop blinds on the south side of Bukchon.
  for(const s of [-1,1])block(s*19,36,k=>{
    for(const [i,x] of [9.8,20.9,31.83].entries()){
      const p=face(k,s*x,37.29,Math.PI);
      const names=s===1?['채색 공방','연잎 찻집','마루 도자기']:['한옥 서재','바람 자수','종이 정원'];
      p.box(0,1.46,-.066,6.92,2.89,.219,wood);
      for(let j=-3;j<=3;j++){
        p.box(j*.931,1.37,.052,.863,1.961,.088,0xf5c380,0,0,0,true);
        for(let q=-1;q<=1;q++)p.box(j*.931+q*.218,1.43,.119,.033,1.81,.043,wood);
        for(const h of [.69,1.43,2.17])p.box(j*.931,h,.116,.855,.048,.062,wood);
      }
      p.sign(names[i],0,2.629,.199,2.95,.622,i%2?'#69322f':'#2f5653','#ffe1a6');
      for(const j of [-1,1])lantern(p,j*2.79,2.31,.367,i%2?0xff8746:0xffce74);
      strand(k,[s*(x-2.98),3.52,34.49],[s*(x+2.61),3.311,37.47],.346,7,[0xffdd8e,0xffa474],.055)
    }
    direction(k,s*4.13,38.17,-s*half,s===1?'익선동  ·  을지로':'홍대  ·  소리길','기와 골목');
    for(let i=0;i<3;i++){
      const x=s*(7.3+i*11.15);
      const p=face(k,x,45.64,Math.PI);
      p.box(0,1.137,0,3.458,2.222,.226,wood);
      for(let t=-3;t<=3;t++)p.box(t*.472,1.261,.13,.409,1.64,.084,t%2?cream:0xd1885b);
      p.sign(['서 울 산 책','노 을 마 당','한 강 나 루'][i],0,1.448,.2,2.94,.71,'#865237','#ffe1ac');
      p.wall(0,0,3.455,.228,2.45)
    }
  });
  block(0,51,k=>{
    for(let s of [-1,1]){
      cart(k,s*3.99,49.051,-s*half,s===1?0:1);
      planter(face(k,s*3.26,51.41),0,0,.395);
      k.lamp(s*3.55,45.32);
      for(let i=0;i<5;i++){
        const x=s*(6.308+i*7.668);k.lamp(x,58.508);
        if(i%2===1)cafeSet(face(k,x,55.77),0,0,true)
      }
    }
    lightWalk(k,0,52.45,0,1,6.42,1,true);
    direction(k,3.68,55.28,Math.PI,'여의도 한강공원','자전거  ·  피크닉')
  });
  for(const [mid,region,limit] of [[-78,7,26],[78,4,26],[143,5,26]])block(mid,38,k=>{
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=mid+s*(8.16+8.292*i);
        if(region!==5&&i!==1)cart(k,x,40.21,Math.PI,(region+i+(s===1?0:1))%4);
        else if(region===5){
          cart(k,x,39.621,Math.PI,(s+2+i)%4);
          k.lamp(x+2.262,40.02)
        }
        if(i!==1)lightWalk(k,x-s*2.85,37.57,1,0,6.51,i,region===7);
        const p=face(k,x,34.098);planter(p,0,0,.354,0xf9946d);
      }
    }
    if(region===7)direction(k,mid+limit,39.73,half,'홍대 걷고싶은길','레코드  ·  장터');
    if(region===4)direction(k,mid-limit,39.87,-half,'익선동 한옥길','공방  ·  소품실');
    if(region===5)direction(k,mid-limit,39.79,-half,'을지로 골목','활자  ·  조명')
  });
  // Arcades face the east-west path. Leave access at the alley intersections.
  block(111,22,k=>{
    for(let j=0;j<4;j++){
      const z=6.61+7.74*j,x=108.64;
      k.box(x-1.54,2.426,z,3.09,4.811,6.421,j%2?0x925946:0x77928a);
      k.box(x-1.54,4.872,z,3.27,.192,6.62,ink);
      shop(k,x,z,half,6.31,j+1,5);
      shop(k,x-3.08,z,-half,6.17,j+2,4,false);
      k.wall(x-1.54,z,3.103,6.41,4.9);
      k.wall(x+.377,z,1.05,6.35,3.61);
      k.lamp(x+5.86,z-2.45)
    }
  });
  // The factory back lane and the lakeside buskers' walk.
  block(112,67,k=>{
    for(let j=0;j<6;j++){
      const z=53.5+7.633*j;
      k.lamp(109.247,z);k.tree(112.14,z+.57,.773,j%4);
      if(!(j%2))cart(k,114.656,z+2.132,-half,j/2);
      else cafeSet(face(k,105.621,z,half),0,0,true)
    }
    lightWalk(k,110,61,0,1,9.5,0,true);
    lightWalk(k,110,80,0,1,9.5,1);
    direction(k,113.411,76.071,half,'성수동  ·  연무장길','전시관  ·  팝업')
  });
  block(142,47,k=>{
    for(const [i,x] of [119,125,131,137,155,161,167].entries()){
      shop(k,x,48.88,Math.PI,5.87,i,9);
      k.box(x,2.037,49.607,5.98,4.091,1.44,i%2?0x794444:0x627584);
      k.wall(x,49.59,5.98,1.466);
      if(i%2===0)k.lamp(x+2.83,47.221)
    }
    lightWalk(k,143,46.232,0,1,8.32,0,true);
    direction(k,145.96,48.32,Math.PI,'잠실  ·  석촌호수','호수 둘레길')
  });
  return {blocks,update(t,cam,night){
    for(const {x,z,k} of blocks){
      k.group.visible=Math.hypot(cam.position.x-x,cam.position.z-z)<58;
      if(k.group.visible)k.update(t,night)
    }
  }}
}
