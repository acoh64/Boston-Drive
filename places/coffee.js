import * as T from 'three'
import {floorPlan,lens} from './space.js'
import {fitout,finish as M} from './fitout.js'
import {seat,canLight,flatDoor,redExit,terminal,pedestal,fireBottle} from './diner.js'
import {patron} from './patrons.js'
import {type} from './redSign.js'
import {actionBar,focus} from './actions.js'
import {coffeeOrder,pickupSix} from './coffeeOrder.js'
import {ring,donutMark,drinks,swirl,treats} from './bakery.js'
import {serving,moveable} from './food.js'
import {ink,rect} from '../panels.js'
import {clamp} from '../roads.js'

const {sin,cos,PI,min,max,round,abs,floor}=Math
const cherry=0xd62771,orange=0xff771e,ivory=0xfffbf0,gray=0xd1d3d4,espresso=0x372723,oak=0xc7854a
const black=0x25262a,steel=0xbcbec0,chalk='#432c26',pink='#e62672',citrus='#ff741b'
const common={name:'Dunkin’',street:'Boylston Street',boston:true,color:'#ff7927',short:'Boylston St'}
function tasks(x,d,s,t){
 return [
  ['order','Order',x+.585,d-.947,x+.58,d+.519,'soda'],
  ['shift','Morning rush',x-1.127,d-1.331,x-1.117,d+1.208,'star'],
  ['run','Dunkin’ Run',x+2.463,d-.899,x+2.524,d+.539,'bag'],
  ['seat','Sit down',s,t,s+1.026,t,'seat']
 ]
}
export const boylstonCoffee=floorPlan({
 ...common,id:'dunkin',title:'Dunkin’ · Copley',district:'Back Bay',address:'715 Boylston St',
 x:-407.510311,z:494.594383,yaw:.350410496,y:3.052,
 outside:[-1.064,-1.759],start:[-1.068,1.472,.474,6.781],exit:[-1.096,.984],
 limits:[-3.082,3.187,.483,8.042],
 fixtures:[[-4,-2.119,.044,4.06],[-3.748,-1.907,4.469,6.829],[.067,3.616,.03,1.619,1],
 [1.395,3.95,1.991,6.547,1],[-4,4,8.01,12],[-3.55,-1.47,7.392,8.29]],
 stations:tasks(0,8.778,1.026,3.214),via:[[.557,7.172],[.598,1.815]]
})
export const squareCoffee=floorPlan({
 ...common,id:'central',title:'Dunkin’ · Central Square',district:'Central Square',boston:false,
 address:'655 Massachusetts Ave',street:'Massachusetts Avenue',short:'Mass Ave',
 x:-2367.3863243,z:-1290.6129721,yaw:-.669600803,y:4.856,
 outside:[.03,-1.229],start:[0,2.183,-.12,8.581],exit:[0,1.858],
 limits:[-4.329,4.38,1.008,9.739],
 fixtures:[[-5,-3.002,1.207,7.675,1],[2.807,5,1.447,7.841,1],
  [1.036,4.945,0,1.721,1],[-5,-1.037,0,1.572,1],[-4.88,4.88,8.881,14.5],
  [-3.52,-1.519,8.166,9.593],[-4.62,-3.835,7.846,9.816],[3.969,5,8.079,9.858]],
 stations:tasks(-.039,9.463,2.367,2.475),via:[[0,2.411],[1.62,6.064],[-1.013,7.633]]
})
export const dotCoffee=floorPlan({
 ...common,id:'dot',title:'Dunkin’ · Boston St',district:'Dorchester',street:'Boston Street',address:'256 Boston St',
 short:'Boston St',x:1154.968553,z:3679.964462,yaw:-1.88481949,y:8.533,
 outside:[-6.361,-1.671],start:[-6.361,1.311,-1.583,3.364],exit:[-6.362,.873],
 limits:[-9.778,9.584,.537,5.929],
 fixtures:[[-10,-7.563,.088,6.748,1],[-5.636,-2.022,2.669,6.601,1],[-5.012,-1.218,.028,1.596,1],
 [7.114,10,.15,6.381,1],[-1.206,6.885,2.922,6.727],[-.541,1.342,2.193,4.007]],
 stations:tasks(2.84,3.644,6.709,1.975),via:[[-6.442,2.078],[-1.565,2.023],[6.195,1.814]]
})
const rise=4.226,top=9.681,base=2.175,level=d=>clamp((d-base)/(top-base),0,1)*rise
export const pruCoffee=floorPlan({
 ...common,id:'pru',title:'Dunkin’ · Prudential',district:'Back Bay',address:'800 Boylston St',
 x:-625.258549,z:610.314851,yaw:-2.791182158,y:4.936,
 outside:[-.853,-1.68],pitch:.211,start:[0,1.409,0,13.47],exit:[0,.932],
 limits:[-4.666,4.68,.429,20.051],
 fixtures:[[-6,-1.125,1.732,10.262],[1.114,6,1.732,10.262],[-5.87,-2.668,10.087,18.624],
 [2.494,5.932,10.158,11.424],[2.524,5.947,11.817,18.298,1],[-6,6,19.8,28],[-3.514,-1.449,19.15,21]],
 stations:[...tasks(0,20.56,2.072,14.557),['look','Atrium',-.133,10.796,-.026,0,'look']],
 floor(x,z){return pruCoffee.y+level(pruCoffee.local(x,z).d)},via:[[0,1.448],[0,11.045],[.367,18.938]]
})
export function coffeeMap(stores,data){
 // The tenant is inside the mall. Let search and driving directions find
 // the center entrance without placing another storefront on the bank.
 const a=pruCoffee.world(-3.361,0),b=pruCoffee.world(1.741,0)
 stores.keys[58089]=[...data.buildings[58089].p[0],data.buildings[58089].p.length]
 stores.rows.push(['Dunkin’','fast_food','800',58089,a.x,a.z,b.x,b.z,0,'Boylston Street','custom'])
}

