import {ink,rect} from '../../panels.js'
import {targets,goalArea} from './targets.js'
import {dice} from '../../architectural.js'

const {sin,cos,PI,abs,floor,min,max,round}=Math
const white='#fff6df',yellow='#ffd24f',navy='#101b2c',claret='#ad182d',mint='#60f1b5',aqua='#0c775e'
const mid=576,ballY=534
const clip=x=>max(0,min(1,x))
const smooth=x=>{const u=clip(x);return u*u*(3-2*u)}
function path(c,tint,width,...p){
 c.beginPath();c.strokeStyle=tint;c.lineWidth=width
 for(const [x,y]of p)c.lineTo(x,y)
 c.stroke()
}
function oval(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill()
}
function panel(c,text,x,y,height,width,tint=white){
 ink(c,text,x,y,height,width,tint,'900 '+height+'px Arial')
}
function flag(c,x,y,w){
 c.save();c.translate(x,y);c.rotate(-.079)
 rect(c,-w*.5,-18,w,36,claret)
 for(const a of [-.45,.45])rect(c,w*a-3,-18,6,36,white)
 ink(c,'B O S T O N   R E D S',0,2,23,w*.828,white,'900')
 c.restore()
}
function goal(c,bend=0,center=mid){
 c.save()
 rect(c,218,141,716,244,'#39525455')
 for(let i=-17;i<=17;i++){
  const x=mid+21*i,amount=bend*max(0,1-abs(x-center)/176)
  path(c,'#efeefba8',1.42,[x,141],[x-amount*.37,256-amount*.25],[x-amount*.22,341-amount],[x,384])
 }
 for(let i=0;i<=12;i++){
  c.beginPath();c.strokeStyle='#f2fcffaa';c.lineWidth=1.21
  const y=144+20*i
  for(let j=0;j<=34;j++){
   const x=219+21*j
   c.lineTo(x,y-bend*sin(i*PI/12)*max(0,1-abs(x-center)/152))
  }
  c.stroke()
 }
 for(const [w,tint,k]of [[14,'#304144',5],[12,'#d3dbdb',1],[7,'#fffffa',-3]]){
  path(c,tint,w,[218+k,385],[218+k,142+k],[934+k,142+k],[934+k,385])
 }
 c.restore()
}
export function backdrop(){
 const sheet=document.createElement('canvas')
 sheet.width=1152;sheet.height=648
 const c=sheet.getContext('2d'),r=dice(512)
 rect(c,0,0,1152,648,navy)
 const colors=['#2b283f','#a42226','#e84c3d','#891529','#5b151c','#ebd5af','#8a2924']
 for(let j=0;j<13;j++){
  const y=21*j+26
  for(let i=0;i<63;i++){
   const x=19*i-11+r()*9,top=y-14*r()
   const tone=colors[floor(r()*colors.length)]
   oval(c,x,top,5,7,['#b36b51','#de9670','#824534','#ecd1a8'][i%4])
   oval(c,x,top-4,6,3,i%4?'#322131':tone)
   oval(c,x,top+17,12,13,tone)
   rect(c,x-8,top+11,16,3,i%4?tone:white)
  }
 }
 for(let k=0;k<=4;k++)flag(c,79+254*k,162+79*sin(2.376*k),153)
 const over=c.createLinearGradient(0,0,0,310)
 over.addColorStop(0,'#051020ef');over.addColorStop(.7,'#40182730');over.addColorStop(1,'#15182a8e')
 rect(c,0,0,1152,311,over)
 rect(c,0,283,1152,56,'#0d2c41');rect(c,0,285,1152,3,white)
 for(let i=-1;i<=1;i++){
  panel(c,i?'CENTRAL  SQ':'THE   PHOENIX   LANDING',mid+i*441,313,29,i?224:416,i?mint:white)
 }
 const grass=c.createLinearGradient(0,334,0,648)
 grass.addColorStop(0,'#2b6645');grass.addColorStop(.41,'#388654');grass.addColorStop(1,'#265537')
 rect(c,0,338,1152,310,grass)
 for(let i=0;i<3;i++)rect(c,0,372+99*i,1152,41+8*i,'#c0eba314')
 for(let j=0;j<8143;j++)rect(c,1152*r(),338+311*r(),1+r()*4,1,j%3?'#12271829':'#abffab22')
 rect(c,0,381,1152,4,'#f3fff0ca')
 rect(c,0,455,1152,4,'#f5fff1a7')
 oval(c,mid,ballY+14,19,5,white)
 for(const x of [179,973]){
  path(c,navy,5,[x,357],[x+19,348],[x-19,348],[x,358],[x-2,326])
  rect(c,x-12,316,24,13,navy)
  oval(c,x,322,5,5,'#435168')
 }
 return sheet
}

