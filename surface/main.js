// Cambridge Main Street · Sidney to Portland
// Distances east of the drawing break west of Cherry. Cross-sections in
// meters, registered to the curb layer. These values describe the finished
// road, including the shift in the travel lanes through the loading bays.
const {min,max,cos,sin,abs,ceil}=Math
const U=cos(.10223),V=sin(.10223),X=-1905.11,Z=-1035.61
export const position=(u,v)=>[X+u*U-v*V,Z+u*V+v*U]
export const east=(x,z)=>(x-X)*U+(z-Z)*V
export const south=(x,z)=>(z-Z)*U-(x-X)*V

// Yellow center, followed by the two cycle spaces (both sides
// measured away from the drawing baseline, north then south).
const stations=[
 [-102,.73,3.58,5.35,5.44,7.61],
 [-93,.87,3.39,5.26,5.68,7.53],
 [-86.5,.23,4.07,6.48,5.54,7.47],
 [-82,-.36,4.43,7.01,5.54,7.34],
 [-75,-1.28,5.25,7.15,5.48,7.31],
 [-68,-1.28,5.25,7.08,5.41,7.16],
 [-53.27,-1.28,5.25,7.00,5.32,7.06],
 [-47.36,-.69,4.72,6.95,5.28,7.04],
 [-40,.026,4.04,6.76,5.25,7.02],
 [-37,.313,3.75,5.12,5.21,7.02],
 [-30,.982,3.52,5.11,5.23,7.07],
 [-27,1.056,4.08,6.18,5.18,7.08],
 [-23.71,1.07,5.18,6.90,5.11,7.09],
 [-12.49,1.09,5.18,6.9,5.10,7.13],
 [-8,1.10,3.92,5.89,5.09,7.13],
 [-5.4,1.106,3.51,5.28,5.09,7.13],
 [4.6,1.15,3.42,5.20,5.10,7.13],
 [9.16,1.16,3.36,5.32,5.16,7.15],
 [14.38,1.17,3.23,5.04,5.17,7.15],
 [26.57,1.22,3.18,5.00,5.17,7.15],
 [30.35,.92,3.17,5.00,5.17,7.15],
 [45.03,-.246,5.15,6.89,5.22,7.15],
 [57.06,-1.18,5.14,6.85,5.22,7.13],
 [105.9,-1.1,5.09,6.70,5.3,7.15],
 [112.24,-1.196,5.11,7.44,5.31,7.16],
 [123.57,-1.51,5.67,7.49,5.36,7.18],
 [131.59,-1.62,5.89,7.49,5.36,7.21],
 [223.27,-1.46,5.73,7.31,5.41,7.17],
 [229.11,-.954,5.72,7.32,5.43,7.17],
 [244.65,.395,5.69,7.37,5.45,7.26],
 [253.7,1.19,5.66,7.39,5.46,7.26],
 [282.91,1.23,5.63,7.39,5.48,7.29],
 [318.31,1.29,5.57,7.36,5.51,7.29],
 [363.01,1.36,5.48,7.27,5.55,7.34],
 [374,.51,5.48,7.33,5.63,7.33]
]

export function sample(u,out={}){
 let l=0,r=stations.length-1
 while(r-l>1){
  const k=l+r>>1
  if(stations[k][0]<=u)l=k
  else r=k
 }
 const a=stations[l],b=stations[r],w=min(1,max(0,(u-a[0])/(b[0]-a[0])))
 out.center=a[1]+w*(b[1]-a[1])
 out.north=a[2]+w*(b[2]-a[2]);out.outerN=a[3]+w*(b[3]-a[3])
 out.south=a[4]+w*(b[4]-a[4]);out.outerS=a[5]+w*(b[5]-a[5])
 return out
}

export function redrawMain(x,z){
 if(x< -2010||x> -1525||z< -1067||z> -974)return false
 const u=east(x,z),v=south(x,z)
 return u> -93.36&&u<363.23&&abs(v)<7.45||u>=-25.88&&u<=-10.25&&v< -6.8&&v> -10.86
}

const traffic={}
export function motorLane(s,dir,d,out){
 const {u,v,m}=s.main
 const center=sample(u+d,traffic).center-v-m*d
 out.l=center*dir;out.r=out.l+3.353
 return out
}
export function markMain(s){
 if(s.road.n!=='Main Street'||s.dx<.98||abs(south(s.a.x,s.a.z))>2.6)return
 const u=east(s.a.x,s.a.z),v=south(s.a.x,s.a.z),m=s.dz*U-s.dx*V
 if(u< -103||u>241)return
 s.main={u,v,m}
 const band=side=>{
  const n=ceil(s.len/.48),points=[]
  for(let k=0;k<=n;k++){
   const t=s.len*k/n,w=v+t*m
   const {center,north,south,outerN,outerS}=sample(u+t)
   let inner=side*center+3.353
   for(const [a,b,q,i,j] of loading)if(q===side&&a!==18.16&&u+t>a&&u+t<b)inner=j
   const lip=side<0?north:south,edge=side<0?outerN:outerS
   points.push(...[min(inner,lip-.12),lip,edge].map(x=>(x-w*side)*100))
  }
  return {kind:4,separated:true,strip:true,parking:0,points}
 }
 s.cycle={lanes:true,left:band(-1),right:band(1),free:0}
}

