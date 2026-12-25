import {dice} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {footfall} from './footfall.js'
import {finish as M,fitout} from './fitout.js'
import {seventh,tenth} from './lobbies.js'
import {type} from './redSign.js'
import {redExit} from './diner.js'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {staircase} from './duplex.js'
import {shaft,photographer} from './henge.js'
import {exhibit,spaceWalk,stations} from './solar.js'

const {PI,sin,min,max,abs}=Math
const A=10.212,stone=0xe1d4c1,dark=0x3a332f,grey=0x878574,black=0x292729,maroon=0x9f2539,wood=0x754332
const silver=0xc1bbae,white=0xfefce7,hall=3.913,glass=0x738384,grid=4.1627
const red='#a31f34'
const clubs=[
 ['SKYWATCH','Lunar night','Stars over Cambridge','Meet at the dome'],
 ['SAILING','Open house','Rig a Tech dinghy','Pavilion on the Charles'],
 ['ROBOTICS','Build night','One frame, two motors','Bring your team'],
 ['COFFEE','Meet up','Class of 2030','Lobby 7'],
 ['WAVE LAB','Colloquium','A city in the wind','Earth & Planetary Sciences'],
 ['CREW','Novice row','Get on the water','Charles River Basin'],
 ['ROCKETS','Test flight','Vehicle design','Student engineering'],
 ['FOLK FEST','Fiddle night','Dance the reel','Davis Square'],
 ['GO TECH','Game day','Meet at the field','Cambridge, MA'],
 ['POSTERS','Open studio','Bring ink and paper','Design club'],
 ['BIKE LAB','Open shop','Tune your bike','Massachusetts Ave'],
 ['PHYSICS','Show & tell','The motion of light','Cambridge Science Week']
]
const tones=[['#191e3b','#ffbd51','#add4f2'],['#d9f6ed','#1f607b','#d54d2a'],['#e4aa38','#171a26','#f6ecdc'],
 ['#e3d1a8','#653429','#ad4340'],['#073254','#7fdae4','#ffeabd'],['#217287','#ffc872','#fafffc'],
 ['#efe5d2','#a83643','#132937'],['#6c2334','#efbb56','#fffbef'],['#ad1e35','#faf2ec','#242735'],
 ['#332c48','#c6646f','#bdcba2'],['#ece7e2','#6f4ca3','#16949c'],['#231c2b','#c3f3ab','#ef702d']]

