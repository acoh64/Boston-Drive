import {parcel,replaceShell} from '../parcel.js'
import {addStore} from '../../places/entry.js'

// Southwest corner of the concrete tower, at Charles and Fruit. The
// city mesh groups the tower and several blocks of MGH in a single lot.
export const eye=parcel(369.31815876,-956.59998081,2.66,-1.91532955959)
export function removePanel([x,z],b,c,id){
 if(id==null)return x>=-118.4&&x<.29&&z>=-45.8&&z<.26
 return id>=302&&id<=315||id>=348&&id<=353||id>=361&&id<=364
}
export function eyeLot(data,stores,blocks,g){
 if(!g?.desktop||g.eyeLot)return
 g.eyeLot=replaceShell(blocks,58132,eye,removePanel)
 if(!g.eyeLot)return
 // The small detached boxes in the receiving yard are reconstructed
 // individually with ribbed steel sides and their open ends.
 for(const id of [71044,71161,71458])replaceShell(blocks,id,eye)
 const gate={name:'Mass Eye and Ear',street:'Charles Street',address:'243 Charles Street',world:eye.world}
 addStore(stores,data,58132,gate,-36.47,-22.14,'hospital')
}
