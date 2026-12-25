// Joint-local clothing, in millimetres. Coarser views keep the same
// silhouettes and omit small trim rather than changing the outfit flags.
const {sin,cos,PI,abs,min,floor}=Math
const paper=0xf1eee6,rubber=0x40444a
const subset=(rows,indices)=>indices.map(i=>rows[i])
const mix=(a,b,t)=>a+(b-a)*t

function sneaker({section,patch,shades,sharp,mid},side){
 const {shoes,lining,accent}=shades
 // The flat rim is 86 mm below the ankle. Heel and toe at +69 and
 // -180 mm match the two sole pivots used by the step solver.
 const profile=[
  [-86,-55.5,0,0,.57,rubber],[-86,-55.5,55,124.5,.73,rubber],
  [-80,-55,61,127,.88,rubber],[-77,-55,62,127,.91,paper],
  [-60,-55,62,128,1,paper],[-57,-55,61,128,.81,shoes],
  [-49,-54,61,126,1,shoes],[-35,-47,59,118,.99,shoes],
  [-28,-33,57,100,.86,shoes],[-14,-11,54,78,1,shoes],
  [6,0,52,62,.93,shoes],[15,3,49,56,.76,lining],[14,4,43,46,.55,lining]
 ]
 const rings=sharp?profile:subset(profile,mid?[0,1,2,3,4,5,7,8,10,12]:[0,1,3,4,5,7,10,12])
 function shape(row,t,raise=0){
  const [y,z,w,d,val,k]=row,s=sin(t),c=cos(t)
  return [w*s*(1+.128*c)-side*min(4,w*.1)*c*c+1.08*raise*s,
   y+raise*1.3,z-d*c*(1+.153*s*s)-raise*c,val,k]
 }
 patch(sharp?14:mid?10:6,rings.length-1,shoes,(u,v,i,j)=>shape(rings[j],u*PI*2),true)
 if(!mid)return
 function panel(t,v,lift){
  const i=min(10,floor(v)),a=shape(profile[i],t,lift),b=shape(profile[i+1],t,lift)
  return [mix(a[0],b[0],v-i),mix(a[1],b[1],v-i),mix(a[2],b[2],v-i)]
 }
 // Tongue and crossed laces follow the instep, independent of toe roll.
 patch(4,4,lining,(u,v)=>[...panel((u-.5)*.86,7.45+3.11*v,1.7),.76+.26*sin(u*PI)])
 if(sharp)for(let i=0;i<4;i++)for(const s of [-1,1]){
  patch(3,1,paper,(u,v)=>panel((u-.5)*s*.937,7.719+.52*i+.422*u+.094*v,s<0?4.2:5.1))
 }
 // Layered ankle quarter and heel tab on the outside.
 patch(3,2,accent,(u,v)=>panel(side*(.93+.94*u+.195*v),6.21+1.49*v+.66*sin(u*PI),2.86))
 if(sharp)patch(2,3,lining,(u,v)=>panel(PI+(u-.5)*.55,6+v*4.69,3.24))
}

function hand({section,strand,ball,shades,sharp,mid},s){
 const {skin}=shades
 if(!mid){ball(0,-51,-3,25,72,44,skin);return}
 section([[0,-83,-3,16,33,.87],[0,-68,-2,21,40],[0,-46,-2,24,43],
  [0,-19,0,22,34],[0,5,0,22,28,.84],[0,12,0,14,23,.63]],skin,sharp?8:6)
 strand([[-8*s,-19,-19,14],[-18*s,-34,-31,15],[-23*s,-53,-44,12],
  [-29*s,-72,-42,10],[-31*s,-77,-39,4]],skin,sharp?6:4)
 for(let i=0;i<4;i++){
  const z=i*17-26,tip=[118,125,119,106][i]
  const finger=[[0,-66,z,10,9,.83],[-3*s,-84,z,10.3,9.5],
   [-11*s,-(tip-13),z,9.6,8.4],[-22*s,-tip,z*.923,7.3,7.5],[-26*s,-tip,z*.911,3,4,.84]]
  strand(sharp?finger:subset(finger,[0,2,4]),skin,sharp?5:4)
 }
}

