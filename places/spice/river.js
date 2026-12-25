import {dice} from '../../architectural.js'
import {rect} from '../../panels.js'
import {line,oval} from './paint.js'
const {sin,cos,PI}=Math

// An original continuous riverside panorama on two panels. The paths of
// both banks, ink wash and ripples line up at the join, behind a mullion.
function riverside(c,w,h,start){
 const r=dice(546)
 const dark='#513c2b',red='#973824',rice='#ebd9ad',ink='#352d25'
 const wash=(y,b,...stops)=>{
  const g=c.createLinearGradient(0,y,0,b)
  for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i])
  return g
 }
 const pick=ar=>ar[(r()*ar.length)|0]
 const poly=(col,pts,edge=dark,weight=1)=>{
  c.beginPath()
  for(const [x,y]of pts)c.lineTo(x,y)
  c.closePath()
  c.fillStyle=col;c.fill()
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}
 }
 c.save();c.scale(w/2000,h/468);c.translate(-start*2000,0)
 rect(c,0,0,4000,468,wash(0,450,'#bba175','#ddc695','#ecdcb7','#dfcc9e','#f5d697'))
 const bluff=x=>173+31*sin(.007*x)+27*cos(x*.013)+8*sin(.024*x)
 const shore=x=>331+24*sin(x*.0057-2)+45*sin(x*.003+1.23)+17*cos(x*.019)
 const woods=['#8e8148','#535831','#394836','#496557','#5d6348','#6b7046','#475545']
 function tree(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  const v=r()*22-11,col=pick(woods)
  line(c,ink,3,0,0,v,-36,v+3,-63);line(c,'#d7b170',1,0,-1,v+1,-27)
  for(let k=0;k<8;k++){
   const a=(r()+.08)*23*(k%2?1:-1)+v,b=-36-r()*43
   line(c,dark,1.09,v*.5,-23,v,-42,a,b)
   for(let i=0;i<7;i++){
    const X=a+r()*15-7,Y=b+r()*19-8
    oval(c,X,Y,4+3*r(),7+8*r(),col+(i%2?'98':'c7'),r()-.5)
    for(let j=0;j<3;j++)line(c,'#36281f8c',1,X-3+4*r(),Y-9*r(),X-4+6*r(),Y+4*r())
    oval(c,X-3,Y-5,1,2,i%2?'#c8a8628f':'#bba5628a',-1.24)
   }
  }
  c.restore()
 }
 function person(x,y,s){
  const coat=pick(['#845436','#9d3923','#354e55','#324454','#684430','#795833','#43655b','#795537'])
  const step=2+r()*3
  line(c,dark,1.57*s,x-s*step,y,x,y-6*s,x+s*step,y)
  poly(coat,[[x-3*s,y-3*s],[x-2*s,y-13*s],[x+2*s,y-14*s],[x+5*s,y-4*s]],ink,.58*s)
  line(c,ink,.8*s,x+2*s,y-11*s,x-3*s,y-7*s,x-6*s,y-9*s)
  oval(c,x+.24*s,y-16*s,2.25*s,2.96*s,'#c18f59')
  oval(c,x+.68*s,y-18*s,2.91*s,1.84*s,ink,.2)
  oval(c,x-s,y-19*s,1.18*s,1.01*s,dark)
 }
 function roof(x,y,w,s,k){
  const tile=pick(['#59676a','#715549','#6c6457','#4f5550','#3c5557']),a=w*.5,t=s*16
  const profile=[[x-a-5,y-3],[x-a+10,y-t],[x+a-10,y-t],[x+a+8,y-6],[x+a,y+3],[x-a+8,y+4]]
  poly(tile,profile,ink,1.01)
  for(let j=-a+2;j<a-2;j+=4)line(c,'#241e19bc',.97,x+j,y+2,x+.75*j,y-t)
  line(c,rice,1,x-a+9,y-t+1,x+a-9,y-t)
  line(c,dark,2,x-a+6,y-t-4,x-a+11,y-t,x+a-11,y-t,x+a-6,y-t-4)
  line(c,'#dac58b',1,x-a+2,y,x+a-2,y-1)
  for(let j=0;j<k;j++)line(c,ink,.86,x-a+j*w/k,y+3,x-a+j*w/k,y+6)
 }
 function house(x,y,s){
  const levels=r()<.32?2:1
  const a=24+22*r()
  c.save();c.translate(x,y);c.scale(s,s)
  const h=levels*28
  rect(c,-a,-h,2*a,h,'#decc9f')
  poly('#b89967',[[a,0],[a+13,-8],[a+13,-h-3],[a,-h]])
  for(let k=0;k<levels;k++){
   const y=-k*28
   for(let j=-a;j<a-3;j+=13){
    rect(c,j,y-29,2,29,dark)
    rect(c,j+3,y-22,8,15,pick(['#654433','#4f4635','#7c7254','#b6905d']))
    for(let i=0;i<4;i++)rect(c,j+3+2*i,y-21,.89,13,'#362217')
    rect(c,j+2,y-16,9,.9,'#b09568')
   }
   roof(1,y-27,2*a+12,1,21)
   if(k)for(let j=0;j<=a*2;j+=7)rect(c,j-a,y-9,1,8,dark)
   if(k)rect(c,-a,y-9,a*2,1,dark)
  }
  line(c,ink,1,-a,0,a,0,a+13,-8)
  if(r()>.5){
   line(c,dark,1,-a+4,-13,-a+4,-59)
   poly(red,[[-a+4,-57],[-a-15,-56],[-a-9,-51],[-a-23,-45],[-a+4,-49]])
  }
  c.restore()
 }
 function boat(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  for(let i=0;i<23;i++){
   const a=100*r()-65,b=i*.76+1
   line(c,'#74624873',.7,a,b,a+24*r()+1,b)
  }
  poly('#aa793e',[[-54,-12],[-46,0],[-16,3],[36,1],[48,-5],[54,-15],[32,-9],[-18,-8]])
  line(c,'#49341e',1.64,-52,-9,-1,-4,48,-10)
  for(let i=0;i<11;i++)line(c,'#5a361e',1,-43+i*8,-6,-39+i*8,1)
  line(c,ink,1.4,-11,-8,-3,-86)
  line(c,dark,.75,-41,-8,-3,-84,41,-8)
  poly('#bda076',[[-3,-81],[19,-72],[27,-35],[-14,-32],[-16,-58]])
  for(let i=0;i<6;i++)line(c,'#785842',.83,-12,-38-6*i,25-i,-42-5*i)
  rect(c,-29,-24,41,16,rice)
  for(let j=0;j<5;j++)rect(c,-26+j*8,-23,5,12,'#334b50')
  roof(-7,-23,45,.487,12)
  person(31,-10,1.12);person(-38,-11,.9)
  line(c,ink,1.4,23,-21,71,6)
  poly(red,[[-2,-85],[-28,-89],[-21,-84],[-35,-80],[-4,-79]])
  c.restore()
 }
 function bridge(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.transform(.87,-.65,.22,1,0,0)
  const q=t=>-56*cos(t*PI/2)
  for(let j=-18;j<18;j++){
   const u=j/18,X=u*117,h=q(u),v=q(u+1/18)
   poly('#bd9968',[[X,h],[X+6.5,v],[X+6.5,v+16],[X,h+16]],dark,.72)
   line(c,'#4f3930',1.51,X,h-7,X+6.5,v-7)
   line(c,'#8d5225',1.51,X,h-12,X+6.5,v-12)
   if(j%2===0)line(c,dark,2,X,h,X,h-15)
   if(r()<.32)person(X,h-2,.941)
  }
  for(const z of [-103,103]){
   for(let k=0;k<3;k++)line(c,ink,2,z+3*k,-9,z+4*k,36)
   line(c,dark,1.42,z-6,23,z+13,30)
  }
  c.restore()
 }
 // Faded hills and the distant walled town.
 for(let j=0;j<4;j++){
  let pts=[[0,231]]
  for(let x=0;x<4011;x+=8)pts.push([x,6+28*j+21*cos(j+x*.023)+33*sin(x*.005+j*3)+r()*11])
  poly(pick(['#96805636','#74563144','#91875353','#6c6f583d']),pts.concat([[4010,231]]),'#9b845850',1)
 }
 for(let x=0;x<4000;x+=19)tree(x,bluff(x)-46,.43+.52*r())
 for(let x=13;x<4082;x+=42)house(x,bluff(x)-24,.78+.469*r())
 for(let x=0;x<4010;x+=5){
  const y=bluff(x),Y=bluff(x+5)
  poly('#dec18a',[[x,y-24],[x+5,Y-24],[x+5,Y],[x,y]],null)
  const n=r()*2
  line(c,dark,1,x,y+n,x+5,Y+n)
 }
 for(let x=0;x<4004;x+=11)if(r()>.27)person(x,bluff(x)-7,.562+.489*r())
 for(let x=9;x<3998;x+=63)if(r()>.46)tree(x,bluff(x)+1,.954+.34*r())
 for(let j=0;j<1942;j++){
  const x=r()*4e3,y=bluff(x)+r()*208
  line(c,'#997c4e73',.63,x,y,x+19*r()+4,y)
 }
 for(let x=127;x<4000;x+=136+r()*223)boat(x,(bluff(x)+shore(x))*.5+22,.488+.545*r())
 for(const x of [473,1494,2379,3436])bridge(x,(bluff(x)+shore(x))*.5,(shore(x)-bluff(x))/149)
 const edge=[[0,466]]
 for(let i=0;i<4021;i+=9)edge.push([i,shore(i)+5*r()])
 poly('#cfa761',edge.concat([[4020,469]]))
 for(let x=-8;x<=4032;x+=8){
  const y=shore(x)
  line(c,dark,.912,x,y-6,x+9,shore(x+9)-6)
  if(x%24===0)line(c,dark,1.3,x,y-1,x,y-11)
  if(r()>.711)person(x,y+30,1.407)
 }
 for(let x=0;x<4041;x+=65){
  const y=shore(x)+77*r()+52
  if(r()>.19)house(x,y,1.22+1.004*r())
  if(r()>.4)tree(x-29,y+11,1.02+.864*r())
 }
 // Grain and uplight at the rail.
 for(let j=0;j<8356;j++){
  c.fillStyle=j%2?'#32191213':'#fff6d31b'
  c.fillRect(r()*4000,r()*468,r()*9,r()*3)
 }
 rect(c,0,0,4000,468,wash(0,468,'#36190563','#5e4c240d','#ffa73802','#ffebb981'))
 c.restore()
}
export function panorama(K){
 const a=K.B.frame(3.119,0,0,1),length=6.16
 for(let j=0;j<2;j++){
  const x=-14.604+length*(j+.5)
  a.block(x,.917,.033,length+.073,1.582,.083,0x34241f,2)
  K.art.plate('Along the water '+j,2012,472,(c,w,h)=>riverside(c,w,h,j))(a,x,.993,.079,length,1.441)
  a.block(x,.928,.103,length+.017,.065,.112,0x4b271a,1)
  a.block(x,.987,.117,length+.011,.017,.026,0xffefc3,9)
  a.block(x,2.434,.084,length+.016,.038,.041,0x39261f,1)
  for(const s of [-1,1])a.block(x+s*length*.5,.992,.084,.023,1.448,.037,0x573f2b,2)
 }
}
