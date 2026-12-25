import {source,mono} from '../streets/resonance.js'
import {random} from '../roads.js'
const {min,PI,sin,cos,sqrt}=Math
export const hz=24000
export function wave(seconds){return new Float32Array(Math.ceil(hz*seconds))}
export function level(data){
 let sum=0
 for(const v of data)sum+=v*v
 return sqrt(sum/data.length)
}
export function gain(data,rms){
 const k=rms/(level(data)||1)
 for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*k)
 return data
}
// Cross the seam with unrelated sections of noise at equal power.
export function loop(data,rms=.166){
 const n=Math.floor(data.length*.13),end=data.length-n
 for(let i=0;i<n;i++){
  const a=i*.5*PI/n
  data[i]=data[i]*sin(a)+data[i+end]*cos(a)
 }
 return gain(data.subarray(0,end),rms)
}

// Independent white-noise inputs, filtering a bank of different-sized cavities.
export function bands(data,seed,...mix){
 const r=random(seed)
 for(const [hz0,q,power] of mix){
  const w=2*PI*hz0/hz,a=sin(w)/(2*q),b=a/(1+a)
  const gain=power/sqrt(b)
  const p=2*cos(w)/(1+a),s=(1-a)/(1+a)
  let x1=0,x2=0,y1=0,y2=0
  for(let i=0;i<data.length;i++){
   const x=2*r()-1,y=b*(x-x2)+p*y1-s*y2
   data[i]+=gain*y
   x2=x1;x1=x;y2=y1;y1=y
  }
 }
 return data
}

export function soundBoard(ctx,out,printed){
 const bank=new Map(),layers=new Map()
 const tails=new Set()
 function sample(name,build){
  if(!bank.has(name)){
   bank.set(name,mono(ctx,printed?.get(name)||build()))
   printed?.delete(name)
  }
  return bank.get(name)
 }
 function player(id,name,build,volume,pan=0,rate=1,tau=.13){
  const now=ctx.currentTime
  let item=layers.get(id)
  if(!item){
   if(volume<=.00011)return
   const node=source(ctx,out,sample(name,build),true,0,pan,rate)
   item={node,last:now,start:now}
   layers.set(id,item)
  }
  if(volume>.00011)item.last=now
  else if(now-item.last>tau*8+.367){
   layers.delete(id);item.node.end();return
  }
  const {node}=item
  node.level.setTargetAtTime(volume,now,tau)
  node.pan.setTargetAtTime(pan,now,min(.076,tau))
  node.rate.setTargetAtTime(rate,now,min(.044,tau))
  return node
 }
 function shot(name,build,volume,pan=0,rate=1){
  if(!(volume>.00002))return
  const node=source(ctx,out,sample(name,build),false,volume,pan,rate)
  tails.add(node)
  const release=node.src.onended
  node.src.onended=()=>{tails.delete(node);release()}
  return node
 }
 function off(){
  for(const {node}of layers.values())node.end()
  layers.clear()
  for(const node of tails)node.end()
  tails.clear()
 }
 return {player,shot,off,sample}
}