function notices(art,n){
 n%=clubs.length
 const [one,two,three,four]=clubs[n],[paper,title,accent]=tones[n]
 return art.plate('MIT club '+n,284,396,(c,w,h)=>{
  rect(c,0,0,w,h,paper)
  const line=(points,color=title,t=4)=>{
   c.strokeStyle=color;c.lineWidth=t;c.beginPath();c.moveTo(...points[0])
   for(const point of points.slice(1))c.lineTo(...point)
   c.stroke()
  }
  const circle=(x,y,r,col)=>{
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
  }
  const rand=dice(6714+761*n)
  c.save();c.beginPath();c.rect(0,77,w,165);c.clip()
  if(n===0||n%5===1&&n!==1){
   for(let j=0;j<97;j++)circle(rand()*w,77+rand()*165,.54+2*rand(),accent)
   circle(139,163,72,title)
   circle(164,137,64,paper)
   for(let j=0;j<3;j++){
    c.beginPath();c.strokeStyle=accent;c.lineWidth=2.7;c.ellipse(139,162,131+j*6,37,-.421,.022,PI*1.29);c.stroke()
   }
  }else if(n===1||n===5){
   for(let j=0;j<7;j++)line(Array.from({length:30},(_,i)=>[i*10,208+7*j+sin(i*.633+j*.589)*6]),j%2?title:accent)
   c.beginPath();c.moveTo(69,196);c.lineTo(149,79);c.lineTo(138,193);c.fillStyle=title;c.fill()
   c.beginPath();c.moveTo(205,181);c.lineTo(155,97);c.lineTo(145,192);c.fillStyle=accent;c.fill()
   line([[47,197],[139,201],[218,189],[202,205],[63,214],[45,197]],title,6)
  }else if(n===2){
   rect(c,96,93,92,68,title,9);rect(c,88,162,108,69,title,11)
   circle(120,117,13,accent);circle(163,117,13,accent)
   for(let j=0;j<4;j++)rect(c,118+j*14,141,8,7,accent)
   line([[94,174],[59,157],[43,126]],title,9);line([[190,174],[223,171],[239,211]],title,9)
   for(let j=0;j<3;j++)circle(119+j*22,188,5,accent)
  }else{
   for(let j=0;j<14;j++){
    if(n%2)circle(88+8*j,168+(j%3)*8,79-4*j,j%2?paper:title)
    else line(Array.from({length:75},(_,k)=>[k*4,95+j*9+sin(j*.297+k*.122)*39]),j%3?accent:title)
   }
  }
  c.restore()
  ink(c,one,142,44,46,w-21,title,'900')
  rect(c,16,250,w-32,4,title)
  ink(c,two,142,282,33,w-18,title,'bold')
  ink(c,three,142,315,22,w-20,title,'600')
  ink(c,four,142,339,16,w-22,title,'500')
  rect(c,0,364,w,h-364,title)
  ink(c,'MIT    /    CAMBRIDGE',142,381,15,w-37,paper,'bold')
 })
}
function posterCase(K,f,x,w,i,feature){
 f.block(x,.98,.048,w,1.283,.097,dark)
 f.panel(x,1.028,.098,w-.098,1.182,0xccc2ae,M.felt)
 const n=feature?3:i%3===1?5:4
 for(let j=0;j<n;j++){
  const q=x+(w-.137)*((j+.5)/n-.5),p=(w-.179)/n
  if(n>3&&j%2){
   for(let k=0;k<2;k++)notices(K.art,i+j*3+k)(f,q,1.059+.539*k,.105,min(p-.041,.394),.509)
  }else{
   const length=min(.752,p-.043)
   notices(K.art,feature?j:i*13+j)(f,q,1.61-length*.691,.108,length,length*1.388)
  }
 }
 f.block(x,1.007,.117,w,.024,.034,grey)
}
function office(K,f,x,i,b){
 const {art}=K
 f.block(x,.007,.02,1.126,2.552,.061,dark)
 f.panel(x,.052,.055,.989,2.391,i%3===2?0x604b42:0x302c2c,M.oakZ)
 f.block(x+.462,.9,.069,.058,.279,.04,grey)
 f.block(x+.391,1.045,.091,.136,.032,.073,silver,M.chrome)
 f.block(x,.063,.072,.99,.21,.038,grey,M.steel)
 const y=i%3===1?.496:1.294
 f.panel(x,y,.063,.569,2.274-y,0xa5aa98,M.enamel)
 for(const s of [-1,1])f.block(x+s*.293,y,.078,.028,2.274-y,.026,wood)
 f.block(x+.723,1.351,.053,.237,.219,.045,maroon)
 const room=b+'–'+(110+i*3)
 type(art,room,'#fff','bold',93,34)(f,x+.723,1.433,.082,.19,.071)
 f.block(x,2.549,.012,1.126,1.023,.062,black)
 f.panel(x,2.617,.053,.943,.826,0x617584,M.enamel)
}
function passage(K,level){
 const {B,art}=K,y=level*A
 const f=B.frame(0,0,1,0,y)
 f.block(0,-.167,-136.798,3.476,.167,218.793,0xafa394,M.granite)
 f.block(0,hall,-136.798,3.614,.103,218.783,0xf1eddf)
 const end=B.frame(0,-246.082,1,0,y)
 end.block(0,-.119,0,3.734,hall+.259,.189,stone)
 end.block(0,.041,.157,2.943,3.552,.141,black)
 redExit(end,art,0,3.588,.186)
 for(let j=-1;j<=1;j++){
  end.panel(j*.914,.739,.253,.829,2.489,glass,M.enamel)
  end.block(j*.918,.988,.261,.892,.088,.074,silver,M.steel)
 }
 const opening=(s,d)=>{
  if(level===0&&s>0&&d>=120.81&&d<=128.381)return true
  if(level&&s<0&&d>43.219&&d<46.514)return true
  return false
 }
 for(let s of [-1,1]){
  // The interrupted party walls line up with the stair landing and Lobby 10.
  const cuts=level&&s<0?[27.561,43.253,46.417,246.188]:level===0&&s>0?[27.561,120.79,128.388,246.188]:[27.561,246.188]
  for(let i=1;i<cuts.length;i+=2){
   const a=cuts[i-1],b=cuts[i],d=(a+b)*.5
   f.block(s*1.787,0,-d,.156,hall,b-a,stone)
   f.block(s*1.669,.01,-d,.085,.14,b-a,dark)
   f.block(s*1.689,2.439,-d,.104,.106,b-a,dark)
   f.block(s*1.672,3.759,-d,.118,.069,b-a,grey)
  }
  f.block(s*1.238,0,-136.782,.042,.004,218.551,0x766c5c)
  f.beam([s*1.437,3.719,-27.573],[s*1.437,3.719,-246.129],.053,stone)
  f.beam([s*1.539,3.683,-27.573],[s*1.539,3.683,-246.129],.031,white)
  for(let j=0;j<52;j++){
   const z=27.586+(j+.5)*grid
   if(opening(s,z)||!level&&s>0&&abs(z-124.636)<5.418||s<0&&level&&abs(z-44.712)<2.994)continue
   const a=B.frame(s*1.682,-z,0,s,y)
   const b=z<51?7:z<99?3:z<149?10:z<198?4:8
   a.block(s*grid/2,0,.027,.108,3.85,.098,grey)
   if(level){
    if(s>0&&stations.some(x=>abs(x-z)<3.12))continue
    if((j+3*s)%7===0)posterCase(K,a,0,3.616,j+7,false)
    else if(j%3!==0)office(K,a,s*.669,j,b)
    else a.block(0,2.71,.117,1.88,.294,.246,0xb2aba2)
   }else if(s===1&&j===2)posterCase(K,B.frame(s*1.682,-37.079,0,s),0,3.239,0,true)
   else if(j%3===0||j%5===1){
    office(K,a,-.998,j,b)
    if(j%2===0)posterCase(K,a,.812,1.922,j*13+1,false)
   }else if(j%5!==3)posterCase(K,a,0,3.654,j+(s<0?7:3),false)
   else{
    a.block(0,1.067,.021,3.02,1.235,.071,black)
    a.panel(0,1.108,.068,2.878,1.153,0xb7c7cc,M.enamel)
    for(let i=-1;i<=1;i++)a.block(i*.719,1.088,.076,.041,1.179,.071,grey)
   }
  }
 }
 for(let j=0;j<53;j++){
  const d=27.582+j*grid
  f.block(0,3.568,-d,3.508,.35,.163,0xdacca9)
  f.block(0,3.457,-d-2.107,.138,.105,2.532,0xf6f0da)
  f.block(0,3.446,-d-2.107,.114,.021,2.492,white,M.bulb)
  for(const s of [-1,1])f.block(0,3.561,-d-2.108+s*.927,.012,.356,.018,grey)
  if(j%3===1){
   f.block(0,3.527,-d-1.393,3.248,.049,.052,0x8e8374)
   f.block(-1.41,3.436,-d,.193,.162,.225,stone)
  }
 }
 for(const [d,b]of [[50.83,7],[82.631,3],[108.946,10],[140.589,10],[179.558,4],[207.205,8]]){
  for(const s of [-1,1]){
   if(level&&s>0&&stations.some(z=>abs(z-d)<1.03))continue
   const a=B.frame(s*1.629,-d,0,s,y)
   a.block(0,1.183,.08,.445,.728,.107,maroon)
   type(art,String(b),'#fff','bold',88,117)(a,0,1.323,.144,.377,.488)
  }
  if(!level){
   f.block(0,2.838,-d,2.49,.624,.139,black)
   for(const s of [-1,1]){
    const a=B.frame(0,-d,s,0,y)
    const text=s===1?(b===8?'8    EAST   →':'↑    '+b+'     /     8    EAST'):(b===7?'7    MASS AVE':'↑    '+b+'     /     7    MASS AVE')
    type(art,text,'#fff','bold',371,68)(a,0,2.979,.081,2.024,.324)
   }
  }
 }
}

