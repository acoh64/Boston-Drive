import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail,site,bench} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {glazing} from './shops/showcases.js'
import {rail,railY,stationFrame,platform,spacing} from './redRoute.js'
import {lamp,granite,green,iron} from './spans.js'
import {tDisc,tMarker} from './parks.js'
import {upgradedPlatforms,hallEdge} from './rapid/charles.js'
import {course} from './course.js'

const {cos,sin,abs,hypot,ceil,round,min,max,PI}=Math
const patina=0x87aea0,lip=0xa3c2b6,rib=0x648d82,trim=0xb5babe,steel=0x6e787b,black=0x262e36,white=0xeeeae0
const red=0xc8272e,beige=0xb8afa3
const level=1.23,ground=3.47
function mbta(art){
 const banner=(txt,height=52)=>art.plate(txt,436,height+19,(c,w,h)=>{
  rect(c,0,0,w,h,'#c41d28')
  ink(c,txt,w/2,h/2+1,height,w-26,'#fffbf2','bold')
 })
 const map=art.plate('rapid transit',244,276,(c,w,h)=>{
  rect(c,0,0,w,h,'#edece6')
  rect(c,0,0,w,25,'#262832')
  ink(c,'Rapid Transit',10,13,15,w-20,'#fff','bold','left')
  for(let i=-9;i<=9;i++){
   c.beginPath();c.moveTo(0,i*23);c.lineTo(w,155+i*23)
   c.strokeStyle='#dbdcd8';c.lineWidth=4;c.stroke()
  }
  c.beginPath();c.moveTo(0,116);c.bezierCurveTo(120,140,94,49,242,146);c.lineTo(242,158);c.bezierCurveTo(90,62,130,161,0,129);c.fillStyle='#9bcde0';c.fill()
  for(const [color,xy]of [['#de7931',[[105,37],[105,85],[136,116],[136,182],[86,232],[86,264]]],['#137442',[[11,137],[78,137],[97,156],[127,156],[127,73],[63,73],[44,56]]],['#11874b',[[11,163],[88,163],[98,154]]],['#1775ac',[[116,123],[167,123],[225,65],[225,35]]],['#c61e28',[[22,42],[44,42],[91,89],[91,116],[154,179],[154,237],[190,269]]]]){
   c.lineWidth=4.9;c.strokeStyle=color;c.beginPath()
   for(const [x,z]of xy)c.lineTo(x,z)
   c.stroke()
   for(let j=1;j<xy.length;j++){
    const [x,z]=xy[j-1],[X,Z]=xy[j],n=ceil(hypot(X-x,Z-z)/12)
    for(let i=0;i<n;i++){
     const a=x+(X-x)*i/n,b=z+(Z-z)*i/n
     c.fillStyle='#251f1b';c.beginPath();c.arc(a,b,2.7,0,PI*2);c.fill()
     c.fillStyle='#faf6e9';c.beginPath();c.arc(a,b,1.9,0,PI*2);c.fill()
     rect(c,a+4,b-1,9+(j+3*i)%5,1.2,'#636969')
    }
   }
  }
  ink(c,'Charles/MGH',105,96,9,59,'#17181c','bold','left')
 })
 const disc=tDisc(art)
 return {banner,map,disc}
}
function platforms({B,glass,labels,scene}){
 const warning=0xe9b836
 for(const s of [1,-1]){
  // A platform with an exposed end and the preserved copper windscreen.
  const q=stationFrame(B,211.91,0,0,s)
  const text=s>0?'Ashmont / Braintree  →':'←  Alewife'
  for(let i=0;i<46;i++){
   const d=211.91+i*2.676,D=d+2.676,D2=(d+D)/2
   const a=3.444+(d>303?.05:0),l=d<294?6.694:7.618
   const h=railY(D2)
   const f=stationFrame(B,D2,s*((a+l)/2),level,s)
   const platform=m=>stationFrame(m,D2,0,level,s)
   f.block(0,-1.324,0,2.693,1.293,l-a,0x635d59,4)
   f.block(0,-.173,0,2.697,.171,l-a,0xc3beb0,4)
   const p=platform(B)
   p.block(0,-.043,a+.289,2.684,.058,.591,warning)
   p.block(0,-.741,l-.204,2.699,.685,.411,iron)
   p.block(0,-1.682,l-.397,2.697,.183,.61,green)
   if(i<13){
    p.block(-1.22,0,l-.129,.095,1.714,.112,iron)
    for(const v of [.138,.888,1.657])p.block(0,v,l-.129,2.704,.081,.081,iron)
    for(let j=0;j<16;j++)p.panel(j*.167-1.245,.185,l-.117,.041,1.482,iron)
    if(i%4===1){
     p.block(0,0,l-.64,.133,3.687,.136,rib)
     p.block(0,3.568,l-.96,.247,.167,1.132,black)
     p.block(0,3.481,l-.96,.207,.102,1.086,0xffedc8,16)
    }
   }else{
    // Copper seam strips, translucent clerestory, cast transoms.
    const top=d<293?3.3:3.844
    p.block(0,-.193,l-.085,2.709,1.947,.162,patina,6)
    p.block(0,1.668,l-.085,2.69,.146,.224,rib)
    p.block(0,top-.626,l-.085,2.697,.62,.16,patina,6)
    platform(glass).panel(0,1.784,l-.094,2.691,top-2.388,0xffffff)
    for(const x of [-1.325,0,1.326]){
     p.block(x,-.255,l,.086,top+.213,x?.16:.102,x?lip:rib)
     p.block(x,top-.186,l,.137,.164,.187,lip)
    }
    p.block(0,top-.16,(a+l)/2-.232,2.71,.211,l-a+.644,0x686e6c)
    p.block(0,top-.312,(a+l)/2-.178,2.706,.164,l-a+.413,patina)
    p.block(0,top-.374,a+1.1,1.926,.062,.135,0xfff6dd,16)
    if(i%3===1){
     p.block(0,0,l-1.108,.168,top,.188,0x668879)
     p.block(0,top-.56,l-1.261,.273,.224,1.584,rib)
     p.beam([0,top-1.026,l-1.106],[0,top-.514,a+.401],.053,rib)
     lamp(scene,p.p(0,top-.552,a+1.26),.574,0xffefd7,h+level)
    }
   }
   if(i%6===2){
    const z=l-.352
    p.block(0,1.777,z,2.762,.83,.078,black)
    const back=stationFrame(B,D2,s*z,level,-s)
    labels.banner('Charles/MGH')(back,0,2.123,.044,2.71,.453)
    labels.banner(text,36)(back,0,1.789,.044,2.71,.313)
    if(i>14){
     p.block(-1.068,.417,l-.426,.547,1.225,.164,trim)
     labels.map(back,1.068,.609,.166,.51,.956)
    }
   }
   if(i%8===6&&i>15){
    const u=stationFrame(B,D2,s*(l-.659),level,-s)
    bench(u,0,0,1.916,0x989990,0x474d49)
   }
  }
  // End fence and service gate, set beyond the six coupled cars.
  for(let j=0;j<=16;j++)q.block(0,level,3.527+.19*j,.042,1.611,.043,black)
  q.block(0,level+1.603,5.01,.087,.069,3.189,iron)
 }
}

