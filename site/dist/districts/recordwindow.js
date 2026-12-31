import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {face,ink,brass,cream,blade,planter,strand} from './streets.js';
import {paintedModel} from './waterfront.js';
import {booth,sleeves,posters} from './moonrecord.js';

const plum=0x38243e,blue=0x143c53,mint=0x4de3cb,pink=0xff7184,gold=0xffcc5a;
let template;
function puppet(){
  return template??=new GLTFLoader().loadAsync(new URL('../assets/moondj.glb',import.meta.url).href).then(({scene})=>{
    const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    scene.traverse(q=>{if(q.isMesh)q.material=paper});
    return scene
  }).catch(()=>{template=null;return null})
}

function vinyl(){
  return paintedModel(q=>{
    q.tube([0,0,0],[0,0,.09],2.38,0x1f1834,true,2.38,72);
    for(let i=0;i<11;i++)q.ring(0,0,.095,2.22-i*.128,.014,i%2?0x594570:0x44365a,true);
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
      const a=i*Math.PI+j*.074+.23;
      q.tube([1.04*Math.cos(a),1.04*Math.sin(a),.129],[2.16*Math.cos(a),2.16*Math.sin(a),.129],.018,0x896495,true,.061)
    }
    q.ring(0,0,.09,2.345,.047,gold,true);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      q.oval(2.337*Math.cos(a),2.337*Math.sin(a),.118,.059,.059,.039,i%3?cream:pink,true)
    }
  })
}
function faceShelf(k,p,u,d){
  p.box(u,2.84,.174,1.149,4.86,.26,plum);
  const colors=[0xdb7053,0x278381,0xc15564,0xf2b654,0x8563ac,0x538eb0];
  for(let j=0;j<5;j++){
    const y=.56+j*.89;
    p.box(u,y,.39,1.18,.08,.72,brass);
    for(let i=-2;i<=2;i++){
      const a=u+i*.163,c=colors[(j+3+i+2*d+6)%6],h=.489+.05*((j+i+4)%3);
      p.box(a,y+h/2+.056,.36,.131,h,.392,c,0,0,(i===2?-.147:0));
      p.box(a,y+.19,.566,.128,.043,.017,cream,0,0,0,true)
    }
  }
  p.sign(d<0?'새 음반':'중고 음반',u,5.035,.46,1.01,.439,'#164050','#ffdc8f',true);
  for(const sign of [-1,1])p.box(u+.574*sign,2.74,.451,.073,5.01,.62,0x8d4840);
  p.glow(u,4.745,.796,2.39,0xff943c)
}
function buildWindow(k,p){
  p.box(0,3.53,.051,7.62,7.08,.16,blue);
  for(let i=-8;i<=8;i++)p.box(i*.423,3.389,.181,.358,6.34,.116,i%2?0x582840:0x743048);
  for(const d of [-1,1]){
    p.box(d*3.687,3.468,.392,.198,6.85,.818,0x883741);
    p.box(d*3.692,3.462,.815,.046,6.66,.048,mint,0,0,0,true);
    faceShelf(k,p,d*3.02,d);
    planter(p,d*3.379,1.04,.347,pink);
    for(let j=0;j<7;j++)p.ball(d*3.644,.765+.68*j,.894,.072,.072,.068,gold,true);
    blade(p,d<0?'레\n코\n드':'달\n토\n끼',d*3.581,4.955,1.188,3.343,'#253057',d<0?'#72f5d7':'#ffb1af')
  }
  p.box(0,.63,.597,7.39,1.232,1.14,blue);
  for(let i=-12;i<=12;i++)p.box(.273*i,.624,1.181,.201,1.05,.062,i%2?0x205960:0x26425a);
  p.box(0,1.239,.788,7.442,.173,1.589,brass);
  p.box(0,1.36,.811,7.547,.083,1.606,0xe78a5e);
  p.box(0,1.249,1.596,7.44,.057,.057,0xffdc87,0,0,0,true);
  p.sign('신촌  ·  음반 재킷 사진관',0,.652,1.248,4.337,.665,'#0f3f56','#ffecac',true);
  for(const d of [-1,1]){
    p.cyl(d*1.579,1.435,1.04,.555,.093,ink);
    p.cyl(d*1.579,1.497,1.04,.231,.047,d<0?pink:mint,.231,true);
    for(let i=0;i<9;i++)p.box(d*(.494+i*.139),1.418,1.434,.117,.061,.247,i%4===1?ink:cream)
  }
  p.box(0,6.145,.618,7.69,1.366,.901,brass);
  p.box(0,6.14,1.09,7.507,1.217,.096,plum);
  p.sign('달토끼 음반사',0,6.14,1.152,6.047,1.091,'#433059','#ffe8a2',true);
  for(const d of [-1,1])for(const j of [-1,0,1])p.ball(d*3.363,6.14+.369*j,1.227,.092,.092,.079,j?mint:pink,true);
  for(let j=-3;j<=3;j++){
    const h=7.874,u=j*1.056;
    p.box(u,h,.131,1.04,2.096,.274,blue);
    p.box(u,h,.297,.909,1.881,.081,j%3?0xffad64:0xf77969,0,0,0,true);
    p.box(u,h+.298,.397,.952,.077,.102,plum);
    p.box(u,h,.42,.05,1.99,.092,plum)
  }
  p.box(0,8.983,.422,7.78,.163,.931,plum);
  strand(k,p.point(-3.84,8.96,.942),p.point(3.84,8.96,.942),1.211,19,[gold,pink,mint,cream],.083);
  p.shade(0,7.65,1.69,1.201);
  const [x,,z]=p.point(0,0,2.214);
  k.pool(x,z,booth.angle,10.3,8.8,0xff7e41);
  k.rainSources?.push([...p.point(0,3.5,.99),6.843,5.38,0xff7a87,booth.angle])
}
function studio(k){
  const {angle,target:[x,z]}=booth,p=face(k,x,z,angle);
  buildWindow(k,p);
  const attach=(group,u,y,v)=>{
    group.position.set(...p.point(u,y,v));group.rotation.y=angle;k.group.add(group);return group
  };
  const platter=attach(vinyl(),0,3.38,.354);
  const rim=attach(new T.Mesh(new T.TorusGeometry(2.49,.065,6,72),new T.MeshBasicMaterial()),0,3.38,.457);
  const rig=attach(new T.Group(),0,2.482,1.092);
  rig.userData.sharedTemplate=true;
  let body,paws=[];
  puppet().then(scene=>{
    if(!rig.parent)return;
    if(!scene){
      rig.userData.sharedTemplate=false;
      body=paintedModel(q=>{
        q.oval(0,0,0,.87,.73,.56,cream,true);
        for(const d of [-1,1]){
          q.oval(d*.39,.866,0,.205,.684,.157,cream,true);
          q.oval(d*.27,0,.537,.062,.092,.04,ink,true)
        }
      })
    }else{
      body=scene.getObjectByName('Dallae').clone();
      paws=[-1,1].map(d=>{
        const paw=scene.getObjectByName('Paw').clone();paw.position.set(d*.689,-.874,.241);
        rig.add(paw);return paw
      })
    }
    rig.add(body)
  });
  const bars=attach(new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),20),0,1.4,.624);
  const temp=new T.Object3D(),tint=new T.Color();
  bars.frustumCulled=false;
  k.feature=booth.key;
  let old=-1;
  k.tick(t=>{
    const i=k.showtime?.index??0,rate=1.73+.78*i;
    const beat=t*rate,tempo=Math.sin(beat);
    if(old!==i){
      old=i;rim.material.color.setHex(sleeves[i][1]);
      for(let j=0;j<20;j++)bars.setColorAt(j,tint.setHex(sleeves[i][j%2+1]));
      bars.instanceColor.needsUpdate=true
    }
    platter.rotation.z=-beat*.412;
    if(body){body.rotation.z=.084*tempo;body.position.y=.028+.074*Math.cos(beat*2)}
    paws.forEach((q,j)=>q.position.y=-.855+(j?tempo:-tempo)*.084);
    for(let j=0;j<20;j++){
      const h=.185+.93*(.5+.5*Math.sin(j*.842+beat*2))**2;
      temp.position.set((j-9.5)*.221,h/2,0);temp.scale.set(.139,h,.068);temp.updateMatrix();bars.setMatrixAt(j,temp.matrix)
    }
    bars.instanceMatrix.needsUpdate=true
  })
}
export function recordFront(k,f,s,angle,owns,occupied){
  if(s.x<3470||s.x>3710||s.z<3434||s.z>3465)return false;
  const poster=posters.find(([id,x,z])=>id===f.id&&x===s.x&&z===s.z);
  if(poster){
    const a=s.x+s.dx/2,b=s.z+s.dz/2;
    if(owns(a,b)){
      posterPanel(k,a,b,angle,s.l,poster);occupied.push([a,b])
    }
    return true
  }
  if(f.id!==4938700||s.x!==booth.wall[0]||s.z!==booth.wall[1])return false;
  if(owns(...booth.target)){studio(k);occupied.push(booth.target)}
  return true
}

