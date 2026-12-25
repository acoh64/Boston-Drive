import {V,Metal,hand,blue,deep,ink,iron,graphite,steel,bright,amber} from './metal.js'
import {pad,basket,bell,shift,glove} from './decals.js'

// Tapered rack above the front tyre, return latch underneath. Keep it
// open so a rider can see through the floor to the moving mudguard.
function rack(b){
 const rail=(y,x,z)=>{
  const a=z-.658
  const loop=[]
  for(const [i,k] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
   loop.push([i*(x-.035),y,-.658+k*a],[i*(x-.009),y,-.658+k*(a-.008)],[i*x,y,-.658+k*(a-.032)])
   if(i!==k)loop.push(...loop.splice(loop.length-3).reverse())
  }
  return loop
 }
 const low=rail(.81,.169,.8),top=rail(.998,.217,.847)
 b.tube(iron,.013,low,56,8,true)
 b.tube(blue,.016,top,56,10,true)
 b.tube(deep,.006,rail(.971,.209,.841),56,8,true)
 b.tube(iron,.005,rail(.859,.181,.812),56,8,true)
 for(let j=-6;j<=6;j++)b.rod(iron,[j*.024,.806,-.792],[j*.024,.806,-.524],.006,7)
 for(const s of [-1,1]){
  for(let j=-3;j<=3;j++){
   b.rod(iron,[s*.169,.81,-.658+.035*j],[s*.217,.998,-.658+.046*j],.0055)
   b.rod(iron,[.041*j,.81,-.658+s*.142],[.05*j,.998,-.658+s*.189],.006)
  }
  b.rod(iron,[s*.08,.796,-.799],[s*.08,.795,-.516],.012)
  b.tube(graphite,.015,[[s*.06,.37,-.559],[s*.073,.529,-.596],[s*.094,.778,-.691],[s*.155,.807,-.719]],12)
  b.rod(ink,[0,.957,-.41],[s*.122,.941,-.486],.014)
  b.rod(ink,[s*.077,.797,-.726],[s*.031,.762,-.836],.014)
  b.rod(steel,[s*.089,.98,-.468],[s*.089,.997,-.431],.007)
  // The paired shock cords meet over the front rail.
  b.tube(ink,.005,[[s*.101,.968,-.456],[s*.101,1.017,-.472],[s*.064,1.004,-.625],
   [s*.018,1.018,-.845],[s*.018,.961,-.866]],19)
  b.box(graphite,s*.101,1.017,-.491,.018,.014,.037,0,s*.21)
 }
 b.box(ink,0,1.018,-.846,.083,.024,.034)
 b.box(steel,0,1.032,-.846,.046,.003,.018)
 b.box(deep,0,.916,-.838,.315,.094,.017,-.231)
 b.print(basket,[0,.916,-.848],[-.309,0,0],[0,.079,-.019])
 // Flattened gold docking triangle with a central latch cutout.
 const brass=0xbb8c43
 for(const s of [-1,1]){
  b.rod(brass,[s*.087,.756,-.717],[0,.756,-.899],.018,8)
  b.rod(bright,[s*.087,.756,-.717],[s*.087,.795,-.717],.012)
 }
 b.rod(brass,[-.084,.756,-.719],[.084,.756,-.719],.018)
 b.box(iron,0,.75,-.884,.069,.032,.04)
 b.box(iron,0,.829,-.835,.104,.06,.06)
 b.box(steel,0,.829,-.865,.092,.051,.01)
}

// Finger and thumb clearances are modelled around the actual grip tube.
// Wrist endpoints in the steering frame also constrain the arm IK.
const [X,Y,Z]=hand
export const wrist=s=>V(s*X,Y+.033,Z+.069)
function mitt(b,s){
 const leather=0x172335,trim=0x037055,hem=0x30535a
 const pt=(x,y,z)=>[s*(X+x),Y+y,Z+z]
 b.ball(leather,...pt(0,.026,.014),.056,.03,.066,.17)
 b.ball(leather,...pt(0,.032,.061),.054,.041,.049,.18)
 b.rod(hem,pt(0,.03,.049),pt(0,.034,.08),.052,16)
 b.rod(leather,pt(0,.03,.055),pt(0,.033,.077),.053,16)
 b.rod(trim,pt(0,.033,.073),pt(0,.034,.078),.054,16)
 b.ball(trim,...pt(0,.047,.01),.05,.016,.047,.13)
 b.print(glove,pt(0,.063,.015),[.059,0,0],[0,.006,-.037])
 for(const k of [-1,1]){
  b.tube(hem,.0019,[pt(k*.036,.057,.031),pt(k*.044,.052,.013),pt(k*.043,.049,-.011)],8,5)
 }
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.024,z=-.021+.002*j
  b.tube(leather,.0139,[pt(x,.036,.005),pt(x,.035,z),pt(x,.021,z-.014),pt(x,-.006,z-.017),
   pt(x,-.022,z-.003),pt(x,-.02,.007)],16)
  b.ball(j%2?hem:iron,...pt(x,.042,z+.006),.009,.005,.013,.24)
 }
 b.tube(leather,.019,[pt(-.026,.034,.044),pt(-.044,.018,.031),pt(-.056,-.004,.023),pt(-.06,-.023,.004)],15,10)
 b.ball(leather,...pt(-.06,-.023,.004),.017,.012,.017)
 b.tube(trim,.002,[pt(-.034,.049,.034),pt(-.048,.023,.031),pt(-.065,.003,.027)],9)
}
function brake(b,s,parent,mat){
 b.tube(ink,.012,[[.172*s,1.141,-.326],[.166*s,1.127,-.338],[.163*s,1.122,-.372]])
 b.rod(steel,[s*.162,1.108,-.367],[s*.162,1.138,-.367],.008,10)
 b.rod(ink,[s*.162,1.131,-.367],[s*.162,1.139,-.367],.004,6)
 const lever=new Metal()
 lever.tube(steel,.0065,[[0,0,0],[s*.044,-.007,-.025],[s*.114,-.016,-.019],[s*.147,-.013,-.007]],18)
 lever.ball(graphite,s*.148,-.013,-.007,.01)
 lever.rod(iron,[0,.01,0],[0,-.011,0],.013)
 const m=lever.attach(parent,(s<0?'Front':'Rear')+' brake',mat,false)
 m.position.set(s*.162,1.122,-.367)
 return m
}