const X=369.34,Z=-792.866,angle=.21332
const fronts=[
 // The two fins are asymmetric at the west end. The curved corridor
 // fans out before meeting the higher, convex stair enclosure.
 [[-35.93,6.52],[-29.84,7.037],[-25.55,8.033],[-19.76,9.77],[-14.11,12.74],[-9.42,14.47],[-3.82,15.563],[.37,16.08]],
 [[-34.063,10.892],[-28.24,10.58],[-22.2,11.53],[-16.91,13.39],[-11.65,15.38],[-6.46,16.69],[-2.46,17.18]],
 [[.27,16.98],[4.04,17.08],[8.41,16.419],[11.53,15.53],[16.02,13.738],[20.15,11.66],[23.55,9.17],[26.72,6.33],[29.48,3.044]],
 [[-2.6,17.92],[1.03,18.237],[5.57,17.89],[10.66,17.3],[15.45,15.75],[20.012,13.634],[24.49,10.73],[28.12,7.69]]
]
function glassHall({B,glass,S,scene,g,labels}){
 for(let i=0;i<4;i++){
  const s=i%2?1:-1,high=i>1
  const line=course(fronts[i].map(([x,z])=>[x,z*s])),N=ceil(line.length/(high?1.676:1.343))
  const bottom=high?ground+1.05:10.18
  const height=high?16.605:i===1?14.815:14.794
  const bands=high?[bottom,7.542,10.253,12.496,14.77,height]:[bottom,11.18,12.323,13.47,height-.4,height]
  const floor=10.545
  const inner=p=>g.rapid?hallEdge(S,p.x,s):(3.54+(p.x<0?.102*abs(p.x)*s:p.x*.044*s))*s
  for(let k=0;k<N;k++){
   const a=line.sample(k*line.length/N,0,.836),b=line.sample((k+1)*line.length/N,0,.836)
   const w=hypot(b.x-a.x,b.z-a.z),x=(a.x+b.x)/2,z=(a.z+b.z)/2
   const u=s*(b.x-a.x)/w,v=s*(b.z-a.z)/w
   const f=S.F(x,z,u,v)
   const G=glass.frame(...S.world(x,z),cos(angle)*u-sin(angle)*v,cos(angle)*v+sin(angle)*u)
   if(high){
    f.block(0,ground-.576,0,w+.04,1.673,.256,granite,4)
    f.block(0,bottom-.047,0,w+.045,.089,.346,0xd8cbba)
    if(k%2===0){
     const [A,C]=S.world(x-v*1.342,z+u*1.342)
     if(!g.onRoad(A,C,.182))f.lathe(0,1.342,[[.208,3.18],[.201,4.013],[.182,4.104],[.16,4.159],[.014,4.172]],granite,12,4)
    }
   }
   // The return wall of the passage hangs clear over the circle.
   for(let j=1;j<bands.length;j++){
    const y=bands[j-1],h=bands[j]-y
    G.panel(0,y,0,w+.006,h,0xffffff)
    f.block(0,y-.035,0,w+.021,.067,.128,j===1?trim:steel)
   }
   f.block(w/2,bottom,0,.081,height-bottom,.179,high?steel:0x445059)
   f.block(0,height-.14,0,w+.024,.149,.22,trim)
   if(!high)f.block(0,bottom-.378,-.093,w+.046,.396,.276,trim)
   if(k%3===2){
    f.block(0,height-1.171,-.413,.104,1.051,.122,trim)
    f.block(0,height-.684,-.867,.172,.095,.318,0xffefcc,16)
   }
   const ref=S.F(0,0)
   const slab=(v,c,l,r,thick,texture=0)=>{
    const q=ref.p(a.x,v,l),p=ref.p(b.x,v,r),t=ref.p(b.x,v,b.z),m=ref.p(a.x,v,a.z)
    const down=pt=>[pt[0],pt[1]-thick,pt[2]]
    B.poly([m,t,p,q],c,texture)
    B.poly([down(m),down(q),down(p),down(t)],c,0,null,.757)
    for(const [A,D]of [[q,m],[q,p],[p,t]])B.poly([A,D,down(D),down(A)],c,0,null,.851)
   }
   slab(height-.401,0xc8c8c3,inner(a),inner(b),.178)
   // Leave a two-run opening above the escalator and stairs.
   if(!high||x<2.83||x>17.3)slab(floor,0xa4a5a5,inner(a),inner(b),.658)
   else{
    const l=inner(a),r=inner(b)
    B.poly([ref.p(a.x,floor,l),ref.p(a.x,floor,7.7*s),ref.p(b.x,floor,7.7*s),ref.p(b.x,floor,r)],0xb3b3ac,4)
    f.block(0,floor-.474,-.448,w+.027,.454,.84,trim)
   }
   if(high&&k%3===1||!high&&(k===7||k===14||k===21)){
    const h=high?height-.531:floor-.418
    f.lathe(0,-.94,[[.367,ground-.544],[.357,ground+.568],[.318,ground+.661],[.306,h-.388],[.453,h]],trim,14)
    if(!high){
     f.block(0,h-.612,-.939,w*.59,.454,1.723,trim)
     lamp(scene,f.p(0,h-.84,-.92),.615,0xe2f7fd,ground)
    }
   }
  }
  if(high){
   const end=fronts[i][0],a=end[0]
   const fill=S.F(a,s*10.958,0,1)
   fill.block(0,ground-.351,0,13.766,.991,.184,granite)
   fill.block(0,15.748,-.69,15.91,.252,2.283,white)
   for(let k=-3;k<=3;k++)fill.block(k*1.96,ground,0,.097,height-ground,.14,steel)
   for(const h of [4.241,7.54,10.26,12.49,14.77,height])fill.block(0,h,0,13.527,.081,.181,steel)
   const G=glass.frame(...S.world(a,s*10.958),-sin(angle),cos(angle))
   for(let j=0;j<2;j++)G.panel(0,ground+.61+j*5.924,0,13.73,5.92,0xffffff)
  }
 }
}
function escalators({B,S,scene,glass,labels}){
 const f=S.F(0,0),h=10.545-ground,n=40
 for(const s of [-1,1]){
  const z=s*10.637
  // Fixed stair, plus parallel steel escalator with a continuous
  // black handrail and narrow yellow step nosings on both sides.
  for(let i=0;i<n;i++){
   const x=16.75-i*.328,y=ground+h*i/n
   f.block(x,y-.188,z,.336,.188+h/n,2.338,0x80817b,4)
   f.block(x+.152,y+h/n,z,.042,.022,2.335,0xc6c5ba)
   f.block(x,y-.133,z-1.994*s,.33,.133+h/n,1.42,steel,7)
   f.block(x+.147,y+h/n,z-1.994*s,.043,.025,1.419,0xe6b147)
  }
  for(const l of [-2.818,-1.202,1.266]){
   const a=z+l*s,mid=l<0
   const A=f.p(16.81,ground,a),C=f.p(3.743,10.545,a)
   const raise=(p,h)=>[p[0],p[1]+h,p[2]]
   B.poly([raise(A,-.29),raise(C,-.29),raise(C,.345),raise(A,.345)],trim,6)
   if(mid)glass.poly([raise(A,.335),raise(C,.335),raise(C,.974),raise(A,.974)],0xffffff)
   for(const v of [.918,1.016])f.beam([16.863,ground+v,a],[3.796,10.545+v,a],.059,mid?black:trim,7)
   if(!mid)for(let k=0;k<n;k+=4)f.block(16.68-k*.328,ground+h*k/n,a,.077,1.192,.082,trim)
  }
  const shaft=S.F(1.324,s*12.998)
  shaft.lathe(0,0,[[1.833,ground],[1.773,ground+.34],[1.617,ground+.54],[1.617,13.942],[1.772,14.037],[1.732,14.409],[.051,14.423]],0x878e91,20)
  shaft.block(1.54,ground+.16,0,.211,2.366,1.536,0x414643)
  const landing=S.F(17.716,s*9.637,0,1)
  landing.block(0,ground-.11,0,5.379,.159,2.96,0xc4bcad,4)
  const b=S.F(14.311,7.443*s)
  b.block(0,6.567,0,6.313,.276,.308,0xd0d0c8)
  for(const i of [-1,1]){
   b.block(i*1.684,3.533,0,.065,3.184,.052,black)
   b.block(i*1.684,5.819,.074,2.412,.246,.186,red)
  }
  // Ticket kiosks and fare gates visible from the station forecourt.
  for(const j of [-1,0,1]){
   const m=S.F(9.1+j*1.463,5.579*s)
   m.block(0,ground,0,.334,1.026,1.36,trim)
   m.block(0,ground+1.004,0,.326,.131,1.331,black)
   m.block(0,ground+1.108,-.49,.235,.038,.215,0x6edcb4,16)
   if(j<1)m.block(.367,ground+.297,0,.639,.747,.042,0x59727f)
  }
  const sign=S.F(3.1,8.67*s,0,1)
  sign.block(0,6.457,0,3.962,.629,.238,black)
  labels.banner(s>0?'Ashmont / Braintree':'Alewife',43)(sign,0,6.59,.124,3.711,.43)
 }
 for(const a of [4.87,10.195,16.81,23.42]){
  f.block(a,7.786,0,.217,.167,11.44,0xe4dfd3)
  f.block(a,7.741,0,.185,.055,9.796,0xfff1d0,16)
  lamp(scene,f.p(a,7.63,0),.972,0xffefd9,ground)
 }
 f.block(13.474,3.25,0,26.96,.226,15.37,0xadaba1,4)
 f.block(23.94,3.334,0,.25,4.526,9.98,0x727670,6)
}

