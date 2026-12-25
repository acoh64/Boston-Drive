import {course} from '../../course.js'
import {profile} from '../../decks.js'
import {fleetLayout} from '../fleet/layout.js'
import {orangeSurvey,blueSurvey} from './survey.js'
import {orangeGates,blueGates} from './doors.js'

// D grows south towards Forest Hills or west towards Bowdoin. The distance
// is measured on the shared guide, in Boston Drive metres. Marks denote
// the centre of a six-car consist. Several pairs of platforms are staggered.
const orange=[
 ['astao','Assembly',330,'island'],
 ['sull','Sullivan Square',1263.71,'island'],
 ['ccmnl','Community College',2619.82,'island'],
 ['north','North Station',3917.92,'side'],
 ['haecl','Haymarket',4331.95,'side'],
 ['state','State',4913.15,'split',4691.3],
 ['dwnxg','Downtown Crossing',5184.19,'side',5084.02],
 ['chncl','Chinatown',5576.89,'side',5505.8],
 ['tumnl','Tufts Medical Center',5902.96,'side'],
 ['bbsta','Back Bay',6860.15,'island'],
 ['masta','Massachusetts Avenue',7933.37,'island'],
 ['rugg','Ruggles',8633.91,'island']
]
const blue=[
 ['aport','Airport',392.82,'side'],
 ['mvbcl','Maverick',1452.15,'island'],
 ['aqucl','Aquarium',2938.42,'side'],
 ['state','State',3330.37,'side'],
 ['gover','Government Center',3653.62,'island'],
 ['bomnl','Bowdoin',3887.3,'wedge']
]
// Arc the two alignments apart for island platforms. Avoid the sharp
// jumps in separation at crossovers in the source centre lines.
const orangeGauge=[
 [0,2.05],[82,2.05],[261,5.926],[436,5.926],[648,2.12],[844,2.12],[1007,2.4],
 [1092,2.4],[1197,4.856],[1332,4.856],[1470,1.89],[1804,2.15],[2402,2.123],
 [2532,4.92],[2718,4.92],[2896,1.873],[3152,2],[3920,2.08],[4688,2.031],
 [4842,4.75],[4983,4.75],[5019,4.581,-.008],[5120,3.35,-.01],[5250,2.51,-.005],[5604,2.058],[5802,2.72],[5988,2.72],
 [6412,1.92],[6705,1.954],[6789,5.76],[6931,5.76],[7054,1.986],[7742,2],
 [7860,6.612],[8002,6.612],[8167,1.93],[8398,2.125],[8567,6.68],[8701,6.68],[8875,2.12]]
const blueGauge=[
 [0,1.93],[243,1.935],[337,2.045],[446,2.045],[668,2.053],
 [1244,2.156],[1396,9.8],[1507,9.8],[1614,1.95],[2920,1.929],[3468,1.935],
 [3514,2.04],[3591,6.71],[3715,6.71],[3773,2.97],[3827,4.36,.076],
 [3891,9.73,.097],[3965,18.17,.12],[4051,26.33,.06]]

// Railhead relative to the game's datum. Respect the road decks and the
// river/harbor bed. Depths are approximations, not surveyed engineering data.
const orangeY=[
 [0,4.38],[238,4.04],[423,4.04],[808,2.74,-.011],[1007,-.88,-.013],[1183,-1.79],
 [1335,-1.79],[1450,-3.23,-.008],[1636,-3.51],[1966,-3.463],[2228,1.845],
 [2375,1.366,-.018],[2533,-3.112],[2749,-3.112],[2917,.114],[3061,-3.931,-.039],
 [3386,-13.66,-.011],[3540,-14.5],[3842,-9.7],[4004,-9.7],
 [4263,-8.81],[4400,-8.81],[4614,-6.5],[4984,-6.5],[5256,-6.48],[5360,-6.64],
 [5648,-6.64],[5826,-7.976],[5976,-7.976],[6399,-5.53],[6581,-5.95],[6787,-6.26],
 [6940,-6.26],[7389,-5.09],[7773,-1.58],[7870,-1.36],[8003,-1.36],
 [8290,-1.947],[8557,-1.97],[8711,-1.97],[8940,-2.63]]
