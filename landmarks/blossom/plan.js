import {parcel,replaceShell} from '../parcel.js'
import {eye} from '../eye/plan.js'
import {addStore} from '../../places/entry.js'

// Work on the same street datum as the adjoining Eye and Ear model.
// Keep the original roof planes and all the distant hospital wings.
function sameStreet(){
 return parcel(eye.x,eye.z,eye.y,eye.yaw)
}
export const blossom=sameStreet()
export const westEnd=sameStreet()

function hospitalCut([x,z,y],b,c,k){
 if(k==null)return x<=-118.25&&x>-194.7&&z>-64.4&&z<.1
 if(k===383||k===859)return y<12.8||b[2]<12.8||c[2]<12.8
 return k===347||k===384||k>=417&&k<=419||k>=808&&k<=817||
  k>=835&&k<=846||k>=851&&k<=858||k>=865&&k<=868||k>=1021&&k<=1025||k>=1028&&k<=1031
}

export function blossomLots(data,stores,blocks,g){
 if(!g?.desktop||g.blossomLots)return
 const n=replaceShell(blocks,58132,blossom,hospitalCut)
 if(!n)return
 const cut=(id,pick)=>replaceShell(blocks,id,westEnd,(a,b,c,k)=>k==null||pick(k))
 // Several towers share one LOD, but keep their independent municipal IDs.
 const saved=[],counts=[]
 for(const [id,pick]of [[59996,k=>k>=28&&k<=42],[59672,k=>k>=6&&k<=14],
  [59341,k=>k===0||k===1||k>=14&&k<=17||k>=22&&k<=33]]){
  const count=cut(id,pick)
  if(count)saved.push(...westEnd.backup)
  counts.push(count)
 }
 westEnd.backup=saved
 g.blossomLots=[n,...counts]
 replaceShell(blocks,67577,blossom)
 function listed(name,address,left,right){
  const street=address.slice(address.indexOf(' ')+1)
  addStore(stores,data,58132,{name,address,street,
   world:t=>blossom.world(...(t===0?left:right))},0,1,'hospital')
 }
 listed('MGH · Warren Building','275 Charles Street',[-131,-11.26],[-125,-11.62])
 listed('MGH · Cox Building','100 Blossom Street',[-194.11,-50.38],[-193.76,-42.53])
}
