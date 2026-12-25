// Head dimensions and landmarks in millimetres. The rings define the
// same surface for the skull, facial features, jawline and hairline.
const {PI,sin,cos,abs,min,max,pow}=Math
const ink=0x18181c,white=0xf4eee0
const profile=[
 // height, centre depth, half-width, depth radius, tone
 [  2,-55,21,31,.67],[ 13,-44,44,51,.82],[ 31,-31,61,66,.96],
 [ 43,-26,67,74,.93],[ 54,-21,72,81,1],[ 69,-14,78,87,.98],
 [ 85, -8,81,89,1],[100, -5,83,90,.94],[109,-4,84,90,.87],
 [120, -1,84,95,.92],[130,2,85,100,1.03],[149,4,85,101,1],
 [176,  7,81,96,.9],[201,9,70,80,.8],[223,10,40,40,.75],[228,12,2,2,.72]
]
const mix=(a,b,t)=>a+(b-a)*t
function skull(y){
 let i=1
 while(i<profile.length-1&&profile[i][0]<y)i++
 const a=profile[i-1],b=profile[i],f=max(0,(y-a[0])/(b[0]-a[0]))
 return [mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3],b[3],f)]
}
// A flatter facial plane rolls into rounder temples.
const oval=c=>c>0?pow(c,.77):c
function face(x,y){
 const [z,w,d]=skull(y)
 return z-d*pow(max(0,1-(x/w)**2),.385)
}

