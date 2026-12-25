import * as T from 'three'
import {palette} from './art.js'

const {min,max,hypot,round}=Math
const glass=0xf3fafb,ash=0x787c7c,iron=0x373b3f,white=0xf0eee6
function frontage(p,pump){
 const walls=[]
 let edge,high=-Infinity
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
  const w=hypot(X-x,Z-z)
  if(w<.001)continue
  const u=(X-x)/w,v=(Z-z)/w
  const row={x:.5*(X+x),z:.5*(Z+z),u,v,w}
  const dx=pump.x-row.x,dz=pump.z-row.z,dist=hypot(dx,dz)
  const score=(u*dz-v*dx)/(dist||1)*12+min(16,w)-.41*dist
  walls.push(row)
  if(score>high){edge=row;high=score}
 }
 return {walls,edge}
}
export function shopHeight(lot){
 return lot.id==='r13500843'?6.03:lot.store?.service||lot.brand==='Titan'?4.93:4.37
}

// Use the same face and offsets for solid accessories and their art.
export function prepareShop(site,g,post){
 const {shop,lot}=site
 if(lot.id==='n9826872460'){
  // Keep building 59520. Fit the signs and vacuums to its surveyed
  // west wall behind the Irving.
  site.vacuums=[]
  for(const i of [-8.92,8.92]){
   const x=-4916.1+.4952*i-.842,z=-33.3+.8688*i+.48
   if(g.collides(x,z,.42)||g.surfaceRoad(x,z,1.15))continue
   post(x,z,.327)
   site.vacuums.push([x,z])
  }
 }
 if(!shop)return
 const p=shop.p.slice()
 const verts=p.map(([x,z])=>new T.Vector2(x,z))
 if(!T.ShapeUtils.isClockWise(verts)){p.reverse();verts.reverse()}
 const {walls,edge}=frontage(p,site.pads[0])
 const {x,z,u,v,w}=edge
 const span=w-.46
 const wash=lot.brand==='Titan'
 const garage=(shop.service||wash)&&span>7.76
 const n=wash?3:garage?min(4,max(1,Math.floor((span-3.33)/3.8))):0
 const windows=garage?min(6.08,max(3.4,span-.28-4.13*n)):span
 const door=span*.5-windows*.5
 const floor=g.height(x,z)
 const ice=!garage&&windows>6.8
 const a=ice?door+windows*.5-1.01:door-windows*.5-.189
 const d=ice?.59:.375
 const Q=i=>[x+(a+i)*u-v*d,z+(a+i)*v+u*d]
 let accessory=garage||ice
 const probes=ice?[-.44,0,.44]:[0]
 for(const i of probes){
  if(!accessory)break
  const [X,Z]=Q(i)
  const overhang=site.pads.some(p=>{
   const dx=X-p.x,dz=Z-p.z
   return Math.abs(dx*p.u+dz*p.v)<p.w*.5+1.7&&Math.abs(dz*p.u-dx*p.v)<p.d*.5+1.7
  })
  if(overhang||g.collides(X,Z,.246)||g.surfaceRoad(X,Z,.69))accessory=false
 }
 if(accessory)for(const i of probes)post(...Q(i),ice?.397:.168)
 Object.assign(shop,{face:edge,floor,walls,ring:p,tri:T.ShapeUtils.triangulateShape(verts,[]),
  height:shopHeight(lot),span,wash,garage,n,door,windows,a,accessory,base:g.height(...Q(0))-floor})
}

