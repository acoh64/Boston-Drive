import {random} from '../../roads.js'
import {paint as p} from './kit.js'

const {abs,atan2,ceil,round,max,min}=Math

// Northbound service at Sullivan receives passengers from both islands.
// The existing route accessor still addresses the center platform.
function boardingEdges(stop){
 const rows=[{dir:1,side:stop.side(1)},{dir:-1,side:stop.side(-1)}]
 if(stop.id==='sull')rows.push({dir:-1,side:1,east:true})
 return rows
}

// Preserve the moving rail normal at each joint. At the south end of
// the line a single straight slab would foul the cars by nearly a metre.
export function platforms(k){
 const {path,stop,B,D,art,curve}=k
 const paving=['rugg','masta'].includes(stop.id)
 for(const {dir,side,east} of boardingEdges(stop)){
  const [a,b]=stop.range(dir),inward=dir*side
  const rear=d=>east?path.offset(d,-1)-8.641+1.49:k.blue?dir*8.397:0
  function point(d,s,h){
   const outer=path.offset(d,dir)+inward*1.49
   const {x,z}=path.sample(d,s===null?rear(d):outer+inward*s)
   return [x,path.level(d,dir)+path.layout.platformHeight+h,z]
  }
  const n=ceil((b-a)/2.14)
  // A continuous subfloor beneath the walking tiles with half-offset
  // joints. Also closes the inside edge visible from beneath the noses.
  for(let i=0;i<=n;i++){
   const x=max(a,a+(b-a)*(i-.5)/n),X=min(b,a+(b-a)*(i+.5)/n),y=-.036
   const near=.01,tint=paving?0xc68769:0xc3bdaf
   B.poly([point(x,near,y),point(X,near,y),point(X,null,y),point(x,null,y)],tint,paving?5:4,
    [0,0,(X-x)/2.4,0,(X-x)/2.4,2,0,2])
  }
  for(let i=0;i<n;i++){
   const d=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n
   const x=inward>0?d:e,X=inward>0?e:d
   const quad=(l,r,h,y=h)=>[point(x,r,y),point(X,r,y),point(X,l,h),point(x,l,h)]
   const w=e-d
   const span=abs(path.offset(d,dir)+inward*1.49-rear(d))
   // Keep each floor tile close to square. The platform wraps around
   // the curve and occupies much of the near plane from a walking view.
   const across=ceil(span/1.61)
   for(let j=0;j<across;j++){
    const l=j*span/across,r=(j+1)*span/across
    const far=1-r/span*.134,near=1-l/span*.134
    const uv=[0,r/2.4,w/2.4,r/2.4,w/2.4,l/2.4,0,l/2.4]
    B.poly(quad(l,j===across-1?null:r,0),paving?0xc68968:0xc7c2b3,paving?5:4,uv,[far,far,near,near])
   }
   B.poly(quad(0,0,0,-.292),0xbcb7a8,4,null,[.72,.72,1,1])
   B.poly(quad(.226,0,-.292),0x454945)
   B.poly(quad(.226,.226,-.292,-1.36),0x6d6b61,4,null,[.49,.49,.76,.76])
   if(k.blue||east)B.poly(quad(null,null,-1.36,0),p.smoke,4)
   if(i%2===1){
    const g=e-.016
    D.poly([point(g,.63,.004),point(g,null,.004),point(e,null,.004),point(e,.63,.004)],0x766f64)
   }
   B.poly(quad(.008,.619,.003),p.safety)
   art.grip.face(quad(.012,.616,.009))
   D.poly(quad(.628,.672,.006),0x373d38)
   if(i%5===2)art.stand.face(quad(.732,1.066,.009))
   if(i===0||i===n-1){
    const c=i===0?a:b
    B.poly([point(c,null,-1.31),point(c,.206,-1.31),point(c,.206,0),point(c,null,0)],p.concrete,4)
   }
  }
  // Emergency end gates are recessed behind the track clearance line.
  for(const end of [-1,1]){
   const c=end<0?a:b
   const outer=path.offset(c,dir)+inward*1.49
   // Leave the stair leading to the Ruggles Street exit open.
   const back=stop.id==='rugg'&&end>0?.193+dir*2.229:rear(c)
   const width=abs(back-outer)-.51
   const f=curve(c-stop.d-end*.128,(outer+back+inward*.51)*.5,0,-end,true)
   for(const t of [-1,0,1])f.block(width*t/2,0,0,.073,1.188,.079,p.iron)
   f.detail.block(0,1.077,0,width,.092,.077,p.pewter)
   for(const t of [-1,1])art.barrier(f,t*width/4,.066,.011,width*.5,1.038)
   art.hazard(f,0,.606,.058,.616,.369)
  }
 }
}