// Vector art is rasterised into the same per-block sign atlas as the names.
function posterPanel(k,x,z,angle,width,[id,,,index,title,sub]){
  const p=face(k,x,z,angle),w=Math.min(5.68,width-.36),h=w*.754;
  const [,tone,glint,base]=sleeves[index],cream='#fff0c8',night='#2b2042';
  const rgb=v=>'#'+v.toString(16).padStart(6,'0');
  p.box(0,3.024,.114,w+.216,h+.202,.196,brass);
  p.box(0,3.024,.217,w+.106,h+.107,.081,plum);
  p.shade(0,w+.26,.354,.354);
  k.sign('신촌 길그림 '+id,...p.point(0,3.024,.265),w,h,angle,null,null,true,(g,W,H)=>{
    g.save();g.scale(W/720,H/540);
    const dot=(x,y,r,c,v=r,tilt=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,v,tilt,0,Math.PI*2);g.fill()};
    const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const sunset=g.createLinearGradient(0,12,0,363);
    sunset.addColorStop(0,base);sunset.addColorStop(1,rgb(tone));fill(0,0,720,540,sunset);
    for(let j=0;j<45;j++)dot((23+j*193)%714,13+(j*137)%259,j%3+1,cream);
    dot(557,132,82,rgb(glint));
    for(let j=0;j<39;j++){
      const y=279+44*Math.sin(j*5.821);
      fill(j*19,y,20,360-y,base);
      for(let i=0;i<4;i++)if((i+j)%3)fill(j*19+5,y+i*18+8,4,9,rgb(glint))
    }
    if(id===4935600||id===18937200){
      // A guitar at the rehearsal rooms and a vinyl disc near the station.
      if(id===4935600){
        g.save();g.translate(343,196);g.rotate(-.977);
        for(const [y,w,h] of [[64,119,85],[-21,95,76]]){
          dot(0,y,w,night,h);dot(0,y,w-9,rgb(tone),h-9)
        }
        dot(0,5,51,cream);dot(0,5,45,night);fill(-22,-238,44,203,night);
        fill(-29,-278,58,64,night);fill(-50,83,100,15,night);
        for(let d=-2;d<=2;d++)fill(d*8,-255,3,343,cream);
        for(const d of [-1,1])for(let n=0;n<3;n++)dot(d*32,-264+n*19,7,cream);
        g.restore()
      }else{
        for(let j=0;j<17;j++)dot(322,214,186-j*8,j%2?'#564367':night);
        dot(322,214,69,rgb(tone));dot(322,214,45,cream);dot(322,214,12,night);
        g.strokeStyle=cream;g.lineWidth=14;g.beginPath();g.moveTo(503,93);g.lineTo(495,230);g.lineTo(434,278);g.stroke();
        dot(503,93,22,rgb(tone));dot(432,278,33,cream,18,-.726)
      }
    }else if(id===18981100){
      for(const [x,y,r] of [[212,133,56],[417,218,79],[83,284,28],[534,301,32],[364,79,27]]){
        for(let i=0;i<5;i++){
          const a=i*2*Math.PI/5;
          dot(x+r*Math.sin(a),y-r*Math.cos(a),r*.65,cream,r*.789,a)
        }
        dot(x,y,r*.58,'#ffbb46');
        for(let j=0;j<8;j++)dot(x+Math.sin(j*.785)*r*.295,y+Math.cos(j*.785)*r*.295,3,base)
      }
    }else{
      dot(335,234,198,night);
      for(let j=0;j<13;j++)dot(335,234,187-j*7,j%2?'#534168':night);
      dot(335,234,97,rgb(tone));
      for(const d of [-1,1]){
        dot(332+49*d,144,26,cream,79,d*.26);
        dot(332+49*d,144,13,'#ff9994',66,d*.26)
      }
      dot(332,264,119,cream,97);dot(332,267,10,night,7);
      for(const d of [-1,1]){
        dot(332+43*d,248,10,night,15);dot(329+43*d,243,3,cream);
        dot(332+68*d,278,19,'#fa8581',9);dot(332+116*d,263,21,night,48);
        dot(332+125*d,260,18,rgb(tone),38)
      }
    }
    fill(0,351,720,189,base);fill(0,350,720,5,rgb(glint));
    g.fillStyle=cream;g.textAlign='center';
    g.font='900 69px "Noto Sans CJK KR",sans-serif';g.fillText(title,360,433,659);
    g.fillStyle=rgb(glint);g.font='bold 49px "Noto Sans CJK KR",sans-serif';g.fillText(sub,360,506,654);
    g.restore()
  });
  for(const d of [-1,1]){
    for(let j=-2;j<=2;j++)p.ball(d*(w*.5+.033),3.024+h*j*.244,.313,.053,.053,.048,glint,true);
    p.glow(d*w*.48,3.024+h*.485,.342,1.513,tone)
  }
  k.pool(x,z,angle,w,3.4,tone)
}

// Tie the festival lights to real facing corners above the narrow cross streets.
// Each span is owned by its first endpoint, including across lot seams.
export function recordLights(k,owns){
  for(const [a,b] of [
    [[3482.6,5.37,3461.2],[3498.1,5.71,3453.5]],
    [[3512.6,6.2,3446.7],[3516.1,6.2,3445.5]],
    [[3530.8,6.57,3445.6],[3538.3,6.57,3443.2]],
    [[3567.8,5.85,3445.7],[3573.9,5.85,3443]],
    [[3605.4,6.2,3442.9],[3615.7,6.2,3440.1]],
    [[3639,5.81,3439.4],[3645,5.81,3439.5]],
    [[3673.9,5.83,3439.1],[3679,3.25,3440.6]]
  ]){
    if(!owns(a[0],a[2]))continue;
    const length=Math.hypot(a[0]-b[0],a[2]-b[2]);
    strand(k,a,b,Math.min(length*.087,.91),Math.ceil(length*1.512),[0xffcf62,0xff8173,0xffefa5,0x69e8cd],.097)
  }
}
