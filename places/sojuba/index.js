import {plan} from './plan.js'
import {lounge,rig} from './light.js'
import {media} from './screens.js'
import {bar} from './bar.js'
import {stations,banquettes} from './chairs.js'
import {guests} from './guests.js'
import {photoBooth} from './booth.js'
import {music} from './music.js'
import {meal} from './food.js'
import {tower} from './tower.js'
import {room} from './room.js'

export {sojubaLot} from './plan.js'
export {buildSojuba} from './facade.js'
export const sojuba={...plan,model}

function model(v){
 const K=lounge(v.group)
 room(K);rig(K);bar(K);stations(K);banquettes(K)
 const screens=media(v,K),cast=guests(v,K),open=tower(v)
 const photo=photoBooth(v,K),pop=music(v,K)
 K.finishUp('SOJUba · oak counter, mushroom columns & banquettes')
 function step(dt,t,d){
  K.uniforms.tempo.value.x=t
  pop(t)
  if(v.current||d<42){screens.tick(t,v.current);cast.tick(dt,t,d)}
 }
 function action(id){
  if(id==='pour')return open()
  if(id==='neon')return photo()
  if(id==='wings')return meal(v)
 }
 return {step,action,leave:pop.stop,capture:K.capture,dispose(){pop.stop();K.dispose()}}
}
