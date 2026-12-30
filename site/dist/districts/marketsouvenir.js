// A temporary hand prop for the booth portrait. All dimensions are in
// metres relative to the character, including when the user turns the lens.
import * as T from 'three';
import {makeKit} from './kit.js';

export function souvenir(hero,market,choice){
  const prop=new T.Group(),k=makeKit(prop);
  hero.add(prop);
  const second=choice===1;
  if(market.key==='riverice'){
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
  const key=new T.PointLight(0xffe1be,3.65,6,1.465);
  key.position.set(-.438,2.608,1.89);prop.add(key);
  k.finish();
  return ()=>k.dispose()
}
