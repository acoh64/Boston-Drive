import * as T from 'three'
import {townie} from '../townie.js'
import {pubSing} from '../pubSing.js'
import {roomLight} from './patrons.js'
import {disposeObject} from '../raceMarks.js'
import {lens} from './space.js'

export const loungeBook=[
 {title:'Last Call on Mass Ave',style:'Cambridge soul',bpm:112,ink:'#f88a54',bars:[
  ['At ten we swore we’d just get fries.',38,43,54,57,57,59,59,57,55,59],
  ['At twelve you sang with both closed eyes.',40,45,55,59,59,62,61,57,55,57],
  ['By one I knew your whole life through.',38,43,54,57,57,59,59,57,55,59],
  ['By two I had a verse for you.',40,45,55,59,59,62,61,57,55,57],
  ['Oh, last call on Mass Ave to~night!',43,38,62,62,59,59,57,54,54,57],
  ['The lights came up a bit too bright.',40,45,59,59,62,59,61,57,55,57],
  ['I hope my name is in your phone.',43,45,55,59,62,59,57,55,52,57],
  ['That’s one long walk to All~ston, Joe.',38,38,62,61,57,57,54,54,52,50]]},
 {title:'Chinese Food for Two',style:'Square swing',bpm:126,swing:true,ink:'#63cfbd',bars:[
  ['We split the bill, we split the rice.',46,41,58,62,60,58,57,60,58,57],
  ['You took the last rib. That was nice.',43,41,55,58,62,62,60,57,53,57],
  ['The for~tune said I’d meet my match.',46,41,58,62,60,58,57,60,58,57],
  ['It nev~er said there was a catch.',43,41,55,58,62,62,60,57,53,57],
  ['You moved to Som~er~ville in June.',39,46,55,58,63,62,62,58,58,53],
  ['I said I’d come and see you soon.',41,43,57,60,65,63,62,58,55,58],
  ['We’re just two miles a~part, my dear.',39,41,58,58,55,58,57,60,60,63],
  ['But that’s three trains. I’ll meet you here!',46,46,62,58,55,53,53,55,57,58]]},
 {title:'One More Red Light',style:'Midnight rock',bpm:148,rock:true,ink:'#cc9bef',bars:[
  ['I left the Square at half past eight.',40,45,52,55,59,59,60,57,57,60],
  ['I called and said I might be late.',48,47,60,60,64,60,59,59,54,59],
  ['One more red light! One more near miss!',40,45,64,59,55,52,64,60,57,57],
  ['I should have walked! To hell with this!',47,40,59,59,63,66,64,59,55,52]]}
]

// Reuse the rhythm/pitch engine. The townie performs in the actual room.
export function stageAct(v,{venue,area,tracks,spot,eye,target,turn,tag}){
 const singer=townie(T),root=singer.root
 roomLight(root,.65)
 root.position.set(spot[0],spot[1],-spot[2])
 root.rotation.y=turn;singer.animate(0,0,true,null);v.group.add(root)
 const sing=pubSing({venue,area,tracks,onResult:r=>{if(r.matched)v.complete()}})
 let closing=false
 sing.open(()=>{if(!closing)v.done()})
 if(tag)v.say(tag,true)
 document.body.classList.add('pubActivity')
 return {performing:true,step(dt){singer.animate(dt,0,true,sing.beat)},
  pose(cam){lens(cam,v.plan,eye,target,Math.max(52,45/cam.aspect))},
  close(){closing=true;sing.close();document.body.classList.remove('pubActivity');disposeObject(root)
  }}
}
