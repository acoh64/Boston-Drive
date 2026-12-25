import {linear} from '../../decks.js'
import {sideKit} from '../../transit/subwayTrack.js'
import {ink,rect} from '../../panels.js'
import {portal} from '../wayside.js'
import {redPath as path,columbia} from '../red.js'
import {along,across,point,boundary,left,right} from './ground.js'

const {abs,min,max,ceil}=Math
const sides=[-1,1]
const stone=0x9b958e,ballast=0x655e56,steel=0x757b7c,iron=0x3c4342
const brown=0x655142,dark=0x242929,ochre=0xefbc3e,lamp=0xfff5cc
// Lateral offsets of the South Shore tracks measured against the
// Ashmont centreline. The two branches share running rail at the points.
const south=[[13698,path.offset(13698,1)],[13765,2.595],[13834,1.085],
 [13860,.137],[13875,-.58],[13906,-3.44],[13935,-6.32],[13979,-11.1],
 [13995,-12.07],[14018,-12.683],[14073,-11.62],[14115,-9.4],[14163,-10.95],
 [14241,-13.5],[14263,-11.85],[14402,-11.85],[14446,-15.22],[14556,-11.55],[14670,-11.28]]
const north=[[13720,path.offset(13720,-1)],[13766,-8.14],[13814,-10.95],[13859,-12.58],
 [13906,-15.45],[13981,-22.14],[14016,-23.65],[14070,-22.5],[14145,-17.03],
 [14191,-17.7],[14259,-22.43],[14402,-22.43],[14555,-16.06],[14670,-15.82]]
const old=[[13595,-12.6],[13699,-14.392],[13809,-21.21],[13941,-26.494],
 [14024,-29.59],[14078,-28.1],[14156,-25.147],[14243,-26.809],[14400,-26.809],[14555,-22.108],[14670,-21.43]]
const main=[d=>path.offset(d,1),d=>path.offset(d,-1)]
const tracks=[...main,d=>linear(south,d),d=>linear(north,d),d=>linear(old,d)]
const begins=[columbia,columbia,south[0][0],north[0][0],columbia-7]

function ironwork(art){
 const fence=art.plate('chain-link',244,111,(c,w,h)=>{
  c.strokeStyle='#424844';c.lineWidth=1.65
  c.beginPath()
  for(let x=-130;x<w+130;x+=12)for(const s of sides){
   c.moveTo(x,0);c.lineTo(x+s*h,h)
  }
  c.stroke()
  for(const y of [0,h-3])rect(c,0,y,w,3,'#636b65')
 })
 const warn=art.plate('power',128,84,(c,w,h)=>{
  rect(c,0,0,w,h,'#f8f0dd')
  rect(c,3,3,w-6,33,'#c22324',3)
  ink(c,'DANGER',w/2,21,26,111,'#ffffff','900')
  ink(c,'HIGH VOLTAGE',w/2,49,16,113,'#19191a','900')
  ink(c,'KEEP OUT',w/2,70,19,111,'#19191a','900')
 })
 const board=art.plate('junction',298,69,(c,w,h)=>{
  rect(c,0,0,w,h,'#202728')
  ink(c,'COLUMBIA JCT',w/2,25,36,269,'#f2eee3','900')
  ink(c,'12  •  INTERLOCKING',w/2,54,17,250,'#e8be6c','bold')
 })
 const plates=[25,30,35].map(i=>art.plate('speed'+i,77,95,(c,w,h)=>{
  rect(c,0,0,w,h,'#1d2221');rect(c,3,3,w-6,h-6,'#eee9dc')
  ink(c,i,w/2,37,53,71,'#192123','900')
  ink(c,'M P H',w/2,78,18,68,'#192123','900')
 }))
 return {fence,warn,board,plates}
}

