import {shower,thunder,blower,detent,washStroke} from './showers.js'
import {gust,switchMotor} from './doors.js'
import {turbine} from './flights.js'

// One-shot worker. Only floating point samples leave it. The game creates
// the audio graph in the normal, opt-in sound context on the main thread.
const send=(key,w)=>postMessage([key,w],[w.buffer])
send('fan',blower());send('dial',detent())
for(const i of [0,1])send('arm'+i,washStroke(i))
for(const k of [-1,1]){
 const label=k<0?'left':'right'
 send(label+' rain',shower(false,k))
 send(label+' roof',shower(true,k))
}
send('switch',switchMotor())
for(const i of [-1,1])send('gust'+i,gust(i))
send('jet wash',turbine(true))
send('jet fan',turbine(false))
for(const id of [0,1])for(const k of [-1,1])send('thunder'+id+':'+k,thunder(id,k))
postMessage(null)