function allston({B,S,site,g,art,detail}){
 const front=[[-4916.1,-33.3,.4952,.8688,21.66],[-4924.1,-57.2,-.8673,.4977,13.62]]
 for(const [x,z,u,v,w]of front){
  const f=B.frame(x,z,u,v,g.height(x,z))
  if(!detail){
   f.block(0,3.577,.21,w,1.347,.643,0x174074)
   f.block(0,3.53,.391,w+.097,.079,.381,white)
   f.block(0,4.916,.291,w+.097,.072,.562,white)
   art.put(S,'titleAllston Car Wash',f,0,3.799,.543,9.663,.895)
  }
 }
 if(!detail)return
 for(const [x,z]of site.vacuums){
  const f=B.frame(x,z,.4952,.8688,g.height(x,z))
  f.lathe(0,0,[[.3,-.13],[.3,.111],[.258,.168],[.256,1.24],[.29,1.32],[.279,1.456],[.046,1.542]],0x99a7ae,12)
  f.block(0,.644,.236,.364,.401,.115,iron)
  f.block(.04,.851,.327,.126,.055,.094,0xc9c9bf)
  f.block(0,1.971,-.119,.811,.24,.077,0x0b4373)
  art.put(S,'titleVACUUM',f,0,1.991,-.069,.742,.181)
  f.beam([0,1.423,0],[0,2.414,0],.043,ash)
  f.beam([0,2.401,0],[.688,2.381,.033],.039,ash)
  const loop=[[.688,2.39,.033],[.736,1.27,.059],[.694,.519,.127],[.589,.327,.166],[.438,.266,.213],[.33,.383,.227],[.264,1.036,.187]]
  for(let j=1;j<loop.length;j++)f.beam(loop[j-1],loop[j],.044,iron,7)
 }
}

function front(ctx,f,w,h){
 const {S,art,site,detail}=ctx
 const {label,span,wash,garage,n,door,windows,accessory,a,base}=site.shop
 const brand=site.lot.brand,[face,trim,band,lower,ratio]=palette[brand]
 const sign=label||brand
 const signW=min(span-.473,max(2.94,sign.length*.399))
 const head=h-1.02
 if(!detail){
  f.block(0,.014,.047,w-.052,.204,.172,ash)
  f.block(0,head-.09,.214,w+.188,.15,.613,trim)
  f.block(0,head+.042,.147,w+.22,.774,.394,lower)
  f.block(0,head+.819,.171,w+.28,.084,.451,band)
  art.put(S,'title'+sign,f,0,head+.1,.353,signW,.62)
  if(w>signW+5&&ratio<3.38){
   const ix=w*.5-1.34
   f.block(ix,head+.057,.354,2.26,.737,.047,face)
   art.put(S,brand,f,ix,head+.092,.381,.656*ratio,.656)
  }
  const total=garage?(span-windows-.29)/n:0
  for(let j=0;j<n;j++){
   const center=-span*.5+(j+.5)*total,W=total-.228
   f.panel(center,.051,.099,W+.102,head-.223,iron)
   f.panel(center,.092,.137,W,head-.362,wash?0x4886ac:0xdbdad4,7)
   f.panel(center,1.417,.172,W-.043,.722,glass,11)
   for(let b=1;b<4;b++)f.block(center+(b*.25-.5)*W,1.425,.194,.051,.72,.065,iron)
   if(wash)art.put(S,'wash',f,center,2.668,.197,2.75,.716)
  }
  const serviceDoor=min(1.16,windows-.25)
  const entry=door-windows*.5+serviceDoor*.5+.061
  f.block(entry,.035,.117,serviceDoor,2.61,.181,iron)
  f.panel(entry,.281,.217,serviceDoor-.198,2.17,glass,11)
  const glassWidth=windows-serviceDoor-.317
  if(glassWidth>.61){
   const count=max(1,round(glassWidth/1.77)),pane=glassWidth/count
   const left=entry+serviceDoor*.5+.132
   for(let j=0;j<count;j++){
    f.panel(left+pane*(j+.5),.373,.116,pane-.017,2.282,glass,11)
    f.block(left+pane*j,.321,.156,.058,2.43,.104,iron)
   }
   f.block(left+glassWidth,.321,.156,.058,2.43,.104,iron)
   f.block(left+glassWidth/2,.313,.155,glassWidth+.08,.082,.138,ash)
   f.block(left+glassWidth/2,2.186,.155,glassWidth+.08,.065,.104,iron)
  }
  return
 }
 // Awning over the entrance, fluorescent strip and an open sign.
 f.block(door,2.784,.51,windows+.28,.161,1.068,trim)
 f.block(door,2.899,1.004,windows+.279,.063,.142,face)
 f.block(door,2.735,.611,min(2.413,windows-.2),.039,.193,0xfff8e1,16)
 f.block(door-windows*.5+1.012,.924,.268,.039,.518,.091,white)
 if(windows>3){
  const x=door-windows*.5+2.19
  f.block(x,1.563,.148,.811,.379,.055,0x141b25)
  art.put(S,'titleOPEN',f,x,1.62,.183,.704,.263,0xff573e)
 }
 if(windows>3.6){
  const ix=door+windows*.5-.562
  art.put(S,garage?'inspection':'coffee',f,ix,1.168,.225,.732,.931)
 }
 if(garage){
  const total=(span-windows-.29)/n
  for(let j=0;j<n;j++){
   const center=-span*.5+(j+.5)*total
   const light=wash?0x2a363b:trim
   f.block(center,head-.266,.19,total-.11,.144,.152,ash)
   f.block(center,head-.288,.228,1.16,.029,.212,0xfff5ca,16)
   f.block(center-total*.5+.01,2.656,.12,.189,.339,.298,light)
   f.panel(center-total*.5+.01,2.739,.278,.146,.127,wash?0x7dfba3:0xffe0ac,16)
  }
 }
 if(!accessory)return
 if(!garage){
  f.block(a,base-.106,.59,1.501,1.089,.737,0xd8dad8)
  f.block(a,base+.981,.588,1.531,.093,.793,white)
  for(const k of [-1,1])f.block(a+k*.333,base+.149,.966,.637,.663,.051,0xbfc7ce)
  art.put(S,'ice',f,a,base+.286,1.003,.671,.398)
 }else{
  f.lathe(a,.375,[[.167,base-.06],[.15,base+.776],[.117,base+.887],[.002,base+.927]],0xefb725,9)
  f.block(a,base+.236,.515,.087,.293,.058,iron)
 }
}