export function controls(parent,mat,cloth){
 const b=new Metal(),handwear=new Metal()
 rack(b)
 b.rod(graphite,[0,.956,-.411],[0,1.069,-.381],.026,18)
 b.rod(iron,[0,1.056,-.383],[0,1.077,-.438],.029)
 b.x(iron,0,1.077,-.438,.031,.102)
 const levers=[]
 for(const s of [-1,1]){
  b.tube(steel,.015,[[0,1.077,-.438],[s*.061,1.08,-.438],[s*.128,1.105,-.397],[s*.166,1.138,-.339],
   [s*.196,Y,Z],[s*.279,Y,Z],[s*.34,Y,Z]],24,12)
  b.x(ink,s*.29,Y,Z,.022,.126)
  b.x(graphite,s*.349,Y,Z,.024,.012)
  b.x(steel,s*.356,Y,Z,.018,.004)
  b.x(ink,s*.18,Y,Z-.018,.023,.027)
  for(let j=0;j<15;j++)b.x(iron,s*(.231+j*.008),Y,Z,.023,.002,10)
  // Overlapping Bowden housings loop down to the headset behind the rack.
  b.rod(steel,[s*.158,1.124,-.367],[s*.126,1.118,-.381],.0055)
  b.tube(ink,.0043,[[s*.127,1.118,-.381],[s*.079,1.114,-.399],[s*-.018,1.025,-.377],
   [s*-.056,.946,-.389],[s*-.022,.917,-.409]],23,6)
  b.x(ink,s*.211,Y,Z,.026,.041)
  for(const x of [.191,.229])b.x(steel,s*x,Y,Z,.0265,.004)
  levers.push(brake(b,s,parent,mat))
  mitt(handwear,s)
 }
 // Printed fleet/stem plate, angled into view between the two controls.
 b.box(ink,0,1.115,-.418,.186,.083,.025,-.804)
 b.box(deep,0,1.12,-.412,.177,.075,.016,-.804)
 b.print(pad,[0,1.127,-.405],[.162,0,0],[0,.048,-.05])
 for(const s of [-1,1]){
  b.rod(steel,[s*.086,1.119,-.411],[s*.086,1.126,-.404],.004,10)
  b.rod(iron,[s*.086,1.123,-.407],[s*.086,1.127,-.403],.002,6)
 }
 // Twist bell on the left, variable shifter with a hill diagram at right.
 const twist=new Metal()
 twist.x(iron,0,0,0,.029,.033,24)
 twist.x(ink,0,0,0,.03,.024,20)
 twist.print(bell,[0,.023,.023],[.03,0,0],[0,.021,-.021])
 const ring=twist.attach(parent,'Twist bell',mat,false)
 ring.position.set(-.21,Y,Z)
 b.box(ink,.195,Y+.019,Z+.017,.064,.038,.024,-.891)
 b.print(shift,[.195,Y+.031,Z+.027],[.057,0,0],[0,.017,-.022])
 const gauge=new Metal()
 gauge.box(amber,0,0,0,.003,.008,.002,-.891)
 const slider=gauge.attach(parent,'Ratio indicator',mat,false)
 b.attach(parent,'Bars · rack · docking triangle',mat)
 const hands=handwear.attach(parent,'Sully · 617 gloves',cloth,false)
 return {hands,step({brake,speed,bell,parked}){
  hands.visible=!parked
  levers[0].rotation.y=.235*brake
  levers[1].rotation.y=-.235*brake
  ring.rotation.x=-.51*bell
  slider.position.set(.176+.038*Math.min(1,Math.abs(speed)/9),Y+.027,Z+.036)
 }}
}
