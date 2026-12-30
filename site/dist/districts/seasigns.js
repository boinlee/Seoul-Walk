import {paintedModel} from './waterfront.js';
import {brass,cream,iron} from './streets.js';

// The same miniature appears above the real facade and on its souvenir.
// Both batches belong to the streaming cell or temporary portrait kit.
const ink=0x22213b,white=0xfff4cf;
const pairs=[[0xff9c69,0x78cbff],[0xc97741,0xed8084],[0xff81ac,0x48dfca],[0xffc144,0xf35878]];
function friend(p,i,alt){
  const c=pairs[i][+alt];
  const oval=(x,y,z,r,h,d,col=c)=>p.oval(x,y,z,r,h,d,col,true);
  const tilt=(a,b,r,col=c,tip=r)=>p.tube(a,b,r,col,true,tip,10);
  if(i===0){
    for(const s of [-1,1]){
      tilt([s*.17,0,0],[s*1.03,.357,0],.412,c,.028);
      tilt([s*.27,-.19,.171],[s*.863,.155,.048],.182,white,.018);
      for(let j=0;j<3;j++)oval(s*(.446+.158*j),.191+.035*j,.315-.087*j,.045,.045,.045,white)
    }
    oval(0,.004,.141,.514,.462,.294);
    oval(0,-.14,.324,.417,.308,.134,white)
  }else if(i===1){
    for(const s of [-1,1]){
      oval(s*.483,.362,0,.194,.194,.156);
      oval(s*.483,.362,.126,.113,.113,.058,0xffb989)
    }
    oval(0,0,0,.69,.587,.367);
    oval(0,-.089,.245,.575,.436,.191,0xffddac);
    oval(0,-.054,.47,.111,.071,.034,ink);
    for(const s of [-1,1])for(const j of [-1,1])tilt([s*.342,-.127,.442],[s*.71,-.156+j*.123,.383],.014,ink)
  }else if(i===2){
    for(let j=-2;j<=2;j++){
      let prev=[j*.21,-.049,.039];
      for(let b=1;b<=6;b++){
        const next=[j*.21+.061*Math.sin(j+b*1.373),-.067-b*.097+.034*Math.abs(j),.046];
        tilt(prev,next,.029,j%2?0xffedaa:c);prev=next
      }
      oval(...prev,.048,.065,.05,white)
    }
    oval(0,.193,0,.693,.508,.382);
    for(let j=-2;j<=2;j++)oval(.227*j,-.053,.179,.176,.136,.128);
    oval(-.268,.465,.226,.127,.079,.059,white);
    oval(-.086,.519,.245,.041,.045,.038,white)
  }else{
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4,s=Math.sin(a),v=Math.cos(a);
      tilt([.145*s,.145*v,0],[.76*s,.76*v,0],.324,c,.083);
      oval(.76*s,.76*v,0,.086,.086,.088);
      oval(.588*s,.588*v,.137,.05,.048,.048,white)
    }
    oval(0,0,.126,.453,.436,.239)
  }
  const y=i===2?.181:.084;
  for(const s of [-1,1]){
    oval(.21*s,y,.449,.055,.079,.035,ink);
    oval(.21*s-.014,y+.033,.48,.017,.02,.011,white);
    oval(.306*s,y-.126,.441,.069,.039,.018,i===2?0xfc557e:0xff8d75)
  }
  for(const s of [-1,1])tilt([0,y-.214,.47],[s*.086,y-.169,.47],.016,ink)
}
// The left and right windows show the two actual choices, in menu order.
// Recess every fixture behind the existing canopy and off the footpath.
function displayPair(k,p,w,i,angle){
  const width=(w-1.81)/2;
  for(const s of [-1,1]){
    const u=s*(.829+width/2),alt=s===1,color=pairs[i][+alt];
    const icon=paintedModel(q=>friend(q,i,alt));
    const y=[1.332,1.408,1.33,1.394][i];
    icon.rotation.order='YXZ';icon.rotation.y=angle;
    icon.scale.setScalar([.613,.466,.573,.596][i]);
    icon.position.set(...p.point(u,y,.479));k.group.add(icon);
    const frame=[0x18314d,0x613744,0x212046,0x692d41][i];
    p.box(u,1.354,.211,width-.14,1.617,.059,frame);
    p.box(u,2.115,.273,width-.153,.031,.038,color,0,0,0,true);
    for(const d of [-1,1])p.box(u+d*(width*.5-.113),1.351,.267,.033,1.597,.031,brass);
    p.box(u,.574,.383,width-.073,.097,.491,brass);
    if(i===0){
      p.box(u,1.343,.275,1.737,1.341,.044,white);
      p.box(u,1.343,.303,1.611,1.232,.036,alt?0x395395:0xac5262,0,0,0,true);
      p.rod([u+.568,1.756,.324],[u+.568,1.756,.359],.117,white,true);
      for(let j=0;j<6;j++)p.box(u-.516+j*.205,.898,.357,.17,.055,.024,0x8af2f1,0,0,.163*Math.sin(j*2),true)
    }else if(i===1){
      const cup=alt?0xf17f99:0x56bfb9;
      p.cyl(u,.874,.413,.223,.506,cup,.31,true);
      p.cyl(u,1.144,.413,.33,.052,white,.33,true);
      p.cyl(u,.843,.413,.275,.136,white);
      for(const d of [-1,1])for(let j=0;j<2;j++){
        const a=u+d*(.482+j*.246),h=.368+j*.183;
        p.cyl(a,.62+h/2,.432,.102,h,j?0xf59a56:0xffdf94);
        p.cyl(a,.646+h,.432,.115,.063,iron);
        p.cyl(a,.627+h/2,.432,.106,.143,white)
      }
    }else if(i===2){
      p.rod([u,2.128,.478],[u,1.614,.478],.017,brass);
      for(const d of [-1,1])for(let j=0;j<4;j++){
        const x=u+d*(.582+.143*Math.cos(j*1.16)),h=.841+j*.323;
        p.ball(x,h,.364,.044,.044,.043,j%2?white:color,true)
      }
      p.glow(u,1.318,.468,1.762,color);
      k.tick(t=>{icon.position.y=y+.069*Math.sin(1.616*t+s);icon.rotation.z=.13*Math.cos(t+s)})
    }else{
      for(let j=-2;j<=2;j++){
        const a=u+j*.306;
        p.cyl(a,.698,.415,.116,.17,alt?0xe66770:0xe69347,.143);
        p.ball(a,.803,.415,.143,.074,.14,color,true);
        p.ball(a,.886,.411,.038,.043,.038,0xffeeb1,true)
      }
    }
  }
}
export function seaFront(k,p,w,host){
  const {sea:i,angle,door:[x,z],title,kind,goods}=host;
  k.stalls.push({x,z,y:0,title,kind,goods,station:host});
  displayPair(k,p,w,i,angle);
  k.shadow(x,.038,z,1.36,.76,angle);
  const color=pairs[i][0],navy=0x143355;
  p.box(0,4.631,.102,w,2.424,.197,navy);
  for(const s of [-1,1]){
    p.box(0,4.626+s*1.153,.229,w,.054,.171,brass);
    p.box(s*(w*.5-.143),4.632,.229,.072,2.272,.158,brass)
  }
  // A pair of rolling waves, at different depths, wraps the porthole.
  const scene=paintedModel(q=>{
    for(let row=0;row<2;row++){
      let prev;
      for(let j=0;j<=36;j++){
        const u=(j/36-.5)*(w-.38),v=-.31+row*.281+.209*Math.sin(u*4.057+row*1.382+i);
        const a=[u,v,0];
        if(prev)q.tube(prev,a,.025,row?0x67e2db:0x5da9ff,true);
        prev=a
      }
    }
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const u=s*(1.362+j*.241),v=.396+.245*Math.sin(j*1.645+i*s);
      if(j%2)q.ring(u,v,0,.094,.016,white,true,0,12);
      else{
        q.box(u,v,0,.031,.234,.04,color,true);
        q.box(u,v,0,.151,.037,.04,white,true)
      }
    }
    q.tube([0,0,.017],[0,0,.095],1.086,0x24284a,true,1.086,48);
    q.ring(0,0,.104,1.076,.043,color,true);
    q.ring(0,0,.132,.966,.017,white,true)
  });
  scene.rotation.y=angle;scene.position.set(...p.point(0,4.63,.291));k.group.add(scene);
  const mascot=paintedModel(q=>friend(q,i,false));
  mascot.position.set(...p.point(0,4.63,.657));mascot.rotation.order='YXZ';mascot.rotation.y=angle;
  k.group.add(mascot);
  k.tick(t=>{
    mascot.position.y=4.63+.071*Math.sin(2*t+i);
    mascot.rotation.z=.117*Math.sin(1.49*t+i)
  });
  for(const s of [-1,1]){
    p.rod([s*w*.45,5.86,.27],[s*w*.45,5.86,.92],.044,iron);
    p.cyl(s*w*.45,5.78,.92,.177,.173,brass,.091);
    p.ball(s*w*.45,5.667,.92,.102,.08,.117,cream,true);
    p.glow(s*w*.45,5.66,.93,1.476,color)
  }
  k.pool(x,z,angle,7.86,5.58,color)
}
export function seaGift(k,i,alt){
  const toy=paintedModel(q=>friend(q,i,alt)),x=.399;
  const scale=[.205,.193,.301,.271][i];
  toy.scale.setScalar(scale);
  toy.position.set(x,i===1?.617:.504,i===0?.276:.221);k.group.add(toy);
  if(i===0){
    k.box(x,.5,.183,.505,.408,.046,0xc37148);
    k.box(x,.5,.216,.473,.376,.021,white);
    k.box(x,.5,.233,.424,.331,.018,alt?0x2d4779:0x934956)
  }else if(i===1){
    k.cyl(x,.392,.211,.113,.256,alt?0xf397ac:0x64bdca,.142,true);
    k.cyl(x,.523,.211,.155,.039,white);
    k.cyl(x,.369,.211,.121,.055,0xffd573,.128,true)
  }else if(i===2){
    k.cyl(x,.73,.222,.046,.068,brass);
    k.glow(x,.51,.233,.925,pairs[i][+alt])
  }else k.rod([x,.153,.205],[x,.47,.205],.023,0xffc06c)
}
