
import {curve} from '../../../tailor.js'
import {PI,sin,cos,pulse,sculpt} from './rig.js'

const navy=0x142644,red=0xd12831,ivory=0xfff3d9

export function ballCap(parent){
 const cap=sculpt(parent,'Boston • piped wool ball cap',({patch,strand,oval})=>{
  const dome=(a,v,extra=0)=>{
   const r=cos(v*PI*.5),s=sin(v*PI*.5),seam=(.992-.021*pulse(cos(3*a),0,.08))
   return [(87*r*seam+extra)*sin(a),38+88*s+3.3*cos(a),
           6-(109*r*seam+extra)*cos(a)-5*s]
  }
  patch(126,32,navy,(u,v)=>[...dome(u*2*PI,v),.81+.25*v],true)
  for(let k=0;k<6;k++){
   const p=[],a=k*PI/3+PI/6
   for(let i=0;i<=30;i++)p.push([...dome(a,i/30,1.65),1])
   strand(p,0x30466a,6)
   const [x,y,z]=dome(a-PI/6,.63)
   oval(x,y+1,z,3,2.8,3,0x0c1424,12,7)
  }
  oval(0,130,1,8,4.8,8,red,20,8)
  patch(120,3,0x202f49,(u,v)=>{const [x,y,z]=dome(u*PI*2,0,1.6);return [x,y-2+v*8,z]},true)
  // A bent bill with a contrasting sandwich edge and stitched curve.
  const bill=(u,v,raise=0)=>{
   const a=(u*2-1)*PI/2,s=sin(a),k=cos(a)
   return [s*(85+v*4),44-18*s*s+6*v+raise,-20-k*(73+v*80)]
  }
  for(const top of [0,1])patch(64,12,top?0xb7222b:0x561e2c,(u,v)=>bill(u,v,top*5),false,!top)
  patch(64,2,red,(u,v)=>bill(u,1,v*5))
  const trim=[]
  for(let i=0;i<=60;i++){
   trim.push([...bill(i/60,1,2),.94])
   if(i%2)strand([[...bill((i-1)/60,.929,5.2),.54],[...bill(i/60,.929,5.2),.54]],0xef6a57,5)
  }
  strand(trim,ivory,7)
  // Custom varsity B. +X is screen left when looking into the car.
  const paths=[
   [[-17,-20],[-17,20]],[[-23,20],[2,20],[11,19],[16,15],[16,8],[12,4],[4,1],[-16,1]],
   [[1,1],[11,0],[18,-5],[18,-12],[13,-18],[4,-20],[-23,-20]],
  ]
  for(const outline of [true,false])for(const p of paths){
   const r=outline?5.3:3.27
   const pts=curve(p.map(([x,b])=>{
    const y=b+77,z=2-109*Math.sqrt(1-((y-41)/88)**2-(x/88)**2)
    return [-x,y,z-(outline?3:7),r]
   }),34)
   strand(pts,outline?ivory:red,10)
  }
 })
 cap.rotation.z=.046
}
