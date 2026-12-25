// Small-displacement ride model. The existing terrain pose carries the
// height and tangent of the road. Model deviations from it in SI units,
// linearized around the loaded equilibrium (including the tire deflection).
const {min,max,abs,exp,ceil,atan}=Math
const mass=1575,front=.562,base=2.715,track=1.575,cg=(front-.5)*base
const pitchI=mass*1.205**2,rollI=mass*.701**2
const speedLimit=v=>min(4.65,max(-4.65,v))
const sat=(x,m)=>min(m,max(-m,x))
function corner(i){
 const f=i<2,mu=f?48:44,share=f?front:1-front
 const tangent=mass*share*.5
 return {mu,staticLoad:(mu+tangent)*9.81,tire:f?220000:210000,
  arm:(f?.5:-.5)*base-cg,across:(i%2-.5)*track,k:f?32900:29300,c:f?2610:2310,
  bar:f?8180:5010,displacement:0,rate:0,u:0,du:0,from:0}
}

export function struts(){
 const corners=[0,1,2,3].map(corner)
 let h=0,v=0,pitch=0,r=0,roll=0,w=0
 function rest(road,ride){
  const [fl,fr,rl,rr]=road
  pitch=(fl+fr-rl-rr)/2/base
  roll=(fr+rr-fl-rl)/2/track
  h=(fl+fr+rl+rr)*.25+cg*pitch
  v=r=w=0
  for(let i=0;i<4;i++){
   const t=corners[i]
   t.u=t.from=road[i]
   t.du=0;ride.contact[i]=1
  }
 }
 function step(p,dt,road,cold,ride){
  if(cold)rest(road,ride)
  // Semi-implicit integration at 360 Hz or faster for the stiff tire
  // modes. Interpolate the road sample between successive axle updates.
  const elapsed=min(.1,max(0,dt)),n=max(1,ceil(elapsed*360)),step=elapsed/n
  const filter=1-exp(-step*38)
  for(let j=0;j<n;j++){
   for(let i=0;i<4;i++){
    const b=corners[i]
    b.displacement=b.u-h-b.arm*pitch-b.across*roll
    b.rate=b.du-v-b.arm*r-b.across*w
   }
   let up=0,tip=0,bank=0
   for(let i=0;i<4;i++){
    const b=corners[i]
    const spring=b.displacement,rate=b.rate
    // Rebound carries more damping. The bypass limits force on a sharp
    // curb, while the bump stops still resist the last 25 mm of travel.
    const damping=b.c*(rate>0?.87:1.23)*(1-.48*abs(rate)/(.36+abs(rate)))
    const stop=max(0,spring-.087)+min(0,spring+.112)
    const F=b.k*spring+rate*damping+stop*121000+b.bar*(spring-corners[i^1].displacement)
    const surface=b.from+(road[i]-b.from)*(j+1)/n
    // A wheel over a deep pothole may unload entirely. Do not model a
    // tensile tire spring pulling the wheel down into the hole.
    const load=max(0,b.staticLoad+b.tire*(surface-b.u)-b.du*274)
    b.du=speedLimit(b.du+step*(load-b.staticLoad-F)/b.mu)
    b.u+=step*b.du
    if(b.u<surface-.034){b.u=surface-.034;b.du=max(0,b.du)}
    ride.contact[i]+=(min(2.38,load/b.staticLoad)-ride.contact[i])*filter
    up+=F;tip+=b.arm*F;bank+=b.across*F
   }
   v+=step*up/mass;r+=step*tip/pitchI;w+=step*bank/rollI
   h+=step*v;pitch+=step*r;roll+=step*w
  }
  ride.y=h-pitch*cg
  ride.pitch=atan(pitch);ride.roll=atan(roll)
  for(let i=0;i<4;i++){
   const b=corners[i]
   b.from=road[i]
   const body=h+b.arm*pitch+b.across*roll+(p.pitch||0)*(b.arm+cg)+(p.roll||0)*b.across
   ride.travel[i]=sat(b.u-body,.129)
  }
  ride.heaveSpeed=v;ride.pitchRate=r;ride.rollRate=w
 }
 return {step}
}