function steps(K,v){
 const {f,B,art}=K
 const flight=v.plan.flight
 staircase(K,flight,{color:0xbbac94,edge:0x8c7b64,iron:dark,cap:0x56402b})
 f.block(-6.988,A-.178,-45.165,3.91,.178,2.447,0xc1b6aa,M.granite)
 f.block(-3.763,A-.181,-44.698,4.528,.181,3.531,0xc1b6aa,M.granite)
 f.block(-5.395,0,-46.566,7.38,14.333,.218,stone)
 f.block(-8.892,0,-35.731,.199,14.284,22.09,stone)
 f.block(-4.197,.041,-34.95,4.651,14.107,16.563,stone)
 f.block(-7.743,14.206,-36.722,2.25,.127,19.669,stone)
 const p=B.frame(-7.667,-46.327)
 type(art,'3','#fff','bold',182,232,red)(p,0,A+.829,.051,.829,1.183)
 type(art,'Infinite Corridor  →','#433c32','bold',388,68)(p,.193,A+2.325,.062,2.411,.477)
 for(let j=0;j<6;j++){
  const d=26.875+j*3.306,y=(d-flight.d)/flight.run*flight.rise
  const a=B.frame(-8.741,-d,0,-1)
  a.block(0,y+2.289,0,1.388,.237,.116,grey)
  a.block(0,y+2.311,.06,1.315,.159,.05,white,M.lit)
  if(j%2===0)K.lamp(-8.414,y+2.223,d,1.293)
 }
}
// The gallery runs the full length of the real corridor. Treat each
// fluorescent strip as a local light without adding 100+ point lights.
function hallLight(K){
 const m=K.opaque
 m.fragmentShader=m.fragmentShader.replace('if(glow>0.)',`
  if(p.z< -27.5&&abs(p.x)<1.84){
   float j=mod(-p.z-27.582,4.1627);
   float y=p.y>8.?p.y-10.212:p.y;
   vec3 delta=vec3(-p.x,3.427-y,j-2.106);
   float k=dot(normalize(delta),N);
   float proj=dot(normalize(delta),reflection);
   float diffuse=(.42+.506*max(k,0.))/(1.+dot(delta,delta)*.094);
   rgb+=base*diffuse*vec3(1.,.965,.871);
   if(N.y>.5){
    vec2 mirror=p.xz+V.xz*(-3.46/max(V.y,.003));
    float band=smoothstep(.48,1.,cos((mirror.y+29.688)*1.509));
    float stripe=exp(-abs(mirror.x)*2.6);
    rgb+=vec3(.7,.68,.533)*(band*.64+.28)*stripe;
    rgb+=max(0.,proj)*.038;
   }
  }
  if(glow>0.)`)
}
const posters=[
 ['Astronomy','Plan a night under the stars. Watch the sunset from the end of the third floor.','See MIThenge','henge'],
 ['Sailing','Head across the road to the river and take the helm of an MIT dinghy.','Find the river','river'],
 ['Robotics','Take your control skills to the concert hall and see if you can run four channels at once.','Try the club quiz','quiz']
]
function posterBoard(v,look){
 v.say('mitq_show',true)
 let i=0
 const ui=actionBar(v,[],{close(){look.at=null},pose:cam=>lens(cam,v.plan,look.at=[.439,1.582,37.056-(i-1)*1.039],[1.565,1.61,37.247-(i-1)*1.036],71)})
 function next(){i=(i+1)%3;draw()}
 function draw(){
  const [title,detail,other,dest]=posters[i]
  ui.setTitle(title,detail,'Building 7 · Student activities')
  ui.setButtons([['Next poster',next],[other,()=>{
   if(dest==='henge')v.walk(dest)
   if(dest==='river')ui.setTitle('MIT Sailing Pavilion','Head down Massachusetts Avenue toward the Harvard Bridge. Turn left on the river path.','Memorial Drive')
   if(dest==='quiz')quiz()
  }],['Keep walking',v.done]])
 }
 function quiz(){
  let k=0
  const problems=[
   ['Drive both tracks in opposite directions at equal speed. What happens?','Pivot in place','Drive in a straight line','Wheelie',0],
   ['Which sensor can measure how fast a robot turns?','Thermometer','Gyroscope','Microphone',1],
   ['Your drive wheel doubles in diameter. How far does it travel in one full turn?','Half as far','The same distance','Twice as far',2]
  ]
  const ask=()=>{
   const [t,a,b,c,answer]=problems[k]
   ui.setTitle('Robo team',t,'Build night   ·   '+(k+1)+' of 3')
   ui.setButtons([a,b,c].map((s,j)=>[s,()=>{
    if(j!==answer){ui.setTitle('Try again',t,'Robotics');return}
    if(++k<problems.length)ask()
    else{
     ui.setTitle('You’re on the team','Three out of three.','Build night')
     ui.setButtons([['Posters',draw],['Keep walking',v.done]])
    }
   }]))
  }
  ask()
 }
 draw();return ui
}