// Keep the enclosed shop or inspection garage at its surveyed outline,
// even on irregular through lots. Only its pump-facing wall gets the
// entrance and roll-up bay doors.
export function building(ctx){
 const {B,site,detail}=ctx
 if(site.vacuums)allston(ctx)
 if(!site.shop)return
 const {service,ring:p,tri,walls,face:edge,floor,height:h}=site.shop
 const id=site.lot.id
 const logan=id==='r13500843'
 const trim=logan?0x4c413b:0x696a67,brick=service||id==='n945798666'
 const finish=logan?0x897464:brick?0xad7055:0xece5da
 const frontFrame=B.frame(edge.x,edge.z,edge.u,edge.v,floor)
 if(edge.w>3.57)front(ctx,frontFrame,edge.w,h)
 if(detail){
  if(edge.w>9.03){
   const x=edge.w*.204
   frontFrame.block(x,h+.026,-2.827,1.784,.635,1.16,0x8a9399)
   frontFrame.block(x,h+.608,-2.827,1.86,.12,1.24,ash)
   frontFrame.panel(x,h+.099,-2.238,1.506,.472,iron,7)
   frontFrame.lathe(x-3.8,-1.741,[[.19,h+.037],[.19,h+.742],[.318,h+.783],[.318,h+.862],[.011,h+.964]],ash,9)
  }
  return
 }
 const [,lower,band]=palette[site.lot.brand]
 const roof=p.map(([x,z])=>[x,floor+h+.038,z])
 for(const idx of tri)B.poly(idx.map(i=>roof[i]),0x777a78,4)
 for(const wall of walls){
  const f=B.frame(wall.x,wall.z,wall.u,wall.v,floor)
  const w=wall.w
  f.panel(0,-1.33,0,w,h+1.371,finish,logan?5:brick?2:6)
  f.block(0,h-.122,0,w+.062,.267,.194,trim)
  if(w<.819||wall===edge)continue
  f.panel(0,.071,.018,w,.299,trim)
  f.panel(0,h-.519,.021,w,.327,lower)
  f.panel(0,h-.558,.022,w,.068,band)
  if(logan){
   f.panel(0,h-1.57,.018,w,.992,0x704933,5)
   for(let x=-w*.5+.744;x<w*.5;x+=1.57)f.block(x,h-1.756,.128,.058,1.636,.214,0xbb8f67)
  }
  if(w>4.02){
   f.block(-w*.5+.38,.025,.079,.14,h-.322,.138,ash)
   f.block(-w*.5+.38,.082,.086,.183,.479,.165,iron)
   if(!service&&w>7.47){
    const n=min(5,Math.floor(w/2.63))
    f.panel(0,.643,.029,1.89*n,2.059,iron)
    f.block(0,.59,.109,1.89*n+.091,.09,.19,ash)
    for(let j=0;j<n;j++)f.panel(1.89*(j-(n-1)/2),.72,.037,1.771,1.894,glass,11)
   }
  }
 }
}