export function portrait({patch,section,strand,select,ball,sharp,mid,extras,shades}){
 const {skin,hair,eyes,lip}=shades
 select(1)
 const rows=sharp?profile:mid?[0,2,4,6,8,10,12,14].map(i=>profile[i]):[0,3,7,12,14].map(i=>profile[i])
 patch(sharp?24:mid?14:8,rows.length-1,skin,(u,v,i,j)=>{
  const [y,z,w,d,t]=rows[j],s=sin(2*PI*u),c=cos(2*PI*u)
  const orbit=y>95&&y<121?1-.15*(1-abs(abs(s)-.4)):1
  const taper=!sharp&&c<0?1-.129*Math.max(0,(y-96)/125):1
  return [w*s*taper,y,z-d*oval(c)*taper,t*(c>0?orbit:1)]
 },true)
 if(mid){
  const nose=[
   [69,8,1,.61],[73,14,10,.71],[77,17,15,.88],[83,13,22,1.05],
   [91,12,19,1],[103,11,12,.96],[119,12,4,1],[129,16,.35,1]
  ]
  const bridge=sharp?nose:nose.filter((a,i)=>[0,2,3,5,7].includes(i))
  patch(sharp?8:4,bridge.length-1,skin,(u,v,i,j)=>{
   const [y,w,d,t]=bridge[j],a=2*u-1,x=w*a
   const wing=sharp&&(j===1||j===2)?5*sin(PI*a)**2:0
   return [x,y+(j===1?3*a*a:0),face(x,y)-.3-d*(1-a*a)**2-wing,t]
  })
  for(const s of [-1,1]){
   if(sharp)ball(s*8.6,74,-112,3.1,1.4,2,skin,.27,4)
   const ear=[[81,67,2,3,4,.8],[84,75,0,9,11,.84],[86,91,1,11,14,.93],
    [86,104,2,11,15,1],[85,111,3,5,7,1],[84,112,2,1,1,.83]]
   section(ear.map(([x,...r])=>[x*s,...r]),skin,sharp?6:5)
   if(sharp)strand([[91*s,77,-8,1,2],[93*s,92,-8,5,5],[91*s,103,-9,4,4],[87*s,104,-10,1,1]],skin,5)
   // Compress only the eye surface and upper lash line in a blink.
   const X=32*s,N=sharp?8:4
   function lid(u,v,tuck=0){
    const a=2*u-1,arc=pow(max(0,1-a*a),.72)
    const x=X+a*15.65,y=104+s*a*1.42+arc*(v*9.3-3.77)
    return [x,y,face(x,y)-1.6-arc*2.8-tuck]
   }
   select(1,0,(x,y)=>(104+s*(x-X)*.09-y)*.001)
   patch(N,sharp?3:2,0xe9e1d7,(u,v)=>[...lid(u,v),.589+.14*sin(v*PI)*sin(u*PI)])
   patch(sharp?10:6,sharp?3:1,eyes,(u,v,i,j)=>{
    const r=sharp?[0,2.75,3.5,5.22][j]:v*5.1
    const x=X-.68*s+r*cos(u*2*PI),y=104.34-r*.856*sin(u*2*PI)
    const k=sharp&&j<2?ink:eyes
    return [x,y,face(x,y)-6+.84*v*v,j===3?.49:1,k]
   },true)
   if(sharp){
    const x=X+1.52,y=106.37
    patch(4,1,white,(u,v)=>[x+1.37*cos(u*2*PI)*v,y+1.27*sin(u*2*PI)*v,face(x,y)-6.7],true)
   }
   // An uncompressed second edge keeps a fine line with the eye shut.
   let seam=0
   select(1,0,(x,y)=>(104+s*(x-X)*.09-y+seam)*.001)
   patch(N,1,ink,(u,v)=>{
    const [x,y,z]=lid(u,1,.95)
    seam=v*1.34
    return [x,y-.485+v*(1.16+1.3*sin(PI*u)),z,.82]
   })
   select(1)
   if(sharp)patch(N,1,skin,(u,v)=>{
    const [x,y,z]=lid(u,0,.12)
    return [x,y-2.6*(1-v)*sin(PI*u),z+2.6*(1-v),v?.62:.935]
   })
   patch(sharp?7:4,2,hair,(u,v)=>{
    const x=s*(13+44*u),y=122+5.18*sin(PI*u)-1.33*u+(v-.5)*(6+2.1*sin(PI*u)-5*u**3)
    return [x,y,face(x,y)-1.1-1.7*sin(v*PI),.618+v*.18]
   },false,s<0)
   select(1,extras.shades)
   patch(sharp?12:8,2,0x15191f,(u,v)=>{
    const a=2*PI*u,x=35*s+31.8*sin(a)*v
    const y=108-20*cos(a)*v
    return [x,y,-114+.0046*(x*x)+5.2*v*v,.87,y>119?0x374959:0x161a20]
   },true)
   strand([[0,113,-112,3.9],[s*31,127,-106,4.3],[s*69,117,-87,4.2],[s*91,112,4,3.6]],ink,sharp?6:4)
   select(1)
  }
  patch(sharp?10:6,sharp?5:2,lip,(u,v,i,j)=>{
   const a=2*u-1,x=22.9*a,bow=1-a*a
   const edge=47.82+3.31*a*a+.51*a
   const y=edge+bow*(v-.5)*(9.51+2.67*sin(a*PI)**2)
   const val=sharp?[.78,.97,.51,.53,.91,.85][j]:.76
   return [x,y,face(x,y)-.76-bow*(1.67+1.46*sin(2*v*PI)**2),val,v===0||v===1?skin:lip]
  })
  select(1,extras.beard)
  patch(sharp?22:14,sharp?5:3,hair,(u,v)=>{
   const a=(u-.5)*PI,s=sin(a),c=cos(a)
   const top=29+60*abs(s)**2+7*cos(2.8*s*PI)**2
   const y=mix(2,top,v),[z,w,d]=skull(y),lift=2+5.1*sin(v*PI)
   return [(w+lift)*s,y-6*(1-v),z-(d+lift)*oval(c),.735+.138*v+.066*sin(97*u)]
  })
  patch(sharp?12:6,2,hair,(u,v)=>{
   const a=u*2-1,x=31*a,y=55.83+10*v*(1-.45*a*a)-20*a*a
   return [x,y,face(x,y)-3.9-1.42*sin(v*PI),.84]
  })
 }
 select(1)
 hairline({patch,section,strand,select,ball,sharp,mid,extras,hair})
 hats({section,strand,select,sharp,mid,extras,brim:shades.brim})
}

