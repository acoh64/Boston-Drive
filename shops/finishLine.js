// The year-round road marking opposite 665 Boylston, not the event gantry.
// The datum is in Copley's street frame. Align to the routing segment rather
// than the building front, which diverges by ~30 cm at this end of the block.
import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {section} from '../traffic/sections.js'
import {bikeEdge} from '../surface/bands.js'

export function finishStrips(g,S){
 const hit=g.nearest(...S.world(-111.44,0),s=>s.road.n==='Boylston Street')
 if(!hit||hit.d>2)return []
 const {s,t}=hit,sign=s.dx>0?1:-1,dx=s.dx*sign,dz=s.dz*sign
 const at=sign>0?t:s.len-t
 // Re-evaluate both edges along the marking. A stripe spanning the curbs
 // would paint over the protected lane and under a flex post on the north.
 const point=(u,j)=>{
  const {curbL,curbR}=section(s,sign,at+u)
  const l=-(bikeEdge(s,t+u*sign,-sign)?.inner??-curbL)
  const r=bikeEdge(s,t+u*sign,sign)?.inner??curbR
  const v=l+.21+(r-l-.58)*j
  const x=hit.x+dx*u-dz*v,z=hit.z+dz*u+dx*v
  return [x,g.height(x,z)+.022,z]
 }
 const strips=[]
 for(let i=0;i<10;i++){
  const a=i/10,b=(i+1)/10
  strips.push([ [point(-1.08,a),point(-1.08,b),point(1.08,b),point(1.08,a)],a,b ])
 }
 return strips
}

// Original paint artwork, drawn once into the existing stonework atlas.
export function finishPaint(c,w,h){
 const yellow='#ffd352',blue='#143c79',white='#f2ecd9'
 rect(c,0,0,w,h,blue)
 for(const y of [1,h-12])rect(c,0,y,w,11,yellow)
 for(const x of [0,w-246]){
  rect(c,x,0,246,h,yellow)
  rect(c,x?x-12:254,18,4,h-36,white)
 }
 ink(c,'B O S T O N    M A R A T H O N',w/2,46,59,w-628,white,'900')
 // The letters have to read from tyre height. Stretch the stencil along
 // the road, with a cut stroke around the outside and small counters.
 c.save()
 c.translate(w/2,181)
 c.scale(1,1.31)
 c.textAlign='center';c.textBaseline='middle';c.font='900 166px Arial, sans-serif'
 c.lineWidth=4;c.lineJoin='round';c.strokeStyle=white
 c.strokeText('F I N I S H',0,0,w-584)
 c.fillStyle=yellow;c.fillText('F I N I S H',0,0,w-584)
 c.restore()
 // A laurel and date on the west-facing approach; plain lettering for
 // the presenting sponsor. No borrowed image, event year or race timing.
 for(const side of [-1,1])for(let j=0;j<10;j++){
  const a=j*.236-.89
  c.beginPath()
  c.ellipse(123+side*92*Math.cos(a),134-112*Math.sin(a),7,17,side*(a+.51),0,2*Math.PI)
  c.fillStyle=blue;c.fill()
 }
 ink(c,'BOSTON',123,102,29,142,blue)
 ink(c,'26.2',123,149,67,134,blue,'900')
 ink(c,'1897',123,192,29,88,blue)
 ink(c,'PRESENTED BY',w-123,99,23,192,blue)
 ink(c,'BANK OF',w-123,139,39,194,blue,'900')
 ink(c,'AMERICA',w-123,181,39,194,blue,'900')
 // Sparse holes expose the pavement. Broken longitudinal rubs darken
 // both wheel paths in each of the two eastbound lanes.
 const rand=dice(386)
 for(let j=0;j<6200;j++){
  const x=rand()*w,y=rand()*h
  const exposed=y<14||y>h-14||x<12||x>w-12
  if(exposed||rand()<.17)c.clearRect(x,y,.7+rand()*3,1+rand()*(exposed?10:4))
  else rect(c,x,y,1+rand()*4,1+rand()*2,rand()>.49?'#12172147':'#e4dfd83a')
 }
 for(const lane of [.14,.35,.63,.85])for(let j=0;j<158;j++){
  const x=w*(lane+.034*(rand()+rand()-1))
  rect(c,x,h*rand()-30,1+rand()*4,3+rand()*37,'#2b282b10')
 }
}
