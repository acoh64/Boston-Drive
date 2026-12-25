import * as T from 'three'
import {batch} from '../../../architectural.js'
import {ink,rect} from '../../../panels.js'
import {staticGeometry} from '../../../staticBuffers.js'
import {stone,display,lit,lamp} from './materials.js'

const metal=0x302d2c,trim=0x49413b,aluminum=0xb8b9b4,gold=0xdeb36c,wood=0x764627

function distant(proxy){
 const f=proxy
 f.block(-1.56,-.129,-3.024,3.14,.132,5.012,0x735437,display)
 f.block(-1.56,2.619,-3.183,3.14,.131,4.694,0x91836c,display)
 f.panel(-1.56,.003,-5.129,3.23,2.87,0x625344,display)
 for(let i=0;i<5;i++)f.block(-1.56,2.572,-.98-i*.914,1.081,.059,.181,0xfff5dc,lamp)
 for(const s of [-1,1])f.block(-1.56+s*1.391,.003,-3.183,.181,2.845,4.694,0x64584d)
 for(const d of [1.936,4.624]){
  for(const s of [-1,1]){
   const x=-1.56+s*(d>3?.71:.988)
   f.block(x,0,-d,.774,2.259,.499,0x5c4029,display)
   for(let i=0;i<6;i++){
    const y=.13+i*.34
    f.panel(x,y,-d+.26,.763,.026,0x907453)
    for(let j=0;j<13;j++){
     const color=[0x8e3e31,0xd79b58,0x766761,0x9eab8c,0x808b96,0xe3d4a9,0x443831][(j*11+i)%7]
     f.panel(x+(j-6)*.056,y+.027,-d+.263,.051,.205+.017*((i+j)%6),color,display)
    }
   }
  }
 }
}

function surround({f,art,proxy}){
 const x=-1.56
 for(const s of [-1,1]){
  f.block(x+s*.759,-.419,-.351,.118,3.147,.935,metal)
  f.block(x+s*.742,0,.109,.071,2.667,.092,trim)
  f.block(x+s*.725,.02,.156,.033,2.544,.018,aluminum)
  f.block(x+s*.733,0,-.159,.063,2.578,.091,aluminum)
 }
 f.block(x,-.408,-.229,1.435,.409,.874,0xb1a297,stone)
 f.block(x,.001,-.129,1.404,.009,.119,0x938b7b)
 f.block(x,2.57,-.312,1.482,.174,.942,metal)
 f.block(x,2.593,.167,1.451,.041,.037,trim)
 f.block(x,2.576,-.123,1.406,.048,.112,aluminum)
 f.block(x,2.555,-.435,.427,.022,.113,0xffe1ac,lamp)
 for(const h of [.209,1.312,2.277])f.block(x-.683,h,-.092,.059,.142,.072,0x8a8886)
 f.block(x,2.571,.204,.212,.123,.074,metal)
 art.plate('9 West',60,59,(c,w,h)=>{
  rect(c,0,0,w,h,'#292424')
  ink(c,'9',w*.5,h*.544,53,39,'#f1d59d','bold 52px Georgia, serif')
 })(f,x,2.577,.245,.137,.112)
 // Set the hours just outside the swing, above the small brass latch.
 const card=art.plate('Shop hours',182,195,(c,w,h)=>{
  rect(c,0,0,w,h,'#fcf3d5')
  rect(c,4,4,w-8,h-8,'#74262b')
  rect(c,9,9,w-18,h-18,'#fff7e1')
  const line=(t,y,n,col='#282125')=>ink(c,t,w/2,y,n,w-27,col,'bold '+n+'px Georgia, serif')
  line('BRATTLE',31,23,'#7a2025')
  line('BOOK SHOP',54,21,'#7a2025')
  line('HOURS',88,19)
  line('MON – SAT',116,22)
  line('9 AM – 5:30 PM',142,18)
  line('9 WEST STREET',173,15)
 })
 card(f,-.609,1.237,.141,.241,.256)
 distant(proxy)
}

export function entrance(V,group){
 surround(V)
 const door=new T.Group(),b=batch(T,V.material,true),f=b.frame(0,0),g=batch(T,V.glass)
 door.name='Brattle · hinged glass entrance'
 door.position.set(-2.211,.015,-.13)
 const w=1.317
 for(const a of [0,w]){
  f.block(a,0,0,.052,2.55,.083,aluminum)
  f.panel(a,.021,.045,.011,2.504,trim)
 }
 f.block(w/2,0,0,w,.164,.086,0xa8a89f)
 f.block(w/2,2.492,0,w,.058,.086,aluminum)
 f.block(w/2,.965,0,w,.048,.063,trim)
 f.block(w/2,2.422,-.036,.462,.069,.035,trim)
 f.beam([.665,2.456,-.051],[.911,2.514,-.055],.009,metal)
 const z=.124
 for(const y of [.841,1.318])f.beam([1.24,y,0],[1.24,y,z],.015,metal,7)
 f.beam([1.24,.823,z],[1.24,1.331,z],.021,gold,9)
 for(const y of [.813,1.324])f.block(1.24,y,z,.044,.024,.043,wood,lit)
 // Thin push rail inside. Leave the last 4 cm beside the jamb clear
 // when the outward pull rotates into the open entrance.
 f.block(.749,.956,-.043,.978,.076,.024,trim)
 f.block(.749,.972,-.058,.917,.039,.007,gold)
 g.frame(0,0).panel(w*.5,.156,0,w-.041,2.341,0x98b7c3)
 const leaf=b.mesh('West Street · doorset'),glass=g.mesh('West Street · moving door glass')
 glass.castShadow=glass.receiveShadow=false
 for(const mesh of [leaf,glass])staticGeometry(mesh.geometry)
 door.add(leaf,glass)
 group.add(door)
 return door
}