// Vehicle crossings, loading zones, and setbacks for the crosswalks.
// Sidewalk cuts and driving space have deliberately different extents.
const crossings=[
 [[-93,-86.5],[-62.61,-56.52],[-23.71,-12.49],[9.16,45.03],[49.46,55.57],
 [89.7,99.49],[112.24,123.07],[177.53,182.1],[209.86,214.44],[244.31,248.88],
 [272.42,276.99],[306.53,311.1],[352.87,357.44],[366.74,381.03]],
 [[-84.73,-80.15],[-45.99,-41.16],[-29.05,-24.48],[-18.87,-14.3],[-9.18,-3.7],
 [8.69,32.72],[115.06,123.57],[234.61,243.66],[282.91,293.5],[369.76,379.9]]
]
const gap=[[[45.03,49.46],[106,112.24],[229.18,232.62],[363.18,366.74]],
 [[45.03,49.46],[108.91,115.06],[229.18,232.62],[363.18,369.76]]]
export const loading=[
 [-71.2,-53.27,1,2.11,4.52], [18.16,30.35,-1,4.99,6.655],
 [58.34,101.1,1,2.22,4.31],[131.59,220.44,1,1.77,4.21],
 [251.3,272.4,-1,2.18,4.45],[278.52,306.5,-1,2.1,4.39],[312.62,351.33,-1,2.06,4.36]
]
const between=(pairs,u)=>pairs.some(([l,r])=>u>=l&&u<r)
const rows=(a,b,spacing=4.572)=>Array.from({length:Math.floor((b-a)/spacing+.5)+1},(_,i)=>a+i*spacing)
const poles=[
 [-84.5,-79.4,-74.5,-69.92,-65.35,-54.85,-50.34,-46.1,-41.52,-37.9,-32.5,-28.2,
 -8,-4.3,.2,4.8,40.8,44.4,...rows(58.7,86.2),101,105.6,127.3,...rows(131.3,172.4),
 176,183.6,...rows(186.96,205.25),208.3,216,219.9,223.9,228.5,234.6,237.9,242.6,
 250.4,253.4,...rows(256.1,269.9),278.5,281.6,...rows(284.9,303.2),312.6,315.7,
 ...rows(322.78,350.22),359,360.9],
 [-89.9,-86.2,-78.6,-75.6,-70.2,-65.62,-61.02,-56.41,-48.09,-37.42,-32.8,-21.7,-11.7,-2.1,
 2.5,7,35.2,39.8,44.4,51.5,56.1,...rows(59.5,100.7),103.8,106.7,111.6,125.4,
 ...rows(131.3,222.7),224.3,228,233,...rows(247.7,279.6),...rows(295,363.5),365.3]
]


function bufferAt(u,side){
 const n=side>0?1:0,p=sample(u)
 let inner=3.353+side*p.center,lip=n?p.south:p.north,edge=n?p.outerS:p.outerN
 const crossing=between(crossings[n],u),empty=between(gap[n],u)
 let loadingLine=null,stop=false
 for(const [a,b,s,i,j] of loading)if(s===side&&u>=a&&u<=b){
  if(u>=18&&u<31&&side<0)break
  loadingLine=[i,j]
  inner=max(inner,j)
 }
 if(side>0&&u>=-29.05&&u<9.6)inner=4.26
 // Front tips sweep away from the travel lane at the turn.
 for(const [a,b] of [...crossings[n],...gap[n]]){
  if(side<0&&a===9.16&&u>14.3||side>0&&a===8.69)continue
  const d=u<a?a-u:u-b
  if(d>=0&&d<2.45){
   const w=min(1,d/max(.95,min(2.45,1.256*(lip-inner))))
   inner=lip-(lip-inner)*Math.sqrt(1-(w-1)**2)
   stop=true
  }
 }
 if(!n&&u>14.37&&u<39.13)inner=lip
 inner=min(lip,inner)
 const center=(lip+edge)*.5
 return {inner,lip,edge,center,crossing,empty,loadingLine,stop}
}

export function mainPosts(s,side,post){
 const n=side===1?1:0
 for(const u of poles[n]){
  const d=u-s.main.u
  if(d<0||d>=s.len)continue
  const {inner,lip}=bufferAt(u,side)
  const v=side*(lip+inner)*.5
  post(d,...position(u,v),v-s.main.v-s.main.m*d)
 }
}

