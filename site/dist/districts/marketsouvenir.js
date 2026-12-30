import {cartGift} from './cartportrait.js';
import {railGift} from './railart.js';
import {glassModel} from './glassmodel.js';
import {heldPlush} from './plush.js';
import {boriGift} from './boristreet.js';
import {seaGift} from './seasigns.js';
import {hillGift} from './hillgift.js';
// A temporary hand prop for the booth portrait. All dimensions are in
// metres relative to the character, including when the user turns the lens.
import * as T from 'three';
import {makeKit} from './kit.js';

export function souvenir(hero,market,choice){
  const prop=new T.Group(),k=makeKit(prop);
  hero.add(prop);
  const second=choice===1;
  if(market.glass){
    const toy=glassModel(market.index,choice);
    toy.position.set(.386,.59,.264);toy.scale.setScalar(.149);prop.add(toy)
  }else if(market.styles)heldPlush(prop,market.styles[choice]);
  else if(market.scene!==undefined)boriGift(k,market,second);
  else if(market.cart!==undefined)cartGift(k,market.cart,second);
  else if(market.craft!==undefined)railGift(k,market.craft,second);
  else if(market.sea!==undefined)seaGift(k,market.sea,second);
  else if(market.book!==undefined)hillGift(k,market,second);
  else if(market.key==='watchmaker'){
    const x=.369,y=.493;
    if(second)k.box(x,y,.192,.199,.553,.067,0x44aff0);
    else{
      k.rod([x,.59,.162],[x,.748,.162],.034,0xe49c45);
      k.ball(x,.742,.168,.072,.063,.019,0xf6bd54)
    }
    k.ball(x,y,.217,.203,.203,.065,second?0x3068ac:0xf9b337);
    k.ball(x,y,.261,.174,.174,.028,0xfff5cf,true);
    k.rod([x,y,.297],[x-.089,y+.06,.297],.013,0x3a303d);
    k.rod([x,y,.297],[x+.059,y+.114,.297],.012,0x3a303d);
    k.ball(x,y,.305,.025,.025,.016,0xba3847)
  }else if(market.key==='caseshop'){
    const x=.365;
    if(second){
      k.box(x,.505,.197,.323,.413,.065,0x1b926e);
      k.box(x,.536,.232,.269,.236,.021,0xffedbc);
      k.sign('성수',x,.548,.251,.223,.137,0,'#ffedad','#22465b',true);
      k.box(x,.38,.246,.217,.018,.023,0xffb654)
    }else{
      k.box(x,.543,.172,.197,.173,.067,0x592d37);
      k.box(x,.366,.187,.524,.348,.236,0xd1314c);
      k.box(x,.436,.305,.531,.167,.027,0xfa5861);
      for(const d of [-1,1]){
        k.box(x+d*.157,.366,.325,.052,.356,.037,0x76374b);
        k.box(x+d*.157,.38,.352,.072,.063,.026,0xffde72,true)
      }
    }
  }else if(market.key==='threeframes'){
    k.box(.38,.475,.205,.286,.569,.052,0xffeacd);
    for(let i=0;i<3;i++){
      const y=.311+i*.164;
      k.box(.38,y,.239,.241,.141,.018,second?0x295294:0xec7241);
      k.ball(.32+.057*i,y+.024,.257,.029,.029,.012,0xffed95,true);
      k.box(.38,y-.038,.262,.24,.041,.01,0x442b57)
    }
  }else if(market.goods?.dialog){
    // The free arm waves toward the chosen book, print or ceramic.
    const x=second?-.359:.359;
    if(market.type===0){
      const color=second?0xba4151:market.index?0x167676:0xdc7e21;
      k.box(x,.523,.189,.316,.39,.086,color);
      k.box(x,.523,.237,.279,.364,.016,0xffe6b8);
      k.box(x,.523,.257,.314,.39,.023,color);
      const title=market.goods.dialog[second?4:3][0].split(' ')[0];
      k.sign(title,x,.569,.271,.265,.164,0,'#ffe4a2','#452342',true);
      k.box(x,.413,.273,.156,.013,.014,0xffefb7)
    }else if(market.type===1){
      k.box(x,.544,.186,.354,.413,.053,0xffedce);
      if(market.index===3){
        k.box(x,.564,.218,.302,.323,.012,second?0xbd3c32:0x244375);
        k.box(x,.581,.237,.13,.149,.016,second?0xff9959:0x88deee,0,0,0,true);
        for(const d of [-1,1])k.box(x,.582+d*.075,.248,.147,.019,.012,0x352945);
        k.box(x,.467,.251,.021,.055,.011,0xfbc34b)
      }else{
        k.box(x,.564,.218,.302,.323,.012,second?0x394a70:0xc05045);
        k.ball(x+.059,.619,.239,.052,.052,.011,0xffdb87,true);
        for(let i=-1;i<=1;i++)k.box(x+.093*i,.49,.244,.095,i?.105:.164,.01,i?0x234d5f:0x5f5c7f)
      }
    }else if(market.index===2&&second){
      k.ball(x,.539,.205,.198,.198,.055,0x32afac);
      k.ball(x,.539,.239,.166,.166,.034,0xffedcc);
      k.sign('ㅁ',x,.539,.277,.222,.214,0,'#ffedcc','#154979',true)
    }else if(market.index===5&&!second){
      k.ball(x,.487,.191,.132,.153,.132,0x4eb8b1);
      k.cyl(x,.621,.19,.063,.176,0x4eb8b1,.041);
      k.cyl(x,.725,.19,.059,.033,0xffac43)
    }else{
      k.cyl(x,.527,.199,.107,.227,0xffebc9,second?.177:.135);
      k.cyl(x,.645,.199,second?.181:.14,.026,0x229e9d);
      k.cyl(x,.666,.199,second?.15:.119,.019,0x804137);
      if(!second)k.sign('ㄱ',x,.537,.338,.153,.145,0,'#ffebc9','#144568',true)
    }
  }else if(market.key==='riverice'){
    const tint=second?0x3ad7ec:0xff4d61;
    k.rod([.283,.46,.15],[.372,.718,.226],.018,0xeeb879);
    k.box(.38,.781,.224,.182,.284,.105,tint,0,0,-.184);
    k.ball(.407,.921,.224,.091,.066,.053,tint);
    k.box(.353,.654,.224,.184,.047,.11,second?0xffeac8:0x11805c,0,0,-.184);
    for(let j=-1;j<=1;j++)k.ball(.385+j*.043,.827+.023*Math.cos(j*3),.28,second?.035:.009,second?.034:.014,.009,second?0xfff8de:0x53293c)
  }else if(market.key==='picnic'){
    if(!second){
      k.rod([.339,.354,.159],[.339,.686,.159],.105,0xe56548);
      for(let j=0;j<5;j++)k.cyl(.339,.362+j*.077,.159,.108,.036,0xffedc9);
      k.cyl(.339,.516,.159,.11,.03,0x29584d)
    }else{
      for(const s of [-1,1])k.rod([.28,.46,.08],[.37+s*.17,.258,.17],.016,0xa0532f);
      k.cyl(.37,.19,.17,.16,.189,0xbb6735,.212);
      for(let j=0;j<4;j++)k.cyl(.37,.116+.05*j,.17,.177+.013*j,.025,0xeeb469);
      for(const s of [-1,0,1])k.ball(.37+.098*s,.286,.17,.068,.071,.079,s?0xff9c39:0xffde7e)
    }
  }else if(market.key==='ramyeon'){
    k.cyl(.348,.526,.219,.134,.162,0xbd3d3e,.207);
    k.cyl(.348,.609,.219,.207,.025,0xffe8c0);
    k.cyl(.348,.628,.219,.181,.019,0xe77a30);
    if(second)k.box(.345,.648,.214,.217,.019,.19,0xffc341,.327);
    else{
      k.ball(.354,.644,.214,.117,.029,.093,0xfff3cf);
      k.ball(.346,.668,.22,.052,.032,.052,0xffba23)
    }
    for(const s of [-1,1])k.rod([.453,.63,.192],[.67,.925+s*.049,.17],.009,0xeab984)
  }else if(market.key==='fishtail'){
    const c=second?0x60e9da:0xff956e;
    k.rod([.244,.469,.09],[.494,.315,.187],.012,0xe8ac4f);
    k.ball(.512,.269,.201,.194,.114,.083,c,true);
    for(const s of [-1,1])k.rod([.637,.269,.201],[.785,.269+.078*s,.201],.044,c,true);
    k.ball(.402,.29,.272,.02,.02,.019,0x182a42);
    k.glow(.512,.257,.217,.721,c)
  }else if(market.key==='waxbox'){
    k.box(.334,.484,.228,.283,.242,.102,0xffe4af);
    k.box(.334,.492,.282,.27,.109,.012,second?0x1c7b8a:0xde6257);
    const colors=second?[0x7fdb73,0x42b9c7,0x4e589e]:[0xffab3e,0xe76d7d,0x804b94];
    colors.forEach((c,i)=>{
      const x=.334+(i-1)*.088;
      k.cyl(x,.632,.22,.039,.183,c);k.cyl(x,.76,.22,.039,.086,c,.011)
    })
  }else if(market.key==='moonbun'){
    const c=second?0xffaaa6:0xffcc87;
    k.ball(.382,.511,.207,.166,.136,.133,c);
    for(const s of [-1,1]){
      k.ball(.382+s*.063,.652,.21,.047,.112,.051,c);
      k.ball(.382+s*.061,.52,.329,.012,.016,.011,0x452533)
    }
    k.ball(.382,.501,.337,.016,.013,.01,0xb65448)
  }else if(market.key==='skyvendor'){
    const c=second?0x469bea:0xff80ac;
    k.rod([.226,.462,.068],[.594,1.071,.095],.009,0xfffed7);
    k.rod([.594,1.071,.095],[.78,1.681,.136],.009,0xfffed7);
    k.cyl(.78,1.688,.136,.048,.108,c,.009);
    k.ball(.78,2.042,.136,.313,.382,.301,c);
    k.ball(.652,2.18,.389,.051,.088,.039,0xfff2dd,true);
    k.ball(.706,2.257,.375,.025,.027,.023,0xfff2dd,true)
  }else if(market.key==='fruitcup'){
    const c=second?0xffb839:0xf4425a;
    k.cyl(.336,.506,.143,.115,.242,0xabebec,.148);
    k.cyl(.336,.632,.143,.158,.026,0xfff4bb);
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.097*Math.sqrt(i/11);
      k.box(.336+r*Math.cos(a),.666+.044*Math.cos(i*2.441),.143+r*Math.sin(a),.092,.085,.091,c,a,.206)
    }
    k.rod([.381,.638,.151],[.494,.927,.171],.012,0xfce6a1)
  }else{
    const c=second?0xffedb1:0xff9159;
    for(const d of [-1,1])k.rod([.242,.456,.082],[.394+d*.115,.381,.134],.014,0xde9558);
    k.cyl(.394,.25,.134,.139,.264,c,.142,true);
    for(const d of [-1,1])k.cyl(.394,.25+d*.124,.134,.143,.028,0x623232);
    k.cyl(.394,.075,.134,.025,.104,0xe64f3d);
    k.glow(.394,.25,.265,1.037,c)
  }
  const key=new T.PointLight(0xffe1be,market.goods?7.02:3.65,6,1.465);
  key.position.set(-.438,2.608,1.89);prop.add(key);
  k.finish();
  return ()=>k.dispose()
}