// Articulated broadcast figures. Positive x is screen right for every
// camera, including the keeper, so the arrow keys never reverse.
function gloves(c,x,y,side){
 oval(c,x,y,12,12,white)
 oval(c,x+side*8,y+4,6,6,yellow)
 path(c,'#b5e1d0',2,[x-7,y-5],[x+7,y-5])
}
// Model the contact frame from the gloves back to the keeper's hips.
// Each wrong dive follows its own trajectory, even on a height-only miss.
export function reach(shot){
 const z=goalArea[shot.choice]
 if(!z)return null
 const low=!z.lane&&z.rise<0
 const angle=z.lane*[1.725,1.465,1.026][z.rise+1]
 const arm=low?-27:123
 const y=shot.id===shot.choice?shot.y:z.y
 return {angle,arm,low,x:z.x-arm*sin(angle),y:y+arm*cos(angle)}
}
function goalkeeper(c,s,time){
 const shot=s.shot,chosen=shot?.choice,pose=chosen!=null&&s.phase!=='end'?reach(shot):null
 const dir=pose?goalArea[chosen].lane:0
 const t=pose?(s.phase==='flight'?smooth((s.time-shot.reaction)/(shot.window+.19-shot.reaction)):1):0
 const land=s.phase==='result'?smooth((s.time-.047)/.41):0
 const guess=chosen==null&&shot&&!shot.lane&&(s.phase==='flight'||s.phase==='result')?
  smooth((s.phase==='flight'?s.time-shot.window:.19)/.19):0
 const jump=sin(PI*t),drop=pose?.low?t:0
 const x=mid+(pose?pose.x-mid:0)*t+(1-t)*3*sin(time*4.12)-guess*96+dir*27*land
 const y=309+(pose?pose.y-309:0)*t-(1-t)*3*sin(time*7.143)-jump*(drop?0:27)
 const Y=y+land*((dir?361:312)-y)
 oval(c,x,386,77+29*t,10,'#13291f8f')
 c.save();c.translate(x,Y);c.rotate((pose?.angle||0)*t*(1-land)+dir*1.548*land)
 c.lineCap='round';c.lineJoin='round'
 for(const q of [-1,1]){
  const a=q*15,b=q*(36-11*t+21*drop),knee=[b,32-11*t+7*drop],foot=[b+6*q,68-17*t+10*drop]
  path(c,'#163839',22,[a,0],knee)
  path(c,'#cc976b',16,knee,foot)
  path(c,'#33b999',18,[knee[0]+2*q,knee[1]+6],foot)
  path(c,white,10,[foot[0]-3*q,foot[1]+2],[foot[0]+9*q,foot[1]+3])
 }
 c.save();c.scale(1,1-.39*drop)
 const jersey=c.createLinearGradient(-29,0,29,0)
 jersey.addColorStop(0,'#097965');jersey.addColorStop(.55,'#16c8a3');jersey.addColorStop(1,'#097a67')
 rect(c,-23,-65,46,69,jersey,11)
 rect(c,-22,-21,44,4,'#72debc')
 panel(c,'1',0,-38,29,27,white)
 oval(c,0,-77,15,19,'#b77251');oval(c,0,-89,16,8,'#35221f')
 for(const q of [-1,1])oval(c,q*6,-78,1.65,1.83,navy)
 c.restore()
 for(const q of [-1,1]){
  const L=pose?.arm||66
  const elbow=[q*(39-21*t+18*drop),-32+(-L*.717+32)*t-22*drop],tip=[q*(56-46*t),-18+(-L+18)*t]
  path(c,aqua,22,[q*19,-52+20*drop],elbow,tip)
  path(c,'#4ad6a6',16,[q*21,-55+22*drop],elbow)
  gloves(c,...tip,q)
 }
 c.restore()
}
function taker(c,s){
 const run=s.phase==='run'?clip(s.time/s.shot.run):s.phase==='ready'?0:1
 const after=s.phase==='flight'?clip(s.time/.243):s.phase==='result'||s.phase==='end'?1:0
 const x=326+199*run+after*28,y=646-run*98-after*12,lean=sin(PI*run)
 c.save();c.translate(x,y);c.scale(1.27-.219*run,1.27-.219*run)
 oval(c,0,3,72,10,'#071e1a61')
 c.translate(0,-96+5*sin(run*PI*6))
 c.lineCap='round';c.lineJoin='round'
 for(const q of [-1,1]){
  const stride=sin(run*PI*5)*28*q,tip=q<0?[-19+stride,91]:[9+36*run+36*after+stride,91-54*after]
  const knee=[q*16+stride*.7+(q>0?23*after:0),44-22*after*(q>0)]
  path(c,'#82402c',19,[q*15,7],knee,tip)
  path(c,navy,26,[q*15,4],[knee[0],knee[1]-11])
  path(c,'#f2d9ae',18,[knee[0],knee[1]+8],tip)
  path(c,navy,12,[tip[0]-8,tip[1]+2],[tip[0]+8,tip[1]])
 }
 const swing=.24*lean-.21*after
 c.rotate(swing)
 rect(c,-29,-75,58,82,'#f8efda',13)
 rect(c,-28,-46,56,19,'#b51b2a')
 panel(c,'8',0,-34,49,49,navy)
 oval(c,-1,-86,16,22,'#854124');oval(c,-1,-95,19,14,'#231d24')
 for(const q of [-1,1]){
  const arm=[q*(48+27*lean),-26-sin(PI*run*4)*q*36]
  path(c,'#854124',15,[q*18,-62],arm,[arm[0]+q*14,arm[1]+16-38*after])
  path(c,'#ebe4cb',22,[q*23,-61],[(arm[0]+q*23)*.5,(arm[1]-61)*.5])
 }
 c.restore()
}
function ball(c,s){
 const flight=s.phase==='flight',result=s.phase==='result'||s.phase==='end'
 const shot=s.shot,dir=shot?.lane||0
 const u=flight?clip(s.time/(shot.window+.19)):result?1:0
 const t=result?min(1,s.time):0
 const x0=mid+dir*291*u+(shot?.bend||0)*sin(PI*u)
 const x=x0+(shot?.saved?(dir||Math.sign(shot.bend)||1)*253*t:dir*17*t)
 let y=ballY+((shot?.y||ballY)-ballY)*u-61*sin(PI*u)
 if(t>0)y=shot.saved?y+390*t*t-83*t:min(374,y+442*t*t)
 if(y>645)return
 const r=16-u*5
 oval(c,x,ballY+12-161*u,r,4,'#1e452b80')
 c.save();c.translate(x,y);c.rotate(10.6*u+3*t)
 oval(c,2,1,r+1,r+1,navy);oval(c,0,0,r,r,white)
 for(let j=0;j<5;j++){
  c.rotate(2*PI/5)
  oval(c,.91*r,0,r*.262,r*.276,'#293443')
  path(c,'#596474',1,[0,0],[.86*r,0])
 }
 oval(c,0,0,r*.35,r*.35,navy)
 c.restore()
}