export function mainPaint(run,draw,brand){
 const {s,side}=run,n=side>0?1:0
 const start=s.main.u,end=start+s.len
 const pt=(u,v)=>position(u,v*side)
 function strip(u,v,U,V,w=.146,k=0){
  const h=.5*w
  const a=pt(u,v-h),b=pt(U,V-h),c=pt(U,V+h),d=pt(u,v+h)
  draw(...a,...b,...c,k);draw(...a,...c,...d,k)
 }
 const lines=(a,b,l,r,k=0)=>{if(a>=start&&a<end)strip(a,.5*(l+r),b,.5*(l+r),abs(r-l),k)}
 if(n){
  for(const [a,b] of [[-91.75,-23.71],[-12.49,45.03],[57.06,105.9],[131.59,229.1],[244.65,282.91],[293.5,363.01]]){
   for(let u=max(start,a);u<min(b,end)-.001;u+=1.32){
    const v=min(u+1.32,b,end)
    for(const offset of [-.152,.152])strip(u,sample(u).center+offset,v,sample(v).center+offset,.106,4)
   }
  }
  for(let u=-24.61;u<=-11.1;u+=1.219)
   lines(u,u+.611,-7.363,u<-24.5?-9.31:u> -12?-8.33:-10.363)
  for(const u of [45.58,229.41])for(let i=0;i<11;i++)lines(u,u+3.057,-6.62+i*1.219,-6.012+i*1.219)
  for(const [u,l,r] of [[45.03,-.21,3.32],[229.1,-.95,2.41],[362.92,1.3,4.72]])
   lines(u-.14,u+.14,l,r)
 }
 for(const [a,b,s,i,j] of loading)if(s===side){
  for(const e of [i,j])if(min(end,b)>max(start,a))strip(max(start,a),e,min(end,b),e,.116)
  if(a===18.16){
   for(const u of [a,24.26,b])lines(u-.06,u+.06,i,j)
  }else{
   lines(a,a+.13,i,j);lines(b-.13,b,i,j)
   const m=Math.floor((b-a)/6.018)
   for(let k=1;k<m;k++){
    const u=a+(b-a)*k/m
    lines(u-.055,u+.055,i,i+.558);lines(u-.055,u+.055,j-.563,j)
   }
  }
 }
 const keys=[...stations.map(s=>s[0]),...crossings[n].flat(),...gap[n].flat(),...loading.flatMap(q=>q.slice(0,2))]
 const breaks=[max(start,-93.28),...keys.filter(t=>t>max(start,-93.28)&&t<end).sort((a,b)=>a-b),end]
 const at=u=>bufferAt(u,side)
 for(let j=1;j<breaks.length;j++){
  const a=breaks[j-1],b=breaks[j]
  if(a>=b)continue
  const h=(b-a)/ceil((b-a)/.397)
  for(let u=a;u<b-.001;u+=h){
   const v=min(b,u+h),m=(u+v)*.5,p=at(m),l=at(u+.0001),r=at(v-.0001)
   if(p.empty)continue
   if(p.crossing){
    const w=min(1.227,min(l.edge-l.lip,r.edge-r.lip)-.087)
    strip(u,l.center,v,r.center,w,2)
    const solid=!n&&m>=14.38&&m<45.03||n&&m>=8.69&&m<32.72
    if(solid||Math.floor((m-a)/.792)%3===0){
     strip(u,l.lip,v,r.lip)
     if(!n&&m>-24&&m< -10||solid&&!n||n&&m>=115&&m<124)strip(u,l.edge,v,r.edge)
    }
   }else{
    if(!p.loadingLine)strip(u,l.inner,v,r.inner)
    if(p.lip-p.inner>.084||p.loadingLine)strip(u,l.lip,v,r.lip)
   }
  }
 }
 for(let u=-90.7;u<363;u+=4.572){
  if(u<start||u>=end)continue
  const p=at(u)
  if(p.crossing||p.empty||p.stop||p.lip-p.inner<.373)continue
  const w=(p.lip-p.inner)*.406*side
  strip(u-w,at(u-w).inner,u+w,at(u+w).lip,.197)
 }
 for(const u of n?[-89,-54,20,77.8,148,213,237.3,286.9,347]:[-79.6,-49.8,-15.9,26.4,40.38,94.5,221.9,290.8,351.4]){
  const d=u-start
  if(d>=0&&d<s.len)brand(d)
 }
}


// Leave the drive-through curb cuts and the approach to each crossing open.
export function loadingBays(add){
 const kinds=[[0,-1],[3,-1],[-1,1,2,-1,0,3,-1],[0,3,-1,0,-1,2,1,-1,-1,3,-1,3,0,-1],
  [-1,1,3],[0,1,-1,3],[-1,0,-1,-1,1,0]]
 for(const [index,[a,b,side,i,j]] of loading.entries()){
  const row=kinds[index]
  for(const [k,kind] of row.entries()){
   if(kind<0)continue
   const u=a+(k+.5)*(b-a)/row.length
   const v=.5*(i+j)+(index===1?.092:0)
   const yaw=Math.atan2(-U*side,-V*side)
   add(...position(u,v*side),yaw,kind,kind===2?1:(index*7+k*9)%24)
  }
 }
}