const scenes={
 lobby:[['Lobby 7',[.216,1.781,9.257],[0,5.074,25.424],69],
  ['Little Dome',[.637,1.69,17.452],[.241,24.451,17.305],72],
  ['Massachusetts Avenue',[-1.313,2.187,23.827],[.318,5.376,7.283],71],
  ['The gallery',[3.813,11.889,24.912],[-.935,6.471,12.426],74]],
 memorial:[['Memorial Lobby',[3.431,1.689,113.037],[9.479,4.676,128.149],69],
  ['Killian Court',[6.773,1.789,124.516],[18.234,2.88,124.724],67],
  ['Memorial wall',[9.994,1.764,129.475],[2.848,2.391,131.37],63]],
 gallery:[['Third floor',[.032,11.811,24.81],[.016,11.626,52.361],66],
  ['Above Lobby 7',[-.818,12.172,24.941],[1.233,7.356,8.673],71],
  ['The skylight',[-.653,11.927,24.993],[.614,21.583,16.122],81]],
 eight:[['Building 8',[.163,1.524,244.953],[.032,1.329,181.191],59],['West on the Infinite',[.039,1.428,240.566],[-.031,1.015,87.462],24]]
}
const stepsFrom={
 lobby:['Club fair','clubs','lobby'],memorial:['Lobby 7','lobby',null],
 gallery:['Space walk','planets','sky'],eight:['MIThenge','henge','east']
}
function takeTour(v,id,look){
 const views=scenes[id]
 const [name,dest,voice]=stepsFrom[id]
 if(voice)v.say('mitq_'+voice,true)
 let index=0
 function draw(){
  const row=views[index]
  look.at=row[1]
  ui.setTitle(row[0],id==='memorial'?null:'View '+(index+1)+' of '+views.length,id==='memorial'?'MIT · Building 10':'MIT · Infinite Corridor')
  ui.setButtons([['Next view',()=>{index=(index+1)%views.length;draw()}],[name,()=>v.walk(dest)],['Keep walking',v.done]])
 }
 const ui=actionBar(v,[],{pose:cam=>{
  const [,a,b,fov]=views[index]
  lens(cam,v.plan,a,b,max(fov,73/cam.aspect))
 },close(){look.at=null}})
 draw()
 return ui
}
function students(v){
 const paths=[]
 for(const s of [-1,1])for(const j of [-1,1]){
  const a=s*(.417+.581*(j+1)*.5)
  paths.push([[[a,s>0?-9.373:-245],[a,s>0?-245:-9.373]],j<0?25:14,j<0?1.573:1.284,'student',.317])
 }
 for(const [a,b]of [[-6.144,6.044],[6.258,-6.307]])paths.push([[[a,-20.391],[b,-20.391]],3,1.31,'student'])
 paths.push([[[1.739,-124.51],[9.48,-124.48],[8.077,-130.388]],3,1.31,'tourist'])
 const downstairs=footfall(v,paths,[[-4.428,-13.893,-3.114,'student'],[-4.592,-14.796,.031,'student'],[-3.649,-14.553,-1.173,'student'],
  [7.516,-119.381,PI,'tourist'],[.986,-65.642,1.651,'student'],[-1.049,-167.54,-1.534,'student'],[-.964,-34.239,-1.62,'student']],
  {name:'Class change · MIT',height:()=>.013})
 const upstairs=footfall(v,[[[[.611,-28.297],[.611,-245]],19,1.38,'student'],[[[-.67,-245],[-.652,-28.424]],15,1.45,'student']],
  [[.843,-41.316,1.618,'tourist'],[.904,-81.117,1.562,'tourist'],[.864,-183,1.479,'student']],
  {name:'MIT · Third floor',height:()=>A+.014,seed:3379})
 return {downstairs,upstairs}
}

