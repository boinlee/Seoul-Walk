import {face,iron} from './streets.js';
const black=0x253347;
export function signal(k,x,z,a){
  const p=face(k,x,z,a),light=0x65ffbd;
  p.cyl(0,1.586,0,.078,3.172,iron);p.cyl(0,.173,0,.159,.347,black,.119);
  p.box(0,2.678,.082,.511,1.017,.241,black);
  p.box(0,3.218,.166,.581,.063,.59,black);
  for(const y of [2.433,2.918])p.rod([0,y,.185],[0,y,.224],.21,0x222739);
  p.ball(.016,2.557,.244,.045,.048,.017,light,true);
  for(const [u,v,w,h] of [[.01,.09,-.026,-.025],[-.02,-.012,-.12,-.121],[-.026,-.016,.087,-.127],[-.004,.07,-.12,.013],[.004,.069,.108,.002]])
    p.rod([u,2.44+v,.247],[w,2.44+h,.247],.021,light,true);
  p.glow(0,2.44,.27,1.263,light);
  p.wall(0,0,.173,.173,1.8)
}
