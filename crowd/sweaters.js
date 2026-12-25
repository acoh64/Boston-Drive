import {extras} from './body.js'
import {print} from './prints.js'
import {jersey,teams} from './jerseys.js'

// Gate A and the Jersey Street concourse keep their dedicated home crowd.
export const fanKit={print,shirts:true,allowed:extras.tee|extras.shorts|extras.cap|extras.beard|extras.shades|extras.cup|extras.long|extras.bun|extras.phone|extras.scarf|extras.pack|extras.hood|extras.camera}
export function sweater(p,i){
 if(p.role!=='sox')return
 const k=i%11
 const row=k<5?0:k<8?1:k<10?2:3
 const {numbers}=teams[3]
 jersey(p,3,row,numbers[(i*17+Math.floor(p.hat*31))%numbers.length])
}
