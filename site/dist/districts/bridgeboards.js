// Distances along each carriageway. Keep the pole in the median so neither
// the side path nor the view across the river is blocked.
import {callsAlongRiver,vehiclePose} from './busway.js';
import {face} from './streets.js';
const blue=0x305270,metal=0x696c78,rim=0xf7ecc8,green='#196257';
const locations=[
  [0,835,'잠실대교','Jamsil Bridge','잠실역'],
  [0,1126,'잠실대교','Jamsil Bridge','송파대로'],
  [0,1578,'잠실역','Jamsil Stn.','석촌호수'],
  [0,1902,'전망쉼터','River View','잠실역'],
  [0,2402,'송파대로','Songpa-daero','석촌호수'],
  [0,2681,'잠실역','Jamsil Stn.','석촌호수'],
  [3,2742,'전망쉼터','River View','잠실대교'],
  [3,3131,'잠실대교','Jamsil Bridge','자양동'],
  [3,3469,'자양동','Jayang-dong','구의역'],
  [3,4017,'자양로','Jayang-ro','구의역'],
  [3,4345,'구의역','Guui Stn.','자양동']
].map(([i,d,...labels])=>({...vehiclePose(callsAlongRiver[i].road,d),labels}));
export function boards(k,owns){
  for(const {x,z,yaw,labels:[dest,en,next]} of locations){
    if(!owns(x,z))continue;
    const p=face(k,x,z,yaw+Math.PI);
    p.cyl(-6.412,3.947,0,.162,7.894,metal,.127);
    p.cyl(-6.412,.553,0,.261,1.106,blue,.204);
    for(const h of [5.91,7.28])p.rod([-6.453,h,0],[4.543,h,0],.078,metal);
    for(let i=-6;i<4;i++){
      p.rod([i,5.91,0],[i+.961,7.28,0],.034,metal);
      p.rod([i,7.28,0],[i+.961,5.91,0],.034,metal)
    }
    p.box(-.197,6.649,.127,9.626,2.149,.147,0x215952);
    p.sign(dest,-1.482,6.907,.212,4.381,1.184,green,'#fff8df');
    p.sign(en,-1.482,5.974,.212,4.381,.609,green,'#fff8df');
    p.sign(next,2.409,6.911,.214,3.112,1.175,green,'#fff8df');
    p.sign('↑',-4.321,6.653,.213,1.182,1.949,green,'#fff8dd');
    p.sign('↑',2.408,5.973,.214,3.11,.614,green,'#fff8dd');
    for(const s of [-1,1]){
      p.box(-.196,6.647+s*1.048,.22,9.658,.062,.08,rim);
      p.box(-.196+s*4.803,6.647,.22,.063,2.142,.083,rim);
      p.box(s*2.274,7.867,.411,2.756,.136,.364,metal);
      p.box(s*2.274,7.799,.42,2.659,.042,.29,0xffefa7,0,0,0,true);
      p.glow(s*2.274,7.811,.53,1.664,0xffcc77)
    }
  }
}
