import {rect} from '../../panels.js'
import {label,gold,mint,gray,white} from '../status.js'

const {ceil}=Math
const places=['OLD NORTH','NAVY YARD','BUNKER HILL']
export const meaning=n=>n===1?'Land':'Sea'
const between=(c,v,x,y,size,t,w)=>label(c,v,x,y,size,t,w,'center')

function emblem(c,i,color){
 function path(d){
  c.beginPath()
  for(let j=0;j<d.length;j+=2)c.lineTo(d[j],d[j+1])
  c.closePath();c.fillStyle=color;c.fill()
 }
 const bar=(x,y,w,h)=>rect(c,x,y,w,h,color)
 if(i===0){
  path([-8,25,0,3,8,25]);bar(-11,25,22,3);bar(-9,29,18,15)
  bar(-14,45,28,4);bar(-12,50,24,10)
  bar(-1,0,2,7);path([0,0,9,1,0,4])
  rect(c,-4,32,8,12,'#142135',4)
 }else if(i===1){
  for(const [x,y] of [[-16,22],[0,7],[15,17]]){
   bar(x-1,y,2,46-y);bar(x-9,y+9,18,2);bar(x-11,y+17,22,3)
   path([x,y,x+9,y+2,x,y+5])
  }
  path([-27,44,26,44,18,56,-16,56]);bar(-27,58,53,2)
 }else{
  path([-7,55,-4,9,0,2,4,9,7,55]);bar(-12,56,24,4)
  rect(c,-1,13,2,4,'#142135')
 }
}
export function logbook(c,s,remaining){
 const minute=60-ceil(remaining/60),hour=minute===60?'12':'11'
 const wall=hour+':'+String(minute%60).padStart(2,'0')+(hour==='12'?' AM':' PM')
 rect(c,0,0,600,214,'#111d2ef5',24)
 label(c,'SIGNAL LOG',24,30,26,gold)
 label(c,wall,571,30,23,white,142,'right')
 for(let i=0;i<3;i++){
  const x=18+190*i,n=s.log[i],active=s.checkpoint===i
  const tint=n?mint:active?gold:gray
  rect(c,x,56,182,102,n?'#173d41':active?'#394352':'#202e42',13)
  c.save();c.translate(x+36,77);emblem(c,i,tint);c.restore()
  between(c,places[i],x+116,87,20,tint,115)
  between(c,n?n+'  '+meaning(n):active?'NEXT':'–',x+116,122,n?28:23,n?mint:white,102)
 }
 let help='Stop at each lookout before midnight'
 if(s.checkpoint===1)help='In 1775, two lights warned Charlestown'
 if(s.checkpoint===2)help='One more signal on Breed’s Hill'
 if(s.ready)help='Press E to raise the spyglass'
 if(s.done)help=s.done==='win'?'All three signals decoded':'Time ran out'
 between(c,help,300,185,24,white,550)
}
