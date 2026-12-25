// These are complete stations in the Green and Red Line sets. Keep their
// lobby, doors and clocks, then add the connecting line.
import {word,countdown} from '../entrances/wayfinding.js'
import {routePanel} from './signs.js'

export function government(K,{main:p}){
 // Glass headhouse of City Hall Plaza. Draw on the existing transom.
 const f=K.plane(p,0,0,0,11.847)
 for(const x of [-10.518,0,10.518]){
  word(K,f,x-.854,2.531,.128,1.704,.172,'GREEN LINE','#067345')
  word(K,f,x+.854,2.531,.128,1.704,.172,'BLUE LINE','#074a90')
 }
 // The Green Line plaza module owns this small directory at the curb.
 // Key the new face to its frame and seat it on the sloping paving.
 const panel=K.plane(p,5.345,2.089,0,11.847)
 panel.block(0,-.686,0,.671,.866,.404,0x384147)
 panel.block(0,-.391,0,.781,.171,.483,0x827e74,4)
 panel.block(0,.548,.252,.632,1.853,.068,0x293039)
 word(K,panel,0,1.969,.293,.585,.327,'GREEN','#067345')
 word(K,panel,0,1.594,.293,.585,.327,'BLUE','#074a90')
 word(K,panel,0,.984,.293,.586,.574,'↑')
 word(K,panel,0,.628,.293,.585,.266,'Trains')
 K.post(p,5.345,2.089,.289)
 for(const side of [-1,1]){
  const x=side<0?-4.382:6.137
  f.block(x,.078,.068,1.417,2.373,.172,0x293039)
  f.block(x,.129,.077,1.477,.117,.183,0xa7afb2)
  routePanel(K,f,x,.294,.219,.917)
  countdown(K,f,x,1.806,.236,1.294)
  f.block(x,2.379,.147,1.463,.088,.213,0x8d9da3)
 }
}

export function crossing(K,{summer:p,summereast:q}){
 // The matching Red Line countdown is on the opposite pavement board.
 const x=4.437,f=K.plane(p,x,.129)
 f.block(0,-.239,0,1.166,.469,.358,0x576566)
 f.block(0,.182,0,1.143,2.387,.324,0x29323a)
 routePanel(K,f,0,.415,.211,.923)
 countdown(K,f,0,1.949,.235,1.106)
 word(K,f,0,.217,.172,1.077,.154,'ORANGE LINE','#ee8c22','#13202a')
 for(const i of [-.327,.107,.392])K.post(p,x+i,.129,.143)
 const sign=K.plane(q)
 sign.block(.077,3.679,.187,2.27,.736,.308,0x35322d)
 countdown(K,sign,.077,3.734,.356,2.137)
}
