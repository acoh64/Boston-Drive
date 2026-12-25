// Measured in glass volumes. In-flight liquid is separate from the
// contents of the glass. Closing the tap cannot stop those last drops.
export const recipes=[
 ['Honeydew',0x9eed70,.665,.524],['Yuzu',0xffc33d,.814,.684],['Peach',0xff8475,.573,.819]
]
export const goal=230
const {min,max,abs,exp,round}=Math
export function pouring(){
 const s={cups:[],index:0,t:0,total:0}
 let until=0
 const drops=[]
 function ready(){
  drops.length=0
  const [name,color,target,rate]=recipes[s.index]
  Object.assign(s,{name,color,target,rate,state:'aim',held:false,glass:0,flow:0,head:0,falling:0,
   used:0,settle:0,points:0,ripple:0,remaining:0,spill:0,offset:0})
  until=0
 }
 function advance(){
  if(s.state==='done'){s.index=0;s.total=0;s.cups.length=0;ready()}
  else if(s.state==='score'){s.index++;ready()}
 }
 function down(){
  if(s.state==='aim'||s.state==='pour'){s.held=true;s.state='pour';s.settle=0}
  else advance()
 }
 function up(){s.held=false}
 function finish(){
  s.held=false;s.flow=0
  s.offset=round((s.glass-s.target)*100)
  s.points=s.spill?0:max(0,round(100-max(0,abs(s.glass-s.target)-.016)*465))
  s.cups.push(s.points)
  s.total+=s.points
  s.state=s.index===recipes.length-1?'done':'score'
 }
 function step(delta){
  // Stable substeps keep the tap response and the flight time consistent
  // under keyboard repeat, at 30/60/144 Hz, and on long rendering frames.
  while(delta>.0000001){
   const dt=min(delta,1/180)
   delta-=dt;s.t+=dt
   if(s.state!=='pour')continue
   const open=s.held?1:0
   s.flow+=(open-s.flow)*(1-exp(-dt*(open?10.54:29.7)))
   if(s.flow<.005&&!open)s.flow=0
   s.head+=dt*(.035*s.flow-.793*s.head)
   const diff=dt*s.flow*s.rate*(1.061-s.used*.154)
   if(diff>0){
    s.used+=diff
    const flight=Math.sqrt(2*(.16-.128*s.glass)/9.81)
    until=max(until,s.t+flight)
    drops.push([until,diff]);s.falling+=diff
   }
   while(drops.length&&drops[0][0]<=s.t){
    const v=drops.shift()[1]
    s.falling=max(0,s.falling-v)
    s.glass+=v;s.ripple+=v*.175
   }
   s.ripple*=exp(-dt*6.817)
   s.spill=max(0,s.glass-1)
   if(s.spill>0){s.held=false;s.flow=0}
   if(!s.held&&!s.flow&&!drops.length){
    s.settle+=dt
    if(s.settle>=.474||s.spill)finish()
   }
  }
 }
 ready()
 return {s,down,up,step,advance}
}