function margins(B,g,art,start,end){
 const kit=sideKit(B,path,1),{top,face}=kit
 const count=ceil((end-start)/4.317)
 for(let j=0;j<count;j++){
  const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count
  // Bound the width of each gravel strip even on the five-track fan.
  const edge=(d,j)=>left(d)-.16+(right(d)-left(d)+.32)*j/8
  for(let k=0;k<8;k++)top(a,b,edge(a,k),edge(a,k+1),edge(b,k),edge(b,k+1),-.249,ballast,4,.735)
  for(const s of sides){
   const l=s>0?right:left,i=l(a),I=l(b),y=path.level(a),Y=path.level(b)
   const at=d=>{const p=path.sample(d,l(d));return g.height(p.x,p.z)}
   const u=at(a)-y,v=at(b)-Y
   const h=max(.24,u+.14),H=max(.24,v+.14)
   const e=i+s*.258,E=I+s*.258
   face(a,b,i,i,I,I,min(-.487,u-.222),h,min(-.487,v-.222),H,stone,4,[.46,.94,.94,.48])
   face(a,b,e,e,E,E,min(-.318,u-.19),h,min(-.318,v-.19),H,0x827f78,4,.84)
   face(a,b,i,e,I,E,h,h,H,H,0xbeb6a5,4)
   const p=along(B,a,i+s*.13,y,s)
   if(s<0&&(a>13868&&a<13997||a>14245&&a<14411))continue
   const rise=(a>14254&&a<14395)?1.974:1.538
   p.block(0,h,0,.076,rise+.015,.076,iron)
   const loc=(d,v,Y)=>point(d,v+s*.125,Y)
   art.fence.face([loc(a,i,y+h),loc(b,I,Y+H),loc(b,I,Y+H+rise),loc(a,i,y+h+rise)])
   face(a,b,i+s*.123,i+s*.123,I+s*.123,I+s*.123,h+rise-.046,h+rise,H+rise-.046,H+rise,steel)
   if((j+(s>0?0:4))%12===4){
    p.block(0,h+.51,0,.644,.455,.038,iron)
    for(const sign of sides)art.warn(along(B,a,i+s*.13,y,sign),0,h+.536,.031,.604,.41)
   }
   if(a<13717){
    p.block(0,-.23,-.141,.147,h+.231,.144,0x7a7771,6)
    for(const k of [.655,1.209,1.373]){
     if(h>k+.12&&H>k+.12)kit.beam(a,b,i-s*.074,I-s*.074,k,.063,.074,dark)
    }
    if(j%3===0&&h>2.35){
     p.block(0,1.912,-.229,1.198,.293,.152,iron)
     p.block(0,1.99,-.311,1.084,.11,.093,lamp,16)
    }
   }
  }
 }
}

function rails(B,start,end){
 // Exterior finish 10 is a shutter, so the surface tracks use individual
 // ties over a gravel shoulder instead of the bore's painted tie strip.
 for(let k=0;k<tracks.length;k++){
  const lane=tracks[k],s=k%2?-1:1,active=k<2,branch=k===2||k===3
  const from=max(start,begins[k])
  if(from>=end)continue
  const dir=k===1?-1:1,kit=sideKit(B,path,dir),{top,wall,face}=kit
  const count=ceil((end-from)/(active?3.3:4.012))
  // Old Colony is already above ground beside the Red Line portal.
  const add=d=>k===4?max(0,3.78-path.level(d)):0
  for(let i=0;i<count;i++){
   const a=from+(end-from)*i/count,b=from+(end-from)*(i+1)/count
   const l=lane(a),L=lane(b),u=add(a),U=add(b),lift=branch?.006:k===4?.003:0
   const pad=(r,R,h,H,c,t=0,lux=1)=>face(a,b,l+r,l+R,L+r,L+R,h+u+lift,H+u+lift,h+U+lift,H+U+lift,c,t,lux)
   if(!branch||a>begins[k]+67){
    pad(-1.528,1.528,-.179,-.179,k===4?0x746b61:0x615950,4)
    for(const dir of sides)pad(1.521*dir,1.815*dir,-.18,k===4?-.65:-.26,0x69635b,4,.83)
   }
   for(const j of sides){
    const e=j*.718
    pad(e-.089,e+.089,-.121,-.121,brown)
    pad(e,e,-.123,-.023,0x72503c)
    pad(e-.048,e+.048,.002,.002,0xb9bbb1)
    if(active)pad(e-j*.048,e-j*.048,-.038,.002,0x726757)
   }
   if(k===4||branch&&a<begins[k]+74)continue
   const rail=s*1.159
   pad(rail,rail,-.082,.142,iron)
   pad(rail-.112,rail+.112,.164,.164,0xbfae93,4)
   pad(rail-s*.112,rail-s*.112,.117,.165,0x948973)
   const f=along(B,a,l,path.level(a,dir))
   f.block(0,-.117,rail,.172,.274,.142,0x7c6857)
  }
  for(let j=ceil(from/.642);j*.642<end;j++){
   const d=j*.642,l=lane(d)
   if(branch&&d<begins[k]+58)continue
   const h=add(d)-.115+(branch?.013:k===4?.004:0)
   const f=along(B,d,l,path.level(d,dir))
   const w=active&&d>13692&&d<13778?1.552:1.286
   const c=k===4||j%13===0?0x594b43:j%3===1?0x826e5a:0x705c4d
   const P=(x,y,z)=>f.p(x,h+y,z)
   B.poly([P(-.112,0,-w),P(-.112,0,w),P(.112,0,w),P(.112,0,-w)],c,4)
   if(active){
    const X=-s*.111
    B.poly([P(X,-.071,-w),P(X,-.071,w),P(X,0,w),P(X,0,-w)],0x382f2a)
   }
  }
 }
}