function arrivalSign(group,f,z){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=106
 const c=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const B=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 const x=0,v=2.961,w=3.376,h=.714
 f.block(x,v-.066,z,w+.13,h+.137,.283,black)
 B.poly([f.p(x-w/2,v,z+.144),f.p(x+w/2,v,z+.144),f.p(x+w/2,v+h,z+.144),f.p(x-w/2,v+h,z+.144)],0xffffff)
 const obj=B.mesh('Charles/MGH · next train')
 obj.castShadow=false
 group.add(obj)
 let last
 function eta(a){
  if(!a.eta)return a.t>a.dwell-2?'Closing':'Boarding'
  return a.eta<6?'Arriving':Math.ceil(a.eta)+' sec'
 }
 return state=>{
  const a=eta(state.south),b=eta(state.north)
  if(a+b===last)return
  last=a+b
  rect(c,0,0,512,106,'#101217')
  for(const [label,y,time]of [['Ashmont',28,a],['Alewife',79,b]]){
   ink(c,label,17,y,39,214,'#ffb737','bold 39px monospace','left')
   ink(c,time,489,y,39,230,'#ffb737','bold 39px monospace','right')
  }
  for(let i=0;i<512;i+=4)rect(c,i,0,.95,106,'#140e0b77')
  map.needsUpdate=true
 }
}
function lobby(ctx){
 const {S,B,glass,scene,g,labels,root}=ctx
 const f=S.F(0,0,0,1,ground)
 // Passage under the rails. Recessed sliding glass doors flank the
 // ticket lobby. The red bands wrap across both wayfinding cabinets.
 f.block(0,3.967,0,21.19,.388,4.381,0xc2c4c4,6)
 f.block(0,-.32,0,14.059,.32,5.619,beige,4)
 const G=glass.frame(...S.world(0,0),-sin(angle),cos(angle),ground)
 for(const s of [-1,1]){
  const q=4.763*s
  f.block(q,0,.391,4.184,3.906,.788,0xb4b9bb,6)
  f.block(q,2.497,.822,3.91,.673,.113,steel,7)
  f.block(q,.415,.828,3.36,1.991,.127,0xe1e0d6)
  for(const v of [.444,2.163])labels.banner('CHARLES / MGH')(f,q,v,.907,3.364,.244)
  labels.map(f,q-s*.829,.714,.91,1.553,1.39)
  labels.map(f,q+s*.829,.714,.91,1.552,1.39)
  for(const v of [1.769,2.619]){
   f.block(v*s,0,0,.098,3.628,.156,0x979d9d)
   f.block(v*s,1.013,.086,.058,.697,.058,white)
  }
  for(const a of [.711,1.776])G.panel(a*s,0,.016,1.334,2.627,0xffffff)
  f.block(s*1.87,.981,.069,1.463,.079,.067,steel)
  f.block(.613*s,0,.067,.213,2.594,.296,steel)
  const k=7.579*s
  f.block(k,0,.677,.742,4.094,.822,trim)
  f.block(k,3.326,1.127,1.524,.945,.274,0x465055)
  f.panel(k,3.352,1.268,1.469,.867,white,16)
  labels.disc(f,k,3.406,1.28,.744)
  const t=S.F(-1.083,k+s*.679,s,0,ground)
  t.block(0,3.361,0,1.472,.933,.242,white)
  labels.disc(t,0,3.414,.13,.783)
  const y=7.81
  for(const x of [-17.369,-12.1,-6.252]){
   S.F(x,s*4.702).block(0,y,0,.232,.201,1.145,trim)
   S.F(x,s*4.702).block(0,y-.072,0,.166,.092,.799,0xf8efd5,16)
  }
 }
 f.block(0,2.548,0,5.312,.394,.211,red)
 labels.banner('CHARLES / MGH')(f,0,2.596,.108,4.613,.304)
 S.surface([[-16.34,18.78],[-9.98,19.27],[-5.33,18.254],[3.479,19.838],[12.178,18.784],[19.854,15.967],[27.782,10.683],[31.73,4.059],[31.56,-3.582],[22.531,-12.151],[15.311,-16.91],[8.001,-18.614],[-1.024,-18.852],[-7.524,-17.307],[-10.967,-14.754],[-9.661,-6.665],[-4.79,-5.334],[-4.634,5.451],[-10.168,5.904]],0xd2c6b2,5,.017,2.1)
 S.surface([[-6.573,17.802],[-14.973,18.249],[-10.871,6.03],[-4.051,4.37],[-3.339,-5.316],[-9.684,-6.27],[-9.332,-15.052],[-2.03,-13.647],[1.651,-12.177],[1.922,15.883]],0xc58169,1,.033,3.3)
 for(let i=0;i<6;i++){
  const t=S.ground(-7.211,6.571+i*1.621,0,1)
  t.beam([-.371,.064,0],[-.371,.731,0],.034,steel)
  t.beam([.371,.064,0],[.371,.731,0],.034,steel)
  t.beam([-.371,.731,0],[.371,.731,0],.037,steel)
 }
 tMarker(S,ctx.art,-10.3,17.15,.963,-.269,3.792)
 tMarker(S,ctx.art,-9.178,-15.201,-.923,.384,3.76)
 return arrivalSign(root,f,1.596)
}
export function charlesCircle(scene,g,mat){
 const B=batch(T,mat),root=new T.Group(),art=panelAtlas(1024,{brightness:.9,pack:!!g.rapid}),S=site(B,g,X,Z,angle)
 const t=glazing()
 t.fragmentShader=t.fragmentShader.replace('vec4(reflected,.215+pow(fres,2.)*.533+fog*.066)','vec4(reflected*vec3(.481,.768,.85),.414+pow(fres,2.)*.393+fog*.064)')
 const glass=batch(T,t)
 const ctx={B,S,glass,root,g,scene,labels:mbta(art),art}
 if(g.rapid)upgradedPlatforms(ctx)
 else platforms(ctx)
 glassHall(ctx)
 escalators(ctx)
 const signs=lobby(ctx)
 S.clear((x,z)=>x> -148&&x<130&&abs(z)<19-abs(min(x,0))*.025)
 root.add(B.mesh('Charles/MGH · copper screen, platforms and headhouse'))
 const panes=glass.mesh('Charles/MGH · glass')
 panes.castShadow=panes.receiveShadow=false
 root.add(panes)
 art.finish(root,'Charles/MGH · wayfinding')
 areaDetail(scene,'Charles/MGH',326,-796,1061,root)
 return signs
}
