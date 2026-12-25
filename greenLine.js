import {buildNow} from './construction.js'
import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail,bench} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {lamp} from './spans.js'
import {pathKit} from './footbridges.js'
import {greenY,track,greenRoute,greenPoint,greenFrame,greenStart,greenEnd,width,lechmere,sciencePark} from './greenRoute.js'
import {infrastructure} from './transit/tracks.js'
import {underground} from './transit/underground.js'
import {trolleys,transitMark} from './trolleys.js'

const {min,max,sin,cos,PI,abs,hypot}=Math
const pine=0x294f48,paint=0x387963,iron=0x354348,zinc=0xb3b9b5,tin=0x818881
const pale=0xe4e1cf,stone=0xb9b2a4,shaft=0xa09c93,glass=0x43676b,slate=0x545a5d
function rails(scene,g,B,art,from,to){
 const {beam,pos,quad,frame}=pathKit(B,greenRoute),unit=B.frame(0,0)
 const grating=art.plate('deck',311,154,(c,w,h)=>{
  for(let j=0;j<4;j++){
   rect(c,77.75*j,0,27,h,'#786651')
   rect(c,77.75*j,0,5,h,'#998473')
  }
 })
 function trackBed(d,D){
  const w=width(d),W=width(D),elev=d<-417||d>103
  if(elev)quad(d,D,-w,w,-W,W,-.398,-.398,-.398,-.398,0x514f49,4)
  let long=d>219&&d<376
  const slab=d>263
  if(elev&&!long&&d>-1075)beam(d,D,0,0,-1.139,.793,w*2-.179,shaft,-1.139,4)
  for(const i of [-1,1]){
   const u=track(d)*i,v=track(D)*i,z=w*i,Z=W*i
   const N=Math.ceil((D-d)/3.03)
   for(let k=0;k<N;k++){
    const l=d+(D-d)*k/N,r=d+(D-d)*(k+1)/N,p=i*track(l),q=i*track(r)
    grating.face([pos(l,p-1.262,-.211),pos(r,q-1.262,-.211),pos(r,q+1.262,-.211),pos(l,p+1.262,-.211)])
   }
   for(const a of [-1,1]){
    const l=u+a*.718,L=v+a*.718
    beam(d,D,l,L,-.216,.189,.119,0x615447)
    beam(d,D,l,L,-.034,.046,.139,tin)
   }
   const c1=pos(d,u,5.206),c2=pos(D,v,5.206)
   if(d<373)unit.beam(c1,c2,.014,iron,4)
   if(!elev)continue
   if(long){
    const a=pos(d,z),b=pos(D,Z)
    const p=g.height(a[0],a[2])-a[1],q=g.height(b[0],b[2])-b[1]
    const h=slab?p+.914:1.097,H=slab?q+.914:1.097
    quad(d,D,z,z,Z,Z,min(-.61,p-.51),h,min(-.61,q-.51),H,shaft,4)
    beam(d,D,z,Z,h-.13,.174,.533,stone,H-.13,4)
    if(d>269)beam(d,D,z,Z,h,.727,.114,iron,H)
   }else if(d<374){
    beam(d,D,z,Z,-1.497,1.551,.272,paint)
    beam(d,D,z,Z,-1.561,.129,.46,pine)
    if(abs(d-sciencePark)>24){
     beam(d,D,z,Z,.837,.082,.081,iron)
     beam(d,D,z,Z,.361,.046,.046,iron)
     frame(d,z).block(0,-.15,0,.076,1.114,.102,iron)
    }
   }
  }
 }
 const start=from,k=(to-start)/Math.ceil((to-start)/5.23)
 for(let d=start;d<to-.001;d+=k)trackBed(d,d+k)
 for(let d=start+8;d<min(to,361);d+=29.23){
  const w=width(d),W=width(d+29.23),f=frame(d)
  for(let i of [-1,1]){
   if(d< -7||d>7){
    f.block(0,-.182,w*i,.152,6.192,.139,pine)
    f.beam([0,5.873,w*i],[0,5.431,1.656*i],.037,iron)
    f.beam([0,5.434,i*1.771],[0,5.212,i*track(d)],.033,iron)
    if(d<337){
     const a=pos(d,i*track(d),5.919),b=pos(d+14.615,i*track(d+14.615),5.409),c=pos(d+29.23,i*track(d+29.23),5.919)
     unit.beam(a,b,.012,iron,3);unit.beam(b,c,.012,iron,3)
    }
   }
  }
 }
 const piers=[-1065,-1025,-986,-963,-922,-884,-850,-815,-791,-751,-721,-679,-648,-619,-587,-552,-518,-485,-446,-418,110,144,195,219]
 for(const d of piers)if(d>=from&&d<to){
  const {x,z}=greenPoint(d),h=greenY(d)-g.height(x,z),q=frame(d),w=width(d)
  if(g.onRoad(x,z,1.024))continue
  q.block(0,-h-1,0,1.793,h-1.05,2.29,shaft,4)
  q.block(0,-2.178,0,1.965,1.048,w*2+.244,stone,4)
  for(const i of [-1,1])q.beam([0,-3.891,.319*i],[0,-2.051,i*(w-.444)],.548,stone,6)
  g.addPost(x,z,1.02)
 }
 if(from> -300){
  const f=frame(376),w=width(376)
  f.block(0,5.179,0,2.587,3.214,w*2+2,stone,4)
  f.block(0,5.048,0,3.761,.412,w*2,iron)
  for(let i of [-1,1]){
   f.block(0,-1,w*i,3.967,9.287,1.651,stone,4)
   f.block(-2.082,4.147,w*i,.16,.127,.237,0xffddab,16)
   lamp(scene,f.p(-2.101,4.13,w*i),.622,0xffcf81,greenY(376))
  }
 }
}
function stationName(art,lech){
 return art.plate(lech?'L':'S',428,66,(c,w,h)=>{
  rect(c,0,0,w,h,'#11684e')
  rect(c,0,49,w,17,'#f6f4ea')
  ink(c,lech?'Lechmere':'Science Park / West End',w/2,26,35,w-25)
  ink(c,'G R E E N   L I N E',w/2,58,11,w-31,'#1b2a27')
 })
}
function stair(B,F,pos,y,h,w,n,span,glassWall=false){
 const run=span/n
 for(let i=0;i<n;i++)F.block(pos+(i+.5)*run,y+i*h/n-.31,0,abs(run)+.039,h/n+.311,w,stone,4)
 for(let i of [-1,1]){
  const z=i*(w/2-.061)
  F.beam([pos,y+.976,z],[pos+span,y+h+.976,z],.044,tin)
  F.beam([pos,y-.178,z],[pos+span,y+h-.178,z],.148,slate)
  for(let j=0;j<6;j++){
   const p=pos+span*j/6,l=y+h*j/6
   F.block(p,l-.265,z,.092,1.25,.077,pine)
   if(glassWall)B.poly([F.p(p,l,z),F.p(p+span/6,l+h/6,z),F.p(p+span/6,l+h/6+.935,z),F.p(p,l+.935,z)],glass,8)
  }
 }
}
function elevator(B,art,f,d,l,y,width,depth,side){
 const F=f(d,l,side),h=-y+5.213
 F.block(0,y,0,width,h,depth,stone,4)
 for(const i of [-1,1]){
  F.block(0,y+.271,i*depth/2,width-.274,h-1.66,.063,glass,8)
  for(let j=0;j<4;j++)F.block((j-1.5)*(width-.271)/3,y,i*(depth/2+.054),.119,h-.143,.091,tin)
  F.block(i*width/2,y+.343,0,.091,h-1.713,depth-.408,glass,8)
  for(let j=0;j<h-1.344;j+=1.613){
   F.block(0,y+j,i*(depth/2+.054),width,.118,.143,tin)
   F.block(i*(width/2+.05),y+j,0,.137,.118,depth,tin)
  }
 }
 F.block(0,4.79,0,width+.283,.387,depth+.246,slate)
 F.block(0,y,.016+depth/2,1.986,2.519,.246,iron)
 for(const i of [-1,1])F.block(.441*i,y+.047,.158+depth/2,.848,2.331,.058,tin)
 transitMark(art)(F,0,3.681,depth/2+.126,.948,.948)
}
function science(scene,g,B,art){
 const f=(d,l,i=1)=>greenFrame(B,d,l,i)
 const q=f(80,0),w=4.066
 for(const i of [-1,1]){
  const s=f(80.519,i*5.348,i)
  s.block(0,-.466,0,49.024,.754,w,stone,4)
  s.block(0,.29,-w*.5+.214,49,.032,.413,0xffca36)
  s.block(0,.292,-w*.5+.441,49,.019,.042,iron)
  s.block(19.767*i,3.742,-.052,8.861,.321,w+.58,paint)
  s.block(19.767*i,3.626,-1.621,8.424,.141,.141,0xfff4df,16)
  s.block(19.767*i,.724,1.918,8.863,2.852,.129,glass,8)
  for(let n=0;n<228;n++)s.block(n*.21-23.768,.306,1.908,.028,1.17,.036,pine)
  s.block(0,1.481,1.909,48.132,.074,.086,pine)
  for(let j=-6;j<=6;j++){
   const x=j*3.935
   s.block(x,.287,1.834,.134,3.572,.248,pine)
   if(x*i>14)s.beam([x,2.641,1.806],[x,3.699,-1.847],.067,paint)
   else{
    s.beam([x,3.464,1.834],[x,3.464,1.192],.048,pine)
    s.block(x,3.284,1.204,.335,.208,.278,pine)
    s.block(x,3.261,1.204,.313,.048,.227,0xffedce,16)
   }
  }
  for(let j of [-1,1]){
   s.block(j*14.002,2.175,2.047,5.327,.861,.14,iron)
   stationName(art,false)(s,j*14.002,2.197,2.126,5.222,.805)
   stationName(art,false)(f(80.519,i*5.348,-i),-j*14.002,2.197,-1.968,5.222,.805)
   for(let k of [-1,1])bench(f(80.18+j*14+k*4,i*6.427,-i),0,0,2.481,0xa68759,iron)
   lamp(scene,s.p(12*j,3.172,-1.337),.823,0xffe8bd,12.97)
  }
  s.block(0,.434,1.974,48.845,.296,.219,paint)
  s.block(19.767*i,3.373,1.957,9.14,.198,.273,pine)
  s.block(0,-1.283,1.912,48.932,1.096,.318,pine)
  for(let j=0;j<17;j++){
   const x=j*2.896-24.651
   s.beam([x,-.485,1.834],[x,-1.051,-1.331],.133,paint,6)
  }
  elevator(B,art,f,107.121,i*6.668,-9.73,4.112,4.731,i)
  const run=f(105.483,5.852)
  if(i===1){
   run.block(6.411,-9.678,0,12.187,3.23,6.811,slate)
   stationName(art,false)(run,6.616,-7.593,3.43,6.488,.991)
   for(let j=0;j<4;j++)run.block(4.74+j*1.279,-9.845,3.435,1.178,2.227,.092,glass,8)
  }
  const side=f(111.237,i*5.736,i)
  stair(B,side,-9.012,-9.815,5.01,2.799,26,8.943,true)
  stair(B,side,.241,-4.805,5.094,2.703,25,-9.178,true)
  side.block(.639,-5.325,0,2.471,.519,3.341,stone)
  side.block(0,-.51,0,17.117,.774,4.023,paint)
  for(let j=0;j<6;j++)side.block(-7.622+j*1.89,-9.712,1.456,.133,10.616,.21,pine)
 }
 q.block(28.527,-1.991,0,7.064,.752,17.63,pine)
}

