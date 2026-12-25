import * as T from 'three'
import {ink,rect} from '../../panels.js'
import {staticTexture} from '../../staticBuffers.js'
import {disc,line,roundel,dotMatrix} from '../cars/decals.js'
import {lcd,number,label} from '../cars/layout.js'

// One sheet per fleet, also used by the printed maps and cards inside.
// Running numbers are in married pairs. The second consist has its own six.
const blueIDs=['0702','0703','0728','0729','0750','0751','0790','0791','0712','0713','0756','0757']
// The last 1400 pair is reversed, keeping an even-numbered cab at
// both ends. Odd-numbered cars carry a second passenger vestibule.
const orangeIDs=['1488','1489','1410','1411','1457','1456','1402','1403','1516','1517','1443','1442']
export function hasDesk(L,id){return L.blue||Number(id)%2===0}
const paper='#fffef6',black='#101417',red='#c32a34',blue='#125ca2',green='#00854a'
const changes={State:blue,'Downtown Crossing':'#d9223c',Haymarket:green,'North Station':green,
 'Back Bay':'#763780',Ruggles:'#763780','Govt Center':green,'State Street':'#f47d22','Forest Hills':'#763780'}
const orangeMap=['Oak Grove','Malden Center','Wellington','Assembly','Sullivan Sq','Community College',
 'North Station','Haymarket','State','Downtown Crossing','Chinatown','Tufts Medical','Back Bay',
 'Mass Ave','Ruggles','Roxbury Crossing','Jackson Sq','Stony Brook','Green St','Forest Hills']
const blueMap=['Bowdoin','Govt Center','State Street','Aquarium','Maverick','Airport',
 'Wood Island','Orient Heights','Suffolk Downs','Beachmont','Revere Beach','Wonderland']

function routeMap(c,L){
 const {color,blue}=L
 const names=blue?blueMap:orangeMap
 rect(c,0,0,1014,182,paper)
 rect(c,0,0,1014,42,blue?'#145594':'#ef7c1d')
 roundel(c,26,21,17)
 ink(c,blue?'Blue Line':'Orange Line',56,22,30,270,paper,'900','left')
 ink(c,names[0]+'   /   '+names.at(-1),990,23,24,470,paper,'bold','right')
 rect(c,24,154,859,9,color)
 for(const [i,name] of names.entries()){
  const x=24+i*859/(names.length-1)
  disc(c,x,158.5,9,color);disc(c,x,158.5,5.7,changes[name]??paper)
  c.save();c.translate(x+1,138);c.rotate(-.746)
  ink(c,name,0,0,18,117,black,'bold','left');c.restore()
 }
}