function cue(c,s){
 const shot=s.shot
 if(s.phase!=='flight'&&s.phase!=='run')return
 const live=s.phase==='flight'
 for(const z of targets){
  const {x,y,id}=z,active=live&&id===shot.id,picked=id===shot.choice
  const tint=picked?(active?mint:'#ff7980'):yellow
  if(active||picked){
   rect(c,x-60,y-33,120,66,picked?'#0a272741':'#fedd4a87',14)
   c.lineWidth=5;c.strokeStyle=tint;c.strokeRect(x-60,y-33,120,66)
  }
  if(!live||shot.choice===null){
   oval(c,x,y,active?29:20,active?29:20,active?yellow:'#051725c1')
   panel(c,z.key,x,y+1,active?40:24,44,active?navy:white)
  }
 }
 if(live&&shot.choice===null){
  rect(c,346,92,460,42,yellow,11)
  panel(c,shot.name.toUpperCase()+'     '+shot.arrow+'    '+shot.key,mid,114,29,418,navy)
  if(!s.practice){
   rect(c,217,544,718,11,navy,5)
   rect(c,217,544,718*clip(1-s.time/shot.window),11,yellow,5)
  }
 }
}
function score(c,s){
 const ended=s.phase==='end',result=s.phase==='result'
 const cards=(x,y,w,h)=>rect(c,x,y,w,h,'#0c172be9',13)
 cards(24,21,1104,64)
 rect(c,24,21,271,64,claret,13)
 panel(c,s.practice?'PRACTICE':s.pro?'FAST   /   512':'BOSTON  REDS',160,55,31,234)
 panel(c,ended?'FULL TIME':'KICK  '+min(s.total,s.history.length+(result?0:1))+' / '+s.total,407,55,31,174)
 for(let i=0;i<s.total;i++){
  const q=s.history[i],X=630+(i-(s.total-1)/2)*(s.practice?30:46),R=s.practice?13:15
  oval(c,X,53,R,R,q?q.saved?mint:'#ef4557':'#536075')
  if(q)panel(c,q.saved?'✓':'×',X,54,23,22,navy)
 }
 panel(c,s.saves+' SAVED',848,54,31,167,mint)
 panel(c,s.practice?'UNTIMED':s.points+' PTS',1032,53,29,145,yellow)
 if(ended||s.phase==='ready'){
  const success=s.saves>=3
  cards(143,146,866,325)
  panel(c,'THE  PHOENIX  LANDING     /     CENTRAL  SQ',576,195,27,650,yellow)
  const headline=s.practice?'PRACTICE OVER':success?'THE KOP ERUPTS':'FIVE KICKS'
  const record=s.practice?s.saves+' of 8 saved   •   Try a timed round to score':s.saves+' saved   •   '+s.points+' points   •   Best '+s.best
  panel(c,ended?headline:'SAVE  3  OF  5',576,259,70,715)
  panel(c,ended?record:'Match the yellow target. Use arrows or letters.',576,329,30,792,mint)
  if(ended)panel(c,'SPACE   Play again',576,404,32,648)
  else{
   rect(c,202,373,748,65,'#2b455a',13)
   panel(c,'Corners take two arrows',404,406,28,351)
   panel(c,'↑ + →    or    E    =    ↗',772,406,32,334,yellow)
  }
 }else if(result&&s.time>.236){
  const q=s.shot
  const wrongHeight=q.choice!=null&&goalArea[q.choice].lane===q.lane
  cards(296,162,560,151)
  panel(c,q.saved?'SAVED !':q.choice===null?'TOO LATE':wrongHeight?'WRONG HEIGHT':'WRONG WAY',576,216,57,511,q.saved?mint:yellow)
  panel(c,q.saved&&!s.practice?round(q.reaction*1000)+' ms   •   '+q.name:'Shot to the '+q.name,576,270,30,528,white)
 }
 cards(107,562,938,65)
 const q=s.shot
 const move=q?'Dive   '+q.arrows+'     or press   '+q.key+'     •     '+q.name:''
 const ready=s.practice?'Wait for yellow. The ball will pause.':'Watch the kick. Match the yellow target.'
 const prompt=s.phase==='ready'?'SPACE   Kick off    •    3   Untimed practice':
   ended?'1   Regular      •      2   Faster      •      3   Practice':result?(s.history.length<s.total?'Get set for the next kick':'Final kick'):
    s.phase==='run'?(s.warning>0?'Too early. Wait for yellow.':ready):
    s.shot.choice===null?(s.time>s.shot.window?'Time up':move):'Diving   '+goalArea[s.shot.choice].name
 panel(c,prompt,576,596,34,891,s.phase==='flight'||s.phase==='ready'?yellow:white)
}
export function broadcast(c,bg,s,time){
 c.drawImage(bg,0,0)
 const shake=s.phase==='result'&&!s.shot.saved?sin(PI*clip(s.time*1.83))*25:0
 goal(c,shake,mid+291*(s.shot?.lane||0))
 goalkeeper(c,s,time);taker(c,s);cue(c,s);ball(c,s);score(c,s)
}