// Waiting people stand back from the tactile edge, each door opening
// and the player's initial view. Coordinates match the crowd renderer.
export function passengers(path,stop){
 const people=[],rand=random(12347+round(stop.d*73))
 const {layout}=path,slots=[]
 for(let j=0;j<6;j++)for(const door of layout.doorCenters)slots.push((j-2.5)*layout.spacing+door)
 for(const {dir,side,east} of boardingEdges(stop)){
  const [a,b]=stop.range(dir),y=layout.platformHeight
  const distance=layout.blue?25.15:36.8
  const positions=[]
  for(let j=0;j<94&&positions.length<(layout.blue?12:east?14:17);j++){
   const along=(b-a-10)*(rand()-.5)
   if(abs(along*dir-distance)<2.91||positions.some(q=>abs(q-along)<1.332))continue
   if(slots.some(v=>abs(v-along)<layout.doorWidth*.5+.334))continue
   const offset=2.807+rand()*.563
   const spot=path.track(stop.d+along,dir,offset*side,y+.006)
   const yaw=atan2(spot.dz*dir*side,-spot.dx*dir*side)
   people.push({...spot,yaw:yaw+rand()*.972-.486,seed:3574*dir+round(stop.d)+j*453+(east?177741:0)})
   positions.push(along)
  }
 }
 return people
}

export function bench(f,width=2.821,tint=0xa67144){
 const {block,beam}=f.detail
 for(const t of [-1,1]){
  const x=t*width*.382
  block(x,.014,0,.132,.336,.389,p.steel)
  block(x,.006,0,.204,.068,.436,p.rail)
  block(x,.311,0,.068,.079,.539,p.iron)
  beam([x,.396,-.183],[x,.842,-.281],.033,p.iron)
 }
 for(let j=0;j<4;j++)block(0,.386,-.186+j*.124,width,.069,.109,tint)
 for(let j=0;j<3;j++)block(0,.509+j*.127,-.236-j*.026,width,.11,.069,tint)
 for(const t of [-1,0,1]){
  const x=t*(width*.48)
  beam([x,.376,.168],[x,.638,.184],.024,p.iron)
  beam([x,.638,.184],[x,.653,-.26],.026,p.iron)
 }
}

