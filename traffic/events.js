import {walks} from '../woods/tour.js'
import {postcard} from '../woods/postcard.js'

// Small screen-printed vignettes for scripted free-drive starts. Every
// scenario also has a URL and shares its calendar and weather controls.
const rows=[
 ['baseball','Fenway','Game day','Leave the car on Jersey and walk in for live brass and a ballgame.','#ff877a','#ffb986','#8e4346'],
 ['closure','Exeter St','Road closed','Follow the signed diversion to get past the library crew.','#f7c765','#82d6f0','#667788'],
 ['delivery','Boylston St','Parcel drop','The parcel van’s in your lane. Signal and find a gap.','#7fdec3','#97dce9','#5d9c9b'],
 ['ems','Central Square','Ambulance run','Make room for a Cambridge ambulance on Mass Ave.','#bbb4ff','#887cc6','#354667'],
 ['fire','Back Bay','Engine 33','Pull over for the engine on Boylston Street.','#ff877a','#ffc687','#815463'],
 ['police','Mass Ave','Blue lights','Watch the cruiser’s approach in your mirrors.','#7bcfff','#346081','#1b324d'],
 ['cambridge','MIT','Cambridge Fire','Let the engine through on the way to the river.','#ffac78','#dd997b','#7a5c68'],
 ['somerville','Somerville','Broadway run','Keep Broadway clear for the Somerville fire crew.','#f6d266','#90bab2','#588183'],
 ['pickups','Back Bay','Double parked','Honk with H. They’ll have an excuse for the flashers.','#ffbb4b','#63a0b4','#9a6442']
]
const light='#fff4d9',ink='#14243a'
function row(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
function vignette(id,sky,brick,spot){
 const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
 const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const type=(x,y,size,txt,c=light)=>'<text fill="'+c+'" text-anchor="middle" x="'+x+'" y="'+y+'" font-family="Arial" font-weight="900" font-size="'+size+'">'+txt+'</text>'
 const bar=(x,y,w,h,c)=>box(x,y,w,h,c,1.6)
 const dusk=id==='police'||id==='ems',west=id==='cambridge'
 let s=box(0,0,180,125,sky)+circle(west?51:138,24,id==='police'?10:19,light)
 s+='<g opacity=".6">'+row(7,i=>{
  const h=27+(i*43+id.length*5)%38
  return box(28*i-6,88-h,26,h,brick)+row(6,k=>box(i*28-1+k%3*6,93-h+8*Math.floor(k/3),3,5,dusk&&k%2?light:ink))
 })+'</g>'
 if(west){
  s+=circle(58,39,25,'#d19b76')+box(32,37,52,22,light)+box(24,45,68,17,'#be906d')
  s+=row(7,k=>box(27+k*9,46,4,16,light))
 }
 if(id==='somerville')s+=path('#f5dec2','M4 53L33 22 62 52V96H4Z M58 56L91 32 114 56V93H58Z')+row(6,k=>box(12+17*k,56,7,11,ink))
 s+=path('#27364a','M0 75L180 70V130H0Z')+path(ink,'M0 91L180 76V129H0Z')+
  path('#70808b','M0 104L180 81V89L0 112Z M26 125L180 96V127Z')+
  path(spot,'M134 118L165 111 179 113 146 121Z M83 129L118 121 129 125 106 130Z')
 if(id==='baseball'){
  s+=path('#b84b38','M-3 30L113 37V88L-3 105Z')+path('#f7d29c','M-3 20L40 22V13L50 14V7L96 10V18L110 19V26L118 27V41L-3 35Z')
  s+=row(6,i=>box(2+19*i,48,12,14,ink)+box(3+19*i,69,15,35,'#183d3b',6))
  s+=path('#79403b','M-3 65L117 61V66L-3 70Z')+path('#175948','M-3 73L119 66V75L-3 82Z')
  s+='<g transform="rotate(3 74 26)">'+type(61,31,12,'FENWAY PARK',ink)+'</g>'
  s+=row(4,i=>box(3+28*i,37,11,29,i%2?ink:'#a01224')+type(8.5+28*i,55,7,['04','07','13','18'][i]))
  s+=circle(132,78,29,'#814348')+circle(129,74,29,light)
  for(const n of [-1,1])for(let i=0;i<11;i++){
   const a=.78+.158*i
   s+=box(128+n*(32-18*Math.sin(a)),72+33*Math.cos(a),4,3,'#be2c44',1)
  }
 }else if(id==='pickups'){
  for(const [x,y,c] of [[5,39,'#527fa8'],[81,43,'#66934b']]){
   s+='<g transform="translate('+x+' '+y+') rotate(-4 38 40)">'+bar(3,57,76,8,ink)
   for(const k of [7,59])s+=box(k,45,13,21,ink,3)
   s+=bar(7,2,65,40,c)+box(2,24,75,32,c,5)+bar(12,7,54,19,ink)+bar(5,46,69,9,ink)+bar(29,35,21,10,light)
   for(const k of [13,65]){
    s+=bar(k-9,31,18,7,'#bc433c')
    if(x>50)s+=circle(k,34,12,'#f6a12977')+circle(k,34,6,spot)+circle(k,34,3.5,light)
   }
   s+='</g>'
  }
 }else if(id==='closure'){
  s+=box(29,73,7,39,light)+box(114,68,7,33,light)
  s+=bar(20,24,113,58,'#f79330')+bar(24,28,105,50,'#282733')
  s+=row(9,i=>circle(42+i*9,53,3,'#ffc742'))
  for(const a of [1,-1])s+=row(3,i=>circle(50+i*8,53+a*(7+i*6),3,'#ffc742'))
  s+=box(17,84,116,14,light)+row(5,k=>path('#fa7134','M'+(19+22*k)+' 84h12l-8 14h-12Z'))
  for(const x of [105,151])s+=path('#e16b24','M'+x+' 66l12 41h-24Z')+box(x-7,87,14,6,light)+bar(x-17,103,34,6,ink)
 }else{
  const ems=id==='ems',cruiser=id==='police',van=id==='delivery',truck=!van&&!cruiser&&!ems
  const c=ems?'#eae4db':van?'#c28b51':cruiser?'#1a4068':west?'#bd2634':'#d93a36'
  const edge=cruiser?'#4cabe3':ems?'#e15232':van?'#62462c':'#8a2230'
  const tall=cruiser?65:truck?35:29
  const lamps=cruiser?'#42b8ff':van?'#ffb33d':'#ff303b'
  s+='<g transform="rotate(-5,90,68)">'+bar(14,83,149,17,ink)
  s+=box(69,tall,90,50-(tall-42),c,4)+box(68,76,93,15,edge)
  if(ems)s+=box(71,62,87,5,edge)+type(113,54,13,'PRO',ink)+type(117,73,7,'EMS',ink)
  if(cruiser)s+=path(ink,'M18 75L47 47H112L133 69L154 70H18Z')+path('#92c5d0','M29 72L52 52H107L125 69H29Z')
  else if(van)s+=type(117,53,15,'PARCEL',light)+type(117,67,8,'B O S T O N',ink)
  else if(truck){
   s+=box(73,24,82,13,light)+row(9,i=>box(76+i*9,26,6,9,ink))
   s+=row(3,i=>box(74+i*27,44,24,30,'#b6b8ae')+row(4,j=>box(75+i*27,49+6*j,22,1,ink)))
  }
  if(!cruiser)s+=box(23,42,58,52,c,5)+path(c,'M13 90L19 58L30 43H67L76 91Z')+path(ink,'M19 64L24 49H51V64H19Z')+box(57,49,18,15,ink)+box(25,50,9,7,'#88acbb')
  s+=box(11,cruiser?69:67,70,24,c,4)+box(9,79,155,7,cruiser?light:van?edge:'#f7c783')+box(7,73,22,17,ink)
  for(const y of [75,79,83,87])s+=box(8,y,19,2,'#a1b4bf')
  s+=bar(6,89,28,6,'#adb1ad')+box(30,73,10,7,light)
  for(const x of [48,132])s+=circle(x,91,16,ink)+circle(x,91,9,'#c2cccc')+circle(x,91,4,'#66788b')
  if(!van){
   const a=cruiser?65:33,y=cruiser?42:36
   s+=bar(a,y,28,7,lamps)+bar(a+12,y,6,7,light)
   s+=path(lamps,'M'+a+' '+(y+1)+'l-19 -13 3 -4Z M'+(a+11)+' '+(y-3)+'l-4 -15 6 3Z')
  }
  if(cruiser)s+=type(93,79,11,'POLICE',light)
  s+='</g>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 180 125" preserveAspectRatio="xMidYMid slice">'+s+'</svg>'
}
export function cityEvents(g,show,play){
 const $=id=>document.getElementById(id)
 const main=$('localEvents'),trigger=$('visitGames')
 let winter=false
 const open=(season=winter)=>{
  if(g.desktop)display(season)
  show('localEvents')
 }
 if(!g.desktop)return {open}
 trigger.onclick=()=>open()
 function display(season){
  winter=season
  const list=$('lineup')
  list.replaceChildren()
  $('driveEvents').setAttribute('aria-pressed',String(!season))
  $('walkEvents').setAttribute('aria-pressed',String(season))
  $('eventIntro').textContent=season?'Start on foot on a winter evening. Press K to save a photo.':'Jump into a scene and keep exploring in free drive.'
  $('eventKeys').textContent=season?'1–8 Start a walk   ·   V Weather   ·   R Back to car':'1–9 Start an event   ·   F City sound   ·   E Get out'
  const options=season?walks:rows
  options.forEach(([id,zone,title,txt,color,sky,brick],i)=>{
   const button=document.createElement('button')
   button.style.setProperty('--eventColor',color)
   const art=season?postcard(i,color):vignette(id,sky,brick,color)
   button.innerHTML=art+'<span><small>'+zone+'</small><strong>'+title+'</strong><span>'+txt+'</span></span><kbd>'+(i+1)+'</kbd>'
   button.onclick=()=>play(id)
   list.append(button)
  })
 }
 $('driveEvents').onclick=()=>display(false)
 $('walkEvents').onclick=()=>display(true)
 $('eventCancel').onclick=()=>show()
 main.onkeydown=e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[1-9]$/.test(e.key)&&+e.key<=(winter?walks:rows).length){
   e.preventDefault();play((winter?walks:rows)[+e.key-1][0])
  }else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();display(!winter)
  }
 }
 return {open,walks(){winter=true}}
}
