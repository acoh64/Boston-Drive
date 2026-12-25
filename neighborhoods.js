// The geometry signature protects against silently attaching a building
// record to its neighbor when map data is regenerated.
import {dice,batch} from './architectural.js'
const {min,max,round,floor,abs,hypot,cos,sin,PI}=Math
export function applySurvey(buildings,rows){
 for(const [i,X,Z,n,zone,wall,stories,roof,eave,peak,year,style,units,houses] of rows){
  const b=buildings[i]
  if(!b||b.p.length!==n||b.p[0][0]!==X||b.p[0][1]!==Z)continue
  const hill=zone==='b'
  b.survey={i,hill,wall,stories,roof,eave,peak,year,style,units,houses}
  // Leave the separately modeled towers, steeples and campuses in place.
  if(b.h>32||b.c==='garage'||/church|chapel|cathedral/i.test(b.n))continue
  if(hill&&peak>=5&&peak<33&&b.h>=5)b.h=peak
  const pitch=/gable|hip|mansard|gambrel/.test(roof)
  if(!hill&&eave>=3&&peak>=eave&&peak<33){
   // Rooftop equipment does not set the height of a flat street wall.
   if(roof==='flat'&&eave>4&&peak-eave<6)b.h=eave
   else if(pitch&&peak-eave>1.1&&peak-eave<7){b.e=eave;b.h=peak}
  }
 }
}

const whites=[0xf0eee1,0xe9e3d2,0xe7dfcc,0xd7d0bc]
const bricks=[0xb9694d,0xad5038,0xb25843,0x974933,0xaf6552,0xae5d45,0x8a493c,0xb96951]
const shutters=[0x182725,0x1d272b,0x293529,0x302b30,0x202628]
const granite=0xbcb5aa,iron=0x24252a,brass=0xd39f52,slate=0x4f535a
function sash(f,x,y,w,h,d,c,fine,shutter){
 const {block,panel}=f
 panel(x,y-.02,d,w+.15,h+.14,0x28272a)
 panel(x,y,d+.014,w,h,c)
 panel(x,y+.07,d+.024,w-.14,h-.14,0xf6f3ed,fine?11:8)
 panel(x,y+h*.5,d+.046,w,.053,c)
 if(fine){
  for(const a of [-1,1])panel(x+a*w/6,y+.065,d+.044,.024,h-.13,c)
  for(let a=1;a<4;a+=2)panel(x,y+h*a/4,d+.042,w,.02,c)
 }
 block(x,y-.105,d,w+.235,.105,.21,granite)
 panel(x,y+h+.044,d+.02,w+.213,.147,0xdecfb7)
 if(shutter)for(const s of [-1,1]){
  const a=x+s*(.71*w+.083)
  panel(a,y-.02,d+.035,.4*w,h+.064,shutter)
  panel(a,y+.056,d+.044,.32*w,h-.12,0x918b84,7)
  panel(a,y+h*.52,d+.051,.4*w,.078,shutter)
 }
}