// The crowd skeleton keeps its feet on the platform while sitting. Seat
// points are authored in bench space so the shoulders clear the armrests.
function waiting(k,f,seed){
 const rand=random(seed)
 for(const sign of [-1,1]){
  if(rand()<.394)continue
  const seat=sign*(.611+rand()*.172)
  const [x,y,z]=f.p(seat,.009,.025)
  const [X,,Z]=f.p(seat+rand()*.172-.086,.01,1)
  k.seated.push({x,y,z,yaw:atan2(X-x,Z-z),seed:seed+sign*27319,
   scale:.973+rand()*.065,seated:true})
  if(!k.blue)continue
  // Ribbed carry-on luggage with small rollers and a telescope handle.
  const d=f.move(seat+sign*.451,0,.574).detail
  const tone=[0x345a6b,0x913829,0x3b3b42,0x456043][Math.floor(4*rand())]
  d.block(0,.068,0,.346,.528,.214,tone)
  d.block(0,.119,.124,.288,.403,.066,tone)
  for(const t of [-1,1]){
   d.block(.119*t,.015,0,.057,.097,.079,p.coal)
   d.block(.082*t,.572,-.076,.02,.372,.027,p.alum)
  }
  d.block(0,.938,-.078,.196,.031,.042,p.coal)
  d.block(.059,.792,-.056,.066,.111,.016,p.safety)
  for(const t of [-1,0,1])d.block(.08*t,.171,.163,.024,.314,.013,p.rail)
 }
}
function barrel(f,x,z){
 const {lathe,block}=f.detail
 lathe(x,z,[[.275,.016],[.304,.067],[.309,.837],[.343,.848,p.slate],
  [.337,.92,p.slate],[.252,.94,p.rail],[.242,.807,p.coal],[0,.803,p.coal]],p.steel,9)
 block(x,.56,z+.312,.223,.163,.012,p.alum)
 block(x,.62,z+.319,.156,.022,.009,p.iron)
}

export function kiosk(k,f,call=false){
 const {detail:d}=f
 const {art}=k
 const w=call?.54:.932
 d.block(0,0,0,w+.05,.14,.274,p.steel)
 f.block(0,.131,0,w,1.923,.217,p.iron)
 d.block(0,2.026,0,w+.052,.053,.253,p.alum)
 for(const t of [-1,1]){
  const g=t>0?f:f.move(0,0,0,0,-1)
  if(call){
   art.help(g,0,1.423,.116,.461,.534)
   g.detail.block(0,.774,.131,.332,.596,.064,p.alum,6)
   for(let i=0;i<6;i++)g.detail.block(0,1.181+i*.024,.17,.212,.014,.018,p.iron)
   g.detail.block(0,1.003,.184,.132,.132,.046,p.red)
  }else art.directory(g,0,.387,.116,.854,1.596)
 }
}

// Information signs run parallel to the rails. Departure boards are
// perpendicular so a rider looking along the train can read them.
export function furniture(k,{height=3.411,names,sets,board,finish,east=0}){
 const {art,curve,blue,boards}=k
 for(const dir of east?[-1]:[-1,1]){
  const side=east?1:blue?-dir:dir
  const center=east||(blue?dir*7.925:dir*.435)
  for(const a of names){
   const f=curve(a,center,0,side)
   const w=3.216
   f.block(0,2.093,0,w+.108,.665,.119,p.coal)
   art.blade(f,0,2.347,.069,w,.382)
   art.way(dir,dir*side)(f,0,2.109,.071,1.724,.216)
   for(const x of [-1.223,1.223])f.detail.block(x,2.728,0,.045,max(.008,(typeof height==='function'?height(a):height)-2.728),.048,p.steel)
  }
  for(const a of board){
   const h=typeof height==='function'?height(a):height
   const z=east?east+1.731:dir*(blue?5.051:min(2.19,k.path.offset(k.d+a)-3.052))
   const f=curve(a,z,0,-dir,true)
   f.block(0,2.252,0,2.74,.588,.18,p.coal)
   f.detail.block(0,2.267,.092,2.723,.022,.016,p.rail)
   for(const x of [-1.097,1.097])f.detail.block(x,2.84,0,.055,max(.011,h-2.84),.052,p.steel)
   // Front and rear faces address the same track.
   boards.place(f,0,2.315,.101,dir)
   boards.place(f.move(0,0,0,0,-1),0,2.315,.101,dir)
  }
  for(const a of sets){
   if(east||blue||dir>0){
    const z=east||(blue?dir*7.274:0)
    kiosk(k,curve(a+3.585,z,0,side))
    kiosk(k,curve(a-2.498,z,0,side),true)
    barrel(curve(a+2.273,z),0,0)
   }
   const seating=curve(a,east||(blue?dir*7.474:dir*.469),0,side)
   bench(seating,2.798,finish)
   waiting(k,seating,round((k.d+a)*837)+64341*dir)
  }
 }
}
