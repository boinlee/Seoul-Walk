import {cream,brass,iron,face} from './streets.js';
import {charmByShop} from './companionwalk.js';
import {plush} from './plush.js';

// Match the existing sign AND the measured bay. Other branches of a store
// can have the same sign. Only the five craft counters have a merchant.
export function plushCounter(k,x,z,angle,w,item){
  const host=charmByShop.get(item.name);
  if(!host||Math.hypot(x-host.x,z-host.z)>.02)return null;
  const i=host.styles[0].animal,tone=[0x343655,0x1a5e75,0x714030,0x235048,0x873849][i];
  const p=face(k,x,z,angle),paint=host.styles[0].accent;
  const [u,v]=host.door;
  k.stalls.push({x:u,z:v,y:0,kind:host.kind,title:host.title,goods:host.goods,station:host,companion:host});
  k.shadow(u,.029,v,1.54,.91,angle);k.pool(u,v,angle,7.2,6.1,0xffc77a);
  const pose=(index,s,y,d,scale)=>{
    const toy=plush(host.styles[index]);toy.position.set(...p.point(s,y,d));toy.scale.setScalar(scale);
    // Soft fill for the face under a dark awning, without extra lights.
    for(const mesh of toy.children)if(mesh.material.emissive){
      mesh.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
          'outgoingLight += .45 * diffuseColor.rgb;\n#include <opaque_fragment>')
      }
    }
    toy.rotation.order='YXZ';toy.rotation.y=angle;k.group.add(toy);return toy
  };
  const top=pose(0,0,4.92,.738,1.592);
  k.tick(t=>{
    top.rotation.y=angle+.28*Math.sin(1.63*t+i);
    top.rotation.z=.122*Math.sin(2.113*t+i);top.position.y=4.92+.097*Math.sin(2.3*t+i)
  });
  p.box(0,4.843,.057,w+.031,2.968,.142,tone);
  for(const side of [-1,1]){
    const a=side*(w*.246+.385),width=(w-1.81)*.5,tint=host.styles[side===1?1:0].accent;
    p.box(0,4.852+side*1.363,.155,w,.082,.101,paint,0,0,0,true);
    p.box((w*.5-.139)*side,4.834,.152,.066,2.789,.092,brass);
    const led=side*Math.min(1.63,w*.32);
    if(i===0||i===2){
      // Keep the record motif of the original second storey.
      p.rod([led,4.903,.147],[led,4.903,.199],.563,tint,true);
      p.rod([led,4.903,.199],[led,4.903,.259],.489,iron);
      p.rod([led,4.903,.255],[led,4.903,.289],.194,tint,true);
      p.ball(led,4.902,.303,.062,.062,.019,cream,true)
    }else{
      for(const y of [4.37,5.404])for(const d of [-1,1])p.box(led,y,.21,.394,.39,.04,d===1?tint:cream,0,0,d*.785,true);
      p.sign('0'+(i+1),led,4.879,.212,.736,.466,'#302137','#ffe69b',true)
    }
    for(let j=0;j<7;j++)p.ball(side*(w*.462-.199),4.039+j*.27,.237,.047,.047,.051,j%2?cream:tint,true);
    p.box(a,.844,.299,width*.91,.156,.528,brass);
    p.box(a,.727,.285,width*.91,.149,.412,tone);
    pose(side===1?1:0,a,1.396,.375,.707);
    p.sign(host.styles[side===1?1:0].name,a,.503,.446,Math.min(width*.89,1.57),.299,'#372639','#ffedca',true)
  }
  return {...item,illustrated:true,caption:'가방 인형'}
}