function trousers(F,s,L){
 const {select,section,sharp,mid,n,m,extras,shades}=F
 const {legs,skin,sock}=shades
 function fold(p,u,v,a,c){
  const side=abs(a)
  if(sharp){
   const w=sin(u*16+v*19),crease=sin(v*39+4*a)
   p[0]+=a*(2.81*w+1.18*crease)
   p[2]-=c*(2.51*crease+1.34*w)
   p[3]*=.946+.07*crease+.041*w
  }
  p[3]*=side>.91?.83:1
 }
 select(L,-extras.shorts)
 const upper=[[0,-479,-5,23,26,.72],[0,-457,-5,53,56,.93],[0,-420,-6,67,74],
  [0,-385,-3,67,73,.85],[0,-350,2,64,73,.97],[0,-196,0,79,97],
  [-4*s,-105,3,86,101],[-7*s,-55,3,82,94],[-7*s,-8,1,68,84,.87],[-8*s,25,0,46,63,.65]]
 section(sharp?upper:subset(upper,mid?[0,1,2,4,5,7,9]:[0,2,5,7,9]),legs,n,fold)
 select(L,extras.shorts)
 const thigh=[[0,-477,-6,21,25,.97],[0,-457,-6,49,54],[0,-431,-6,62,69],[0,-391,-3,62,67],
  [0,-344,-2,69,77],[0,-298,0,74,87,.86],[0,-262,0,74,88,.7]]
 section(sharp?thigh:subset(thigh,[0,2,4,6]),skin,mid?n-2:n)
 const shorts=[[0,-309,0,75,88,.69],[0,-307,0,84,96,.793],[0,-298,0,84,96],[0,-284,1,82,94,.88],
  [-2*s,-167,1,86,107],[-6*s,-79,4,84,97],[-7*s,-22,1,69,86,.91],[-7*s,22,0,49,62,.78]]
 section(sharp?shorts:subset(shorts,mid?[0,1,3,5,7]:[1,5,7]),legs,n,fold)

 select(L+1,extras.shorts)
 const shin=[[0,-428,2,39,47,.78],[0,-329,5,45,51],[0,-207,12,61,69],
  [0,-157,13,67,74],[0,-83,6,56,63],[0,-41,1,55,61,.98],[0,-4,-2,55,62],
  [0,24,-1,44,47],[0,39,0,19,23,.79]]
 section(sharp?shin:subset(shin,mid?[0,1,3,5,6,8]:[0,3,5,6,8]),sock,mid?n-2:n)
 section([[0,-436,0,44,49,.73],[0,-363,2,49,55],[0,-336,4,51,58,.87]],paper,mid?m:n)
 select(L+1,-extras.shorts)
 const calf=[[0,-424,0,64,72,.69],[0,-416,0,65,73],[0,-399,1,60,70,.79],
  [0,-376,2,63,69],[0,-339,6,58,65,.89],[0,-213,9,67,72],[0,-154,11,73,80],
  [0,-78,4,66,72],[0,-54,0,69,74,.79],[0,-33,-2,66,73],[0,0,-5,66,73],
  [0,35,0,54,58,.89],[0,53,0,24,29,.71]]
 section(sharp?calf:subset(calf,mid?[0,1,4,6,8,10,12]:[0,4,6,10,12]),legs,n,fold)
 select(L+2)
 sneaker(F,s)
}

