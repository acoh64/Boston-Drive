import {liftMesh} from './relief.js'
import {centralUpper} from './centralBlocks.js'
import {features,shopfront} from './corners.js'
import {domes,parish} from './constantine.js'
// Municipal roof and wall triangles in [east,south,height]. Window and door
// layouts use the measured wall spans, including chamfers, bays and dormers.
import blocks from './fabric.json' with {type:'json'}
import special from './special.json' with {type:'json'}
import {batch,dice,finishes} from './architectural.js'
import {landmarks} from './landmarks.js'
const {floor,min,max,ceil,round,sin,cos,hypot,PI}=Math
const white=0xfffdfa,stone=0xd5cec2,black=0x242527,slate=0x52535b
const clamp=(a,x,y)=>max(x,min(a,y))
function shell(B,entry){
 const [,key,,type,mat,color,trim,,,bits,V,F]=entry
 features(B,key)
 if(key===16803)return
 if(key===2261)domes(B,V)
 const P=V.map(([x,z,y])=>[x,y,z])
 for(const [i,j,k] of F){
  // Smooth caps replace the three triangulated roofs. Keep their drums.
  if(key===2261&&max(i,j,k)<100)continue
  const a=P[i],b=P[j],c=P[k]
  const u=b[0]-a[0],v=b[2]-a[2],w=c[0]-a[0],t=c[2]-a[2]
  const dx=(b[1]-a[1])*t-v*(c[1]-a[1]),dy=v*w-u*t,dz=u*(c[1]-a[1])-(b[1]-a[1])*w
  const len=hypot(dx,dy,dz)
  if(len<.001||max(a[1],b[1],c[1])<0)continue
  const roof=-dy>(type===3?.058:.124)*len
  // Open up the two street elevations of the restaurant. The tower
  // keeps the measured setback, penthouses and rooftop equipment.
  if(key===330&&abs(dy)<.04*len&&([i,j,k].some(n=>V[n][0]===-2339.78)||
     max(i,j,k)<43&&min(a[1],b[1],c[1])<0))continue
  // The limestone portico and the arch openings at Temple Street
  // need the ground-facing survey triangles removed behind their glazing.
  if(key===332&&(k>=94&&k<=98||i===81&&k===99||i===87&&k===85)&&max(a[1],b[1],c[1])>10)continue
  if(key===3318&&(i===20||i===21||i===22&&j===157)&&[155,156].includes(k))continue
  const points=[a,b,c],pitch=-dy/len
  const scale=mat===2?1.65:mat===5?2.68:2.05
  const tiled=roof?(pitch<.96?3:4):mat
  const paint=roof?(pitch>.96?0x858483:bits&128&&!(key===1571&&a[1]>14)?0xa25540:key===2261?0x699388:slate):key===2261?0x92918d:color
  const uv=[],ao=[]
  for(const [x,y,z] of points){
   if(roof)uv.push(x/2.58,(z+y*.48)/2.14)
   else uv.push((x*dz-z*dx)/len/scale,y/scale)
   ao.push(roof?1:y<.15?.64:y>20?.93:1)
  }
  B.poly(points,paint,tiled,uv,ao)
 }
}
function stoop(b,x,depth,width,porch,trim,door,brick,fine,shop){
 const {block,panel,beam}=b
 const landing=shop?.13:clamp(depth*.45,.33,1.19),w=clamp(width,1.34,3.45)
 const d=shop?.53:max(.68,depth),flat=min(d*.65,max(.43,porch)),n=clamp(round((landing-.05)/.17),1,8)
 const riser=(landing-.05)/n,run=(d-flat)/n
 block(x,0,flat*.5,w,landing,flat+.06,stone,4)
 for(let j=0;j<n;j++){
  const z=d-run*(j+.5),h=.05+(j+1)*riser
  block(x,.015,z,w,h-.016,run+.002,0xb4b1a9,4)
  if(fine)block(x,h-.041,z+.016,w+.032,.043,run+.033,stone)
 }
 const wide=shop||w>2.4?1.33:1.01
 const c=brick?0xe0d4bc:trim,h=shop?2.49:2.24
 panel(x,landing,.063,wide+.25,h+.22,c)
 panel(x,landing,.088,wide,h,door,10)
 panel(x,landing+h-.25,.096,wide-.08,.21,white,11)
 if(!fine)return
 for(const s of [-1,1]){
  block(x+s*(wide*.5+.057),landing,.108,.114,h+.12,.174,c)
  if(!shop&&n>2){
   const a=x+s*(w*.5-.088)
   for(let j=0;j<n;j++){
    const z=d-(j+.45)*run,y=.05+(j+1)*riser
    block(a,y,z,.036,.881,.036,black)
    if(run>.22)block(a,y,z-run*.43,.022,.949,.022,black)
   }
   beam([a,.907+riser,d-run*.45],[a,landing+.86,flat+.55*run],.034,black)
   block(a,landing+.839,flat*.5,.048,.052,flat+run,black)
   block(a,landing,.12,.04,.86,.04,black)
  }
 }
 block(x,landing+h+.085,.15,wide+.44,.124,.28,c)
 block(x+wide*.32,landing+.955,.135,.067,.145,.091,0xb89b60)
 if(porch>.1){
  const D=max(.68,flat),W=max(w+.24,1.93)
  for(const s of [-1,1]){
   const u=x+s*(W*.5-.125)
   block(u,landing,D-.08,.123,2.57,.123,trim)
   block(u,landing-.04,D-.08,.21,.54,.21,trim)
   block(u,landing+2.27,D-.08,.218,.18,.218,trim)
  }
  block(x,landing+2.43,D/2,W+.19,.211,D+.42,trim)
  block(x,landing+2.641,D/2,W+.29,.092,D+.52,slate)
 }
}
function chapel(b,key,L,H,M,at,trim,wall,fine){
 const {block,panel,p,beam}=b
 const tower=L<7.1&&H>13,center=L/2
 const large=M>H+2.5&&L>=8
 const front=large||at.length
 const manse=key===429
 const arch=(x,y,w,h)=>panel(x,y,.096,w,h,white,9)
 const band=(y,t=.19)=>block(center,y,.048,L+.11,t,.237,trim)
 if(H<3.2||L<1.2)return
 if(tower){
  band(H-.42,.33);band(H-1.08,.13)
  for(const s of [-1,1])block(center+s*(L*.5-.19),.2,.13,.32,H-.18,.37,trim)
  if(manse){
   panel(center,H-5.4,.13,3.61,3.61,white,13)
   for(let j=-1;j<=1;j++)arch(center+j*1.33,H-11.61,1.23,4.89)
   band(H-12.04)
  }else if(key===1400){
   panel(center,10.3,.19,2.15,2.15,white,12)
   panel(center,H-4.68,.16,L*.68,2.97,0x4d5456,7)
   band(H-5.11)
  }else{
   const n=key===1571?4:2
   for(let j=0;j<n;j++)arch((j+.5)*L/n,H-5.63,L/n*.75,4.35)
   band(H-5.9)
   if(key===997){panel(center,.01,.032,L,5.5,0x91897e,5);band(5.41)}
  }
 }else if(front&&L>5.6){
  if(key===1400){
   for(let i=-1;i<=1;i++)arch(center+i*2.17,6.32,2.08,i?5.88:7.81)
   for(const s of [-1,1])block(center+s*(L/2-.135),0,.108,.24,H,.22,white)
  }else{
   const dia=min(L*.467,6.71,max(2.1,(M-5)*.68))
   if(large)panel(center,max(4.9,M*.62-dia*.51),.13,dia,dia,white,12)
   for(let j=0;j<floor(L/3.12);j++){
    const u=(j+.5)*L/floor(L/3.12)
    if(abs(u-center)>dia*.58+1||!large)arch(u,2,1.64,min(5.5,H-2.52))
   }
  }
  if(large&&fine)for(const x of [.12,L-.12])beam([x,H-.2,.13],[center,M-.19,.13],.115,trim)
 }else{
  const n=max(1,round(L/3.54))
  for(let i=0;i<n;i++){
   const x=(i+.5)*L/n
   arch(x,H*.19,min(1.77,L*.69),min(H*.64,6.5))
   if(i&&fine)block(i*L/n,.09,.11,.32,H*.87,.384,wall)
  }
 }
 if(!front&&key!==1400)return
 if(!at.length&&!(key===1400&&L>=10&&L<13))return
 const a=key===1400?center:at[0]??center
 const count=key===1400?2:1
 const W=min(L-.14,count>1?6.47:3.16),D=clamp(at[1]||1.53,1.25,2.85)
 for(let i=0;i<6;i++)block(a,0,D*(1-(i+.5)/6),W,.055+(i+1)*.156,D/6+.01,stone,4)
 for(let i=0;i<count;i++){
  const x=a+(i-(count-1)/2)*2
  arch(x,.995,1.93,3.47)
  panel(x,.995,.124,1.71,2.34,key===1400?0x9b2421:0x623b2b,10)
  block(x,.995,.155,.054,2.36,.065,black)
 }
 for(const x of [a-W*.48,a+W*.48]){
  beam([x,1,D-.13],[x,1.87,.11],.047,black)
  for(let j=0;j<6;j++)block(x,.18+j*.154,D*(1-(j+.5)/6),.04,.86,.04,black)
 }
}
const abs=Math.abs
function detail(T,B,entry,fine,stores){
 const [,key,center,type,tile,paint,trim,door,floors,bits,,,walls,ground]=entry
 if(key===16803)return
 if(key===2261)return parish(B,walls,fine)
 const brick=tile===2,church=type===3
 const rand=dice(key*21337)
 const ash=brick?0xe7d7bb:trim
 const shop=type===2
 const row=[5627,5628,5629,5630,5631].includes(key)
 for(const [ax,az,bx,bz,base,h,m,...doors] of walls){
  const w=hypot(bx-ax,bz-az)
  if(w<.49||h-base<.63)continue
  if(key===330&&(h>40||ax===-2362.67||ax===-2339.78)&&base<.44)continue
  if(base<.44&&(key===332&&[-2423.08,-2407.5,-2412.72,-2427.1].includes(ax)||
      key===3318&&(ax===-2464.99||ax===-2435.92)))continue
  // Only suppress the overlapping street-level kit on fitted walls.
  const fitted=base<.44&&stores?.some(s=>abs((s.ax-ax)*s.v-(s.az-az)*s.u)<.04&&
   (bx-ax)*s.u+(bz-az)*s.v>w*.995&&(s.ax-ax)*s.u+(s.az-az)*s.v<w&&
   (s.ax-ax)*s.u+(s.az-az)*s.v+s.w>0)
  const b=B.frame(ax,az,(bx-ax)/w,(bz-az)/w)
  const {p,block,panel,beam}=b
  const middle=w*.5,low=base<.44
  if(low){
   panel(middle,0,.032,w,.65,brick?0x867f73:0x914d3c,brick?4:2,[.54,.54,1,1])
   if(fine)block(middle,.63,.048,w+.026,.066,.105,ash)
  }
  if(type===4){
   if(doors.length&&w>2.2){
    panel(middle,.08,.063,min(w-.17,4.6),min(h-.2,2.48),trim,7)
    block(middle,2.55,.072,w,.09,.16,trim)
   }
   continue
  }
  if(w>.67&&fine){
   block(middle,h-.162,.044,w+.095,.153,.202,trim)
   block(middle,h-.29,.028,w+.044,.113,.089,ash)
   if(tile===1||bits&8)block(.039,max(.05,base),.034,.089,h-max(.05,base)-.11,.084,trim)
   if((bits&8||key===1456||row)&&w>1.41)
    for(let i=.17;i<w;i+=.45)block(i,h-.427,.092,.117,.151,.157,ash)
  }
  if(church&&!low){
   if(key===429&&h-base>6){
    if(h>21){
     panel(middle,19.04,.13,3.61,3.61,white,13)
     for(let j=-1;j<=1;j++)panel(middle+j*1.33,13.28,.105,1.23,4.89,white,9)
    }else panel(middle,8.15,.107,6.01,6.01,white,12)
   }
   continue
  }
  if(church&&low){chapel(b,key,w,h,m,doors,trim,paint,fine);continue}
  if(w<1.01||h-base<1.29)continue
  if(fitted&&centralUpper(b,key,w,h,fine))continue
  if(fitted&&![1357,1359,1360,1797].includes(key)){
   // Glazing fills gaps between known tenants and keeps distant walls
   // occupied after the high-resolution displays have unloaded.
   for(let j=0,N=ceil(w/1.87);j<N;j++){
    const x=w*(j+.5)/N
    panel(x,.12,.052,w/N,3.54,0x423e37)
    panel(x,.357,.068,w/N-.124,2.63,0xb3c4c5,11)
    panel(x,2.42,.079,w/N,.074,0x383f3c)
   }
  }
  const bottom=low?.39:base+.01,avail=h-bottom
  let levels=clamp(round(avail/3.17),1,24)
  if(low&&avail/floors>=2.46&&avail/floors<4.44)levels=floors
  if(!low&&avail<2.65)levels=1
  const dy=avail/levels,retail=shop&&low&&(doors.length||w>5.8&&w<55)&&dy>2.12
  if(dy<1.44)continue
  const cols=clamp(round(w/(type===1?2.88:row?2.23:2.73)),1,46)
  const stride=w/cols
  const glazing=(x,y,width,height,pair=false)=>{
   const glass=key===897||type===1&&tile===6?11:8
   const frame=brick?0xead5bc:trim
   const c=rand(),tint=c<.24?0xced6d6:c<.64?0xf0f4f7:0xfff5df
   panel(x,y-.048,.042,width+.103,height+.117,0x453e38,0,.73)
   panel(x,y,.062,width,height,frame)
   const win=(a,W)=>panel(a,y+.086,.074,W-.134,height-.17,tint,glass,[.86,.86,1,1])
   if(pair){win(x-width*.24,width*.49);win(x+width*.24,width*.49)}else win(x,width)
   if(!fine)return
   block(x,y-.042,.091,width+.138,.094,.175,ash)
   block(x,y+height-.047,.076,width+.128,brick?.159:.097,.149,ash)
   if(bits&2&&width+.64<stride)for(const s of [-1,1])panel(x+s*(width/2+.177),y,.075,.301,height,door,7)
   if(pair)block(x,y,.092,.068,height,.064,trim)
   if(low&&doors.length&&type!==1)for(const s of [-1,1])block(x+s*(width*.5-.034),y,.083,.067,height,.069,frame)
   if(brick&&bits&8)block(x,y+height-.04,.13,.206,.22,.102,stone)
  }
  for(let j=0;j<levels;j++){
   const y=bottom+j*dy
   if(fitted&&(j===0||key===1359&&j===1))continue
   if(j===0&&retail){
    panel(middle,.09,.066,w,dy+.24,brick?0x453731:0x313d42)
    const n=ceil(w/1.56)
    for(let i=0;i<n;i++)panel((i+.5)*w/n,.36,.089,w/n-.067,dy-.42,0xc8eff6,11)
    block(middle,dy+.114,.133,w,.314,.23,ash)
    if(fine&&w>2.11&&key!==16514){
     const canopy=key===11583?0x36534e:key===13943?0x773732:0x304755
     const s=ceil(w/.32)
     for(let i=0;i<s;i++){
      const c=bits&32&&i%2?0xe4ddc0:canopy
      const a=i*w/s,l=(i+1)*w/s
      B.poly([p(a,dy-.23,.87),p(l,dy-.23,.87),p(l,dy+.11,.05),p(a,dy+.11,.05)],c)
      panel((a+l)*.5,dy-.405,.87,l-a,.18,c)
     }
    }
    continue
   }
   if(key===897&&j>=levels-3||j>0&&(key===1456&&j===levels-1||bits&8&&j===levels-1))
    block(middle,y-.145,.043,w+.059,.235,.156,trim)
   for(let i=0;i<cols;i++){
    let x=stride*(i+.5)
    const pair=stride>3.02||bits&64&&stride>2.22
    let width=min(stride-.253,pair?2.11:1.183)
    if(j===0&&doors.length){
     for(let q=0;q<doors.length;q+=4)if(abs(x-doors[q])<(width+1.38)*.5){
      if(cols===1&&w>2.82){x=doors[q]<middle?w-.884:.884;width=1.125}else width=0
     }
    }
    if(width<.55)continue
    const H=min(dy*.603,2.16)
    glazing(x,y+(dy-H)*.574,width,H,pair&&width>1.65)
   }
   if(fine&&j>0&&doors.length&&(bits&20)&&w>3.4){
    const x=stride*.5+.66
    block(x,y+.022,.53,2.53,.11,1.115,black)
    block(x,y+.913,1.05,2.53,.05,.046,black)
    for(let i=-9;i<=9;i++)block(x+i*.136,y+.088,1.05,.022,.83,.024,black)
    if(bits&4)for(let n=0;n<11;n++)block(x+.87-n*.167,y+.1-dy*n/11,.78,.21,.057,.47,black)
   }
  }
  if(m-h>1.72&&w>3.75&&w<16){
   const H=min(1.64,(m-h)*.421)
   glazing(middle,h+.269,min(w*.281,1.54),H,w>8.1)
   if(fine&&m-h>2.3)for(const u of [.04,w-.04])beam([u,h-.06,.067],[middle,m-.05,.067],.074,trim)
  }
  if(!low||fitted)continue
  if(retail)shopfront(B,b,key,w)
  for(let q=0;q<doors.length;q+=4){
   const [x,d,width,P]=doors.slice(q,q+4)
   stoop(b,x,d,width,P||((bits&1)&&d>1.46?1.03:0),trim,door,brick,fine,retail)
   if(!fine||shop||w<3.1||d<.88)continue
   for(let j=0;j<ceil(w/1.18);j++){
    const a=.57+j*1.17
    if(abs(a-x)<max(width*.6,1.14)||a>w-.26)continue
    const l=rand()*.43+.57
    for(let k=0;k<3;k++)panel(a+rand()*.32-.16,.034,.27+.14*k,l,.47+rand()*.58,[0x5c7736,0x496136,0x7f8939][k],15)
   }
  }
 }
 if(fine)for(const [drive,poly] of ground){
  const faces=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tri of faces)B.poly(tri.map(k=>[poly[k][0],drive?.036:.041,poly[k][1]]),drive?0x737274:0xb7afa5,4,tri.flatMap(k=>poly[k].map(x=>x/2)))
 }
}

