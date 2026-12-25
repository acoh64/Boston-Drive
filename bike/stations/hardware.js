import {blue,deep,ink,iron,graphite,steel,bright,sky} from '../rig/metal.js'
import {pitch,terminal} from './layout.js'
import {DockModel,brand,screen,solar,instruction,map,stone} from './art.js'

const plate=0x646d72,rubber=0x282c31,aluminum=0xc3cbd0
const {sin,cos}=Math
function platform(b,w,detail){
 b.box(plate,0,-.034,-.457,w-.002,.168,.914)
 b.box(0x8a9295,0,.055,-.458,w-.004,.014,.903)
 if(!detail)return
 for(const s of [-1,1]){
  b.box(steel,0,.064,-.458+s*.414,w-.011,.008,.035)
  for(const k of [-1,1]){
   const x=s*(w*.5-.048),z=-.451+k*.368
   b.rod(iron,[x,.058,z],[x,.069,z],.017,7)
   b.rod(aluminum,[x,.069,z],[x,.073,z],.009,6)
  }
 }
}

export function slab(){
 const b=new DockModel()
 b.print(stone,[0,0,0],[1,0,0],[0,0,-1])
 for(const s of [-.5,.5]){
  b.face(0x817e77,[[s,0,-.5],[s,0,.5],[s,-.17,.5],[s,-.17,-.5]])
  b.face(0x91918a,[[-.5,0,s],[.5,0,s],[.5,-.17,s],[-.5,-.17,s]])
 }
 return b.geometry()
}

export function lock(fine){
 const b=new DockModel()
 platform(b,pitch,fine)
 // A pair of lock cheeks with a channel for the front wheel. The basket
 // passes above the tips and the triangular latch seats at the rear.
 for(const s of [-1,1]){
  const x=s*.135
  b.box(graphite,x,.393,-.516,.158,.661,.309)
  b.box(iron,x,.735,-.514,.171,.069,.327)
  if(!fine)continue
  b.box(plate,x,.106,-.516,.218,.087,.389)
  b.box(ink,s*.059,.35,-.518,.022,.572,.322)
  b.box(steel,x,.683,-.514,.167,.024,.32)
  b.box(aluminum,x,.508,-.354,.126,.149,.022)
  b.box(deep,x,.512,-.341,.112,.108,.008)
  for(let j=0;j<3;j++)b.box(bright,x,.529-.019*j,-.336,.074-j*.011,.006,.003)
  b.box(ink,x,.749,-.344,.139,.051,.024)
  b.box(steel,x,.521,-.675,.112,.214,.013)
  b.box(blue,x,.554,-.684,.104,.127,.008)
  b.box(ink,s*.04,.089,-.497,.038,.05,.81)
  b.box(0x3f474b,s*.095,.067,-.157,.051,.046,.241,-.046)
 }
 b.box(iron,0,.728,-.77,.304,.082,.166)
 b.box(rubber,0,.747,-.705,.086,.044,.042)
 b.glow=2.37
 b.box(0x45bc86,-.136,.744,-.329,.069,.025,.014)
 b.glow=.38
 b.box(0xffbe58,.136,.744,-.329,.055,.024,.014)
 return b.geometry()
}

export const board={x:.304,y:1.194,z:-.484,w:.626,h:1.052}
export function kiosk(){
 const b=new DockModel(),x=-.236,z=-.483
 platform(b,terminal,true)
 // Payment station, card slot, recessed controls and blue identification.
 b.box(iron,x,.103,z,.534,.082,.441)
 b.box(ink,x,.855,z,.454,1.452,.363)
 for(const s of [-1,1]){
  b.box(graphite,x+s*.218,.922,z,.031,1.527,.328)
  b.box(steel,x+s*.191,1.112,z+.183,.019,.677,.027)
  b.box(blue,x+s*.234,1.463,z,.012,.296,.332)
 }
 b.box(0x252e38,x,.492,z+.187,.343,.576,.026)
 for(let k=-2;k<=2;k++)b.box(graphite,x,.425+k*.028,z+.203,.238,.009,.004)
 b.box(aluminum,x,1.137,z+.202,.378,.681,.074)
 b.box(ink,x,1.263,z+.245,.331,.275,.066)
 b.box(iron,x,1.407,z+.294,.363,.026,.137)
 b.glow=1.49
 b.print(screen,[x,1.264,z+.281],[.286,0,0],[0,.22,0])
 b.glow=0
 b.box(ink,x-.089,1.013,z+.252,.148,.093,.036)
 b.box(steel,x-.089,1.023,z+.281,.129,.013,.073)
 b.box(graphite,x+.088,.993,z+.247,.133,.18,.022)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  b.box(j===3?i===2?0x57ac7e:0xd88858:bright,x+.054+.034*i,1.045-.034*j,z+.266,.025,.022,.014)
 }
 b.glow=2.41
 b.box(0x4ad48d,x-.088,1.075,z+.245,.074,.012,.012)
 b.glow=.39
 b.box(deep,x,1.546,z,.452,.167,.399)
 for(const s of [-1,1])b.print(brand,[x,1.55,z+s*.201],[s*.417,0,0],[0,.1,0])
 b.glow=0
 b.print(instruction,[x,1.011,z-.184],[-.383,0,0],[0,.144,0])
 b.box(steel,x,1.637,z,.479,.018,.42)

 // Full-height neighborhood map. A second copy on the curb side helps
 // drivers identify a station from the opposite side of the street.
 const m=board
 for(const s of [-1,1]){
  b.box(iron,m.x+s*.238,.986,m.z,.061,1.872,.096)
  b.box(graphite,m.x+s*.238,.094,m.z,.174,.074,.221)
 }
 b.box(iron,m.x,1.263,m.z,.708,1.676,.143)
 b.box(steel,m.x,2.108,m.z,.721,.021,.156)
 for(const s of [-1,1]){
  b.glow=.27
  b.print(map,[m.x,m.y,m.z+s*.074],[m.w*s,0,0],[0,m.h,0])
  b.glow=.72
  b.print(brand,[m.x,1.921,m.z+s*.074],[m.w*s,0,0],[0,.15,0])
  b.glow=.16
  b.print(instruction,[m.x,.552,m.z+s*.074],[m.w*s,0,0],[0,.172,0])
  b.glow=0
  b.box(steel,m.x,1.789,m.z+s*.073,.653,.029,.026)
  b.box(blue,m.x,1.757,m.z+s*.075,.633,.036,.015)
 }

 // Pole, hinge, braces and a tilted glass photovoltaic panel.
 b.rod(graphite,[x,1.637,z],[x,2.813,z],.061,10)
 b.rod(steel,[x,2.52,z],[x,2.71,z],.067,10)
 b.box(ink,x,2.793,z,.159,.122,.144)
 b.x(steel,x,2.819,z,.05,.568,10)
 const tilt=.271,t=.046,X=x+.096
 b.box(iron,X,2.878,z,1.014,.069,.676,tilt)
 b.box(aluminum,X,2.9,z,1.045,.039,.692,tilt)
 b.print(solar,[X,2.894+t*cos(tilt),z+t*sin(tilt)],[1.004,0,0],[0,.639*sin(tilt),-.639*cos(tilt)])
 for(const s of [-1,1]){
  const u=x+s*.322
  b.rod(graphite,[x,2.666,z],[u,2.811,z],.018,6)
  b.box(steel,u,2.821,z,.036,.056,.565,tilt)
 }
 b.glow=.79
 b.box(sky,x,1.649,z+.152,.326,.014,.048)
 return b.geometry()
}