function ironwork(f,x,w,y,depth){
 const {block,panel}=f
 block(x,y-.124,depth/2,w+.056,.119,depth,iron)
 for(const v of [0,.79])block(x,y+v,depth,w,.041,.045,iron)
 for(let k=0,n=Math.ceil(w/.149);k<=n;k++){
  const s=x+(k/n-.5)*w
  panel(s,y,depth,.023,.82,iron)
  if(k%2===0)panel(s,y+.166,depth+.002,.045,.116,iron)
 }
 for(const t of [-1,1])block(x+w*t*.5,y+.79,depth/2,.045,.045,depth,iron)
}
// A long wall can cross two different curb profiles. Check each
// entrance across its actual width, including the two outer edges.
export function clearance(onRoad,x,z,u,v,half,reach){
 if(!onRoad||reach<=0)return reach
 function clear(d){
  const a=x-v*d,b=z+u*d
  return !onRoad(a,b,.21)&&!onRoad(a-half*u,b-half*v,.21)&&!onRoad(a+half*u,b+half*v,.21)
 }
 if(clear(reach))return reach
 let lo=0,hi=reach
 for(let j=0;j<6;j++){
  const d=(lo+hi)*.5
  if(clear(d))lo=d
  else hi=d
 }
 return lo
}
function entrance(B,f,x,wide,door,trim,space,onRoad){
 const {block,panel,p,beam}=f
 const w=min(wide,1.14),r=w*.49
 const [X,,Z]=p(x,0,0),[U,,V]=p(x+1,0,0)
 const depth=clearance(onRoad,X,Z,U-X,V-Z,w*.5+.21,min(1.48,space-.22))
 const steps=max(0,min(5,floor(depth/.247))),top=steps?.79*steps/5:.046
 block(x,top,.073,w+.33,2.36,.156,trim)
 panel(x,top,.17,w,2.27,door)
 for(const k of [-1,1])for(const [y,h] of [[.17,.7],[1,.7],[1.87,.26]]){
  panel(x+k*w*.228,y+top,.176,w*.392,h,0x141d20)
  panel(x+k*w*.228,y+top+.024,.184,w*.352,h-.05,door)
 }
 block(x+.36,top+.9,.22,.069,.09,.07,brass)
 block(x,top+1.13,.214,.31,.067,.041,brass)
 block(x,top+2.27,.171,w+.55,.118,.26,trim)
 for(let k=0;k<12;k++){
  const arc=(j,R,d)=>p(x+cos(j*PI/12)*R,top+2.385+sin(j*PI/12)*R,d)
  B.poly([p(x,top+2.385,.1),arc(k,r,.1),arc(k+1,r,.1)],0x354451)
  B.poly([arc(k,r,.14),arc(k,r+.13,.14),arc(k+1,r+.13,.14),arc(k+1,r,.14)],trim)
  if(k%2===0)B.poly([p(x,top+2.385,.119),arc(k,r,.119),arc(k+.15,r,.119)],trim)
 }
 for(let i=0;i<steps;i++){
  const tread=depth*(steps-i)/steps
  block(x,-.42,tread*.5,w+.42,.42+top*(i+1)/steps,tread,granite,4)
 }
 if(steps<2)return
 for(const s of [-1,1]){
  const q=x+s*(w/2+.14)
  for(const [z,y] of [[depth*.93,.138],[.22,top-.02]])block(q,y,z,.046,.832,.046,iron)
  beam([q,top+.83,.16],[q,.926,depth],.033,iron)
 }
}

