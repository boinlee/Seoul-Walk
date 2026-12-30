// © OpenStreetMap contributors. South edge of building 6161300, eighth
// interval boundary plus half a bay. Project the pin onto packed road 196797.
const [x,z,a,b]=[14895.2,5494.6,15026.7,5550.9];
const angle=Math.atan2(z-b,a-x),c=Math.cos(angle),s=Math.sin(angle);
const bay=8,n=Math.ceil(Math.hypot(a-x,b-z)/7.15);
const r=(bay+.5)/n;
const target=[x+(a-x)*r+s*.093,z+(b-z)*r+c*.093];
const [u,v]=[14501.3,5330],dx=14995.3-u,dz=5542.9-v;
const t=((target[0]-u)*dx+(target[1]-v)*dz)/(dx*dx+dz*dz);
export const whale={
  key:'orca',name:'건대입구역 고래극장',short:'고래극장',grove:true,
  spot:[u+t*dx,v+t*dz],target,angle,c,s,span:3.49,
  button:'고래와 사진 찍기',view:'열차 아래 작은 바다',radius:6.3,pitch:-.086
};
export const whaleStart=[whale.key,whale.name,...whale.spot,angle,whale.pitch];
export const onStage=(x,z)=>Math.abs(x-target[0])<.01&&Math.abs(z-target[1])<.01;
export const whalePoint=(u,v)=>[target[0]+u*c+v*s,target[1]-u*s+v*c];