function flyover(B){
 const {face,beam,top}=sideKit(B,path,-1),lane=main[1]
 const start=13759,end=14155
 for(let a=start;a<end;a+=3){
  const b=min(end,a+3),l=lane(a),L=lane(b)
  const h=path.level(a,1)-path.level(a,-1),H=path.level(b,1)-path.level(b,-1)
  const span=a>=13879&&a<13975
  top(a,b,l-1.975,l+1.975,L-1.975,L+1.975,-.207,0x545450,4)
  top(a,b,l-1.971,l+1.971,L-1.971,L+1.971,-.759,0x34393b)
  for(const s of sides){
   const i=l+s*1.958,I=L+s*1.958,y=path.level(a,-1)
   if(!span)face(a,b,i,i,I,I,h-.278,-.177,H-.278,-.177,stone,4,[.43,.971,.977,.48])
   face(a,b,i,i,I,I,-.755,.069,-.755,.069,span?0x4a615e:0xafa798,span?6:4)
   beam(a,b,i,I,.038,.091,.232,span?steel:0xada496)
   const f=along(B,a,i,y,s)
   if(a>13784&&a<14134){
    f.block(0,.087,0,.056,1.192,.068,steel)
    for(const k of [.51,1.24])face(a,b,i,i,I,I,k,k+.058,k,k+.058,steel)
   }
   if(span){
    f.block(0,-.768,.068,.116,.806,.126,steel)
    beam(a,b,i,I,-.805,.067,.345,iron)
   }
  }
 }
 for(const d of [13879,13975]){
  const h=path.level(d,-1)-path.level(d,1),f=along(B,d,lane(d),path.level(d,1))
  f.block(0,-.27,0,1.898,h-.664,4.028,stone,4)
  f.block(0,h-1.523,0,2.17,.682,4.31,0xa9a196,4)
  for(const s of sides)f.block(0,h-.864,1.308*s,.614,.168,.652,dark)
 }
}

function signals(B,art){
 for(const s of sides){
  const set=s>0?[13662,13774,13932,14163,14407]:[13632,13703,13844,14050,14247]
  for(const [j,d] of set.entries()){
   // Wide junction boards need an additional half metre outside the car.
   const z=path.offset(d,s)+s*(j===1?2.552:2.037),y=path.level(d,s),f=along(B,d,z,y,s)
   const stop=s>0&&j===4,speed=j===1||j===3
   f.block(0,-.222,0,.416,.242,.399,stone,4)
   f.block(0,.018,0,.148,3.111,.138,iron)
   f.block(0,1.536,0,.261,1.496,.516,0x131c1e)
   const front=across(B,d,z,y,-s)
   for(let k=0;k<3;k++){
    const h=1.916+k*.411,active=stop?k===2:speed?k===1:k===0
    const color=active?(stop?0xff3924:speed?0xffc446:0x69fc95):0x363b39
    f.block(-.253,h+.158,0,.457,.046,.421,dark)
    f.beam([-.13,h,0],[-.21,h,0],.124,steel,8)
    for(let n=0;n<10;n++){
     const edge=t=>front.p(.108*Math.sin(t*.628319),h+.108*Math.cos(t*.628319),.214)
     B.poly([front.p(0,h,.214),edge(n),edge(n+1)],color,active?16:0)
    }
   }
   if(!stop)art.plates[j%3](front,0,.644,.096,.397,.495)
   if(j===1){
    f.block(0,3.08,0,.135,.28,.109,steel)
    art.board(front,0,3.119,.093,1.651,.413)
   }
  }
 }
 for(const d of [13681,13747,13865,14021,14199,14460]){
  const s=d===13865?-1:1,l=s>0?right(d)-.414:left(d)+.46
  const f=along(B,d,l,path.level(d,1),-s)
  f.block(0,-.245,0,1.652,.254,.804,stone,4)
  f.block(0,0,0,1.428,1.772,.647,0x8e938b,6)
  f.block(0,1.726,0,1.533,.087,.731,steel)
  for(const i of sides){
   f.block(i*.348,.084,.338,.671,1.553,.04,0xa3a99e)
   f.block(i*.11,.81,.381,.05,.25,.071,dark)
   for(let j=0;j<4;j++)f.panel(i*.343,.254+j*.063,.367,.449,.027,iron)
  }
  art.warn(f,-.32,1.123,.39,.375)
 }
}
export function approach(B,g,art,start,end){
 const metal=ironwork(art)
 margins(B,g,metal,start,end)
 rails(B,start,end)
 if(start===columbia){
  portal(B,path,columbia,1,path.offset(columbia,1)+2.36,g,4.96)
  // The streamed tunnel is absent for street observers. A dark shell
  // just outside its lining keeps the underside of the city out of view.
  const kit=sideKit(B,path,1)
  for(let d=columbia-240;d<columbia;d+=4){
   kit.top(d,d+4,-4.91,4.91,-4.91,4.91,5.069,0x232524)
   kit.top(d,d+4,-4.91,4.91,-4.91,4.91,-.307,0x141615)
   for(const sign of sides)kit.wall(d,d+4,4.893*sign,4.893*sign,-.313,5.071,0x191c1c)
  }
  flyover(B)
  signals(B,metal)
 }
}
