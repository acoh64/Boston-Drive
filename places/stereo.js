import * as T from 'three'
import {ink,rect} from '../panels.js'
import {batch} from '../architectural.js'
import {selection} from './actions.js'
import {lens} from './space.js'

const {sin,cos,PI,floor,min,max}=Math
// Original miniature arrangements. Each song has its own bass, guitar,
// rhythm and melody, with turnarounds at the end of the eight-bar phrases.
export const cuts=[
 {name:'Prospect after dark',band:'The Western Ave. Trio',style:'swing',bpm:108,key:41,shuffle:.134,
  colors:['#174765','#e2b183'],chords:[0,5,0,0,5,5,0,9,2,7,0,7],
  bass:[0,4,7,9,10,9,7,4],beat:'x**-S--*x-*-S--*',lead:[0,4,7,9,7,4,7,10,12,9,7,4,2,4,0,-3]},
 {name:'Rindge Ave.',band:'Gold Star Laundry',style:'garage rock',bpm:153,key:40,shuffle:0,
  colors:['#932921','#f1da93'],chords:[0,0,5,10,0,7,5,7],
  bass:[0,0,0,12,0,12,7,5],beat:'x-*-S-**x-x-S-x*',lead:[7,12,10,7,5,3,-1,0,3,5,3,0,3,7,10,12]},
 {name:'Last train east',band:'Riverbank Mutual',style:'soul',bpm:94,key:38,shuffle:.044,
  colors:['#7a4967','#e48f64'],chords:[0,5,10,3,8,2,7,7],
  bass:[0,-12,0,7,10,12,7,-2],beat:'x-**S--x-*x-S-**',lead:[0,3,7,10,14,12,10,7,3,5,12,10,7,5,3,2]},
 {name:'Two over the line',band:'Tunnel East',style:'dance',bpm:124,key:43,shuffle:.018,
  colors:['#303d87','#a5eac3'],chords:[0,0,-2,-2,-4,-4,-2,3],
  bass:[0,12,0,7,0,12,10,7],beat:'x-**S-**x-**S-**',lead:[3,7,12,3,14,15,10,3,0,7,10,14,3,7,12,10]}
]
const freq=note=>440*2**((note-69)/12)
export function musician(v){
 const s=v.sound
 let track=-1,next=0,beat=0,bar=0
 function play(i){track=i;next=s.time;beat=bar=0}
 function step(){
  if(track===-1||!s.enabled)return
  const q=cuts[track],now=s.time
  if(next<now-.24)next=now
  // Schedule only a few subdivisions ahead, leaving promptly when paused.
  while(next<now+.157){
   const n=beat%16,j=floor(n*.5),k=bar%q.chords.length,t=15/q.bpm
   const dt=max(0,next-now)+(n%4>=2?q.shuffle*t*2:0)
   const root=q.key+q.chords[k],end=k===q.chords.length-1
   const level=(v.g.dialogue?.remaining>0?.379:1)*(v.task==='box'?.97:.63)
   const type=q.beat[n]
   const play=(note,g,h=1,shape='sine',pan=0,offset=0,detune=1,attack=.003)=>{
    const f=freq(note)
    s.tone(f,g*level,t*h,dt+offset,f*detune,shape,pan,attack)
   }
   if(type==='x'||track===3&&n===4||track===3&&n===12){
    s.tone(172,.161*level,.236,dt,38)
    s.rush(2613,.681,.067*level,.046,dt)
   }
   if(type==='S'||end&&n>=13&&n%2===0){
    s.rush(1847,.627,.149*level,.188,dt,.084)
    s.tone(211,.074*level,.153,dt,126)
    s.rush(5112,.91,.082*level,.14,dt+.02,-.216)
   }
   if(n%2===0||type==='*')s.rush(7284,1.593,(n%4===2?.098:.049)*level,n===14?.22:.076,dt,.436)
   if(n%2===0&&(track!==0||j%2===0)){
    const a=root+q.bass[j]
    play(a,.093,track===0?5.574:3.04,'sine',-.128)
    play(a+12,.034,1.27,'triangle',-.116,0,.994)
   }
   const keys=track===0?[0,6,10]:track===1?[0,2,8,12,14]:track===2?[2,5,10,15]:[0,6,8,14]
   if(keys.includes(n)){
    const third=track===1?7:track===0?4:3
    for(const [i,offset] of (track===1?[0,7,12]:[third,7,10,14]).entries()){
     const shift=.009*i,span=track===3?5.74:track===1?2.858:4.262
     play(root+12+offset,.029,span,'triangle',-.483,shift,.992)
     play(root+24+offset,.009,span*.53,track===1?'sawtooth':'sine',.157,shift,.988)
    }
   }
   const phrase=(j+8*(bar%2))%16
   if(n%2===0&&(bar>0||n>6)&&(![0,5].includes(phrase)||end)){
    const m=q.key+24+q.lead[phrase]+(bar%8>=4?5:0)+(end&&j>5?-7:0)
    play(m,.062,3.644,track===1?'triangle':'sine',.329,0,1.005,.009)
    play(m+12,.017,1.828,'sine',.446,.003,.991)
    play(m,.019,2.476,'sine',-.483,t*2,.997)
   }
   beat++;next+=t
   if(beat%16===0)bar++
   if(bar>=q.chords.length*3){playNext();break}
  }
 }
 function playNext(){play((track+1)%cuts.length)}
 return {play,step,get beat(){return beat},get track(){return track}}
}
export function jukebox(v,frame,{x=15.149,y=1.654,z=.201,id='PROSPECT',eye=[-7.075,1.641,15.318],target=[-7.956,1.623,14.949]}={}){
 const music=musician(v)
 const page=document.createElement('canvas')
 page.width=512;page.height=448
 const c=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.minFilter=T.LinearFilter;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace
 const B=batch(T,new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}))
 const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>frame.p(x+a*.212,y+b*.188,z))
 B.poly(points,0xffffff)
 const glass=B.mesh('Turntable · '+v.plan.district)
 glass.castShadow=glass.receiveShadow=false
 v.group.add(glass)
 let clock=-1
 function step(dt,t,d){
  if(v.current)music.step()
  const now=music.track
  if(d>42||t-clock<(v.task==='box'?.062:1.17))return
  clock=t
  const q=cuts[now],colors=q?.colors||['#254056','#df624e']
  rect(c,0,0,512,448,'#10111d')
  ink(c,q?'ON THE TURNTABLE':id+'  •  JUKEBOX',256,32,23,478,'#fff5d1')
  rect(c,17,58,477,286,colors[0],13)
  const a=t*(music.track<0?0:2.38)
  for(let i=0;i<7;i++){
   const r=126-i*12
   c.beginPath();c.arc(252,199,r,0,2*PI)
   c.fillStyle=i%2?'#191b26':'#141620';c.fill();c.lineWidth=1.6;c.strokeStyle='#bbb9c844';c.stroke()
  }
  c.beginPath();c.arc(252,199,42,0,2*PI);c.fillStyle=colors[1];c.fill()
  c.beginPath();c.arc(252,199,6,0,2*PI);c.fillStyle='#faf2d5';c.fill()
  for(let i=0;i<9;i++){
   const r=i*7+51
   c.beginPath();c.arc(252,199,r,a+i*.024,a+.65+i*.023);c.strokeStyle='#acaaaa31';c.lineWidth=4;c.stroke()
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const h=31+absWave(j,t)*104
   rect(c,side===1?393+14*j:36+14*j,269-h,9,h,colors[1],2)
  }
  ink(c,q?.name||'Choose a side',256,378,36,474,'#fff7e6')
  ink(c,q?.band||'BOSTON DRIVE  •  LOCAL RECORDS',256,419,23,462,'#ffbd69')
  map.needsUpdate=true
 }
 const absWave=(i,t)=>music.track<0?.147:Math.abs(sin(i*3.826+t*6)*cos(i*1.762+t*3))
 function open(){
  const rows=cuts.map((q,i)=>[q.name,()=>{
   if(!v.audio.enabled)v.listen()
   music.play(i);clock=-1;update()
  },q.band+'  ·  '+q.style])
  rows.push(['Stop music',()=>{music.play(-1);update()}])
  const ui=selection(v,'Jukebox',rows,{pose:cam=>{
   lens(cam,v.plan,eye,target,max(41,65/cam.aspect))
  },blurb:'Original tracks for Boston Drive. The music keeps playing while you’re inside.',tag:'Local records'})
  function update(){
   for(const [i,b] of Array.from(ui.list.children).entries())b.classList.toggle('selected',music.track===i)
   ui.foot(v.sound.enabled?'F to mute  ·  Esc to walk away':'Choosing a track turns on game sound.')
  }
  let enabled=v.sound.enabled
  ui.step=()=>{if(enabled!==v.sound.enabled){enabled=v.sound.enabled;update()}}
  update()
  return ui
 }
 return {step,open}
}
