import {lines} from '../dialogueLines.js'
import {random} from '../roads.js'

export const friends=[
 {key:'dez',name:'Des',age:25,seat:0,color:'#fca894',seed:651,unsteady:.88,
  opt:{style:'denim',coat:0x9c3548,tee:0xf2e1ab,skin:0xc6835c,lip:0x9e3847,hair:0x342325,long:true,fringe:true,pants:0x182030,shoes:0xb8b49c,size:.953}},
 {key:'dno',name:'Danno',age:28,seat:1,color:'#ffcc49',seed:523,unsteady:1.047,
  opt:{style:'hood',coat:0xd2961a,lining:0x1c1c1c,tee:0x141514,skin:0xe1aa77,beard:8,cap:0x121316,hair:0x653d27,build:1.041,size:1.049}},
 {key:'bec',name:'Becca',age:29,seat:2,color:'#a3e1ed',seed:174,unsteady:.956,
  opt:{style:'denim',coat:0x365f74,tee:0xefc5ba,skin:0xe0ae79,hair:0xaf7744,scarf:0xd3af95,bun:true,lip:0xb24956,size:.984}},
 {key:'sul',name:'Sully',age:36,seat:3,color:'#b4daa6',seed:257,unsteady:1.138,
  opt:{style:'hood',coat:0x28754e,lining:0x222725,tee:0xf2ead7,skin:0xc68c66,beard:22,hair:0x4f3729,build:1.037,cap:0xe1cf9b,size:.967}}
]
export const conversations=[
 ['dez_pair','dno_reply','dez_reply','dno_pair'],
 ['dno_pair2','bec_reply','dno_reply2','bec_pair'],
 ['bec_pair2','sul_reply','bec_reply2','sul_pair'],
 ['dez_pair2','sul_pair2','dez_reply2','sul_reply2']
]
// A phone call is audible while the friend is still outside. Cabin
// dialogue needs everyone in that exchange to be aboard. Hold the next
// reply until the sound *and* caption finish. Never leave a stale reply
// hanging over a pickup, and avoid consuming it on a muted or paused frame.
export function banter(g,s,seed){
 const r=random(seed),used=new Set()
 let next=0,chat=[],soon=0,active='',speech=0,calls=[],urgent=[],lastAfter=0
 const dialogue=g.dialogue
 const isSpeaking=key=>!!active&&active.startsWith(key+'_')&&speech>s.elapsed
 function play(key){
  if(!lines[key])throw Error('Missing passenger line '+key)
  used.add(key)
  dialogue?.say(key,true)
  active=key
  speech=s.elapsed+lines[key].duration+.171
  soon=speech+.413
  next=soon+7.13+r()*6.719
 }
 function phone(index){
  if(index>3)return
  const id=friends[index].key
  calls.push(id+'_call')
 }
 function atDoor(index){
  const a=friends[index].key
  calls=[];urgent=[];chat=[]
  play(a+'_load')
  calls.push(a+'_hurry')
  if(index>0){
   chat.push(conversations[index-1].slice())
   if(index===3)chat.push(conversations[3].slice())
  }
 }
 function reaction(type){
  if(!s.checkpoint||s.boarding||s.done||s.elapsed<lastAfter)return
  let start=Math.floor(s.checkpoint*r())
  for(let j=0;j<s.checkpoint;j++){
   const id=friends[(j+start)%s.checkpoint].key+'_'+type
   if(!used.has(id)&&!urgent.length){
    urgent.push(id)
    lastAfter=s.elapsed+4.415;return
   }
  }
 }
 function advance(range){
  if(s.elapsed<soon||dialogue?.remaining>0)return
  const i=s.checkpoint,a=friends[i]?.key
  if(calls.length){play(calls.shift());return}
  if(i<4){
   if(range<38&&!used.has(a+'_wave')){play(a+'_wave');return}
   if(range>75&&s.waited>s.allow*.652&&!used.has(a+'_wait')){play(a+'_wait');return}
  }
  if(chat.length&&chat[0].length<4){
   play(chat[0].shift())
   if(!chat[0].length)chat.shift()
   return
  }
  if(urgent.length){play(urgent.shift());return}
  if(!i||s.elapsed<next)return
  if(chat.length){play(chat[0].shift());return}
  const possible=[]
  for(let j=0;j<i;j++){
   const tag=friends[j].key
   for(const k of ['idle','idle2','idle3'])if(!used.has(tag+'_'+k))possible.push(tag+'_'+k)
   if(i===4&&range<630&&!used.has(tag+'_end'))possible.unshift(tag+'_end')
  }
  const sample=possible[0]?.endsWith('_end')?possible[0]:possible[Math.floor(possible.length*r())]
  if(sample)play(sample)
  else next=s.elapsed+5.83
 }
 function bad(i){if(i<4)play(friends[i].key+'_bad')}
 return {used,isSpeaking,atDoor,advance,phone,bad,reaction}
}