function sleeves(F,s,A){
 const {select,section,sharp,mid,n,m,extras,shades}=F
 const {coat,skin}=shades
 const shoulder=[[-s*4,-92,0,66,73],[-s*4,-23,1,67,75],[-s*4,7,0,65,72],
  [-s*13,33,1,56,62],[-s*24,46,1,45,46],[-s*38,50,1,9,12,.93]]
 function weave(p,u,v,a,c,lower=false){
  if(sharp){
   const crease=sin(36*v+4*a*s)*(.7-.4*v),billow=sin(19*u-7*v)
   p[0]+=a*(2.82*billow+3.26*crease)
   p[2]-=c*(1.27*billow+3.8*crease)
   p[3]*=.968+.09*crease+.039*billow
  }
  if(p[1]>10)p[1]-=s*a*11*min(1,(58-p[1])/22)
  if(a*s<-.63)p[3]*=.74
  const d=abs(p[1]+(lower?0:297))
  if(d<59)p[3]=mix(.926,p[3],min(1,Math.max(0,(d-23)/36)))
 }
 select(A,-extras.tee)
 const sleeve=[[0,-344,3,16,20,.78],[0,-322,2,44,46,.93],[0,-295,1,54,58],
  [0,-265,-2,52,57,.81],[0,-233,2,55,62],[0,-161,1,61,68],...shoulder]
 section(sharp?sleeve:subset(sleeve,mid?[0,2,4,6,8,9,11]:[0,2,6,8,11]),coat,mid?n-2:n,weave)
 select(A,extras.tee)
 const biceps=[[0,-339,3,17,19,.98],[0,-318,2,42,45,1],[0,-293,1,48,52],
  [0,-262,-1,47,51],[0,-222,-4,53,59],[0,-139,0,57,66,.68]]
 section(sharp?biceps:subset(biceps,[0,2,4,5]),skin,mid?m:n)
 const tee=[[0,-165,1,57,65,.59],[0,-164,1,68,76,.82],[0,-154,0,68,77],[0,-148,0,66,76,.88],...shoulder]
 section(sharp?tee:subset(tee,mid?[0,1,4,6,7,9]:[1,4,6,9]),coat,n,weave)

 select(A+1,extras.tee)
 const forearm=[[0,-258,0,23,27,.86],[0,-204,1,27,31],[0,-131,-3,37,44],
  [0,-73,0,45,51],[0,-27,0,43,47],[0,-2,2,41,45],[0,22,2,34,33],[0,34,2,18,21,.83]]
 section(sharp?forearm:subset(forearm,mid?[0,2,3,5,7]:[0,3,5,7]),skin,m)
 select(A+1,-extras.tee)
 const cuff=[[0,-246,0,32,34,.76],[0,-241,0,36,37,.86],[0,-209,1,38,40,.89],
  [0,-205,1,37,39,.64],[0,-201,1,47,47,.88],[0,-172,1,48,50],[0,-149,2,45,48,.84],
  [0,-111,0,50,56],[0,-56,1,53,58],[0,0,1,50,53],[0,26,1,38,42],[0,41,2,18,22,.87]]
 section(sharp?cuff:subset(cuff,mid?[0,2,4,6,8,9,11]:[0,4,8,9,11]),coat,mid?n-2:n,
  (p,u,v,a,c)=>weave(p,u,v,a,c,true))
 select(A+2,s>0&&mid?-extras.grip:0)
 hand(F,s)
}

export function tailoring(F){
 const params=F.sharp?{...F,n:12,m:8}:F
 for(const s of [-1,1]){
  trousers(params,s,s<0?2:5)
  sleeves(params,s,s<0?8:11)
 }
}