function hairline({patch,section,strand,select,ball,sharp,mid,extras,hair}){
 const rings=[
  // Distance up the head, thickness, lift, tone
  [0,-1.86,0,.64],[0,4,.4,.8],[.12,6.8,.7,.9],[.45,10,3,.94],
  [.71,11.5,7,1],[.922,9,12,1.03],[1,.6,12,1]
 ]
 const volume=sharp?rings:mid?[0,1,3,4,5,6].map(i=>rings[i]):[1,3,4,5,6].map(i=>rings[i])
 patch(sharp?24:mid?16:8,volume.length-1,hair,(u,v,i,j)=>{
  const [t,w,lift,tone]=volume[j]
  const a=2*PI*u+.251*t,s=sin(a),c=cos(a)
  const front=162+4*s+9*sin(4.96*s-.81)**2
  const line=c>.52?front:c>.31?148:c>.07?105:c>-.25?103:120+65*c
  const y=mix(line,228,t),[z,width,d]=skull(y)
  const wave=sharp?2.83*sin(11*a+2*v)*sin(PI*v):2.87*sin(PI*v)
  return [s*(width+w+wave)-3*t,y+lift+wave-7*t*s*sin(v*PI), z-oval(c)*(d+w+wave),
   tone*(.916+.111*cos(u*2*PI*13+v*.76))]
 },true)
 if(mid){
  // Side part, short swept forelock and tapered sideburns.
  for(const s of [-1,1]){
   strand([[s*54,198,-40,9,11],[s*68,164,-49,11,16],[s*77,145,-39,10,15],
    [s*82,111,-27,5.6,9],[s*81,99,-24,1,4]],hair,sharp?7:5)
  }
  const N=sharp?9:5
  for(let i=0;i<(sharp?2:1);i++){
   patch(N,3,hair,(u,v)=>{
    const a=2*u-1,t=sin(PI*u),x=54*a-7+9*v-3*i
    const y=166+t*(i*22-13+38*v)+15*a*a+8*a-9*sin(5*u)
    const z=face(x,y)-t*(9+5*sin(v*PI)+4*i+2*v)
    return [x,y,z,.844+.137*v+.073*i]
   })
  }
 }
 select(1,extras.long)
 section([[4,-133,93,77,31,.73],[-2,-92,82,115,51,.86],[3,-57,76,114,57],
  [0,23,58,108,70],[0,91,49,101,79],[0,157,29,95,93],[0,204,21,69,78]],hair,sharp?19:mid?12:7,
  (p,u,v)=>{
   p[1]+=(1.226-v)*14*sin(u*35+v*1.24);p[3]*=.87+.126*sin(u*42+v)
   p[0]+=8*sin(v*9+u*26)*(.94-v)
  })
 if(mid)for(const s of [-1,1]){
  strand([[s*46,193,-59,21,29],[s*72,153,-45,21,26],[s*89,96,-32,17,23],
   [s*87,31,-24,23,23],[s*111,-38,-42,18,14],[s*110,-112,-56,3,6]],hair,sharp?8:5)
  if(sharp)strand([[s*63,179,-55,13,16],[s*78,124,-53,9,11],[s*83,53,-47,5,7],
   [s*102,7,-63,9,7],[s*98,-78,-77,1,3]],hair,5)
 }
 select(1,extras.bun)
 ball(0,192,102,62,52,68,hair,.93,sharp?10:mid?8:6)
 if(sharp)section([[0,163,117,45,59,.71],[0,173,117,52,63],[0,189,112,54,63]],hair,12,
  (p,u,v)=>{p[1]+=8*sin(PI*u*4+2*v)})
}

// Curved bill, shallow brow band and a stitched varsity B. The crew's
// rigid shell uses a full brim and a protective ridge instead.
function hats({section,strand,select,sharp,mid,extras,brim}){
 for(const hard of [false,true]){
  select(1,hard?extras.hardhat:extras.cap)
  const k=hard?0xfbbd26:brim
  const panels=[[0,146,4,102,122,.67],[0,154,4,105,125,.91],[0,184,5,102,123],
   [0,211,7,94,111],[0,235,7,75,82],[0,250,8,45,47],[0,253,8,2,2]]
  section(mid?panels:[panels[0],panels[1],panels[3],panels[4],panels[6]],k,sharp?18:mid?12:8,
   (p,u,v,s,c)=>{p[3]*=hard?1:.85+.137*sin(PI*u*6)**2;p[1]+=hard?0:6*c*(1-v)})
  if(hard){
   section([[0,141,-7,116,146,.73],[0,150,-7,117,147],[0,155,3,100,122]],k,sharp?16:mid?10:8)
   if(sharp)strand([[0,183,-114,11,4],[0,211,-101,12,8],[0,235,-72,12,9],[0,250,-36,12,9],
    [0,251,43,12,9],[0,235,86,12,9],[0,211,115,11,8],[0,183,125,11,4]],k,5,[0,1,0])
   continue
  }
  section([[0,145,-109,92,92,.58],[0,150,-109,92,92,.92],[0,152,-105,79,84],
   [0,153,-109,1,1]],k,sharp?16:mid?10:8,(p,u,v,s,c)=>{
    p[1]+=7-10*c-7*s*s*(1-v)*(1+c);p[0]*=1+.18*c
  })
  if(!mid)continue
  section([[0,249,8,9,11,.86],[0,258,8,7,9],[0,259,8,1,1]],k,sharp?7:5)
  if(!sharp){
   section([[0,172,-119,13,4],[0,202,-111,13,4]],0xb5202b,6)
   continue
  }
  const ribbon=[[9,18],[-4,18],[-11,13],[-11,6],[-4,1],[-11,-4],[-11,-13],
   [-5,-18],[9,-18],[9,18]]
  for(const [r,d,color] of [[4.1,0,white],[2.45,1,0xb5202b]]){
   const bar=([x,y])=>[x,189+y,-119.4+abs(x)*.137+max(0,y+5)*.487+min(0,y+5)*.098-d,r,1.6]
   strand(ribbon.map(bar),color,3)
   strand([[8,1],[-4,1]].map(bar),color,3)
  }
 }
}