// Each near-field block shares one material and geometry. Townhouses in
// a single map polygon step independently down a sloping street.
export function fineFronts(T,mat,items,height,onRoad){
 let B
 for(const d of items){
  const {front:f,survey:s,seed,h,e,store,kind}=d
  if(!s||!f||kind||f.L<3.85||f.space>18||f.space<.12||e<5||e>32)continue
  const {hill,wall,year,roof,style,units,houses,i}=s
  if([7115,517,9925].includes(i))continue
  const classic=hill||year>0&&year<1946
  const masonry=hill||wall==='brick'||wall==='stone'
  const timber=d.wood&&classic&&/VICTORIAN|DECKER|COLONIAL|TWO FAM|CONVENTIONAL/.test(style)
  if(!masonry&&!timber&&!store)continue
  if(!hill&&!store&&!timber&&f.L>55)continue
  if(!hill&&timber&&f.space>1.3)continue // already has its built-up porch
  const faces=[f]
  if(hill&&f.secondary.length)for(const k of f.secondary){
   if(k===f.i)continue
   const a=d.p[k],b=d.p[(k+1)%d.p.length],L=hypot(a[0]-b[0],a[1]-b[1])
   if(L>=4.3)faces.push({a,b,L,u:(b[0]-a[0])/L,v:(b[1]-a[1])/L,space:1.61})
  }
  const datum=height((f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2)
  for(const face of faces){
   const {a,b,L,u,v,space}=face
   const rand=dice(seed+round(a[0]*10)),pick=l=>l[floor(rand()*l.length)]
   let n=1
   if(hill&&L>10.5)n=units>1&&L/units>4.5&&L/units<11?units:max(1,round(L/7.47))
   const w=L/n
   for(let j=0;j<n;j++){
    const x=b[0]-u*(j+.5)*w,z=b[1]-v*(j+.5)*w
    const house=houses?.length?houses.reduce((p,q)=>hypot(x-p[0],z-p[1])<hypot(x-q[0],z-q[1])?p:q):null
    const y=height(x,z),rise=datum+e-y
    if(rise<4)continue
    const retail=store||d.retail
    const cap=rise+(hill&&n>1?min(1.1,max(0,(house?.[6]||h)-h))+.11+rand()*.23:0)
    const base=retail?3.73:hill?.93:.39
    const H=cap-base-.35
    if(H<1.7)continue
    const material=house?.[2]||wall
    const tone=material==='stone'?0xd4caba:timber?pick([0xa4b7c1,0xadc2b4,0xe3d6b7,0xb7c4d1,0xe1dbcc]):
      classic?pick(bricks):material==='brick'?0xac7159:0xc1beb6
    const trim=pick(whites),sashColor=classic&&rand()<.58?trim:iron
    const shutter=classic&&(hill?rand()<.64:timber&&rand()<.4)?pick(shutters):null
    const recorded=floor(house?.[3]||s.stories)-(retail?1:0)
    const count=recorded>0&&H/recorded>2.45&&H/recorded<4.6?recorded:max(1,round(H/(classic?3.26:3.65)))
    const level=H/count,cols=max(2,round(w/(hill?2.25:classic?2.55:2.13)))
    const pitch=w/cols,glazing=min(pitch*(classic?.52:.726),classic?1.29:1.65)
    const door=(face===f||hill&&L>13)&&space>1.02&&pitch>1.75&&level>2.86&&classic&&!retail?(j%2?cols-1:0):-1
    B??=batch(T,mat)
    const frame=B.frame(x,z,-u,-v,y),{panel,block,p}=frame
    const foot=retail?base:-.9
    if(!retail)panel(0,foot,.034,w,base-foot+.034,granite,5)
    const course=timber?2.4:material==='stone'?2.5:1.68
    B.poly([p(-w/2,base,.042),p(w/2,base,.042),p(w/2,cap,.042),p(-w/2,cap,.042)],
     tone,timber?1:material==='stone'?5:2,[0,0,w/course,0,w/course,(cap-base)/(timber?2.32:1.51),0,(cap-base)/(timber?2.32:1.51)],[.78,.78,1,1])
    if(!retail)block(0,base-.088,.051,w,.118,.18,granite)
    for(let l=0;l<count;l++){
     const Y=base+level*l
     for(let k=0;k<cols;k++){
      const q=(k+.5)*pitch-w/2
      if(!l&&door===k){
       entrance(B,frame,q,pitch*.57,pick([0x243735,0x271f22,0x642e2b,0x293546]),trim,space,onRoad)
       continue
      }
      if(!l&&!retail&&hill)panel(q,.19,.05,glazing,.47,0x485054,7)
      const high=min(2.07,level*.632)*(classic&&l===count-1?.86:1)
      sash(frame,q,Y+min(.75,level*.174),glazing,high,.084,sashColor,classic&&hill,pitch>2.04?shutter:null)
     }
     if(hill&&l===(retail?0:1)&&rand()<.49&&space>.8)ironwork(frame,0,w-.4,Y+.361,.52)
    }
    block(0,cap-.32,.06,w,.14,.23,hill?granite:trim)
    block(0,cap-.154,.104,w,.154,.354,classic?pick([trim,iron,0x786755]):iron)
    if(hill){
     if(n>1)block(0,cap-.85,-.42,w,.79,.91,tone,2)
     if(rand()<.57)for(let k=.18;k<w;k+=.319)panel(k-w/2,cap-.328,.201,.14,.16,trim)
     block(w*.384,rise-.26,-1.83,.681,1.48,.86,tone,2)
     block(w*.384,rise+1.16,-1.83,.77,.145,.95,granite)
     if((house?.[4]||roof)==='mansard'){
      B.poly([p(-w/2,cap,.04),p(w/2,cap,.04),p(w/2,cap+1.86,-.94),p(-w/2,cap+1.86,-.94)],slate,3,[0,0,w/2,0,w/2,1,0,1])
      for(let k=0;k<cols;k++){
       const q=(k+.5)*pitch-w/2
       block(q,cap+.11,-.358,1.02,1.363,.72,trim)
       panel(q,cap+.22,.03,.844,1.13,0xffffff,8)
       block(q,cap+1.46,-.336,1.165,.117,.869,slate)
      }
     }
    }
   }
  }
 }
 return B?.mesh('Neighborhood windows, cornices and entrances')
}

// Selected walk-ups and storefronts from the street-level reference pass.
// These have their own bays and upper windows in addition to the shop atlas.
export function streetCorners(T,scene,buildings,mat){
 for(const id of [7115,9925,517,5014,5149]){
  const b=buildings[id]
  if(b?.survey?.i!==id||!Array.isArray(b.store))continue
  const B=batch(T,mat)
  const front=(s,start=0)=>B.frame(s.ax+s.u*start,s.az+s.v*start,s.u,s.v)
  const ivory=0xf2eed7,pine=0x315a4d
  if(id===7115){
   const shop=b.store.find(s=>s.name==="Christina's Homemade Ice Cream")
   if(!shop)continue
   const {p,block,panel,beam}=front(shop)
   const l=-13.59,r=22.6,m=(l+r)/2
   // Keep the projecting side bays aligned with the jogs of the clapboard wall.
   const gable=(x,y,w,h,d)=>{
    const a=p(x-w/2,y,d),c=p(x+w/2,y,d),b=p(x,y+h,d)
    B.poly([a,c,b],ivory)
    for(let j=-4;j<=4;j++)beam([x,y,d+.013],[x+j*w*.096,y+(1-abs(j)*.192)*h,d+.013],.017,0xc5aa73,4)
    beam([x-w/2,y,d],[x,y+h,d],.068,pine)
    beam([x+w/2,y,d],[x,y+h,d],.068,pine)
    block(x,y-.085,d,w+.08,.104,.223,pine)
   }
   for(const [a,z,d] of [[l,-9.33,.145],[-9.33,-4.24,.972],[-4.24,-.04,.797],[-.04,6.27,.064],[6.27,15.04,1.04],[15.04,r,.18]]){
    panel((a+z)/2,3.75,d,z-a,7.994,0xd9e3e6,1)
    for(const [y,h,depth,c] of [[3.74,.18,.16,pine],[3.91,.18,.095,0x66806c],[11.47,.246,.17,pine],[11.72,.11,.26,ivory]])
     block((a+z)/2,y,d+depth/2,z-a,h,depth,c)
    const bay=d>.9
    const n=bay?2:max(1,round((z-a)/3.34))
    for(let k=0;k<n;k++){
     const x=a+(k+.5)*(z-a)/n
     for(const y of [4.67,8.47]){
      if(!bay){
       sash(front(shop),x,y,1.14,2.074,d+.087,ivory,true)
       if(y<6)gable(x,y+2.243,1.64,.57,d+.18)
      }else{
       const w=min(2.82,(z-a)/n-.16)
       block(x,y-.59,d+.36,w,.51,1.097,pine)
       for(let i=0;i<6;i++)panel(x+(i-2.5)*w/6,y-.5,d+.918,w*.109,.29,0xbeaf73)
       block(x,y-.112,d+.412,w+.069,.112,1.081,ivory)
       block(x,y,d+.39,w-.075,2.68,1.017,0xc9d6d3,1)
       for(let i=-1;i<=1;i++)sash(front(shop),x+i*w*.28,y+.18,w*.25,2.13,d+.956,ivory,false)
       block(x,y+2.614,d+.42,w+.11,.166,1.112,pine)
      }
     }
    }
   }
   const door=-2.04
   block(door,-.18,.929,3.84,4.04,.247,0x35534e)
   for(const t of [-1,1]){
    panel(door+t*.723,.094,1.069,1.24,3.45,0x689084)
    panel(door+t*.723,2.39,1.073,1.077,1.053,0x33474b,11)
    for(const q of [-1,1])for(const y of [.36,1.37])
     panel(door+t*.723+q*.263,y,1.079,.416,.83,0x99b2a5)
    block(door+t*1.52,0,1.125,.149,3.768,.224,pine)
   }
   block(door,0,1.092,.188,3.751,.267,ivory)
   gable(door,3.891,3.61,.89,1.342)
   block(m,11.88,-.32,r-l,.2,1.45,slate)
  }else if(id===9925){
   const books=b.store.find(s=>s.name==='Porter Square Books')
   if(!books)continue
   const f=front(books),{block,panel}=f,cream=0xead2a7
   panel(4.24,3.64,1.15,35.36,14.26,cream,2)
   block(4.24,17.83,.926,35.52,.39,.822,ivory)
   for(let k=-2;k<4;k++){
    const x=(k+.5)*5.54
    block(x-2.77,3.67,1.24,.84,14.49,.43,cream,2)
    block(x-2.77,4.08,1.36,1.03,.4,.52,ivory)
    panel(x,4.79,1.21,3.76,4.557,iron)
    panel(x,4.903,1.218,3.57,4.33,0xfffdf2,11)
    for(const t of [-1,1])panel(x+t*.719,4.928,1.232,.055,4.284,slate)
    block(x,6.37,1.252,3.68,.096,.071,slate)
    block(x,4.51,1.255,4.03,.276,.451,granite)
    for(const y of [10.21,13.87])for(const t of [-1,0,1])sash(f,x+t*1.26,y,1.16,2.093,1.22,slate,false)
   }
   for(const t of [-1,1])for(const y of [2.12,2.26,2.4,2.54])panel(books.w/2+t*2.997,y,.321,3.629,.133,0xb3cbbe)
  }else if(id===517){
   const cafe=b.store.find(s=>s.name==='Tatte Bakery & Cafe')
   if(!cafe)continue
   const f=front(cafe),{block,panel}=f
   block(5.135,3.752,.368,16.96,10.982,.852,0xcead8e,5)
   for(let j=0;j<6;j++){
    const x=-1.873+2.77*j
    for(let k=0;k<3;k++){
     const y=4.66+3.355*k
     panel(x,y,.798,1.24,2.58,0x584535)
     panel(x,y,.804,1.158,2.469,0xd8fff1,11)
     panel(x,y+1.69,.819,1.16,.067,iron)
    }
   }
   for(const x of [1.39,8.99]){
    block(x,0,.842,.519,.644,.519,iron)
    f.lathe(x,.842,[[.16,.55],[.39,.81],[.38,1.15],[.29,1.32],[.01,1.4]],0x63803a,9)
   }
  }else if(id===5014){
   const cafe=b.store.find(s=>s.name==='The Paramount')
   if(!cafe)continue
   const f=front(cafe),{block,panel}=f
   block(5.2,3.79,.31,7.15,10.11,.76,0xc4baa6)
   for(const y of [4.23,7.68,10.97]){
    block(5.1,y-.19,.811,2.18,2.925,1.108,0xb5ad9d)
    sash(f,5.1,y,1.76,1.918,1.399,iron,true)
    for(const t of [-1,1]){
     const [x,,z]=f.p(5.1+t*1.786,y,1.022)
     const a=-t*.469
     sash(B.frame(x,z,cafe.u*cos(a)-cafe.v*sin(a),cafe.v*cos(a)+cafe.u*sin(a)),0,y,1.21,1.919,.14,iron,true)
    }
   }
   for(const x of [1.46,3.72,6.925,9.205]){
    block(x,0,1.91,.064,2.374,.064,iron)
    f.lathe(x,1.91,[[1.04,2.13],[1.04,2.243],[.21,2.571],[.02,2.591]],0xb43838,8)
    f.lathe(x,1.91,[[.286,.046],[.046,.124],[.046,.782],[.484,.79],[.484,.844],[.001,.86]],0x574239,12)
   }
  }else if(id===5149){
   const bar=b.store.find(s=>s.name==='The Sevens')
   if(!bar)continue
   const f=front(bar)
   for(const y of [4.26,7.806,11.353])ironwork(f,.445,3.47,y,.832)
  }
  scene.add(B.mesh('Street-level details | '+id))
 }
}

// The north side of Mount Vernon above Louisburg Square has a deep
// setback. Break up both coping and rail into pieces that follow the hill.
export function hillGardens(T,scene,data,mat,g){
 const B=batch(T,mat),random=dice(328)
 function fence(f,start,end,y,h,d){
  const {block,panel}=f,w=end-start,n=Math.ceil(w/.145)
  for(let j=0;j<=n;j++){
   const a=start+w*j/n
   panel(a,y,d,.023,h,iron)
   if(j%3===0)panel(a,y+h-.093,d,.048,.053,iron)
   if(j%13===0)block(a,y,d,.055,h+.06,.055,iron)
  }
  for(const v of [.128,h-.16])block((start+end)/2,y+v,d,w,.035,.036,iron)
 }
 const green=data.parks.find(p=>p[0]?.[0]===524.6&&p[0][1]===-462.8)
 if(green)for(let i=0;i<green.length;i++){
  const [x,z]=green[i],[X,Z]=green[(i+1)%green.length],L=hypot(x-X,z-Z)
  const f=B.frame(x,z,(X-x)/L,(Z-z)/L)
  for(let j=0;j<L;j+=3){
   const w=min(3,L-j)
   f.block(j+w/2,-.193,0,w,.397,.27,granite,5)
   fence(f,j,j+w,.191,1.29,0)
  }
 }
 const s=g.segments.find(s=>s.a.x===532.9&&s.a.z===-447.2&&s.road.n==='Mount Vernon Street')
 if(!s)return
 const f=B.frame(s.a.x,s.a.z,s.dx,s.dz),{p,block}=f
 const lots=[24,41,58,72,89,104,126,144,162]
 for(let j=1;j<lots.length;j++){
  const left=lots[j-1],right=lots[j],gate=left+2.34
  const h=.81+(j%3)*.132
  for(let a=left;a<right;a+=.5){
   const r=min(a+.5,right),b=(a+r)*.5
   if(abs(b-gate)<1.19){
    for(let i=0;i<5;i++)block(b,-.38,-7.29-.33*i,r-a,.4+h*(i+1)/5,.336,granite,4)
    block(b,-.42,-14.32,r-a,h+.43,10.77,0xbd957d,2)
    continue
   }
   block(b,-.22,-7.42,r-a,h+.2,.56,0x797775,5)
   block(b,h-.037,-7.37,r-a,.14,.663,0xb1aaa1,4)
   fence(f,a,r,h+.094,.739,-7.392)
   for(let k=0;k<4;k++){
    const d=-9.22-k*3.02
    block(b,-.45,d,r-a,h+.452,3.028,0x6d8245,4)
   }
   if(random()<.66){
    const radius=.32+random()*.208
    f.lathe(b,-8.37-random()*.56,[[radius*.752,h-.034],[radius,h+.226],[radius*.663,h+.474],[.016,h+.582]],random()<.5?0x4b652e:0x395834,6)
   }
  }
  for(const q of [-1,1]){
   const x=gate+q*1.32
   block(x,-.28,-7.36,.351,h+1.05,.494,0xbcb7ac,5)
   block(x,h+.763,-7.36,.45,.107,.575,0xd6cfc3)
   const [X,,Z]=p(x,0,-7.36)
   g.addPost(X,Z,.26)
  }
 }
 scene.add(B.mesh('Louisburg Square | Garden gates and Mount Vernon terraces'))
}
