import * as T from 'three'
import {movingVan} from '../../../freight.js'
import {moving} from '../../../daylight/mobility.js'
import {truckShadow,contact} from '../../../contact.js'
import {HEIGHT} from './impact.js'
import {rollingBox} from './roof.js'
import {shatter} from './debris.js'

function clearTop(van){
 // Use the game's open-top vehicle to keep the real cabin and cargo
 // interior. Replace only the upper walls and their trims on this copy.
 const {root}=van
 root.remove(van.roof)
 const body=root.getObjectByName('Van · chassis and cargo box')
 const g=body.geometry,a=g.attributes.position
 const ix=[]
 for(let i=0;i<g.index.count;i+=3){
  const [u,v,w]=g.index.array.subarray(i,i+3)
  if(Math.min(a.getY(u),a.getY(v),a.getY(w))>3.218&&Math.min(a.getZ(u),a.getZ(v),a.getZ(w))<5.04)continue
  ix.push(u,v,w)
 }
 g.setIndex(ix)
 for(let i=0;i<a.count;i++){
  const y=a.getY(i),z=a.getZ(i)
  if(y>3.218&&z<5.04)a.setY(i,3.218)
  if(y>3.46&&z>=5.04)a.setY(i,y+HEIGHT-van.H)
 }
 g.computeBoundingSphere()
 const decals=root.getObjectByName('Moving van · livery').geometry.attributes.position
 for(let i=0;i<decals.count;i++){
  const y=decals.getY(i),z=decals.getZ(i)
  if(z>5&&y>3.12){decals.setY(i,y+HEIGHT-van.H);decals.setZ(i,5.106)}
  else if(z>5&&y>=1.29){decals.setY(i,y+(y>=3?.36:0));decals.setZ(i,5.106)}
  else if(z<-2.8&&z>-3.5&&y<1.34)decals.setX(i,decals.getX(i)*.8)
 }
}
export function boxTruck(site){
 const van=movingVan(false,true),body=van.root
 clearTop(van)
 const root=new T.Group(),shadow=truckShadow(body,5.18,14.552)
 root.name='Storrow Drive · picture truck'
 root.position.set(site.X,site.ground,site.Z);root.rotation.y=site.yaw
 root.add(body)
 const roll=rollingBox(root),wreck=shatter(root,site)
 function part(parent,shape,color,x,y,z){
  const paint=typeof color==='number'?new T.MeshStandardMaterial({color,roughness:.64}):color
  const m=new T.Mesh(shape,paint)
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m)
  return m
 }
 const bar=(x,y,z,w,h,d,c)=>part(body,new T.BoxGeometry(w,h,d),c,x,y,z)
 const alloy=0xaab1b1
 // The tall cube in this shot is 13 ft 6 in, not the 12 ft mission box.
 const cv=document.createElement('canvas')
 cv.width=320;cv.height=196
 const c=cv.getContext('2d')
 c.fillStyle='#f3f1de';c.fillRect(0,0,320,196)
 c.textAlign='center';c.fillStyle='#171917';c.font='900 43px Arial'
 c.fillText('CLEARANCE',160,54)
 c.fillStyle='#af2317';c.font='900 98px Arial';c.fillText('13′ 6″',160,156,294)
 const ink=new T.CanvasTexture(cv)
 ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=8
 const sticker=new T.MeshStandardMaterial({map:ink})
 for(const s of [-1,1]){
  const label=part(body,new T.PlaneGeometry(.414,.245),sticker,s*1.038,1.213,-3.2)
  label.rotation.y=s*Math.PI*.5
  bar(1.234*s,3.614,5.08,.077,.943,.068,alloy)
 }
 for(let i=0;i<2;i++)bar(0,3.352+.171*i,5.07,2.362,.013,.026,alloy)
 bar(0,HEIGHT-.056,5.087,2.553,.119,.069,0xd6d8d1)
 // A driver in the seat is visible through the side glass on the close pass.
 const driver=new T.Group()
 body.add(driver);driver.position.set(-.49,1.551,-2.964)
 function oval(parent,c,x,y,z,w,h,d){
  const m=part(parent,new T.SphereGeometry(1,14,12),c,x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 const cloth=0x203344,skin=0xa76d4d
 oval(driver,cloth,0,.103,.026,.211,.262,.146)
 const head=new T.Group()
 head.position.set(0,.427,-.055);driver.add(head)
 oval(head,skin,0,0,0,.096,.138,.113)
 oval(head,skin,0,-.018,-.108,.022,.033,.025)
 oval(head,0x4b392d,0,-.051,-.043,.097,.084,.09)
 oval(head,0x263741,0,.094,0,.116,.086,.131)
 oval(head,cloth,0,.058,-.119,.114,.012,.091)
 oval(head,0x151d20,0,.016,-.046,.104,.031,.068)
 for(const s of [-1,1]){
  oval(head,skin,.093*s,-.01,0,.022,.034,.021)
  oval(driver,cloth,.208*s,.149,-.083,.077,.084,.224).rotation.x=-.22
  oval(driver,skin,.17*s,.174,-.375,.046,.057,.13).rotation.x=.35
 }
 // Keep six tires on the grade independently of the sprung chassis.
 const patches=[]
 for(const hub of body.children.filter(c=>c.isGroup&&c.position.y===.444)){
  const s=Math.sign(hub.position.x),front=hub.position.z<0
  root.add(hub)
  const patch=part(root,new T.PlaneGeometry(front?.6:1.019,.815),contact(),hub.position.x,0,hub.position.z)
  patch.rotation.x=-Math.PI/2
  patch.castShadow=patch.receiveShadow=false
  patches.push({patch,hub,s,front})
 }
 if(patches.length!==4)throw Error('Expected four F650 wheel hubs')
 function pose(p){
  body.position.set(0,p.y,p.z)
  body.rotation.set(p.pitch,0,p.roll,'YXZ')
  van.update(0,p.run/.444,p.time>.126,p.time>.418)
  head.rotation.x=-.18*Math.sin(20*p.time)*Math.exp(-5*Math.max(p.time,0))*(p.time>0?1:0)
  for(const {patch,hub,s,front} of patches){
   const x=hub.position.x,z=p.z+(front?-4.31:1.85)
   hub.position.set(x,site.road(x,z)+.444,z)
   const u=x-(front?0:.121*s)
   patch.position.set(u,site.road(u,z)+.008,z)
  }
  shadow(site.road)
  roll(p);wreck.pose(p)
 }
 moving(root)
 return {root,body,pose,van,wreck}
}