export function streetArchitecture(T,parent,buildings,mat=finishes(T),height,killian=false){
 const fitted=new Map()
 for(const b of buildings)if(Array.isArray(b.store))fitted.set([...b.p[0],b.p.length].join(','),b.store)
 const cells=new Map(),keys=new Set(special.keys.map(k=>k.join(',')))
 for(const r of blocks){
  keys.add(r[0].join(','))
  if(r[1]===1796)continue // The two-sided shop block is built from this survey in places/massCorner.
  const [x,z]=r[2],id=floor(x/73)+','+floor(z/73)
  if(!cells.has(id))cells.set(id,{x:floor(x/73)*73+36,z:floor(z/73)*73+36,list:[]})
  cells.get(id).list.push(r)
 }
 for(const {x,z,list} of cells.values()){
  const root=new T.LOD()
  let model=null,mode=-1
  root.name='Cambridgeport'
  root.update=camera=>{
   const m=camera.matrixWorld.elements,d=(x-m[12])**2+(z-m[14])**2
   const next=d<(mode===2?153:130)**2?2:d<(mode===1?368:317)**2?1:d<1270**2?0:-1
   if(mode===next)return
   if(model){root.remove(model);model.geometry.dispose();model=null}
   mode=next
   if(mode<0)return
   const B=batch(T,mat)
   for(const item of list){shell(B,item);if(mode)detail(T,B,item,mode===2,fitted.get(item[0].join(',')))}
   model=B.mesh('Surveyed block');liftMesh(model,height);root.add(model);model.updateMatrixWorld(true)
  }
  parent.add(root)
 }
 landmarks(T,parent,mat,special,killian)
 return b=>keys.has([b.p[0][0],b.p[0][1],b.p.length].join(','))
}
