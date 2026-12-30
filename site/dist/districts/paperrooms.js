import * as T from 'three';
import {makeKit} from './kit.js';
import {buildRoom} from './rooms.js';
import {hits} from './city.js';
import {face,wood,brass,cream,ink,planter,strand} from './streets.js';
import {cameraBox} from './donuimun.js';
import {makeSouvenir,study} from './songpaprint.js';

const colors=[0x205558,0xa64240,0xe8a14f,0x885480,0x59709a,0x649977,0xffdcac];
const dark=0x512f30,oak=0xd0925f;
function lamp(p,x,z,h,tint){
  p.rod([x,h,z],[x,4.61,z],.027,dark);
  p.cyl(x,h,z,.419,.346,tint,.117);
  p.cyl(x,h-.183,z,.427,.054,brass);
  p.ball(x,h-.221,z,.193,.168,.193,0xffd87e,true);
  p.glow(x,h-.309,z,2.54,0xffc569)
}
function books(p,u,y,z,w,i){
  const n=Math.floor(w/.143);
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5),h=.386+.146*Math.cos(i*5+j*2.4);
    p.box(x,y+h/2,z,w/n-.011,h,.321,colors[(i*9+j*5)%7]);
    const v=y+h*.73;
    p.box(x,v,z+.169,w/n-.042,.036,.016,cream);
    if(j%3===1)p.box(x,y+.084,z+.169,w/n-.041,.023,.016,brass)
  }
}
function pots(p,u,y,z,c){
  p.cyl(u,y+.147,z,.133,.295,c,.169);
  p.cyl(u,y+.299,z,.168,.026,cream);
  for(let i=0;i<7;i++){
    const a=2.4*i,h=y+.652+.121*Math.sin(a);
    p.rod([u+.07*Math.cos(a),y+.173,z],[u+.247*Math.cos(a),h,z+.16*Math.sin(a)],.019,oak);
    p.ball(u+.247*Math.cos(a),h,z+.16*Math.sin(a),.035,.079,.035,colors[i])
  }
}
function room(k,store){
  const p=face(k,0,0),{zone,title}=store,book=zone===0,film=zone===1;
  const [trim,accent,bg]=[[0x1d4c4d,0xba713e,'#194d51'],[0x452741,0xa4403f,'#7b3435'],[0x674257,0xd57968,'#7d475b']][zone];
  function frame(x,y,z,w,h,i,motif=zone){
    p.box(x,y,z,w+.124,h+.117,.117,dark);
    p.box(x,y,z+.036,w+.063,h+.063,.095,brass);
    k.sign('송파 풍경 '+i+'-'+motif,x,y,z+.089,w,h,0,null,null,false,(g,W,H)=>study(g,W,H,i,motif))
  }
  p.box(0,2.312,-5.668,11.69,4.605,.205,trim);
  for(let i=-9;i<=9;i++)p.box(i*.617,2.199,-5.483,.056,4.474,.047,dark);
  p.box(0,3.76,-5.297,5.63,1.161,.219,brass);
  p.sign(title,0,3.76,-5.175,5.54,1.063,bg,'#ffdfa4',true);
  for(let i=-1;i<=1;i++)frame(i*1.701,2.113,-5.39,1.547,1.679,i+1,film?i+1:zone);
  p.box(0,.559,-2.068,7.32,1.113,1.26,trim);
  p.wall(0,-2.068,7.32,1.26,1.16);
  p.box(0,1.134,-2.068,7.553,.129,1.371,oak);
  for(let i=-17;i<=17;i++)p.box(i*.206,.545,-1.374,.172,.931,.075,accent);
  for(const y of [.113,.995])p.box(0,y,-1.301,7.39,.08,.109,brass);
  // Keep the centre clear behind the player's head. Each marquetry
  // panel has a small print of the souvenir available at this counter.
  for(const side of [-1,1]){
    const u=side*1.257;
    p.box(u,.554,-1.304,1.576,.739,.093,brass);
    p.box(u,.554,-1.246,1.519,.684,.05,trim);
    for(const edge of [-1,1]){
      p.box(u+.587*edge,.554,-1.204,.155,.155,.04,brass,0,0,Math.PI/4);
      p.box(u+.587*edge,.554,-1.174,.071,.071,.03,cream,0,0,Math.PI/4)
    }
    frame(u,.554,-1.165,.686,.511,side<0?0:1)
  }
  p.box(0,.227,-3.154,7.19,.45,1.071,wood);
  p.wall(0,-3.154,7.19,1.071,1.846);
  p.box(0,.053,1.274,3.753,.021,4.53,trim);
  for(const x of [-1.762,1.762])p.box(x,.071,1.271,.044,.012,4.488,0xfcd77b);
  for(const s of [-1,1]){
    lamp(p,s*2.347,-1.61,3.451,accent);lamp(p,s*4.546,1.581,3.23,trim);
    const x=s*4.089;
    p.box(x,2.079,-5.081,2.591,4.168,.678,dark);p.wall(x,-5.081,2.59,.833,4.169);
    for(let i=0;i<6;i++){
      const y=.241+i*.641;
      p.box(x,y,-4.624,2.619,.082,.685,oak);
      p.box(x,y-.048,-4.306,2.446,.024,.066,0xffd982,0,0,0,true);
      if(book)books(p,x,y+.041,-4.527,2.428,i+2+s);
      else if(film)for(let j=-1;j<=1;j++)cameraBox(p,x+j*.768,y+.277,-4.539,.798);
      else if(i%2===0)for(let j=-1;j<=1;j++)frame(x+j*.838,y+.331,-4.578,.677,.438,j+1);
      else for(let j=-2;j<=2;j++)p.cyl(x+j*.468,y+.246,-4.482,.17,.383,colors[j+2],.139)
    }
    for(const z of [-.37,3.237]){
      const u=s*4.539;
      p.box(u,.839,z,2.153,.115,1.339,oak);p.wall(u,z,2.157,1.345,.904);
      for(const a of [-1,1])for(const b of [-1,1])p.box(u+.947*a,.437,z+.581*b,.118,.866,.122,dark);
      if(book){
        for(let j=0;j<6;j++){
          const y=.947+j*.118;
          p.box(u+.326,y,z,.71,.119,.543,colors[j],j*.148);
          p.box(u+.326,y,z,.724,.082,.532,cream,j*.148)
        }
        books(p,u-.58,.899,z,.762,4)
      }else if(film){
        cameraBox(p,u,1.393,z,1.756);
        for(const a of [-1,1])p.cyl(u+a*.848,1.093,z,.132,.383,a<0?cream:ink)
      }else{
        frame(u,1.701,z-.123,1.238,1.057,z>0?2:0);
        for(const a of [-1,1])p.rod([u+.48*a,.883,z+.07],[u,2.602,z-.13],.046,wood);
        pots(p,u-.68,.878,z+.371,accent)
      }
    }
    planter(p,4.85*s,-2.689,.672,0xff9b98);p.wall(4.85*s,-2.689,1.076,1.073,1.333);
    if(book)books(p,2.459*s,1.206,-1.879,1.924,3+s);
    else if(film)cameraBox(p,2.37*s,1.58,-1.896,1.365);
    else pots(p,2.372*s,1.199,-1.903,s>0?trim:accent)
  }
  if(film){
    for(const y of [2.554,3.131]){
      p.rod([-5.61,y,-3.955],[5.61,y,-3.955],.014,ink);
      for(let i=-7;i<=7;i++){
        if(Math.abs(i)<3)continue;
        frame(i*.699,y-.239,-3.933,.42,.365,Math.abs(i)%3,(i+8)%3);
        p.box(i*.699,y-.03,-3.836,.06,.133,.042,cream)
      }
    }
  }else strand(k,p.point(-5.65,4.47,-3.514),p.point(5.65,4.47,-3.514),.136,21,[cream,0xffce8e,0xff9991],.069);
  if(!book)frame(1.053,1.572,-1.698,.825,.572,1);
  else pots(p,1.052,1.203,-1.807,trim);
  buildRoom(k,'workshop')
}
export function openStore(stall,actor,offer,ctx){
  const store=stall.store,k=makeKit(new T.Group()),scene=new T.Scene();
  const sun=new T.DirectionalLight(0xffe0bd,1.716);sun.position.set(3,5,5);
  scene.background=new T.Color(0x482836);scene.add(sun,new T.HemisphereLight(0xffede0,0xe59673,1.04),k.group);
  room(k,store);k.finish();
  const before={parent:actor.parent,pos:actor.position.clone(),angle:actor.rotation.y};
  scene.add(actor);actor.position.set(-.519,.45,-3.21);actor.rotation.y=0;
  const atCounter=()=>Math.abs(ctx.pos.x)<3.49&&ctx.pos.z<.92&&ctx.pos.z> -1.4;
  function order(){
    if(!atCounter()){ctx.toast('작업대 앞으로 다가가 보세요.');return}
    makeSouvenir(ctx,store)
  }
  return {scene,label:store.title,action:store.action,atCounter,order,reset:order,
    hint:'앞쪽 작업대에서 '+store.action+'를 눌러 보세요.',
    snapshot:()=>store.title+' · '+offer.merchant+'의 작업실',
    blocked(x,z,cam){return !cam&&(Math.abs(x)>5.57||z< -5.53||z>5.29||hits(k.walls,x,z))},
    update(t,camera,night){
      k.update(t,night);actor.userData.animate(t,0);
      actor.rotation.y=T.MathUtils.clamp(Math.atan2(ctx.pos.x+.519,ctx.pos.z+3.21),-1.253,1.253)
    },
    dispose(){
      actor.position.copy(before.pos);actor.rotation.y=before.angle;before.parent.add(actor);
      k.dispose();scene.clear()
    }
  }
}
