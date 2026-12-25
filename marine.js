import {cos,sin,PI,clamp} from './roads.js'
import {pointOfSail} from './sailing.js'
import {KNOTS} from './waterPhysics.js'

const $=id=>document.getElementById(id)
const {abs,round,max,min}=Math
const gold='#ffca36',mint='#67ecc8',blue='#6bd8ff',white='#f4f7f4',ink='#0c1c2b',coral='#ff795e'
function arc(c,r,a=0,b=2*PI,col=white,w=3,fill=false){
 c.beginPath();c.arc(0,0,r,a,b)
 if(fill){c.fillStyle=col;c.fill()}
 else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function dot(c,x,z,r,col){
 c.beginPath();c.arc(x,z,r,0,2*PI);c.fillStyle=col;c.fill()
}
function line(c,x,z,a,b,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()
}
function chart(c,p,s){
 c.save()
 if(s.id==='duck'){
  const {path}=s.race
  if(s.cruise){
   const {x,z}=path.sample(s.race.waterAt)
   dot(c,x,z,11,ink);dot(c,x,z,8,gold)
  }else{
   const q=s.advice?.q
   const near=path.project(p.x,p.z)
   const left=Math.max(0,Math.min(near.d-3,q?.station??Infinity))
   const right=Math.min(path.length,left+237)
   c.beginPath()
   for(let d=left;d<=right;d+=3){
    const a=path.sample(d)
    if(d===left)c.moveTo(a.x,a.z)
    else c.lineTo(a.x,a.z)
   }
   c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.strokeStyle=mint;c.lineWidth=5;c.stroke()
  }
 }
 if(!s.cruise&&s.prev){
  const {gates}=s.race,end=s.id==='swan'||s.id==='duck'?Math.min(s.checkpoint+3,gates.length):gates.length
  const a=s.advice
  if(a){
   const l=clamp(a.d,s.id==='swan'?10:47,168)
   line(c,p.x,p.z,p.x-sin(a.aim)*l,p.z-cos(a.aim)*l,4,mint)
  }
  if(s.id!=='duck'){
  c.setLineDash([8,6])
  c.beginPath();c.moveTo(p.x,p.z)
  for(let i=s.checkpoint;i<end;i++)c.lineTo(gates[i].x,gates[i].z)
  c.lineWidth=3;c.strokeStyle='#e4dfbd88';c.stroke();c.setLineDash([])
  }
  for(let i=s.checkpoint;i<end;i++){
   const q=gates[i],span=q.w,active=i===s.checkpoint
   line(c,q.x-span*q.v,q.z+span*q.u,q.x+span*q.v,q.z-span*q.u,active?5:3,active?gold:'#f8f0cb8b')
   for(const k of [-span,span]){
    dot(c,q.x-k*q.v,q.z+k*q.u,active?8:4,ink)
    dot(c,q.x-k*q.v,q.z+k*q.u,active?5.5:2,q.finish?mint:gold)
   }
  }
 }
 c.restore()
}
function dial(c,s,p){
 c.clearRect(0,0,448,448)
 c.save();c.translate(224,224)
 const a=s.relative,wind=s.wind.strength,heading=-a-PI/2,power=clamp(s.power,0,1)
 arc(c,218,0,2*PI,'#0c202fef',0,true)
 arc(c,218,0,2*PI,'#cfe4ec75',3)
 arc(c,186,heading-.643,heading+.643,'#d5524598',43)
 arc(c,180,heading-.637,heading+.637,coral,4)
 for(let j=0;j<72;j++){
  c.save();c.rotate(j*PI/36)
  line(c,0,-196,0,j%9===0?-169:j%3===0?-181:-188,j%9===0?4:2,j%3===0?white:'#b3e5eb8e')
  c.restore()
 }
 c.save();c.rotate(-a)
 c.beginPath();c.moveTo(0,-157);c.lineTo(-14,-213);c.lineTo(0,-204);c.lineTo(14,-213);c.closePath()
 c.fillStyle=blue;c.fill()
 c.restore()
 c.beginPath();c.moveTo(0,-209);c.lineTo(-9,-174);c.lineTo(9,-174)
 c.fillStyle=white;c.fill()
 if(s.advice){
  c.save();c.rotate(-s.advice.delta)
  dot(c,0,-180,14,ink);dot(c,0,-180,9,mint)
  c.restore()
 }
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold 23px Barlow';c.fillStyle=blue;c.fillText('WIND  '+(wind*KNOTS).toFixed(0)+' KN',0,-122)
 c.font='102px Digits';c.fillStyle=white;c.fillText((max(0,p.v)*KNOTS).toFixed(1),0,-34)
 c.font='bold 23px Barlow';c.fillStyle='#afc6cd';c.fillText('K N O T S',0,22)
 c.font='bold 32px Barlow';c.fillStyle=abs(a)<.643?coral:white;c.fillText(pointOfSail(a),0,76)
 line(c,-91,116,91,116,9,'#38505e')
 line(c,-91,116,-91+182*power,116,9,power>.76?mint:coral)
 c.font='bold 21px Barlow';c.fillStyle=gold;c.fillText(s.auto?'AUTO TRIM':'TRIM  '+round(s.trim*180/PI)+'°',0,142)
 c.restore()
}
function swanDial(c,s,p){
 c.clearRect(0,0,448,448)
 c.save();c.translate(224,224)
 arc(c,218,0,2*PI,'#092431ee',0,true)
 arc(c,218,0,2*PI,'#b8d7e456',3)
 arc(c,189,-PI*.81,-PI*.19,'#36515e',16)
 arc(c,189,-PI*.81,-PI*.81+PI*.62*s.comfort,s.comfort<.51?coral:mint,16)
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=white;c.font='bold 26px Barlow';c.fillText('COMFORT   '+round(s.comfort*100)+'%',0,-118)
 c.font='100px Digits';c.fillStyle=white;c.fillText((abs(p.v)*KNOTS).toFixed(1),0,-41)
 c.font='bold 21px Barlow';c.fillStyle=blue;c.fillText(p.v<-.03?'R E V E R S E':'K N O T S',0,14)
 c.font='bold 32px Barlow';c.fillStyle=gold
 c.fillText(s.cruise?'Free ride':s.advice?.bell?'Ring  •  H':s.bells.size+' / 6 bells',0,68)
 if(!s.cruise){
  for(let i=0;i<6;i++){
   const X=(i-2.5)*42,color=s.bells.has(2*i+2)?gold:'#46606b'
   dot(c,X,116,12,color)
   dot(c,X,128,4,color);line(c,X-15,123,X+15,123,6,color)
  }
 }else{
  c.font='bold 24px Barlow';c.fillStyle=white;c.fillText(round(abs(s.cadence)*55.7)+' RPM',0,118)
 }
 c.restore()
}
function setText(id,str){
 const el=$(id)
 if(el.textContent!==str)el.textContent=str
}
export function waterHUD(mode,s,p,toggle){
 const wrap=$('marine'),weather=$('binnacle'),aim=$('sightLine'),help=$('waterHelp'),button=$('sailAction')
 const sailing=!!s.wind,swan=mode==='swan',prior=$('driverName').textContent
 wrap.hidden=false;weather.hidden=!sailing&&!swan
 document.body.classList.toggle('onWater',true)
 document.body.classList.toggle('underSail',sailing||swan)
 if(sailing){
  setText('driverName',mode==='cbi'?'Community Boating':'MIT Sailing')
  setText('craft',mode==='cbi'?'Mercury  •  Community Boating':'Tech dinghy  •  MIT')
  help.innerHTML='<kbd>A</kbd><kbd>D</kbd> Steer <kbd>W</kbd> Hike out <kbd>S</kbd> Slow <kbd>Q</kbd> Auto trim <kbd>[</kbd><kbd>]</kbd> Trim'
 }
 if(swan){
  setText('driverName','Swan Boat')
  setText('craft','Public Garden  •  Lagoon')
  help.innerHTML='<kbd>W</kbd> Pedal <kbd>A</kbd><kbd>D</kbd> Steer <kbd>S</kbd> Reverse <kbd>H</kbd> Bell <kbd>C</kbd> Camera'
 }
 if(mode==='duck'){
  setText('driverName','Duck Boat')
  help.innerHTML='<kbd>W</kbd><kbd>S</kbd> Drive <kbd>A</kbd><kbd>D</kbd> Steer <kbd>H</kbd> Quack <kbd>Q</kbd> Recover <kbd>C</kbd> View'
 }
 button.onclick=toggle
 function update(){
  const a=s.advice
  if(mode==='duck')setText('craft',s.cruise?'L   Next launch':s.water?'Charles River  •  Propeller':'Duck Boat  •  6 × 6')
  if(swan)swanDial(weather.getContext('2d'),s,p)
  if(sailing)dial(weather.getContext('2d'),s,p)
  setText('sailLabel',s.cruise?'Race again':sailing?'Free sail':'Cruise')
  aim.hidden=!a
  if(!a)return
  const delta=a.delta
  $('sightArrow').style.transform='rotate('+(-delta)+'rad)'
  setText('sightPrompt',a.hint)
  setText('sightRange',round(a.d)+' m')
  aim.classList.toggle('becalmed',!!a.stuck||s.bump>.05)
  aim.classList.toggle('steady',abs(delta)<.092&&!a.stuck)
 }
 function hide(){
  setText('driverName',prior)
  wrap.hidden=true;button.onclick=null
  for(const tag of ['onWater','underSail'])document.body.classList.toggle(tag,false)
 }
 return {update,hide,chart:c=>chart(c,p,s)}
}
