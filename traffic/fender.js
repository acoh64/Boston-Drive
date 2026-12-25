import {enamel,plastic,groove,steel,seal,lerp,mix} from './press.js'
import {wheel} from './wheels.js'
const {max,min,abs,sin,cos,PI,hypot}=Math
const sat=v=>max(0,min(1,v))

export function contours(S){
 const {A,C,L,W,base,r,z0,z1,nose,belt,tail,van,pickup,suv}=S
 const end=L-.264
 const shoulder=z=>belt+.025*sat((z-A)/(C-A))-.014
 function line(z){
  const a=sat((z-A)/(-end-A)),b=sat((z-C)/(end-C))
  return mix(mix(shoulder(z),nose,a*(.55+.45*a)),tail,b)
 }
 const lift=e=>e<0?nose:tail
 function width(z,y){
  const ht=line(z),t=sat((y-base)/(ht-base))
  const foot=.072*max(0,1-t*5)
  const tuck=(van?.033:.055)*max(0,(t-.823)/.177)**2
  const belt=.008*max(0,1-abs(t-.769)*15)
  const opening=min(abs(z-z0),abs(z-z1))
  const flare=.019*max(0,1-abs(hypot(opening,max(0,y-r))-r-.052)*7)
  return W-.023+.009*sin(PI*t)-foot-tuck+flare+belt
 }
 const side=(s,z,y,k=0)=>[s*(width(z,y)+k),y,z]
 function endPoint(e,u,y,k=0){
  // Parameterized end caps keep the lamps, split lines, plates and grille
  // on the same stamped surface instead of hovering off a flat bumper.
  const t=sat((y-base)/(lift(e)-base)),q=abs(u)
  const noseIn=.061*max(0,1-6.2*t)+.054*sat((t-.711)/.289)**2
  const delta=.264*q**8+(.066*q*q+noseIn)*(1-q**4)
  return [u*width(e*end,y),y,e*(L+k-delta)]
 }
 const footing=suv||pickup?.247:van?.321:.217
 return {end,endPoint,side,width,line,lift,footing}
}
export function coachwork(B,S,Q,close){
 const {A,C,r,z0,z1,kind,P,W,L,belt,base,van,pickup,suv}=S
 const {end,width,side,line,footing,lift,endPoint}=Q
 const {block,sheet,panel}=B
 const h=[0,footing,.405,.694,.762,.816,.88,.943,1]
 const low=suv||pickup||van?plastic:enamel
 const arc=r+(pickup||suv?.064:.043),archTrim=suv?0x282830:pickup?plastic:enamel
 const rises=close?12:6
 function moulding(y1,y2,u,v,C){
  sheet(close?6:3,1,(i,j)=>side(-1,mix(u,v,i),mix(y1,y2,j),.009),C)
  sheet(close?6:3,1,(i,j)=>side(1,mix(v,u,i),mix(y1,y2,j),.009),C)
 }
 // Continuous surface nodes run over each actual wheel aperture and into
 // the lower door folds. Only the wells have an underside lining.
 const samples=[]
 function sill(z){samples.push([z,base])}
 const neck=r+(pickup||suv?.036:.022)
 const stops=[-end,z0-arc,z0+arc,z1-arc,z1+arc,end]
 function straight(u,v,n,...breaks){
  for(let i=0;i<n;i++)sill(mix(u,v,i/n))
  for(const z of breaks)if(z>=u+.017&&z<=v-.017)sill(z)
 }
 function well(z){
  sill(z-arc)
  for(let i=0;i<=rises;i++){
   const a=PI*i/rises
   samples.push([z-arc*cos(a),neck+arc*sin(a)])
  }
 }
 straight(stops[0],stops[1],close?3:1,A)
 well(z0)
 straight(stops[2],stops[3],close?9:3,A,P,C)
 well(z1)
 straight(stops[4],stops[5],close?3:1,C)
 sill(end)
 samples.sort((a,b)=>a[0]-b[0])
 const joints=close?h:[0,footing,.72,.88,1]
 function levels(z,y){
  const t=line(z)
  return joints.map((q,i)=>i?i===1?min(max(y+.046,base+(t-base)*q),t-.007):mix(y,t,q):y)
 }
 for(const s of [-1,1]){
  for(const z of [z0,z1]){
   wheel(B,s,z,r,W,kind,close)
   const offset=arc+.005
   sheet(rises,1,(u,v)=>{
    const y=neck+sin(PI*u)*offset,Z=z-cos(PI*u)*offset
    return [s*mix(width(Z,y)+.003,W-.361,v),y,Z]
   },0x0f1114)
   for(const q of [-1,1]){
    const Z=z+q*arc
    if(q===1)block(s*(W-.349),.5*(base+neck+offset),z,.041,neck+offset-base+.007,2*offset+.006,seal)
    panel(side(s,Z,base),side(s,Z,neck),[s*(W-.337),neck,Z],[s*(W-.337),base,Z],seal)
   }
  }
  // Share normals between neighbouring panels along the length of each
  // pressing while keeping the rocker and character lines sharp.
  const fields=samples.map(([z,y])=>levels(z,y).map(a=>side(s,z,a)))
  const len=fields.length
  for(let j=1;j<joints.length;j++){
   sheet(len-1,1,(u,v)=>{
    const t=(s<0?u:1-u)*(len-1),i=min(len-2,Math.floor(t))
    return lerp(lerp(fields[i][j-1],fields[i+1][j-1],t-i),lerp(fields[i][j],fields[i+1][j],t-i),v)
   },u=>{
    if(j>1)return enamel
    const k=Math.round((s<0?u:1-u)*(len-1))
    return samples[k][1]>base+.001?archTrim:low
   })
  }
  for(const z of [z0,z1]){
   const lip=pickup||suv?.049:.028
   sheet(rises,1,(u,v)=>{
    const a=PI*u,k=arc+v*lip
    return side(s,z-k*cos(a),neck+k*sin(a),.008+.007*(1-v))
   },archTrim)
  }
  if(!close)continue
  const lower=base+.091
  const frontDoor=max(z0+arc+.013,A+.146),second=pickup?C-.055:z1+.095
  for(const [a,b] of [[frontDoor,A+.153],[P-.038,P+.011],[second-arc-.037,second]]){
   const start=b===second?base+.014:lower
   sheet(1,15,(u,v)=>{
    const t=v*v*(3-2*v),z=mix(a,b,t)+u*.009
    return side(s,z,mix(start,line(z),v),.005)
   },groove)
  }
  if(van){
   for(const z of [1.382,2.211])sheet(1,12,(u,v)=>side(s,z+u*.012,mix(z===1.382?.824:base+.125,line(z),v),.007),groove)
   sheet(8,1,(u,v)=>side(s,mix(-.208,2.226,u),mix(.454,.603,v),.015),plastic)
  }
  for(const Z of van?[P-.117,P+.259]:[P-.185,second-.137]){
   const y=line(Z)-.097
   B.oval(s*(W-.027),y,Z,.025,.038,.117,0x29282a,9,4)
   block(s*(W+.005),y+.01,Z,.057,.032,.178,suv?steel:enamel)
   block(s*(W+.011),y+.006,Z+.088,.054,.027,.015,0x393f3e)
  }
  if(pickup){
   block(s*.899,.281,.019,.177,.068,2.264,plastic)
   block(s*.964,.278,.019,.054,.04,2.231,steel)
   sheet(1,11,(a,b)=>side(s,C+.101+.016*a,mix(.392,line(C+.101),b),.008),groove)
  }
 }
 moulding(base+.105,base+.124,z0+arc+.018,z1-arc-.025,plastic)
 if(close)moulding(base+.128,base+.143,z0+arc+.009,z1-arc-.019,suv?steel:0x3c4146)
 // Bumper ends follow the exact same section stations at each corner.
 for(const e of [-1,1]){
  const row=levels(end*e,base)
  const M=close?24:12
  for(let j=1;j<row.length;j++)
   sheet(M,1,(u,v)=>endPoint(e,(2*u-1)*e,mix(row[j-1],row[j],v)),j===1?low:enamel)
 }
 block(0,base+.136,0,(W-.292)*2,.241,2*L-.25,seal)
}