// Original menu illustrations, with matching recipes on the trays.
function menu(art,i){
 return art.plate('Coffee board '+i,421,301,(c,w,h)=>{
  const base=i===1?'#f47a29':i===3?pink:'#fffbeb',fg=i===1||i===3?'#fff9ea':chalk
  rect(c,0,0,w,h,base)
  const dot=(x,y,r,color)=>{
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
  }
  if(i===1||i===3){
   ink(c,i===1?'ON TAP':'SPRINKLES!',210,41,56,386,fg,'900')
   if(i===1){
    for(let j=0;j<3;j++){
     const x=86+119*j
     c.save();c.translate(x,179+(j%2?-3:13));c.rotate(.176*(j-1))
     rect(c,-5,-115,11,109,pink)
     rect(c,-45,-72,90,152,'#fff',11)
     rect(c,-41,-69,82,144,['#d98a52','#6c361f','#f7d2a0'][j],11)
     for(let k=0;k<6;k++)rect(c,-37+26*(k%3),-69+19*floor(k/3),21,20,'#fffcf08c',4)
     rect(c,-43,-19,86,35,'#fff6e5');donutMark(c,-39,-13,78,21)
     rect(c,-52,-77,104,9,'#fff',5)
     c.restore()
    }
   }else{
    for(let j=0;j<3;j++){
     const x=86+121*j,y=j%2?149:187
     dot(x,y,74,'#ffc866')
     dot(x,y-6,71,['#ff7da5','#663123','#f7d69a'][j])
     for(let k=0;k<59;k++)dot(x+(34+22*cos(k*73))*sin(k*1.23),y-5+(38+18*cos(k*73))*cos(k*1.23),3.7,['#43312b','#ff7f41','#ffe563','#62cddb'][k%4])
     dot(x,y,18,base)
    }
   }
   return
  }
  ink(c,i===0?'COFFEE':i===2?'SWIRLS':'BAKERY',18,42,43,375,i===0?citrus:pink,'900','left')
  rect(c,20,68,379,4,citrus)
  const rows=i===0?drinks:i===2?[...swirl.slice(1),'Cream or milk','Oatmilk']:treats.slice(0,7)
  rows.forEach((s,i)=>{
   const y=94+i*(rows.length>5?30:42)
   ink(c,s.toUpperCase(),21,y,rows.length>5?22:25,347,chalk,'bold','left')
   dot(390,y,6,i%2?pink:citrus)
  })
 })
}
function tapSystem(K,x,z){
 const {f,art}=K
 f.block(x,1.017,z,1.666,.572,.301,steel,M.steel)
 f.block(x,1.056,z+.163,1.609,.483,.037,0x2f2723,M.enamel)
 f.block(x,1.056,z+.247,1.677,.043,.433,steel,M.steel)
 f.block(x,1.095,z+.254,1.598,.008,.368,black,M.griddle)
 for(let j=0;j<8;j++){
  const a=x+(j-3.5)*.192,C=[orange,orange,0x523529,0xb97448,cherry,0x87402d,cherry,orange][j]
  f.lathe(a,z+.321,[[.013,1.315],[.013,1.398],[.024,1.41],[.024,1.468],[.017,1.478],[.017,1.526],[.028,1.551,C,M.enamel],[.034,1.732,C,M.enamel],[0,1.745,C,M.enamel]],steel,11,M.chrome)
  f.beam([a,1.426,z+.151],[a,1.426,z+.33],.021,steel,8)
  f.beam([a,1.651,z+.332],[a,1.651,z+.361],.021,ivory,7)
 }
 f.block(x,1.775,z+.063,1.677,.263,.123,ivory,M.enamel)
 type(art,'COLD  •  ON  TAP',chalk,'900',336,57)(f,x,1.832,z+.134,1.318,.153)
}
function espressoMachine(f,x,z){
 f.block(x,1.016,z,.938,.087,.639,black)
 f.block(x,1.087,z-.19,.914,.483,.253,steel,M.griddle)
 f.block(x,1.393,z,.944,.267,.539,steel,M.steel)
 f.block(x,1.597,z+.168,.951,.053,.288,black)
 for(let j=-1;j<=1;j++){
  const a=x+.282*j
  f.lathe(a,z+.112,[[.021,1.296],[.022,1.332],[.061,1.346],[.071,1.402]],steel,9,M.chrome)
  f.beam([a,1.364,z+.138],[a-.097,1.348,z+.431],.015,black,6)
  f.panel(a,1.451,z+.273,.208,.074,black)
  for(let k=-2;k<=2;k++)f.panel(a+k*.038,1.476,z+.278,.022,.017,k?ivory:0xc54b32,M.lit)
 }
 for(let j=0;j<9;j++){
  const a=x+(j-4)*.095
  f.lathe(a,z-.039,[[.037,1.656],[.03,1.742],[0,1.745]],ivory,8,M.enamel)
 }
}
function cupStack(f,x,y,z,n=6,k=0){
 for(let j=0;j<n;j++){
  const Y=y+j*.018
  f.lathe(x,z,[[.031,Y],[.041,Y+.122],[.044,Y+.125],[.042,Y+.13],[.039,Y+.127],[0,Y+.094]],ivory,9)
 }
 f.lathe(x,z,[[.034,y+.027],[.039,y+.093]],k%2?orange:cherry,9)
}
function donutRack(v,K,x,d){
 const z=-d,{f,art,g}=K
 const pastry=serving('Bakery rack · glazed, Boston Kreme and sprinkles')
 f.block(x,.012,z,1.431,.332,.621,espresso,M.oak)
 f.block(x,.318,z-.302,1.426,1.126,.052,black,M.steel)
 for(const k of [-1,1]){
  f.block(x+k*.69,.075,z,.066,1.289,.629,steel,M.steel)
  f.block(x+k*.682,.111,z+.311,.071,1.308,.056,black,M.griddle)
 }
 f.block(x,1.347,z,1.453,.042,.669,steel,M.steel)
 f.block(x,1.386,z,1.45,.153,.49,ivory,M.enamel)
 type(art,'FRESH TODAY',pink,'900',325,49)(f,x,1.407,z+.253,.983,.106)
 for(let j=0;j<5;j++){
  const y=.387+.192*j
  f.block(x,y,z,1.352,.041,.584,steel,M.steel)
  f.block(x,y-.069,z+.278,1.301,.018,.043,0xfff2d4,M.bulb)
  for(let k=0;k<2;k++){
   const a=x+.683*(k-.5),i=(k+j*2)%5
   f.block(a,y+.019,z+.295,.621,.067,.024,ivory)
   type(art,treats[i].toUpperCase(),chalk,'900',247,45)(f,a,y+.024,z+.311,.493,.055)
   for(let h=0;h<3;h++)for(let n=0;n<5;n++){
    if((n*8+h*3+j*7+k)%13===1)continue
    ring(pastry,(a-x)*1000+(n-2)*112,y*1000+46,217-141*h,i,0,1,false)
   }
  }
 }
 g.panel(x,.304,z+.351,1.321,1.056,0x6a7070)
 moveable(v.group,pastry.finish(),x,0,z)
}
function counter(v,K,X,d,H){
 const {f,art,lamp,shadow}=K,z=-d
 // Positions are shared with the counter cameras and walk targets.
 f.block(X,0,z,6.486,.981,.59,oak,M.bead)
 f.block(X,.007,z+.265,6.51,.103,.109,0x484744,M.steel)
 f.block(X,.914,z,6.558,.046,.806,0xffe5ae,M.bulb)
 f.block(X,.958,z,6.61,.066,.852,0xf8f3e4,M.marble)
 f.block(X,.578,z+.308,6.508,.073,.041,0xba6a30,M.oak)
 for(let j=0;j<28;j++)f.block(X+.228*(j-13.5),.114,z+.314,.061,.797,.059,0xc28243,M.oakZ)
 shadow(X,d,6.447,.89,.641)
 terminal(f,X-.181,1.027,z+.013)
 terminal(f,X+.999,1.027,z-.043)
 cupStack(f,X+.314,1.026,z-.224,8)
 cupStack(f,X+.451,1.026,z-.214,11,1)
 for(const k of [-1,1]){
  const a=X+(k<0?.467:2.49)
  for(const s of [-1,1])f.block(a+.437*s,2.221,z+.377,.012,H-2.221,.012,black)
  f.block(a,1.947,z+.383,1.214,.304,.072,k<0?orange:cherry,M.enamel)
  type(art,k<0?'ORDER':'PICK UP','#fff','900',269,66)(f,a,2.01,z+.426,.956,.167)
 }
 for(let i=0;i<3;i++){
  const a=X-3.029+.177*i
  f.lathe(a,z,[[.056,1.031],[.054,1.13],[.063,1.294],[0,1.301]],i===2?0xf5dec0:0x945630,8,M.enamel)
  f.lathe(a,z,[[.06,1.102],[.065,1.229]],i%2?orange:cherry,8)
 }
 f.block(X,.008,z-2.352,6.686,1.009,.694,steel,M.steel)
 f.block(X,1.008,z-2.352,6.889,.052,.772,black,M.granite)
 f.block(X,1.05,z-2.716,6.765,1.208,.127,ivory,M.tile)
 for(let i=0;i<9;i++){
  const a=X+(i-4)*.708
  f.block(a,.124,z-1.981,.694,.77,.081,0x909195,M.steel)
  f.block(a,.724,z-1.933,.191,.022,.058,steel,M.chrome)
 }
 espressoMachine(f,X-1.343,z-2.266)
 tapSystem(K,X+1.076,z-2.309)
 for(let i=0;i<6;i++)cupStack(f,X+2.093+.194*i,1.062,z-2.317,7+i%3*4,i)
 for(let i=0;i<6;i++){
  const a=X-.726+.12*i
  f.lathe(a,z-2.347,[[.049,1.065],[.051,1.293],[.048,1.333],[.016,1.365],[.014,1.427],[0,1.436]],i%3?0x673522:0xdda352,8,M.enamel)
  f.lathe(a,z-2.347,[[.053,1.11],[.053,1.242]],i%2?ivory:cherry,8)
  f.beam([a,1.436,z-2.354],[a,1.427,z-2.243],.008,steel,5)
 }
 for(let j=0;j<5;j++){
  const a=X+(j-2)*1.278
  f.block(a,2.072,z-1.557,1.293,.961,.163,black)
  f.block(a,3.019,z-1.651,.044,max(.051,H-3.013),.043,steel)
  menu(art,j)(f,a,2.104,z-1.466,1.237,.907)
  if(j%2===0)lamp(a,2.342,d+.369,.925)
 }
 donutRack(v,K,X-2.452,d-.83)
}
function plaque(art,f,x,y,z,w,h){
 const logo=art.plate('Brewed here',462,128,(c,W,H)=>{
  rect(c,0,0,W,H,'#fff4da')
  donutMark(c,23,14,W-46,H-36)
 })
 logo(f,x,y,z,w,h)
}
function latteLight(K,x,d,H,h=2.024,color=orange){
 const {f,lamp}=K
 f.lathe(x,-d,[[.056,H],[.056,H-.041],[.009,H-.051],[.006,h+.314],[.058,h+.311],[.11,h+.27],[.157,h+.113],[.173,h],[.161,h],[0,h+.069,0xffeab8,M.bulb]],color,14,M.enamel)
 lamp(x,h-.057,d,.441)
}
function cafeTables(K,x,d,n,H){
 const {B,f,shadow}=K
 for(let j=0;j<n;j++){
  const D=d+j*2.187
  pedestal(f,x,-D,.857,.782,.751,0xc68746)
  seat(f,x,-D+.641,{color:0x352924})
  seat(B.frame(x,-D-.648,-1,0),0,0,{color:0x352924})
  latteLight(K,x,D,H,2.043,j%2?ivory:orange)
  shadow(x,D,.985,1.663,.533)
  if(j!==0){
   cupStack(f,x+.217,.754,-D+.129,1,j)
   f.block(x+.218,.882,-D+.129,.02,.014,.018,black)
  }
 }
}
function sill(K,x,d,n){
 const {f,shadow}=K,z=-d
 f.block(x,1.009,z,n*.725,.057,.544,oak,M.oak)
 f.block(x,1.043,z+.263,n*.732,.026,.056,espresso,M.oak)
 for(let j=0;j<n;j++){
  const a=x+(j+.5-.5*n)*.734
  if(!j||j===n-1)f.block(a,0,z,.044,1.017,.457,black,M.steel)
  seat(f,a,z-.438,{high:true,white:true})
  shadow(a,d+.442,.49,.464)
 }
}
function bin(f,x,z){
 f.block(x,.021,z,.696,1.084,.519,0x755438,M.oakZ)
 f.block(x,.973,z,.734,.079,.54,gray,M.marble)
 f.block(x,.705,z+.26,.43,.211,.043,0x363434,M.steel)
 f.panel(x,.747,z+.289,.367,.144,black)
 f.block(x,1.081,z-.187,.746,.223,.157,steel,M.steel)
 f.block(x,1.105,z+.061,.261,.039,.114,ivory)
}
function mural(K,f,x,z,w){
 const art=K.art
 f.block(x,1.161,z,w+.08,1.432,.085,espresso,M.oak)
 const picture=art.plate('Runs on the river',772,303,(c,W,H)=>{
  rect(c,0,0,W,H,citrus)
  for(let i=0;i<18;i++){
   const y=124-sin(i*1.153)*46
   rect(c,43*i-4,y,46,135,'#ffca61')
   for(let j=0;j<5;j++)rect(c,43*i+1+j*8,y+6,2,73,citrus)
  }
  c.strokeStyle=chalk;c.lineWidth=9
  c.beginPath()
  c.moveTo(0,239);c.lineTo(772,228);c.stroke()
  for(let i=0;i<7;i++){
   c.beginPath();c.arc(125*i,298,58,3.1416,6.283);c.stroke()
  }
  for(const x of [176,243,536,603]){
   rect(c,x,139,36,98,chalk)
   rect(c,x-5,109,46,34,chalk)
   for(let k=0;k<4;k++)rect(c,x-4+13*k,94,7,19,chalk)
   rect(c,x+13,163,11,38,'#ffd598')
  }
  ink(c,'BOSTON',388,169,127,355,'#fff8df','900 127px Race,Impact,Arial')
  rect(c,0,0,W,12,pink)
 })
 picture(f,x,1.199,z+.051,w,1.327)
}
function commonFloor(K,l,r,t,b,h,corner=false){
 const {f,art,lamp}=K,w=r-l,x=(l+r)/2,z=-(t+b)/2
 f.block(x,-.122,z,w,.122,b-t,0xaa9175,M.tile)
 f.block(x,h,z,w,.121,b-t,ivory)
 for(let a=l+.41;a<r;a+=.619)f.block(a,h-.019,z,.018,.033,b-t,gray)
 for(let d=t+.344;d<b;d+=1.229)f.block(x,h-.021,-d,w,.028,.021,0xd8d6d2)
 for(const a of [l,r]){
  if(corner&&a===l){
   f.block(a,0,-4.481,.182,.682,8.832,ivory,M.bead)
   f.block(a,3.081,-4.481,.182,h-3.081,8.832,ivory,M.bead)
   f.block(a,.008,-(b+8.77)*.5,.169,h,b-8.77,ivory,M.bead)
   continue
  }
  f.block(a,.008,z,.149,h,b-t,0xf7eddf,M.bead)
  f.block(a,.003,z,.217,.142,b-t,0x55463a,M.oakZ)
  f.block(a,.964,z,.17,.083,b-t,oak,M.oakZ)
 }
 f.block(x,0,-b,w,h,.213,0xdab187,M.oakZ)
 for(let d=t+1.134;d<b;d+=2.317){
  for(let a=l+1.218;a<r;a+=2.515){
   canLight(f,a,h-.025,-d,.083)
   lamp(a,h-.126,d,.817)
  }
 }
}
function massAveCorner(K){
 const {f,art,B}=K,H=3.574
 commonFloor(K,-4.648,4.759,.11,12.457,H,true)
 const left=B.frame(0,0,0,-1),right=B.frame(0,0,0,1),inward=B.frame(0,0,-1)
 for(const [z,w] of [[-8.635,.358],[-8.753,.228]])f.block(-4.624,0,z,w,H,.154,ivory,M.bead)
 f.block(-4.578,.017,-4.402,.34,.851,8.749,0xf9e1b7,M.bead)
 inward.block(0,3.063,.141,9.721,.551,.191,ivory,M.bead)
 for(const a of [-3.01,3.044])inward.block(a,0,.21,3.37,.864,.209,oak,M.oak)
 redExit(inward,art,0,2.646,1.249)
 f.block(0,.002,-2.061,2.104,.017,1.458,black,M.felt)
 f.block(0,.002,-1.294,2.089,.022,.027,orange)
 sill(K,-2.944,.711,4)
 sill(K,2.911,.706,4)
 for(const a of [-3.693,3.667])cafeTables(K,a,2.475,3,H)
 const city=art.plate('Night at Central',714,257,(c,w,h)=>{
  const sun='#fde294',inkBlue='#19173a',color='#ed3c67'
  const sky=c.createLinearGradient(0,0,0,h)
  for(const [k,v] of [[0,'#573672'],[.37,'#bd4364'],[.56,'#ff9043'],[1,'#342248']])sky.addColorStop(k,v)
  rect(c,0,0,w,h,sky)
  function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
  disc(565,109,69,sun)
  const noise=k=>sin(k*72.121)*.5+.5
  for(let j=0;j<31;j++){
   const x=24*j,y=138-82*noise(j*5.62)**2,w=21+noise(j+2)*10
   rect(c,x,y,w,190-y,'#52284e')
   for(let i=0;i<4;i++)for(let k=y+6;k<179;k+=8)if(noise(x+k+i*9)>.39)rect(c,x+4+i*5,k,2.89,4,noise(y+i)>.5?'#dc7075':sun)
  }
  rect(c,0,175,w,86,inkBlue)
  rect(c,0,181,w,9,color)
  rect(c,0,191,w,58,'#bb4764')
  for(let i=0;i<238;i++)rect(c,noise(i*53)*w,192+noise(i)*53,noise(i+12)*82,2.4,i%3===0?inkBlue:i%3===1?'#e87279':sun)
  for(let j=0;j<4;j++){
   const a=26+167*j
   rect(c,a,138,164,33,'#eee7dd',7)
   rect(c,a,156,164,11,'#c83345')
   for(let i=0;i<10;i++)rect(c,a+6+i*15.54,143,11,i===1||i===8?23:10,inkBlue,2)
   for(let i=0;i<2;i++)disc(a+23+118*i,171,7,inkBlue)
  }
  rect(c,22,13,394,66,inkBlue)
  ink(c,'CENTRAL SQUARE',219,46,46,362,'#fff8dd','900')
  rect(c,22,82,394,7,'#e03e55')
  disc(659,45,33,'#fff8e4');ink(c,'T',659,47,49,41,inkBlue,'900')
 })
 right.block(-4.559,1.291,-4.626,5.131,1.813,.079,espresso)
 city(right,-4.559,1.351,-4.577,5.021,1.686)
 mobileRack(K,right,-8.34,-4.483,1.139)
 bin(f,-4.203,-8.169)
 fireBottle(B,left,8.275,-4.059)
 flatDoor(left,11.047,-4.537,1.084,espresso)
 return H
}
function backBay(K){
 const {B,f,art}=K,H=3.326
 commonFloor(K,-3.477,3.517,.163,11.761,H)
 const inward=B.frame(0,0,-1,0),left=B.frame(0,0,0,-1),right=B.frame(0,0,0,1)
 inward.block(.038,2.523,.158,7.017,H-2.492,.17,ivory,M.bead)
 f.block(-2.589,.001,-1.829,.117,H,3.431,espresso,M.oakZ)
 f.block(-3.023,.001,-3.438,1.024,H,.124,ivory,M.bead)
 inward.block(-1.698,0,.277,3.652,.986,.27,0xb68356,M.bead)
 redExit(inward,art,1.023,2.661,.237)
 f.block(-1.043,.001,-.721,2.663,.017,1.274,black,M.felt)
 sill(K,1.694,.523,4)
 cafeTables(K,2.632,3.182,2,H)
 mural(K,right,-4.08,-3.378,3.466)
 bin(f,-2.427,-3.628)
 flatDoor(left,4.362,-3.372,.905,espresso)
 mobileRack(K,left,5.691,-3.369,1.891)
 fireBottle(B,left,1.647,-2.472)
 return H
}
function dorchester(K){
 const {B,f,art}=K,H=3.343
 commonFloor(K,-9.909,9.954,.176,6.318,H)
 const left=B.frame(0,0,0,-1),right=B.frame(0,0,0,1),inward=B.frame(0,0,-1)
 redExit(inward,art,6.441,2.536,.23)
 f.block(-6.335,.002,-.776,2.196,.021,1.666,black,M.felt)
 for(const k of [-1,1])f.block(k*9.867,.089,-3.182,.172,2.692,6.092,0xb78a5c,M.oakZ)
 sill(K,-3.044,.496,4)
 mural(K,right,-3.061,-9.74,3.107)
 plaque(art,left,2.834,1.573,-9.742,3.662,.996)
 cafeTables(K,8.586,1.893,2,H)
 cafeTables(K,-8.726,1.864,2,H)
 for(const x of [-4.886,-2.797]){
  f.block(x,0,-5.684,1.842,.396,.861,espresso)
  f.block(x,.361,-5.52,1.781,.119,.553,0xa45939,M.leather)
  f.block(x,.438,-5.803,1.782,.744,.196,espresso,M.leather)
  pedestal(f,x,-4.62,1.654,.734,.742,oak)
  for(const k of [-1,1])seat(f,x+k*.48,-3.98)
  K.shadow(x,4.694,1.864,2.342)
  latteLight(K,x,4.619,H,2.205)
 }
 flatDoor(f,-6.436,-6.095,1.257,0x895a3b)
 mobileRack(K,f,-.587,-4.818,1.119)
 bin(f,6.474,-5.548)
 return H
}
function mobileRack(K,f,x,z,w=1.715){
 f.block(x,.043,z,w,1.516,.318,espresso,M.oak)
 for(let j=0;j<4;j++){
  const y=.337+j*.319
  f.block(x,y,z+.254,w,.061,.481,oak,M.oak)
  for(let k=-1;k<=1;k++){
   if((k+4*j)%3===0||j===3)continue
   const a=x+.261*w*k
   f.block(a,y+.062,z+.321,.173,.238,.114,0xffeedc)
   f.block(a,y+.264,z+.323,.177,.037,.137,ivory)
   f.panel(a,y+.127,z+.382,.117,.083,k?orange:cherry)
  }
 }
 f.block(x,1.498,z+.22,w+.011,.284,.137,cherry)
 type(K.art,'MOBILE PICK UP','#fff','900',270,59)(f,x,1.549,z+.294,w*.814,.172)
}
function mall(v){
 const K=fitout(v.group,[-5.421,5.421,.002,14.549,10.855],{grid:.709,probe:[2.44,3.33,-5.706],windows:[1,.094,0,.171],exposure:1.353})
 const {B,f,g,art,shadow,lamp}=K
 const steel=0xc4c3c2,gray=0x666767
 f.block(0,-.114,-5.818,10.696,.114,11.799,0xd8cca9,M.marble)
 f.block(0,0,-9.946,10.889,4.26,.324,0xa79382,M.marble)
 f.block(0,10.841,-6.35,10.897,.231,12.784,0xe7dfd7)
 // Paired escalators flank a wide fixed central run.
 const n=26,tread=(top-base)/n,h=rise/n
 const textures=[]
 for(let i=0;i<n;i++){
  const z=-base-(i+.5)*tread
  f.block(0,-.07,z,2.917,h*(i+1)+.069,tread+.001,0xc6b49c,M.granite)
  f.block(0,h*(i+1)-.008,z+tread/2-.029,2.846,.012,.047,0x645e55,M.griddle)
 }
 f.block(0,rise-.137,-10.237,10.763,.136,1.199,0xcab799,M.granite)
 for(const a of [-1,1]){
  const X=a*2.628
  shadow(a*3.144,5.183,2.428,7.274,.746)
  for(const k of [1.477,1.904,3.354]){
   const x=k*a
   const pts=[[x,.851,-base+.252],[x,.971,-base],[x,rise+.928,-top],[x,rise+.878,-top-.34]]
   const low=[x,-.057,-base],high=[x,rise-.062,-top-.044]
   const strip=(a,b,h,c)=>B.poly([a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]]],c,M.chrome)
   strip(low,high,.14,steel)
   K.G.poly([low,high,pts[2],pts[1]],0x6c8585)
   for(let j=0;j<3;j++)f.beam(pts[j],pts[j+1],.048,k===1.477?steel:0x312e2d,8)
   for(let j=0;j<=6;j++)f.block(x,j*rise/6,-base-j*(top-base)/6,.039,.924,.049,steel,M.chrome)
  }
  // Receding moving escalator treads. Its rails are not a walk shortcut.
  const riser=new T.InstancedMesh(new T.BoxGeometry(1.382,h+.071,tread),new T.MeshStandardMaterial({color:gray,emissive:0x393937}),n+2)
  riser.name='Pedestrian escalator'
  riser.frustumCulled=false
  const marker=new T.InstancedMesh(new T.BoxGeometry(1.359,.006,.028),new T.MeshBasicMaterial({color:0xbfa84b}),n+2)
  marker.frustumCulled=false
  const mat=new T.Matrix4()
  v.group.add(riser,marker)
  textures.push(t=>{
   const u=(t*1.539+2)%1
   for(let j=0;j<n+2;j++){
    const q=j-1+(a>0?u:1-u),d=base+q*tread,y=level(d+tread*.45)
    riser.setMatrixAt(j,mat.makeTranslation(X,y-(h+.071)*.5,-d))
    marker.setMatrixAt(j,mat.makeTranslation(X,y+.004,-d+tread*.45))
   }
   riser.instanceMatrix.needsUpdate=true;marker.instanceMatrix.needsUpdate=true
  })
  f.block(a*3.732,0,-6.212,.653,rise+.473,7.144,0xc9b295,M.marble)
  f.block(X,.003,-1.379,1.768,.044,.743,steel,M.griddle)
  f.block(a*4.537,.004,-9.784,1.781,5.098,.342,0x5e5347,M.tile)
  f.block(a*4.619,5.098,-9.841,1.968,5.784,.196,0x7a6655,M.bead)
  f.block(a*4.871,.016,-5.967,.847,4.937,6.724,0xbcb1a3,M.marble)
  f.lathe(a*3.779,-1.797,[[.35,0],[.288,.351],[.314,.688],[0,.698]],0xd4d0c2,16,M.granite)
  for(let i=0;i<19;i++){
   const angle=i*2.409
   const x=a*3.779,z=-1.797,Y=.721+cos(i*5.251)*.29
   B.poly([[x-.088,.672,z],[x+.082,.688,z],[x+cos(angle)*.7,1.169+Y,z+sin(angle)*.639]],i%3?0x536432:0x3e5526)
  }
  for(const z of [-2.62,-6.877,-9.262]){
   f.block(a*3.379,10.293,z,.047,.627,.091,gray)
   f.block(a*3.379,10.192,z,3.231,.115,.29,ivory)
   f.block(a*3.379,10.17,z,3.103,.06,.261,ivory,M.bulb)
  }
  for(const d of [1.344,5.241,9.067]){
   lamp(a*1.924,level(d)+3.492,d,2.928)
   lamp(a*4.297,level(d)+4.517,d,2.486)
  }
 }
 f.block(0,7.846,-10.891,10.849,3.138,.215,0xa47850,M.bead)
 f.block(0,7.831,-10.782,10.791,.076,.152,0xfbc96f,M.bulb)
 const board=art.plate('Mall directory',652,128,(c,w,h)=>{
  rect(c,0,0,w,h,'#292c2c')
  ink(c,'PRUDENTIAL  CENTER',325,38,39,612,'#ebe6d4','bold 47px Georgia')
  ink(c,'↑    SHOPS      •      DINING      •      ARCADE',326,94,23,584,'#ffd995','bold')
 })
 f.block(0,6.974,-7.219,4.297,.833,.104,black)
 board(f,0,6.99,-7.163,4.241,.8)
 for(const a of [-1,1])f.block(a*1.998,7.742,-7.228,.019,3.172,.018,steel)
 plaque(art,f,0,8.546,-10.735,5.476,1.451)
 const facing=B.frame(0,0,-1,0)
 redExit(facing,art,0,2.709,.138)
 K.finishUp('Boylston arcade · steps, escalators and mezzanine')
 return {...K,step(t){for(const motion of textures)motion(t)}}
}
function mezzanine(K){
 const {B,f,art}=K
 const H=3.676
 commonFloor(K,-5.278,5.278,10.774,23.705,H)
 const r=B.frame(0,0,0,1),l=B.frame(0,0,0,-1)
 for(const a of [-1,1]){
  f.block(a*4.038,.002,-10.877,2.591,H,.312,0xa4815d,M.oakZ)
  f.block(a*4.038,.089,-10.611,2.682,H-.257,.316,0x917651,M.bead)
  f.block(a*4.038,3.091,-10.442,2.479,.056,.081,0xffdb83,M.bulb)
 }
 cafeTables(K,3.787,13.226,3,H)
 mural(K,r,-14.793,-5.123,3.86)
 mobileRack(K,l,16.502,-3.09)
 f.block(-4.018,0,-14.513,1.867,H,7.38,espresso,M.oak)
 f.block(-3.123,0,-13.046,.287,H,4.363,0xd2a068,M.oakZ)
 plaque(art,l,13.136,-2.947,3.34,.893)
 f.block(-3.044,0,-14.987,.294,.112,8.187,black)
 bin(f,-3.623,-18.317)
 flatDoor(r,-19.72,-5.109,1.187,0xc59e63)
 return H
}
export function coffeeHouse(v){
 const pru=v.plan.id==='pru',dot=v.plan.id==='dot',corner=v.plan.id==='central'
 const arcade=pru?mall(v):null
 const h=pru?rise:0
 const shell=new T.Group()
 shell.position.y=h;v.group.add(shell)
 const upper=Object.create(v)
 Object.assign(upper,{group:shell,plan:{...v.plan,y:v.plan.y+h}})
 const K=fitout(shell,corner?[-4.7,4.77,.09,12.483,3.574]:pru?[-5.342,5.352,10.735,23.732,3.692]:dot?[-9.935,9.935,.128,6.347,3.358]:[-3.5,3.5,.034,11.843,3.37],
  {sheet:2048,grid:pru?.717:.56,probe:pru?[1.012,1.552,-17.628]:dot?[.766,1.575,-2.326]:[.319,1.41,-6.413],exposure:1.017,windows:[pru?.232:.891,0,.138,corner?.614:0],warm:0xffeddd})
 const H=corner?massAveCorner(K):pru?mezzanine(K):dot?dorchester(K):backBay(K)
 const x=corner?-.039:dot?2.84:0,d=corner?9.463:pru?20.56:dot?3.644:8.778
 counter(upper,K,x,d,H)
 const table=corner?[3.667,.756,2.475]:pru?[3.794,.756,13.226]:dot?[8.589,.756,1.893]:[2.626,.756,3.182]
 const [A,,D]=table
 const team=[
  patron(upper,671,x+.586,d+.944,PI,{standing:true,skin:0xe5986f,hair:0x4c2716,style:'tee',coat:0x533026,pants:0x323542,uniform:'DUNKIN',cap:0xf17117,bun:true,name:'Steph'}),
  patron(upper,771,x-1.251,d+1.456,-.518,{standing:true,build:1.064,skin:0x915431,hair:0x2b1811,style:'tee',coat:0x392729,uniform:'DUNKIN',cap:0x2f1912}),
  patron(upper,136,A,D+1.546,0,{skin:0xb37f58,coat:0x6d9eb5,style:'denim',long:true,hair:0x311f14,fringe:true}),
  patron(upper,516,A,D+2.811,PI,{style:'tee',coat:0x695776,skin:0xe59471,hair:0x281c1d,beard:7,cap:0x142838})
 ]
 if(dot)team.push(patron(v,283,-4.694,5.514,PI,{coat:0x243846,style:'hood',cap:0x89332e,skin:0xbd7554,hair:0xaa8a6d}))
 K.finishUp(v.plan.address+' · coffee, bakery and pickup')
 return {
  enter(){v.say('counter_welcome')},
  step(dt,t,dist){
   arcade?.step(t)
   if(!v.current&&dist>25)return
   const who=v.g.dialogue?.active||''
   for(const [i,p]of team.entries())p.step(dt,t,!i&&v.current,!i?who.startsWith('counter_'):i>1&&sin(t*2.1+i*2.98)>.536)
  },
  capture(renderer){arcade?.capture(renderer);K.capture(renderer)},
  dispose(){K.dispose();arcade?.dispose()},
  action(id){
   if(id==='look')return actionBar(v,[['Order coffee',()=>v.walk('order')],['Continue',v.done]],{pose:focus(v,[-.117,rise+1.59,11.282],[1.678,2.253,.078],66)})
   if(id==='run')return pickupSix(upper,[x+2.48,1.027,d-.043])
   if(id==='order'||id==='shift')return coffeeOrder(upper,[x+(id==='shift'?-1.017:.589),1.027,d-.04],table,id==='shift')
   if(id==='seat')return actionBar(v,[['Order',()=>v.walk('order')],['Stand up',v.done]],{pose:focus(upper,[A,1.216,D+.583],[A-2.716,1.196,D-1.191],66)})
  }
 }
}
