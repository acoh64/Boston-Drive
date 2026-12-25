// Boston Street bends between Andrew, the railway crossing, the historic
// house and Edward Everett Square. Measure its storefronts in five sections.
const white='ebe8dd 92908a 272223',black='36342e 493932 efe7d6'
const panel={flat:true,design:'yard'}
export const andrew=[1466.1,2743.8,Math.atan2(130,-57.3)]
export const polish=[1408.8,2873.8,Math.atan2(355.3,-117)]
export const clapp=[1279.4,3256,Math.atan2(189.1,-101.5)]
export const mayhew=[1162.9,3472.5,Math.atan2(163.1,-42)]
export const everett=[1120.9,3635.6,Math.atan2(56,6.7)]

export const dotBlocks=[
 [andrew,[
  [61896,-2.27,3.83,-17.96,501,'Rockland Trust','bank','6b6b66 1e4071 ffffff',{tilt:-.145,height:3.361,street:'Southampton Street',design:'bankLane'}],
  [71772,28.539,35.639,8.084,603,'Andrew Square Auto Glass','car_repair',white,{edge:[24.811,-23.53,28.004,-8.318],street:'Dorchester Avenue',design:'service',room:4.46,height:4.812}],
  [62463,37.483,42.936,7.525,605,'Andrew Square Liquors','wine','eee9df 2c4c38 ece4c8',{street:'Dorchester Avenue',height:3.508,tilt:.018,canopy:0x294b2e,sign:'ANDREW SQUARE LIQUORS',blade:true,projection:.859,font:'serif',sill:.275,door:1.1}],
  [64924,88.16,106.767,-11.31,25,'Gentle Movers','moving_company',white,{...panel,tilt:-.019}],
 ]],
 [polish,[
  [55016,6.272,36.884,12.058,52,'John Paul II Polish School','school',white,panel],
  [54959,140.155,170.49,-16.32,99,'The Fortress','storage',white,panel],
  [71642,273.698,297.25,-19.764,111,'Falvey Finishing','furniture',white,{design:'service',tilt:.126,height:4.196,room:3.419,clearance:2.07}],
  [55200,293.532,312.754,9.568,120,'DJ’s Market','deli',black,{tilt:.016,design:'polishDeli',height:4.296,cut:3.453,room:6.164}],
 ]],
 [clapp,[
  [54921,75.057,106.19,-14.645,173,'Verizon','office',white,{...panel,tilt:-.01,unlisted:true}],
  [55388,187.33,200.366,-18.054,195,'Dorchester Historical Society','museum',white,{...panel,tilt:-.04}],
 ]],
 [mayhew,[
  [55000,-10.068,14.42,-30.222,209,'Mass Motors','car_repair',white,{tilt:.372,design:'service',height:4.842,room:5.537}],
  [55000,21.971,32.874,-18.31,209,'','car_repair',white,{edge:[22.879,13.934,14.873,34.751],design:'service',height:4.791,room:6.014}],
  [55356,44.568,52.834,5.557,224,'224 Boston','restaurant','3c2922 bda482 4a3428',{tilt:.047,design:'twoTwoFour',height:3.777,room:5.62}],
  [54801,96.01,130.151,16.468,11,'Boston Collegiate Charter School','school',white,{tilt:.191,design:'collegiate',street:'Mayhew Street',height:3.647,cut:3.318,room:7.284,clearance:1.921}],
 ]],
 [everett,[
  [55643,38.856,57.339,28.557,256,'Dunkin\'','cafe','6b5d56 e9e2d8 c64336',{tilt:.4331,design:'dunkinLane',height:5.604,cut:3.791,room:6.438}],
 ]],
]
