import {enamel,seal,plastic,steel,groove,mix,print,beam,brake,bulb,pilot,signal} from './press.js'

const {abs,min,max,sin,cos,PI}=Math
const plate=[0xdcd9c8,-2],lens=[0xc8d5e8,-2],tailGlass=0x62091a

// Centres of visible bulbs and the paired pavement projectors. Forward
// distance is positive on both ends, matching vehicleLights.
export function projectors({kind,W,L,nose,tail,van,pickup,bus,lamps}){
 if(lamps)return lamps
 if(bus)return [.882,.783,L,.99,.882,L]
 return [W*.692,nose-(pickup?.176:.124),L,W*(van||pickup?.842:.724),tail-(van||pickup?.241:.147),L]
}
export function fascia(B,S,Q,close){
 const {W,base,nose,tail,suv,pickup,hatch,van,L}=S
 const {end,endPoint,side}=Q
 const {block,sheet,oval,pipe}=B
 const tall=van||pickup
 const lamp=projectors(S)
 const lo=nose-(pickup?.139:.099),strip=nose-(pickup?.049:.063)
 // Curved radiator and side air intakes. Grille details sit on the
 // panel's analytical surface and lift a few mm above the lacquer.
 for(const e of [-1,1]){
  const rear=e>0,top=rear?tail:nose,M=close?16:8
  function bar(x,y,u,v,z,col,m=M){
   sheet(m,1,(i,j)=>endPoint(e,mix(x,u,rear?i:1-i),mix(y,v,j),z),col)
  }
  const center=rear?top-(tall?.29:.267):base+(van||pickup?.165:.222)
  if(!rear){
   const bottom=base+.076,height=lo+.074-bottom
   function jaw(x,y,d=.016){
    const a=pickup?.537:suv?.528:van?.447:hatch?.548:.521
    const b=pickup?.573:suv?.406:van?.538:hatch?.635:.684
    const w=mix(b,a,y)+.033*sin(PI*y)
    return endPoint(-1,x*w,bottom+y*height-.024*x*x,d)
   }
   sheet(M,4,(u,v)=>jaw(1-2*u,v),seal)
   sheet(M,1,(u,v)=>jaw(1-2*u,1-.064*v,.022),steel)
   for(const s of [-1,1]){
    sheet(1,5,(u,v)=>jaw(s*(1-u*.042),v,.023),pickup||suv?steel:plastic)
   }
   const k=pickup?5:suv?4:van?3:hatch?2:3
   for(let i=0;i<k;i++){
    const t=.318+.587*(i/(k-1))
    sheet(M,1,(u,v)=>jaw(.96-1.92*u,t+.049*v,.026),pickup||suv||i===k-1?steel:0x41464b)
   }
   if(close){
    for(let j=0;j<10;j++){
     const t=.029+j*.088
     sheet(9,1,(u,v)=>jaw(.944-1.888*u,t+.023*v,.02),0x323234)
    }
   }
   if(!tall)bar(-.682,lo-.175,.682,lo-.123,.028,enamel)
  }else{
   bar(-.589,top-.044,.589,top-.038,.014,groove)
   const c=tall?.63:.412
   bar(-c,center+.121,c,center+.148,.022,pickup||suv||van?steel:0x333638)
   // Recess under the trunk edge.
   sheet(M,3,(u,v)=>endPoint(1,(2*u-1)*(.236+v*.163),mix(center-.094,center+.119,v),.013),plastic)
   if(!pickup&&!van){
    for(const s of [-1,1])sheet(1,5,(u,v)=>endPoint(e,s*(.49+.018*u+.131*v),mix(top-.44,top-.159,v),.013),groove)
   }
   const y=base+.096
   bar(-.941,y-.029,.941,y+.087,.023,plastic)
   if(close)for(const s of (van||hatch?[1]:[-1,1])){
    const x=s*W*.574
    pipe([x,base+.048,L-.224],[x,base+.033,L+.007],.053,steel,10)
    pipe([x,base+.033,L+.008],[x,base+.033,L+.01],.045,seal,10)
   }
  }
  bar(-.218,center-.091,.218,center+.096,.038,0x101318,4)
  const width=.158/W
  bar(-width,center-.077,width,center+.077,.042,close?print(0):0xe7e4da,4)
  if(!close)bar(-.136,center-.024,.136,center+.015,.046,0xb3363f,3)
  if(close)for(const s of [-1,1])
   bar(s*.102-.006,center+.049,s*.102+.006,center+.056,.046,groove,1)
  const emblemY=rear?tail-.082:strip-.049
  const [x,y,z]=endPoint(e,0,emblemY,.036)
  oval(x,y,z,.068,.045,.016,steel,close?14:7,4)
  if(close){
   oval(x,y,z+e*.006,.057,.033,.014,0x1a2f3e,12,4)
   pipe([x-.042,y-.016,z+e*.021],[x+.041,y+.016,z+e*.021],.007,steel,6)
  }
  for(const s of [-1,1]){
   // The chrome and LED strips wrap continuously onto the fender.
   const high=rear&&tall
   const reach=high?.714:rear?hatch?.49:.4:pickup?.552:van?.493:.475
   const ext=high?.09:rear?.188:.142
   const mid=rear?lamp[4]:lamp[1],radius=high?.164:rear?.082:pickup?.123:.064
   function lensP(u,v,h=.021){
    const delta=s*(mix(reach,.995,u)+.023*(1-u)*abs(v))
    const t=abs(delta)
    const shape=high?.019*u:(rear?.06:.047)*(u-.323)
    const ht=mid+shape+radius*v*(.867+.112*u)
    const p=endPoint(e,delta,ht,h)
    p[0]+=s*u**6*.039
    p[2]+=e*.019
    return p
   }
   function face(from,to,a,b,col,k=.022){
    sheet(close?11:6,close?3:2,(i,j)=>lensP(mix(from,to,e===s?i:1-i),mix(a,b,j),k),col)
   }
   // The border has the same curve but extends a little beyond the lens.
   face(-.023,1,-1.083,1.092,rear?tailGlass:seal,.017)
   face(0,1,-.948,.968,rear?brake:0x697483)
   if(rear){
    face(.04,.971,-.507,-.172,0xd6dbe1,.028)
    face(.653,1,-.522,-.149,signal,.031)
    face(.047,.994,.41,.713,bulb,.031)
    face(.09,.226,-.926,.469,bulb,.033)
   }else{
    face(.05,.878,-.523,.543,close?lens:pilot,.028)
    face(.027,.954,.392,.668,beam,.032)
    face(.039,.188,-.649,.492,beam,.035)
    face(.818,1,-.765,.861,signal,.037)
    const low=base+.171
    bar(s*.681,low-.068,s*.901,low+.08,.034,seal,5)
    bar(s*.706,low-.048,s*.856,low+.013,.041,pilot,4)
    if(close)for(let i=0;i<2;i++){
     const [x,y,z]=lensP(.34+i*.25,-.151,.041)
     oval(x,y,z,tall?.047:.048,tall?.042:.036,.018,0x253343,10,5)
     oval(x,y,z-.008,.028,.027,.015,beam,8,4)
    }
   }
   const run=ext+.06
   sheet(close?5:2,1,(i,j)=>side(s,e*(end-run*i),mid+(high?.026:.035)+.021*i+radius*(2*j-1)*(1-i*.811),.022),rear?brake:signal)
   if(!close)continue
   if(rear){
    bar(s*.644,base+.139,s*.836,base+.172,.028,0xc6191f,6)
    if(pickup||van){
     bar(s*.148,top-.216,s*.219,top-.156,.036,seal,3)
    }
   }else bar(s*.534,lo-.041,s*.767,lo-.028,.046,steel,6)
  }
 }
}