export function institute(v){
 const K=fitout(v.group,[-11.273,12.109,6.618,246.22,26.61],{sheet:2048,probe:[-.674,1.634,-17.032],grid:.822,
  windows:[1.18,0,0,0],exposure:1.234,warm:0xffecc7})
 const {f}=K
 hallLight(K);seventh(K);tenth(K)
 steps(K,v);passage(K,0);passage(K,1)
 const worlds=exhibit(K,v.group)
 const persons=students(v)
 K.finishUp('MIT · The Infinite Corridor')
 const look={at:null,dusk:false},light=shaft(K,v)
 function action(id){
  if(id==='clubs')return posterBoard(v,look)
  if(id==='memorial')v.say('mitq_arch',true)
  if(id==='planets')return spaceWalk(v,look)
  if(id==='henge')return photographer(v,look,light,worlds)
  return takeTour(v,id,look)
 }
 function step(dt,t,d){
  const p=v.g.onFoot
  const at=look.at?{a:look.at[0],d:look.at[2]}:v.current&&p?v.plan.local(p.x,p.z):null
  for(const group of [persons.downstairs,persons.upstairs])group.step(dt,t,look.dusk?172:v.current?0:d,at)
 }
 return {action,step,enter(gate){v.say(gate?'mitq_arch':'mitq_hi')},capture:K.capture,dispose(){K.dispose()}}
}
