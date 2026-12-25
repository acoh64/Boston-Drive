import {wipers} from './blades.js'
import {enamel,plastic,seal,steel,lerp,mix,pane,tinted,rearStop} from './press.js'

const {abs,min,max,sin,cos,PI}=Math
const dash=0x292a2b,coal=0x15171a
export function canopy(B,G,S,Q,close){
 const {A,C,F,R,W,H,L,P,belt,inset,suv,hatch,pickup,van,seat}=S
 const {line,width,end,endPoint,lift}=Q
 const {sheet,block,pipe}=B,M=close?24:12,N=close?9:5
 // The roof, pillars, hood and tail meet on a common pair of curved rails.
 const rail=(u,t)=>{
  const a=mix(A,F,t),b=mix(C,R,t),z=mix(a,b,u)
  const k=mix(A,C,u),y=mix(line(k),H-.071,t)
  return [mix(width(k,line(k)),W-inset,t)+.019*sin(t*PI),y,z]
 }
 function window(e,u,v,h=0){
  const [x,y,z]=rail(e>0?1:0,v),camber=1-u*u
  const shape=e<0?.117:pickup||suv||van?.021:.073
  return [u*x,y+camber*mix(.03,.031,v),z+e*(h+camber*(shape+.024*sin(v*PI)))]
 }
 function glassEdge(e,t,v,h=0){return window(e,e*(t*2-1),v,h)}
 function deck(e,u,v,h=0){
  const a=endPoint(e,u,lift(e)),b=window(e,u,0)
  const mid=lerp(a,b,v)
  const z=mix(e*end,e<0?A:C,v)
  const dy=line(z)-mix(lift(e),line(e<0?A:C),v)
  const stripe=max(0,1-abs(abs(u)-.65)*6.2)*.024
  mid[0]=mix(mix(a[0],b[0],v),u*width(z,line(z)),sin(PI*v))
  mid[1]+=h+dy+sin(PI*v)*(stripe+(1-u*u)*.028)
  if(abs(u)>.99999)mid[0]=u*width(z,line(z))
  return mid
 }
 function side(s,u,t,k=0){
  const p=rail(u,t)
  p[0]=(p[0]+k)*s
  return p
 }
 function sky(u,v,h=0){
  const a=window(-1,u,1),b=window(1,u,1)
  const p=lerp(a,b,v)
  p[1]+=sin(PI*v)**.54*(.066-.015*u*u)+h
  return p
 }
 for(const e of [-1,1]){
  if(!(pickup&&e===1)){
   sheet(M,N,(u,v)=>deck(e,e*(2*u-1),v),S.police&&e<0?[0x144992,-12]:enamel)
   for(const s of [-1,1])if(close){
    const ratio=e<0?.744:.83
    sheet(1,N,(u,v)=>deck(e,s*(mix(.77,ratio,v)+.012*u),v,.004),seal)
   }
  }else{
   const mid=(C+end)*.5
   // Recessed ribbed load bed with a solid cab wall and independent gate.
   block(0,.893,C+.027,W*1.856,.676,.053,enamel)
   block(0,1.004,L-.148,W*1.7,.419,.161,enamel)
   block(0,.729,mid,W*1.784,.093,end-C+.233,coal)
   for(let i=-6;i<=6;i++)block(i*.119,.784,mid,.059,.017,end-C+.18,0x373a3e)
   for(const s of [-1,1]){
    block(s*(W-.139),.989,mid+.016,.124,.448,end-C+.112,plastic)
    block(s*(W-.088),1.22,mid+.017,.163,.048,end-C+.088,0x313336)
    block(s*.709,.813,1.596,.227,.179,.811,plastic)
   }
   sheet(M,2,(u,v)=>lerp(endPoint(1,2*u-1,lift(1)),[(2*u-1)*(W-.089),1.224,end-.015],v),enamel)
  }
  const thick=e===1&&(suv||hatch||pickup),sel=thick?tinted:pane
  const q=van&&e===1
  if(q){
   sheet(M,4,(u,v)=>glassEdge(e,u,v),enamel)
   for(const s of [-1,1]){
    sheet(5,4,(u,v)=>window(e,s*(.092+.733*u),.131+.553*v,.011),tinted)
    sheet(1,6,(u,v)=>window(e,s*(.006+.011*u),v,.011),seal)
   }
  }else{
   const left=close?.06:0,right=1-left
   G.sheet(M,close?7:3,(u,v)=>glassEdge(e,mix(left,right,u),v),sel)
   for(const s of [-1,1]){
    sheet(3,5,(u,v)=>window(e,s*(.851+.149*u),v,.007),seal)
    sheet(3,5,(u,v)=>window(e,s*(.879+.121*u),v,.015),enamel)
   }
   const stripe=(l,r,y,h,col,w=.011)=>{
    sheet(close?20:7,1,(u,v)=>window(e,mix(l,r,u),mix(y,h,v),w),col)
   }
   stripe(-.885,.885,0,.087,seal)
   stripe(-.913,.913,.939,1,seal)
   stripe(-1,1,.977,1,enamel,.014)
   if(e===1){
    stripe(-.223,.223,.914,.966,rearStop,.023)
    if(suv||hatch){
     block(0,H-.046,R+.027,(W-inset)*1.962,.059,.179,enamel)
     block(0,H-.062,R+.122,.421,.032,.017,rearStop)
     pipe(window(e,-.047,.063,.05),window(e,.533,.13,.046),.015,seal,6,.011)
    }
    if(close)for(let j=1;j<=8;j++)stripe(-.812,.812,.113+j*.085,.12+j*.085,0x554337,.002)
   }else{
    stripe(-.844,.844,.036,.088,plastic,.015)
    if(close)wipers(B,window)
   }
  }
 }
 sheet(M,N,(a,b)=>sky(1-2*a,b),enamel)
 for(const s of [-1,1]){
  sheet(1,N,(a,b)=>sky(s*(.906+.014*a),b,.004),plastic)
  // Front door, rear door and quarter light use independent surrounds.
  const a=(P-A)/(C-A),b=(P-F)/(R-F)
  const post=(v)=>mix(a,b,v)
  const trim=van?.948:pickup?.881:suv||hatch?.895:.828
  function band(l,r,m,k=0){
   sheet(2,close?7:3,(u,v)=>side(s,mix(l(v),r(v),u),v,k),m)
  }
  function glass(L,R,material,driver=false){
   if(driver)G.joint([0,belt,0,-1])
   G.sheet(close?8:3,close?6:3,(u,v)=>side(s,mix(L(v),R(v),s<0?u:1-u),v),material)
   G.joint()
  }
  const start=v=>mix(.045,.052,v),stop=v=>mix(trim+.053,trim,v)
  // Back the A and C pillar seams. No gap as the fender meets the glass.
  for(const e of [0,1])sheet(1,7,(a,b)=>lerp(side(s,e,b,.014),window(e?1:-1,s,b,.018),a),enamel)
  // The driver's sash has no duplicate surface behind it.
  glass(start,v=>post(v)-.013,pane,s<0)
  band(()=>0,v=>start(v)+.011,plastic,.009)
  band(()=>-.002,v=>start(v)-.006,enamel,.016)
  band(v=>post(v)-.031,v=>post(v)+.031,seal,.008)
  band(v=>post(v)-.001,v=>post(v)+.004,plastic,.015)
  band(v=>stop(v)-.026,()=>1.002,enamel,.011)
  band(v=>stop(v)-.044,stop,seal,.013)
  if(van){
   band(v=>post(v)+.018,()=>1,enamel,.007)
   band(v=>post(v)+.032,v=>post(v)+.036,plastic,.012)
   B.sheet(7,1,(a,b)=>side(s,mix(.48,.957,a),.28+b*.039,.021),plastic)
  }else{
   glass(v=>post(v)+.021,stop,pickup||suv?tinted:pane)
   if(!pickup)band(v=>stop(v)-.134-v*.031,v=>stop(v)-.119-v*.031,seal,.009)
  }
  for(const [from,to,k,col] of [[-.018,.064,.017,plastic],[.867,1,.014,enamel],[.836,.881,.017,seal],[.019,.043,.021,van?plastic:steel]])
   sheet(N,2,(a,b)=>side(s,a,mix(from,to,b),k),col)
  // Close the roof's shoulder roll.
  sheet(N,3,(a,b)=>lerp(side(s,a,1,.012),sky(s,a),b),enamel)
  const z=A+.355,y=line(z)+.112
  if(suv){
   for(const t of [-.264,1.425]){
    B.oval(s*.604,H+.004,t,.044,.052,.141,plastic,9,4)
   }
   pipe([s*.604,H+.043,-.264],[s*.604,H+.043,1.425],.023,steel,8)
  }
  pipe([s*(W-.114),y-.02,z+.068],[s*(W+.041),y,z+.045],.04,seal,6)
  const x=s*(W+.074)
  B.oval(x,y,z,.136,.075,.091,plastic,close?14:6,close?6:3)
  B.oval(x,y+.013,z-.011,.141,.074,.088,enamel,close?14:6,close?6:3)
  if(close)B.oval(x,y,z+.063,.113,.057,.022,steel,10,4)
 }
 if(close){
  const n=11
  B.shelter(true)
  // Sills, dash, front and rear seats, inside mirror, steering column.
  block(0,belt-.216,A+.168,W*1.593,.374,.396,dash)
  block(0,belt-.322,(A+C)/2,W*1.694,.161,C-A,coal)
  if(van)block(0,belt+.044,C-.204,W*1.57,1.035,.152,dash)
  for(const s of [-1,1]){
   block(s*(W-.199),belt-.163,(C+A)/2,.086,.289,C-A-.092,dash)
   const X=s*W*.514,y=seat[1],Z=seat[2]
   for(const z of van||pickup?[Z]:[Z,Z+.881]){
    block(X,y+.221,z+.169,.466,.518,.133,0x303034,-.092)
    B.oval(X,y+.447,z+.199,.234,.088,.071,dash,n,4)
    for(const k of [-1,1])pipe([X+k*.077,y+.469,z+.192],[X+k*.077,y+.596,z+.209],.008,steel,4)
    block(X,y+.591,z+.214,.259,.144,.128,0x262628,-.092)
    B.oval(X,y+.646,z+.218,.133,.061,.066,0x262628,12,6)
   }
  }
  const X=seat[0],Y=seat[1]+.343,Z=seat[2]-.353
  pipe([X,Y-.054,Z-.249],[X,Y,Z],.045,dash,8)
  for(let i=0;i<12;i++){
   const q=i=>[X+.161*sin(i*PI/6),Y+.157*cos(i*PI/6),Z-.034*cos(i*PI/6)]
   pipe(q(i),q(i+1),.017,coal,5,.017,false)
  }
  block(X,Y,Z,.183,.113,.051,plastic)
  block(0,H-.177,F-.058,.244,.073,.036,dash)
  B.shelter(false)
 }
}