const stateSplit=[[4401,0],[4612,6.6],[4785,6.6],[5009,0]]
const blueY=[
 [0,2.21],[77,1.6,-.016],[231,-3.375],[338,-3.518],[457,-3.518],
 [550,-3.649],[681.63,-4.6,-.024],[991,-8.42],[1396,-9.804],[1507,-9.804],
 [2214,-23.9],[2397,-23.9],[2884,-13.66],[2995,-13.66],[3274,-8.37],
 [3470,-8.37],[3597,-11.5],[3708,-11.5],[3834,-8.01],[4036,-8.01]]

// Lower the chase camera before portal collars, station roofs, road
// bridges or contact wire. The view under an obstruction remains just
// behind the trailing cab, well within the loading gauge.
const covers=(...ranges)=>d=>{
 const gap=Math.min(...ranges.map(([a,b])=>Math.max(a-d,d-b)))
 const t=Math.max(0,Math.min(1,(gap-20)/66))
 return 3.79+2.997*t*t*(3-2*t)
}

function route(key,survey,rows,gaps,grade,tunnels,options){
 const layout=fleetLayout(key),guide=course(survey),isBlue=layout.blue,half=isBlue?49:64
 const sample=(d,l=0,smooth=6.88)=>guide.sample(d,l,smooth)
 const outdoor=d=>!tunnels.some(([a,b])=>d>a&&d<b)
 const offset=(d,dir=1)=>dir*profile(gaps,d)
 const level=(d,dir=1)=>profile(grade,d)-(!isBlue&&dir<0?profile(stateSplit,d):0)
 function track(d,dir=1,side=0,h=0){
  return {...sample(d,offset(d,dir)+side*dir),y:level(d,dir)+h}
 }
 const stops=rows.map(([id,name,p,kind,n=p],index)=>{
  const d=(p+n)*.5,{x,z}=sample(d)
  const south=kind==='side'?1:-1,north=kind==='split'?1:south
  const side=dir=>dir>0?south:north,mark=dir=>dir>0?p:n
  // At Bowdoin the outer eastbound cars are beyond the platform.
  const range=dir=>[mark(dir)-half,mark(dir)+(dir<0&&kind==='wedge'?17.25:half)]
  return {id,name,kind,d,x,z,index,south,north,side,mark,half,range,
   from:Math.min(p,n)-half-4,to:Math.max(p,n)+half+4,outdoor:outdoor(d)}
 })
 const lookup=new Map(stops.map(s=>[s.id,s]))
 const end=dir=>(dir>0?stops.at(-1):stops[0]).name
 return {key,layout,name:isBlue?'Blue Line':'Orange Line',length:guide.length,sample,level,offset,track,outdoor,
  stops,project:guide.project,lookup,spacing:layout.spacing,tunnels,end,...options}
}

export const orangePath=route('orange',orangeSurvey,orange,orangeGauge,orangeY,
 [[3060.74,6398.67],[6715.44,7868.64],[8720.62,8994]],{
  follow:covers([231,429],[977,1654],[2432,2784],[6370,6746],[7830,8072],[8520,8750]),
  letter:'O',gates:orangeGates,reference:'sull',headway:152,mapColor:'#ff9a39',logoColor:'#ED8B00',
  destination:dir=>dir>0?'Forest Hills':'Oak Grove',
  zone:d=>d<2950?40:d<3710?30:d<5954?25:40
 })
export const bluePath=route('blue',blueSurvey,blue,blueGauge,blueY,[[681.63,4041]],{
 follow:covers([0,476]),
 letter:'U',gates:blueGates,reference:'aport',headway:146,mapColor:'#4c9eff',logoColor:'#003DA5',
 destination:dir=>dir>0?'Bowdoin':'Wonderland',
 zone:d=>d>3770?10:d>3518?15:d>3138?25:40
})
export const extensions=[orangePath,bluePath]