// Shared shirt pattern. The bands use the same waist and chest samples
// as the torso, so zips and welts stay on curved fabric. Leave the first
// four rows available for the tennis team's tucked-in jersey.
export function torso({section,patch,strand,select,sharp,mid,n,extras,shades,kit}){
 const {coat,skin,legs,lining,accent}=shades
 select(0)
 const rows=[
  [0,-47,2,178,132,.73],[0,-44,1,202,146,.86],[0,-26,1,198,146,.93],[0,-9,1,194,139,.87],
  [0,15,1,192,138,.84],[0,32,2,194,140,.97],[0,81,2,182,125,.82],
  [0,148,1,168,114,.91],[0,205,-1,162,118,.98],[0,305,-2,182,133,1],
  [0,351,1,189,127,1],[0,407,3,209,111,1],[0,443,7,183,93,.94],
  [0,460,8,123,83,.91],[0,474,7,86,71,.75],[0,477,8,48,48,.68]]
 kit?.cut?.(rows)
 const cloth=sharp?rows:subset(rows,mid?[0,1,4,7,9,11,12,14,15]:[0,1,7,9,11,14,15])
 function shape(p,u,v,s,c){
  if(sharp){
   const folds=sin(v*32+s*5)
   p[2]-=c*(3.42*folds+1.8*sin(u*14*PI-v*7))
   p[3]*=.957+.051*sin(v*39+2*s)+.054*cos(u*20*PI-v*8)
  }
  if(abs(s)>.8)p[3]*=.81
  if(p[1]>400)p[1]-=abs(s)**3*8
 }
 section(cloth,coat,n+4,shape)
 if(!kit?.cut){
  section([[0,-90,10,73,66,.69],[0,-83,9,116,87,.81],[0,-62,7,151,97,.88],
   [0,-36,4,166,108,.9],[0,0,0,152,101,.91],[0,23,1,141,96,.78]],legs,n,
   (p,u,v,s,c)=>{
    p[1]+=18*c*(1-v)
    p[3]*=abs(s)<.09?.88:1
   })
 }
 section([[0,426,5,72,65,.65],[0,504,-1,52,55,.82],[0,567,-9,51,54,.88]],skin,n)
 section([[0,446,5,105,96,.68],[0,467,4,104,98],[0,481,3,90,85],[0,486,3,51,54,.81]],lining,n,
  (p,u,v,s,c)=>{p[1]-=6*c})
 if(!mid)return
 function front(x,y,inset){
  let i=1
  while(i<cloth.length-1&&cloth[i][1]<y)i++
  const a=cloth[i-1],b=cloth[i],t=(y-a[1])/(b[1]-a[1])
  const s=x/mix(a[3],b[3],t),c=Math.sqrt(1-s*s)
  const p=[x,y,mix(a[2],b[2],t)-mix(a[4],b[4],t)*c-inset,1]
  shape(p,Math.asin(s)/(2*PI),(i-1+t)/(cloth.length-1),s,c)
  return p.slice(0,3)
 }
 // Bevel thin trim against the cloth instead of drawing an unseen back.
 function badge(x,y,z,a,b,k,rear=false){
  patch(3,1,k,(u,v)=>[x+(2*u-1)*a,y+(2*v-1)*b,z+(rear?1:-1)*2*sin(u*PI),.72+.31*sin(u*PI)],false,rear)
 }
 // A jersey has its own neckline and never uses jacket hardware.
 select(0,kit?.shirts?-(extras.tee|extras.jersey):-extras.tee)
 const zip=sharp?[-42,-26,-9,15,32,81,148,205,305,351,407,443,460]:[-42,15,148,305,407,443]
 patch(sharp?3:1,zip.length-1,coat,(u,v,i,j)=>{
  const t=u===0||u===1?.49:.92
  return [...front((u-.5)*12,zip[j],3.32),t]
 })
 if(sharp){
  badge(0,429,front(0,429,8)[2],6,8,0x787b7c)
  strand([front(0,427,13).concat(4,2),front(2,409,12).concat(4,2)],0xb5bab9,4)
 }
 for(const s of [-1,1]){
  patch(sharp?3:1,sharp?5:2,coat,(u,v)=>{
   const x=s*(76+56*v+18*u),y=38+123*v-7*u
   const tone=u===0||u===1?.77:u<.5?.39:.93
   return [...front(x,y,4+2*sin(u*PI)),tone]
  },false,s<0)
 }
 select(0,extras.hood)
 section([[0,316,104,54,53,.62],[0,369,102,129,81,.84],[0,434,79,147,98],[0,487,64,129,95,.87],
  [0,512,54,107,89],[0,507,56,90,77,.63]],coat,n,(p,u,v,s,c)=>{p[1]+=11*s-6*c})
 for(const s of [-1,1]){
  const path=[[56,459],[51,419],[46,368],[52,317+s*12]]
  strand(path.map(([x,y])=>[...front(x*s,y,13),4]),paper,4)
 }
 select(0,extras.scarf)
 section([[0,424,1,116,102,.57],[0,444,2,145,113,.83],[0,459,2,134,109,.73],
  [0,484,1,142,112,.93],[0,505,2,117,99],[0,515,6,63,68,.78]],accent,n,
  (p,u,v,s,c)=>{p[1]+=14*s-18*c*(1-v);p[3]*=.93+.095*sin(11*u-6*v)})
 strand([[69,227,-134,29,10,.76],[54,300,-144,39,13],[45,382,-128,37,17],[21,445,-99,39,22]],accent,sharp?8:6)
 select(0,extras.pack)
 section([[0,46,151,84,69,.67],[0,74,156,142,98],[0,222,150,151,112],
  [0,347,149,137,102],[0,401,134,119,87],[0,429,125,61,76,.83],[0,433,123,15,16,.76]],lining,n)
 section([[0,82,220,91,29,.64],[0,99,225,119,55,.81],[0,178,226,122,56],
  [0,209,227,111,51],[0,220,219,89,42,.86]],accent,sharp?11:8)
 if(sharp){
  strand([[-101,184,251,5],[-53,188,277,4],[0,190,283,4],[54,187,277,4],[99,184,252,4]],lining,4)
  badge(-64,173,277,5,14,0x929796,true)
  badge(0,317,258,23,18,0xb59264,true)
 }
 for(const s of [-1,1]){
  strand([[s*123,99,142,28,10],[s*186,98,0,22,14],[s*166,183,-68,26,14],
   [s*135,340,-105,25,12],[s*127,438,-75,25,12],[s*122,467,-12,21,15],
   [s*119,452,64,21,12],[s*113,397,151,21,12]],lining,sharp?6:4)
  strand([[s*141,101,106,8],[s*151,284,123,8],[s*112,397,159,7]],accent,4)
  badge(s*136,337,-120,15,13,0x484e53)
 }
}