// Original illustrated car cards, drawn at load rather than loaded from a CDN.
function carCards(c,L){
 const navy='#10233d',lime='#f7df61',sun='#ff8551',water='#3898be'
 rect(c,0,0,395,212,navy)
 for(let j=0;j<4;j++)rect(c,0,129+j*22,395,22,['#1c3e67','#25547a','#38769a','#4092b5'][j])
 disc(c,306,89,61,sun)
 for(let i=0;i<15;i++){
  const h=(i*1743+54)%44+3
  rect(c,135+i*19,143-h,24,h,navy)
 }
 rect(c,277,66,26,77,navy)
 for(const x of [280,300])line(c,[[x,66],[x,47]],2,navy)
 line(c,[[61,117],[61,166],[111,183]],7,paper)
 for(const y of [179,182,185,188])rect(c,14+y-180,y,96-(y-179)*2,4,paper)
 c.beginPath();c.moveTo(63,105);c.lineTo(105,170);c.lineTo(63,164);c.fillStyle=lime;c.fill()
 ink(c,'SAIL THE',15,31,34,215,paper,'900','left')
 ink(c,'CHARLES.',15,73,42,228,lime,'900','left')
 ink(c,'COMMUNITY BOATING',380,192,16,210,paper,'bold','right')
 c.save();c.translate(403,0)
 rect(c,0,0,395,212,'#fbede1')
 rect(c,11,11,373,190,'#ec5539')
 rect(c,16,16,363,180,'#faebdf')
 disc(c,309,108,61,'#ee5037')
 const bun='#fcaa48'
 for(let i=0;i<8;i++)rect(c,264+i,130+i*2,90-2*i,4,bun)
 for(const [y,h,col] of [[119,12,'#643023'],[114,7,lime],[105,11,'#643023'],[99,6,'#72b949']])rect(c,261,y,96,h,col,5)
 c.beginPath();c.arc(309,99,46,Math.PI,Math.PI*2);c.fillStyle=bun;c.fill()
 for(let i=0;i<14;i++)disc(c,279+(i*13%63),72+i*7%21,1.7,paper)
 ink(c,'TASTY',30,68,57,208,'#dc4028','900','left')
 ink(c,'BURGER',30,118,52,207,'#dc4028','900','left')
 ink(c,L.blue?'  CENTRAL SQUARE   •   BOSTON  ':'  BACK BAY    •    NORTH STATION  ',30,167,17,333,navy,'900','left')
 c.restore()
 c.save();c.translate(807,0)
 rect(c,0,0,206,212,paper);rect(c,0,0,206,56,red)
 ink(c,'EMERGENCY',103,28,27,194,paper,'900')
 ink(c,'INTERCOM',103,84,29,176,black,'900')
 ink(c,'Push to speak',103,128,21,176,black)
 line(c,[[103,153],[103,191]],8,red)
 line(c,[[82,172],[103,195],[124,172]],8,red)
 c.restore()
}
export function graphics(L){
 const ids=L.blue?blueIDs:orangeIDs
 const canvas=document.createElement('canvas'),size=1024
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d')
 for(const [i,name] of L.destinations.entries())
  dotMatrix(c,name,0,i*128,764,117,L.blue?'#ffb028':'#fffce8','#101314',6)
 for(const [i,id] of ids.entries())ink(c,id,899,33+i*64,61,222,black,'900')
 roundel(c,82,338,76)
 c.save();c.translate(174,277)
 rect(c,0,0,128,128,'#1e589a',8)
 disc(c,45,17,10,paper)
 c.beginPath();c.arc(51,76,32,.44,4.125);c.lineWidth=9;c.strokeStyle=paper;c.stroke()
 line(c,[[45,29],[51,65],[87,65],[101,96],[115,90]],9,paper)
 rect(c,48,42,27,8,paper)
 c.restore()
 for(let i=0;i<13;i++)rect(c,319,284+8*i,201,8,i%2?paper:'#c42335')
 rect(c,319,284,79,56,'#163963')
 for(let i=0;i<9;i++)for(let k=0;k<6-(i%2);k++)disc(c,325+k*13+i%2*6,288+i*6,1.69,paper)
 rect(c,539,268,217,138,'#1d2125')
 ink(c,'EMERGENCY',648,302,29,193,paper)
 ink(c,'EXIT',648,364,67,195,paper,'900')
 rect(c,3,426,751,73,paper)
 rect(c,9,432,70,61,red)
 ink(c,'!',44,464,56,57,paper,'900')
 ink(c,'DO NOT LEAN ON DOOR',417,466,52,646,black,'900')
 rect(c,3,508,751,68,red)
 ink(c,'DO NOT HOLD DOORS',379,546,55,711,paper,'900')
 c.save();c.translate(4,588);carCards(c,L);c.restore()
 c.save();c.translate(4,832);routeMap(c,L);c.restore()
 function stamp(x,y,w,h,kind=label){
  const u=(x+.5)/size,v=1-(y+h-.5)/size,U=(x+w-.5)/size,V=1-(y+.5)/size
  const uv=[u,v,U,v,U,V,u,V]
  return (B,f,a,b,d,width,height=width*h/w)=>{
   const left=a-width*.5,right=a+width*.5
   B.poly([f.p(left,b,d),f.p(right,b,d),f.p(right,b+height,d),f.p(left,b+height,d)],0xffffff,kind,uv)
  }
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return {tex:staticTexture(tex),ids,
  route:stamp(2,2,760,113,lcd),id:stamp(784,0,234,63,number),
  logo:stamp(4,260,156,156),access:stamp(174,277,128,128),flag:stamp(319,284,201,104),
  exit:stamp(539,268,217,138),warning:stamp(3,426,751,73),hold:stamp(3,508,751,68),
  sail:stamp(4,588,395,212),burger:stamp(407,588,395,212),help:stamp(811,588,206,212),
  map:stamp(4,832,1014,182)}
}
