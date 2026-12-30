import * as T from 'three';
import {paintedModel} from './waterfront.js';

const ink=0x322235,paper=0xfff2d5,gold=0xffbe46,rose=0xff867d;
// One pattern per animal. Sizes are relative to the head, centred at the eyes.
// The same object appears on the eaves, in the window, in hand and on the bag.
export function plush({animal:i,fur:c,accent:a}){
  return paintedModel(p=>{
    const {oval:o,tube:t,ring:r,box:b}=p;
    const cat=i===0,bunny=i===1,bear=i===2,owl=i===3,pup=i===4;
    o(0,-.389,0,.326,.314,.232,c);
    o(0,-.407,.12,.24,.246,.145,paper);
    for(const d of [-1,1]){
      o(d*.199,-.614,.089,.138,.115,.16,owl?gold:c);
      if(cat||owl){
        t([d*.253,.212,-.008],[d*.393,.565,.023],.202,c,false,.028,10);
        t([d*.291,.273,.106],[d*.387,.498,.073],.119,cat?rose:a,false,.012,9)
      }else if(bunny){
        t([d*.161,.263,0],[d*.208,.587,.018],.108,c,false,.126);
        o(d*.205,.567,.021,.128,.215,.147,c);
        o(d*.205,.554,.135,.068,.157,.036,rose)
      }else if(pup){
        o(d*.416,-.016,0,.154,.311,.177,0x854432);
        o(d*.451,-.14,.064,.151,.193,.151,0x8d4a33)
      }else{
        o(d*.325,.316,.008,.17,.174,.108,c);
        o(d*.325,.32,.089,.102,.106,.054,rose)
      }
    }
    o(0,.021,.012,.465,.383,.358,c);
    if(pup)o(-.184,.019,.282,.151,.182,.069,0x8c4930);
    if(cat)for(let j=-1;j<=1;j++)o(j*.117,.292,.235,.029,.069,.025,ink);
    if(!owl)o(0,-.093,.328,bunny?.139:.183,.129,.071,paper);
    for(const d of [-1,1]){
      const x=d*.177;
      if(owl){
        o(x,.035,.301,.18,.185,.075,paper);
        r(x,.039,.375,.163,.02,ink,false,0,18);
        t([0,.019,.367],[d*.051,.03,.367],.018,ink)
      }
      const z=owl?.368:.337;
      o(x,.026,z,owl?.068:.046,owl?.078:.063,.029,ink);
      o(x-.012,.049,z+.03,.014,.017,.009,0xffffff,true);
      o(d*.276,-.089,.302,.055,.036,.021,rose);
      if(cat)for(let j=0;j<2;j++)t([d*.283,-.052-j*.058,.321],[d*.423,-.043-j*.097,.254],.011,ink);
      if(!owl)t([0,-.109,.397],[d*.046,-.13,.392],.009,ink)
    }
    if(owl)t([0,-.098,.371],[0,-.198,.425],.066,gold,false,.003);
    else o(0,-.064,.397,.047,.033,.018,ink);
    if(cat){
      r(0,.037,-.086,.459,.05,ink,false,0,24);
      for(const d of [-1,1]){
        o(d*.434,.012,.039,.129,.186,.162,ink);
        o(d*.479,.018,.069,.117,.155,.136,a);
        o(d*.509,.018,.187,.052,.055,.024,gold)
      }
      t([0,-.438,.229],[0,-.438,.281],.193,ink,false,.193,20);
      r(0,-.438,.284,.144,.007,0x87758a,false,0,18);
      o(0,-.438,.293,.081,.081,.018,a);o(0,-.438,.311,.019,.019,.009,paper)
    }
    if(bunny||owl){
      for(const d of [-1,1]){
        b(d*.115,-.448,.298,.25,.289,.055,a,false,0,d*.154);
        b(d*.119,-.406,.286,.226,.282,.023,paper,false,0,d*.154);
        if(owl)b(d*.117,-.454,.335,.12,.028,.017,ink,false,0,d*.154);
        else o(d*.12,-.439,.331,.052,.061,.014,gold)
      }
      b(0,-.449,.33,.023,.253,.024,ink)
    }
    if(bear){
      o(-.121,-.478,.245,.202,.173,.072,a);
      o(.052,-.404,.236,.134,.141,.076,a);
      t([.03,-.41,.28],[.46,-.183,.287],.044,0x592b27);
      t([.377,-.232,.287],[.519,-.153,.287],.065,a);
      o(-.043,-.45,.32,.065,.062,.015,ink);
      for(let j=-1;j<=1;j++)t([-.195,-.531+j*.018,.329],[.462,-.182+j*.018,.328],.006,paper)
    }
    if(pup){
      b(0,-.474,.253,.4,.301,.048,a,false,0,-.144);
      b(0,-.45,.289,.353,.237,.019,paper,false,0,-.144);
      for(let j=0;j<3;j++)b(-.02,-.39-j*.061,.302,.218,.013,.012,ink,false,0,-.144);
      t([-.325,-.559,.326],[.379,-.184,.325],.048,gold);
      t([.379,-.184,.325],[.482,-.127,.325],.049,0xffe1b0,false,.002);
      t([-.325,-.559,.326],[-.385,-.594,.326],.049,rose)
    }
    for(const d of [-1,1])o(d*.266,-.395,.233,.098,.117,.091,c)
  })
}
export function releasePlush(item){
  if(!item)return;
  item.removeFromParent();
  item.traverse(v=>{if(v.isMesh){v.geometry.dispose();v.material.dispose()}})
}
export function heldPlush(group,style){
  const toy=plush(style);toy.position.set(.395,.57,.29);toy.scale.setScalar(.413);group.add(toy)
}

// A single small offscreen pass per discovered colour. Cache only the flat
// image. Do not retain a second WebGL context or a scene per inventory slot.
const icons=new Map();
export function charmIcon(renderer,style){
  const img=document.createElement('img');img.alt='';img.width=80;img.height=80;
  if(!icons.has(style)){
    const n=192,rt=new T.WebGLRenderTarget(n,n,{colorSpace:T.SRGBColorSpace,samples:2});
    const scene=new T.Scene(),toy=plush(style);
    const cam=new T.OrthographicCamera(-.831,.831,.831,-.831,.1,10);cam.position.set(0,0,3);
    const sun=new T.DirectionalLight(0xffeddd,2.41);sun.position.set(-3,6,4);
    scene.add(new T.HemisphereLight(0xfff3ee,0xfed4c5,1.853),sun,toy);
    toy.rotation.y=-.132;
    const pixels=new Uint8Array(n*n*4),target=renderer.getRenderTarget();
    const old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),xr=renderer.xr.enabled;
    try{
      renderer.xr.enabled=false;renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);
      renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,n,n,pixels);
      const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
      const g=canvas.getContext('2d'),out=g.createImageData(n,n);
      for(let j=0;j<n;j++)out.data.set(pixels.subarray((n-j-1)*4*n,(n-j)*4*n),j*4*n);
      g.putImageData(out,0,0);icons.set(style,canvas.toDataURL())
    }finally{
      renderer.setRenderTarget(target);renderer.setClearColor(old,alpha);renderer.xr.enabled=xr;
      rt.dispose();releasePlush(toy)
    }
  }
  img.src=icons.get(style);return img
}