// At the overlap of two limb caps, both sides can use the same
// spherical normal measured from their shared pivot. Fade into the
// original fabric normal away from it. This runs only at mesh creation.
export function jointNormals(geo,layout){
 const attr=geo.attributes.normal,pos=geo.attributes.position
 for(let i=0;i<attr.count;i++){
  const j=layout[i*4],y=pos.getY(i)
  let dy
  if(j===2||j===5)dy=y+.425
  else if(j===3||j===6||j===9||j===12)dy=y
  else if(j===8||j===11)dy=y+.297
  else continue
  const upper=j===2||j===5||j===8||j===11
  const reach=j<8?.084:.06
  if(abs(dy)>reach)continue
  const x=pos.getX(i),z=pos.getZ(i),length=Math.sqrt(x*x+dy*dy+z*z)
  if(length<1e-5)continue
  const t=Math.max(0,(upper?dy:-dy)/reach)
  const blend=t*t*(3-2*t)
  const X=mix(x/length,attr.getX(i),blend),Y=mix(dy/length,attr.getY(i),blend),Z=mix(z/length,attr.getZ(i),blend)
  const mag=Math.sqrt(X*X+Y*Y+Z*Z)
  if(mag>1e-5)attr.setXYZ(i,X/mag,Y/mag,Z/mag)
 }
}

// Palm, opposing thumb and individual fingers wrap the tapered cup.
// Keep the wrist's frame upright, including for the club's custom rig.
// Coordinates are relative to the wrist, facing towards local -Z.
export function holding({select,strand,section,ball,sharp,extras,shades}){
 const {skin,drink}=shades
 const x=-44,z=-88
 select(13,extras.grip)
 const palm=[[0,0,12,20,26,.8],[0,2,-21,24,34],[0,4,-49,23,42],
  [2,3,-67,17,38],[1,1,-76,12,31,.91]]
 strand(palm,skin,sharp?6:5,[0,1,0])
 const thumb=[[-9,2,-24,15],[-34,16,-31,14],[-62,29,-39,13],
  [-79,34,-54,11],[-86,39,-68,9],[-85,40,-73,4]]
 strand(sharp?thumb:subset(thumb,[0,1,2,4,5]),skin,sharp?5:4,[0,1,0])
 for(let j=0;j<4;j++){
  const y=29-18*j,r=47.4+.083*y
  const reach=[1.97,2.16,1.97,1.69][j]
  const finger=[-.38,.17,.76,1.31,reach-.125,reach].map((a,i)=>[
   x+r*cos(a),y+2.8*cos(a),z-r*sin(a),[11,10,9.61,9.32,8.77,1.4][i],i===5?1.8:9.1,i===0?.89:1])
  strand(sharp?finger:subset(finger,[0,2,3,5]),skin,4,[0,1,0])
 }
 select(13,extras.cup)
 const cup=[[x,-81,z,1,1,.6],[x,-81,z,34,34,.78],[x,-71,z,35,35],
  [x,62,z,47,47],[x,64,z,52,52,.76],[x,72,z,51,51],[x,73,z,45,45,1,drink],
  [x,85,z,28,28,1,drink],[x,89,z,2,2,1,drink]]
 section(cup,paper,sharp?10:7)
 strand([[x,76,z,4.6],[x-2,124,z,4.6],[x-20,170,z+7,4.6]],0x47936b,sharp?5:4)
 select(13,extras.cone)
 section([[x,-100,z,16,16,.81],[x,-26,z,37,37],[x,63,z,46,46],
  [x,65,z,51,51,1,paper],[x,80,z,49,49,1,paper]],0xcf944e,sharp?10:7)
 ball(x,98,z,51,48,51,drink,1,sharp?8:6)
}
