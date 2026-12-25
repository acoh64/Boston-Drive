// Distances are chainage along the shared alignment, then horizontal
// distance from *this* running track towards its platform. The track
// spacing can change inside a station, notably on the Bowdoin loop.
const {abs,min,max,ceil,sin,cos,PI}=Math
export const both=[-1,1],edge=1.49
export const iron=0x31383a,ink=0x161d20,steel=0xafb8b8,ivory=0xf6f5ea
export const red=0xd33929,gold=0xffc43c,green=0x008752
// Width from rail axis to wall, normal ceiling height, wall, lower band,
// pavers, soffit, posts and lighting. Island depths follow the survey.
const palette={
 north:[7.91,6.57,0xdedacc,0x797e80,0xb7afa5,0xa8a399,0xa9afb1,0xf8ffff],
 haecl:[7.02,5.19,0xa95841,0x754338,0xac9080,0x797870,0xbabeba,0xfff5cb],
 milk:[6.66,5.31,0xebe3ce,0xa94d2f,0xc48161,0xbdb9ae,0xe96524,0xfff9e3],
 dwnxg:[7.12,5.17,0xf0e5cd,0x86684e,0xd0b29a,0x9c9795,0xac694c,0xffeecc],
 chncl:[7.39,5.26,0xbf8461,0x72483c,0xb69b83,0x817b70,0x625f5b,0xfff5db],
 tumnl:[7.94,5.82,0xa45842,0x7e3f2c,0xc07b5d,0x8e847a,0xb0a89c,0xffebc8],
 bbsta:[3.08,6.19,0x2f3337,0x171b1e,0xb47758,0x766f69,0xb8aa97,0xffecc8],
 mvbcl:[3.07,5.84,0xe9eae1,0x397799,0xc3bbb0,0xc1c8c8,0xb9c1c1,0xf4ffff],
 aqucl:[7.64,6.41,0xf4f3ec,0x324654,0xbcb7b1,0xd7d9d8,0x9ba9b2,0xe7feff],
 state:[7.73,5.22,0xf5f4e2,0x235687,0xad9884,0xbab4ab,0x1959a0,0xe8fbff],
 gover:[3.17,5.59,0xf9f5e9,0x918d88,0xb8b8ad,0xd8d9d4,0xd8d8cd,0xf2ffff],
 bomnl:[2.93,5.13,0xcebd95,0x936c56,0x86796b,0x77746d,0xe7d4b3,0xffefcc]
}
export function room(B,path,stop,dir){
 const {kind}=stop,split=kind==='split',id=split?'milk':stop.id
 const [width,height,tile,wainscot,paving,roof,post,lamp]=palette[id]
 const H=path.layout.platformHeight,blue=path.layout.blue,color=blue?0x094b98:0xef791f
 const [a,b]=stop.range(dir),m=stop.mark(dir),hand=dir*stop.side(dir)
 const island=kind==='island'||kind==='wedge',shared=id==='north'&&dir>0
 const lane=d=>path.offset(d,dir),gap=d=>abs(lane(d)),level=d=>path.level(d,dir)
 const left=split&&dir>0
 // At North Station there is another (low-floor) boarding edge across
 // the inbound platform. Its ramp and trolley road belong to the hall.
 const back=d=>island?gap(d):shared?8.224:width
 const lo=d=>island?-width:left?-2.994:-gap(d)
 const hi=d=>shared?12.593:back(d)
 const side=d=>d>=a&&d<=b
 const line=(d,x)=>lane(d)+hand*x
 function point(d,x,h){
  const p=path.sample(d,line(d,x))
  return [p.x,level(d)+h,p.z]
 }
 // A face looks down the local x axis. A cross section looks along d.
 function face(d,x,facing=-1){
  const p=path.sample(d,line(d,x)),u=hand*facing
  return B.frame(p.x,p.z,u*p.dx,u*p.dz,level(d))
 }
 function cross(d,x,facing=1){
  const p=path.sample(d,line(d,x))
  return B.frame(p.x,p.z,p.dz*facing,-p.dx*facing,level(d))
 }
 // The linked Green Line platform and the inward end of the Aquarium
 // canopy have their own rooflines. Mirror the latter across both rails.
 function ceiling(d,x){
  const y=height
  if(id==='aqucl'){
   const t=(x+gap(d))/(width+gap(d))
   return y-.68*cos(PI*t*2.326)+.31*cos((d-m)*.218+t*PI)
  }
  if(id==='mvbcl')return y+.892*cos(PI*.5*(x-gap(d))/(width+gap(d)))
  if(id==='state'||id==='dwnxg')return y+.592*cos(PI*(x-1.5)/(width+1.7))
  if(id==='north')return y-.59*min(1,abs(x)*.103)
  return y
 }
 // Each piece owns two cross sections. Lateral limits and elevations
 // are independent at the two ends so the island stays continuous.
 function bay(d,D){
  function quad(x,y,u,v,X,Y,U,V,c,tag=0,light=1,scale=1){
   const L=d*scale/2.4,R=D*scale/2.4
   const pts=[point(d,x,y),point(D,X,Y),point(D,U,V),point(d,u,v)]
   const horizontal=abs(x-u)+abs(X-U)>abs(y-v)+abs(Y-V)
   const uv=(horizontal?[x,X,U,u]:[y,Y,V,v]).map(q=>q*scale/2.4)
   B.poly(pts,c,tag,[L,uv[0],R,uv[1],R,uv[2],L,uv[3]],light)
  }
  const value=(x,d)=>typeof x==='function'?x(d):x
  function panel(x,y,u,v,...paint){
   quad(value(x,d),value(y,d),value(u,d),value(v,d),
    value(x,D),value(y,D),value(u,D),value(v,D),...paint)
  }
  const wall=(x,y,Y,...paint)=>panel(x,y,x,Y,...paint)
  const slab=(x,X,h,...paint)=>panel(x,h,X,h,...paint)
  return {d,D,quad,panel,wall,slab}
 }
 // Bake a feathered occlusion footprint into the shared tile batch.
 // Continuous station coordinates preserve the mortar joints beneath it.
 const brick=id==='milk'||id==='tumnl'||id==='bbsta'
 const floorTag=brick?2:5,floorScale=brick?.744:id==='bomnl'?1.422:1.103
 const floorLight=d=>.958+.226*cos((d-m)*PI/5.6)
 function shade(t,x,radius,depth){
  const n=12,r=min(depth,back(t)-x-.047)
  if(r<.102)return
  const pt=(angle,size)=>{
   const d=t+radius*size*cos(angle),u=x+r*size*sin(angle)
   const value=1.08-.255*min(1,max(0,(u-3.654)/(back(d)-4.014)))
   return {p:point(d,u,H+.004+.002*(1-size)),uv:[d*floorScale/2.4,u*floorScale/2.4],
    light:(.264+.736*size)*value*floorLight(d)}
  }
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n
   const q=[pt(0,0),pt(a,1),pt(b,1)]
   B.poly(q.map(v=>v.p),paving,floorTag,q.flatMap(v=>v.uv),q.map(v=>v.light))
  }
 }
 const count=max(1,ceil((b-a)/2.75))
 const passage=left?{d:m-32,w:4.55}:null
 const joints=Array.from({length:count+1},(_,i)=>a+(b-a)*i/count)
 if(passage){
  joints.push(passage.d-passage.w/2,passage.d+passage.w/2)
  joints.sort((a,b)=>a-b)
 }
 const sections=fn=>{for(let i=1;i<joints.length;i++)fn(bay(joints[i-1],joints[i]),i-1)}
 return {B,path,stop,id,dir,kind,blue,H,split,island,shared,left,width,height,tile,wainscot,paving,roof,post,lamp,color,
  a,b,m,hand,gap,level,lane,line,lo,hi,back,side,point,face,cross,ceiling,bay,sections,passage,shade,floorLight,floorScale,floorTag}
}