function highStation(scene,g,B,art){
 const {frame,beam}=pathKit(B,greenRoute),f=(d,l,i=1)=>frame(d+lechmere,l,i)
 for(let k=-10;k<10;k++){
  const d=lechmere+4.287*k,D=d+4.287
  const w=track(d)-1.419,W=track(D)-1.419
  for(let i of [-1,1]){
   beam(d,D,w*i/2,W*i/2,-.171,.481,min(w,W)+.119,stone)
   beam(d,D,i*(w-.243),i*(W-.243),.284,.042,.492,0xf5c422)
   beam(d,D,i*(w-.55),i*(W-.55),.297,.039,.064,0x2e3533)
   if(k>=-5&&k<6){
    beam(d,D,i*1.902,i*1.902,4.287,.196,3.853,zinc)
    beam(d,D,i*3.811,i*3.811,4.149,.314,.091,slate)
    beam(d,D,i*3.267,i*3.267,4.182,.107,.087,0xfff2cf)
    beam(d,D,i*1.74,i*1.74,3.96,.378,.131,iron)
    const t=frame(d,0,i)
    t.block(0,.237,1.927,.206,3.958,.174,slate)
    t.beam([0,2.949,1.927],[0,4.12,3.57],.099,slate)
    if(k%4===0){
     t.block(0,2.736,2.327,3.232,.552,.126,iron)
     stationName(art,true)(t,0,2.763,2.399,3.153,.491)
     stationName(art,true)(frame(d,0,-i),0,2.763,-2.255,3.153,.491)
     bench(frame(d,.847*i,i),0,0,2.527,0x9c896e,iron)
     lamp(scene,t.p(0,4.039,3.478),.651,0xffe8bd,greenY(d))
    }
   }
  }
 }
 for(let i of [-1,1]){
  const q=f(i*43.172,0,i)
  q.block(0,-3.374,0,9.56,3.497,6.387,paint)
  elevator(B,art,f,i*41.759,-i*1.881,-10.272,3.971,3.736,-i)
  stair(B,q,15.051,-10.321,5.361,2.326,25,-9.136,true)
  q.block(5.707,-5.351,0,3.82,.405,4.135,stone)
  stair(B,q,5.73,-4.963,5.266,2.326,25,-9.237,true)
  q.block(11.323,-10.437,1.412,8.276,4.514,.323,glass,8)
  q.block(11.323,-5.916,0,8.438,.172,3.692,paint)
  q.block(10.273,-7.764,1.672,8.791,.959,.168,slate)
  stationName(art,true)(q,10.273,-7.721,1.762,5.693,.872)
  for(let j=0;j<5;j++)q.block(7.357+j*2.02,-10.339,1.571,.128,4.461,.112,zinc)
 }
}
export function greenLine(...args){return buildNow(greenSteps(...args))}
export function* greenSteps(scene,g,mat){
 let section=0
 for(let [from,to,x,z] of [[greenStart,-417.107,-172,-1978],[-417.107,103.956,346,-1578],[103.956,greenEnd,723,-1354]]){
  const B=batch(T,mat),art=panelAtlas(1024,{lit:true}),group=new T.Group()
  rails(scene,g,B,art,from,to)
  if(from===greenStart)highStation(scene,g,B,art)
  else if(from<0)science(scene,g,B,art)
  group.add(B.mesh('Green Line · grade, rails and station works'))
  art.finish(group,'Green Line · information and wayfinding')
  areaDetail(scene,'Green Line · '+(from===greenStart?'Lechmere':from<0?'Science Park':'North Station portal'),x,z,1127,group)
  yield ++section*.07
 }
 const animate=g.rail&&(yield* infrastructure(scene,g,mat))
 yield .86
 const cars=g.rail?new T.Group():scene
 if(g.rail){
  cars.name='Green Line trains';scene.add(cars)
 }
 const move=trolleys(cars,mat,g.rail)
 yield .94
 if(g.rail)g.rail.stage=underground(scene,g,cars)
 let time=102.352
 return (dt,x,z)=>{
  time+=dt
  g.greenLine=move(g.rail?dt:time,x,z)
  animate?.(dt,x,z)
 }
}
