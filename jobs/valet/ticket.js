import {rect,ink} from '../../panels.js'
import {label,white,mint,gray,gold,red,ice,dark} from '../status.js'
import {tripDistance,mph} from '../common.js'

const {PI,abs,max,round}=Math
export const colors={
 wine:['#972d39','#671d31','#e24a4d'],
 pine:['#215847','#153934','#4e9266'],
 navy:['#20425d','#162642','#598e9d']
}
const ivory='#fff0c9',espresso='#41281f',foil='#edbb6b'
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function stroke(c,path,color,width){
 c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round'
 path.forEach(([x,y],i)=>{if(!i)c.moveTo(x,y);else c.lineTo(x,y)})
 c.stroke()
}
// A print in the brass frame and a matching tear-off stub on the key ring.
export function stub(c,code,accent,name='NORTH END'){
 const [stripe,shadow]=colors[accent]
 rect(c,0,0,222,182,ivory,10)
 rect(c,7,7,208,42,shadow,6)
 rect(c,7,46,208,5,foil)
 for(const x of [22,200]){
  circle(c,x,27,5,foil)
  circle(c,x,27,3,ivory)
 }
 ink(c,name,111,29,21,151,ivory,'bold 21px Georgia, serif')
 ink(c,code,111,94,92,194,stripe,'bold 92px Digits, monospace')
 for(let x=3;x<218;x+=13)rect(c,x,135,8,2,'#baa078')
 for(const x of [0,222])circle(c,x,136,7,dark)
 // Key silhouette on the perforated lower strip.
 const y=159
 circle(c,24,y,10,espresso);circle(c,24,y,5.6,ivory)
 rect(c,31,y-2,28,4,espresso,1)
 for(const x of [47,54])rect(c,x,y,4,7,espresso)
 ink(c,'CLAIM CHECK',137,y+1,19,141,espresso,'bold 19px Barlow, Arial')
}
function stamps(c,s){
 const round=s.checkpoint-(s.served?1:0)
 for(let i=0;i<3;i++){
  const x=260+i*34
  const done=i<s.checkpoint
  circle(c,x,33,12,done?mint:i===round?gold:'#375166')
  if(done)stroke(c,[[x-5,32],[x-2,36],[x+5,29]],dark,3)
  else label(c,''+(i+1),x,33,19,i===round?dark:gray,16,'center')
 }
 label(c,'TIPS',481,33,21,gray,54,'right')
 label(c,'$'+s.tips,580,33,34,mint,89,'right')
}
function arrow(c,x,y,right,col){
 const d=right?1:-1
 stroke(c,[[x-15*d,y+22],[x-15*d,y-8],[x+19*d,y-8]],col,9)
 stroke(c,[[x+7*d,y-20],[x+19*d,y-8],[x+7*d,y+4]],col,9)
}
function serviceSlip(c,s){
 const run=s.run,leg=run.bays.length-1
 label(c,'RUN '+leg+'   /   '+run.guest.code+' RETURNED',251,75,21,gray,235)
 label(c,'+$'+s.tip,578,74,30,mint,84,'right')
 const awards=[['Right ticket first try',s.goofs===s.mistakes&&s.retries===s.redrives],
  ['Smooth curb approach',s.hits===s.bumps&&s.quiet],['Perfect alignment',s.preciseStop]]
 for(const [j,[text,ok]]of awards.entries()){
  const y=111+33*j
  circle(c,260,y,8,ok?mint:'#71514e')
  if(ok)stroke(c,[[256,y],[259,y+3],[264,y-3]],dark,2.2)
  else rect(c,256,y-1,8,2,red)
  label(c,text,280,y,22,ok?white:gray,231)
  label(c,ok?'+$5':'—',579,y,23,ok?mint:gray,54,'right')
 }
}
function queue(c,s,p){
 const {spot,run}=s
 label(c,'CURB ORDER',251,75,20,gray,167)
 label(c,'10 MPH',580,75,20,!s.quiet?red:mph(p.v)<=10?mint:gold,111,'right')
 const wrong=s.near&&spot.q===s.wrong
 const col=wrong?red:s.ready?mint:gold
 const w=333/run.count
 for(const [i,q]of run.bays.entries()){
  const x=249+i*w,on=spot.i===i
  rect(c,x,96,w-6,53,on?col:'#2d455c',7)
  label(c,q.code,x+(w-6)/2,122,32,on?dark:white,w-13,'center','Digits')
  if(on)rect(c,x+w/2-15,154,24,5,col,3)
 }
 let line
 if(wrong)line='Wrong number'
 else if(s.ready)line='Stopped by #'+spot.q.code
 else if(!spot.q)line=spot.d>0?'Past the last guest':'First guest on the right'
 else if(!spot.aligned)line='Square up to the curb'
 else if(spot.inside)line='Hold still'
 else if(spot.excessZ>.22){
  const amt=round(spot.lead*3.28084)
  line=(spot.d>spot.q.d?'Back ':'Forward ')+amt+' ft to #'+spot.q.code
 }else line=(spot.across<0?'Right ':'Left ')+max(1,round(abs(spot.across)*3.28084))+' ft to center'
 label(c,line,414,182,24,col,326,'center')
}
export function dashboard(c,s,p){
 c.save()
 c.translate(13,16);stub(c,s.run.guest.code,s.run.accent);c.restore()
 stamps(c,s)
 rect(c,250,52,330,2,'#c4d4eb32')
 if(s.served)serviceSlip(c,s)
 else if(s.view&&s.spot)queue(c,s,p)
 else if(s.turn){
  const {turn,gap}=s,warn=mph(p.v)>turn.limit+3&&gap<42
  const col=warn?gold:mint
  arrow(c,278,104,turn.dir==='Right',col)
  label(c,turn.dir,325,82,23,col,127)
  label(c,tripDistance(gap),578,81,25,white,121,'right')
  label(c,turn.street,323,119,34,white,254)
  rect(c,251,153,328,41,warn?'#593f27':'#233c51',6)
  label(c,'Turn at '+turn.limit+' mph',415,173,23,warn?gold:ice,316,'center')
 }else{
  label(c,'NEXT CURB',251,79,20,gray,136)
  label(c,tripDistance(s.togo),579,79,24,white,168,'right')
  label(c,s.run.label,250,119,36,white,329)
  rect(c,251,152,328,41,'#233c51',6)
  label(c,'10 mph at the curb',415,173,23,ice,316,'center')
 }
}
