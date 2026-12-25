import {blue,deep,sky,ink,iron,graphite,steel,bright,amber,axle,radius} from '../rig/metal.js'
import {DockModel,panel,pad,plate} from './art.js'

const {sin,cos,PI}=Math
const tyre=0x20242a,crank=[0,.291,.097],seat=[0,.692,.218]

// Same wheelbase, paint, basket and step-through profile as the ridden
// model. A parked wheel never spins independently, so the entire bike
// including its pedals, cables and reflectors occupies one instance.
export function parked(fine){
 const b=new DockModel()
 const n=fine?26:12,k=fine?6:4
 function rod(c,a,d,r){b.rod(c,a,d,r,k)}
 for(const s of [-1,1]){
  const z=axle*s
  b.sweep(tyre,radius,z,fine?
   [[-.014,.301],[-.023,.312],[-.023,.331],[0,.343],[.023,.331],[.023,.312],[.014,.301]]:
   [[-.015,.289],[-.024,.341],[.024,.341],[.015,.289]],0,2*PI,n)
  b.sweep(steel,radius,z,[[-.014,.303],[0,.283],[.014,.303]],0,2*PI,n)
  b.sweep(blue,radius,z,[[-.036,.346],[-.026,.359],[.026,.359],[.036,.346]],s<0?-.87:-1.39,s<0?1.94:1.77,fine?14:7)
  if(!fine)continue
  b.x(graphite,0,radius,z,.044,.119,10)
  b.x(bright,0,radius,z,.017,.164,6)
  // Crossed, paired spokes. Thin ribbons avoid dozens of little cylinders.
  for(let j=0;j<22;j++){
   const a=2*PI*j/22,t=a+(j%2?.804:-.804),r=j%2?.039:-.039
   const pt=(x,R,u)=>[x,radius+R*cos(u),z+R*sin(u)]
   b.face(steel,[pt(r,.044,t-.036),pt(.002,.289,a-.006),pt(.002,.289,a+.006),pt(r,.044,t+.036)])
  }
  for(const v of [-1,1]){
   b.sweep(bright,radius,z,[[.024*v,.315],[.024*v,.32]],0,2*PI,n)
   b.box(amber,0,radius+.206*v,z+.073*v,.023,.023,.079,-.336)
  }
 }
 rod(blue,crank,[0,.841,-.435],.049)
 rod(blue,crank,seat,.035)
 rod(blue,[0,.337,axle],seat,.021)
 rod(deep,crank,[0,radius,axle],.028)
 rod(steel,seat,[0,.846,.263],.023)
 rod(steel,[0,.707,-.466],[0,1.075,-.381],.026)
 rod(blue,[0,.72,-.466],[0,.941,-.414],.043)
 b.x(steel,0,1.14,-.348,.021,.568,k)
 for(const s of [-1,1]){
  const x=.055*s
  // Curved blue rear wheel shield, visible over the top of the tire.
  const points=[]
  for(let i=0;i<=n/2;i++){
   const a=s*1.514*(i*4/n-1)
   points.push([x,radius+.356*cos(a),axle+.356*sin(a)])
  }
  b.face(blue,points)
  rod(blue,[x,radius,-axle],[x*.48,.727,-.458],.018)
  rod(ink,[s*.28,1.14,-.366],[s*.29,1.14,-.231],.026)
  if(!fine)continue
  b.print(panel,[s*.056,.484,axle],[0,0,-s*.467],[0,.188,0])
  rod(steel,[x,radius,axle],[x*.44,.546,.842],.004)
  rod(iron,[x,1.066,-.381],[s*.22,1.14,-.345],.018)
  rod(steel,[s*.223,1.139,-.36],[s*.239,1.085,-.284],.009)
  rod(graphite,[s*.22,1.128,-.337],[s*.086,.862,-.351],.004)
  rod(iron,[s*.053,.808,.223],[s*.053,.842,.364],.011)
  b.box(iron,.116*s,.29+.069*s,.099-.132*s,.026,.055,.277,.51)
  b.box(tyre,.165*s,.29+.077*s,.099-.132*s,.102,.022,.084)
  b.box(amber,.166*s,.29+.078*s,.143-.132*s,.079,.017,.004)
 }
 b.box(ink,0,.843,.287,.198,.049,.171)
 b.box(ink,0,.851,.192,.117,.033,.162)
 b.box(iron,0,.612,.823,.117,.068,.078,.706)
 b.glow=.22
 b.box(0xc22e30,0,.612,.852,.102,.052,.044,.706)
 b.glow=0
 b.box(deep,0,.991,-.841,.344,.097,.023,-.113)
 if(!fine){
  b.box(ink,0,.872,-.648,.373,.121,.309)
  b.box(blue,0,.967,-.64,.44,.043,.338)
  rod(steel,[0,1.063,-.38],[0,1.14,-.345],.024)
  return b.geometry()
 }
 b.x(iron,0,.291,.097,.102,.15,14)
 b.x(deep,.08,.291,.097,.104,.036,18)
 b.x(blue,.099,.291,.097,.066,.006,10)
 b.x(steel,0,.291,.097,.019,.263,8)
 b.face(deep,[[.088,.185,.098],[.088,.297,.568],[.088,.414,.55],[.088,.386,.1]])
 b.box(ink,0,1.129,-.356,.173,.058,.103,-.335)
 b.print(pad,[0,1.164,-.341],[.168,0,0],[0,.028,-.081])
 b.rod(steel,[.176,1.134,-.352],[.176,1.18,-.352],.039,8)
 b.box(sky,.047,.582,-.228,.006,.038,.171,.964)
 // Open tapered basket, crossing shock cords and brass return catch.
 for(const s of [-1,1]){
  rod(blue,[-.217,.998,-.659+s*.19],[.217,.998,-.659+s*.19],.016)
  rod(blue,[s*.217,.998,-.85],[s*.217,.998,-.469],.016)
  rod(iron,[-.168,.809,-.658+s*.141],[.168,.809,-.658+s*.141],.012)
  rod(iron,[s*.168,.809,-.8],[s*.168,.809,-.518],.012)
  rod(graphite,[s*.067,.385,-.563],[s*.115,.808,-.714],.013)
  rod(ink,[s*.104,1.009,-.48],[s*.019,1.016,-.837],.006)
  rod(0xa47b37,[s*.087,.767,-.72],[0,.767,-.89],.015)
  for(let j=-2;j<=2;j++){
   rod(iron,[s*.168,.809,-.658+j*.068],[s*.217,.998,-.658+j*.092],.005)
   rod(iron,[j*.074,.809,-.658+s*.141],[j*.099,.998,-.658+s*.19],.005)
  }
 }
 for(let i=-3;i<=3;i++)b.box(ink,.041*i,.81,-.658,.009,.009,.284)
 b.print(plate,[0,.991,-.855],[-.33,0,0],[0,.094,-.011])
 return b.geometry()
}
