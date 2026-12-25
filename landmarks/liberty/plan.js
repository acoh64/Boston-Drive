import {parcel,replaceShell} from '../parcel.js'
import {addStore} from '../../places/entry.js'

// The Charles Street door of the west wing. Ground falls 42 cm from
// the glass vestibule back to the pavement here.
export const plan=parcel(354.144214,-890.248489,3.605,-1.6678942085)
export const axis=[.779,-42.069]
export const rotunda=[[-8.31,-29.09],[9.99,-29.12],[14.08,-32.77],[13.93,-51.05],
 [10.08,-55.07],[-8.25,-55.1],[-12.28,-51.87],[-12.5,-33.36]]
export const entrance=[10.218,-29.3,13.737,-32.429]

// Model 58203 includes the hospital beyond the surviving jail walls.
// Stop at the junction of the east wing with the medical center.
export function hotelLot(data,stores,blocks,g){
 if(!g?.desktop||g.hotel)return
 g.hotel=replaceShell(blocks,58203,plan,(a,b,c)=>Math.max(a[1],b[1],c[1])> -58.38)
 if(!g.hotel)return
 const gate={street:'Charles Street',address:'215 Charles Street'}
 const door={...gate,world:plan.world,name:'The Liberty Hotel'}
 addStore(stores,data,58203,door,-2.1,2.1,'hotel')
 // Three names on the drive directory. Use the common public entrance
 // rather than placing independent doors on the blank street wall.
 const [a,b,c,d]=entrance
 const u=(c-a)/Math.hypot(c-a,d-b),v=(d-b)/Math.hypot(c-a,d-b)
 const world=t=>plan.world((a+c)*.5+u*t-v*6.109,(b+d)*.5+v*t+u*6.109)
 for(const [i,name] of ['Scampo','CLINK.','Alibi'].entries()){
  const p=1.4*(i-1)
  addStore(stores,data,58203,{...gate,name,world},p-.622,p+.622,i===2?'bar':'restaurant')
 }
}
