// Shared hardware, laid out in metres relative to the station threshold.
import * as Three from 'three'
import {batch,nightGlass} from '../../architectural.js'
import {panelAtlas} from '../../panels.js'
import {areaDetail,site} from '../../publicWorks.js'
import {word} from './wayfinding.js'

export const metal=0x869398,bright=0xcad2d1,frame=0x293436,ink=0x162024,
 led=0xfff4d7,red=0xc5212b,stone=0xc3b9aa,frost=0xb3dbe3,black=0x11171e,brass=0xba9059
export const sides=[-1,1]
const {PI,sin,cos,round,abs,min,max}=Math
export function glassMaterial(){
 const m=new Three.MeshBasicMaterial({vertexColors:true,side:Three.DoubleSide,
  depthWrite:false,transparent:true,opacity:.364,forceSinglePass:true})
 nightGlass(m)
 return m
}
// Keep the drawing batches out of the live LOD closure. Once the indexed
// buffers have been uploaded the renderer may release the source arrays.
function animate(lod,detail,update,tick){
 const show=lod.update
 lod.update=cam=>{
  show(cam)
  if(!detail.visible)return
  update()
  for(const fn of tick)fn()
 }
}
export function builder(scene,g,mat,glass,times,id,center){
 const tick=[],{path}=g.rapid,stop=path.lookup.get(id),name=stop.name+' · '
 const B=batch(Three,mat),T=batch(Three,mat),G=batch(Three,glass)
 const shell=new Three.Group(),detail=new Three.Group(),art=panelAtlas(512,{pack:true})
 const origin=site(T,g,0,0)
 const level=(p,x=0,z=0)=>g.height(...p.at(x,z))
 const post=(p,x,z,r)=>g.addPost(...p.at(x,z),r)
 const plaza=p=>site(T,g,p.x,p.z,Math.atan2(p.v,p.u))
 const light=(p,x,y,z,power=.476,tone=0xffe3ab)=>origin.light(scene,...p.at(x,z),y,tone,power)
 function plane(p,x=0,z=0,a=0,y=level(p),batch=T){
  const c=cos(a),s=sin(a)
  return batch.frame(...p.at(x,z),c*p.u-s*p.v,c*p.v+s*p.u,y)
 }
 function pair(p,x=0,z=0,a=0,y=level(p)){
  const f=b=>plane(p,x,z,a,y,b)
  return {b:f(B),t:f(T),gl:f(G)}
 }
 function finish(){
  const update=K.time.finish()
  const structure=B.mesh(name+'headhouses')
  if(structure.geometry.index.count){
   shell.add(structure)
   areaDetail(scene,name+'station silhouette',center.x,center.z,1016,shell)
  }
  detail.add(T.mesh(name+'entrances and metalwork'))
  const windows=G.mesh(name+'glass')
  windows.castShadow=windows.receiveShadow=false
  if(windows.geometry.index.count)detail.add(windows)
  art.finish(detail,name+'street signage')
  const lod=areaDetail(scene,name+'street level',center.x,center.z,id==='sstat'?367:275,detail)
  animate(lod,detail,update,tick)
  update()
 }
 const K={B,T,G,g,scene,detail,tick,mat,art,stop,path,plane,pair,plaza,level,post,light,finish}
 K.time=times(K)
 return K
}
export function quad(batch,f,points,color,tile=0,light=1){
 batch.poly(points.map(p=>f.p(...p)),color,tile,null,light)
}
export function pad(S,l,r,t,b,c=0xbcb1a1,tile=4,y=.073){
 S.surface([[l,t],[r,t],[r,b],[l,b]],c,tile,y,2.5)
}
// A shallow reveal at every entrance. Doors swing on the inside edge
// of the jamb and have kick plates, glazing beads and tubular pulls.
export function doors(K,p,x,z,w,n=4,{angle=0,base=K.level(p),h=2.37,color=frame,open=1,solid=false}={}){
 const {t}=K.pair(p,x,z,angle,base),cell=w/n
 t.block(0,-.139,0,w+.111,.221,.379,metal,4)
 t.block(0,2.319+(h-2.37),0,w+.111,.094,.126,color)
 for(let i=0;i<=n;i++)t.block(-w/2+i*cell,.052,0,.067,h-.044,.134,color)
 for(let i=0;i<n;i++){
  const a=-w/2+(i+.5)*cell
  const sign=open===2?(i<n/2?-1:1):i%2?1:-1
  const hinge=sign*(cell/2-.046)
  const swing=open&&(i===Math.floor(n*.5)||open===2&&i===Math.floor(n*.5)-1)
  const r=swing?sign*1.007:0
  const A=a+hinge-hinge*cos(r),B=-hinge*sin(r)
  const {t:f,gl}=K.pair(p,x+A*cos(angle)-B*sin(angle),z+A*sin(angle)+B*cos(angle),angle+r,base)
  for(const s of sides)f.block(s*(cell*.5-.074),.086,0,.069,h-.143,.084,color)
  f.block(0,.083,0,cell-.107,.229,.084,color)
  f.block(0,h-.171,0,cell-.108,.131,.084,color)
  f.block(0,.926,0,cell-.161,.123,.086,color)
  if(solid)f.panel(0,.273,0,cell-.177,h-.41,0xbcc6c5,11)
  else gl.panel(0,.287,0,cell-.177,h-.419,frost)
  const L=-sign*(cell/2-.17)
  for(const y of [.836,1.211])f.beam([L,y,.034],[L,y,.112],.018,metal,6)
  f.beam([L,.833,.11],[L,1.214,.11],.019,bright,6)
  f.block(0,.104,.049,cell-.193,.142,.024,metal)
  // Fine safety stripe at eye height and an automatic-door decal.
  f.panel(0,1.479,.014,cell-.184,.023,bright)
  if(i===0)f.panel(.04,1.564,.021,.128,.124,0xe1ae37)
 }
}
export function curtain({b,t,gl},x,z,w,h,bays,tone=frame,y=.165){
 b.block(x,y-.305,z,w,.362,.163,metal,6)
 gl.panel(x,y,z,w,h-y,frost)
 for(let i=0;i<=bays;i++){
  const a=x+w*(i/bays-.5)
  b.block(a,y,z,.074,h-y,.116,tone)
  t.block(a,y+.084,z+.058,.032,h-y-.13,.021,metal)
 }
 for(const k of [y,y+(h-y)*.654,h-.062])t.block(x,k,z,w,.056,.091,tone)
}
export function bollards(K,p,loc,r=.143,h=.891,c=0xa7a49b){
 for(const [x,z]of loc){
  const f=K.plane(p,x,z,0,K.level(p,x,z))
  f.lathe(0,0,[[r,-.12],[r,h*.86],[r*.961,h*.943],[.812*r,h],[.049*r,h]],c,10,4)
  f.lathe(0,0,[[r+.003,h*.67],[r+.003,h*.715]],bright,10)
  K.post(p,x,z,r)
 }
}
export function bench(K,p,x,z,w,angle=0){
 const m=K.plane(p,x,z,angle,K.level(p,x,z))
 for(let i=0;i<6;i++)m.block(0,.434,(i-2.5)*.093,w,.062,.079,i%2?0xa66a42:0x98603d)
 for(let i=0;i<4;i++)m.block(0,.577+i*.092,-.241-i*.022,w,.08,.068,i%2?0xb0794d:0x905935)
 for(const q of [-.431,0,.431]){
  const a=q*w
  m.block(a,.027,0,.058,.394,.434,frame)
  m.block(a,.401,0,.081,.06,.558,frame)
  m.beam([a,.438,-.284],[a,.932,-.38],.022,frame)
  m.beam([a,.653,-.247],[a,.653,.184],.023,frame)
  m.beam([a,.653,.184],[a,.426,.184],.023,frame)
  K.post(p,x+a*cos(angle),z+a*sin(angle),.316)
 }
}
export function rail(f,x,b,t,h=.995,c=metal){
 const n=Math.ceil(abs(b-t)/1.29)
 f.beam([x,h,b],[x,h,t],.036,c,7)
 for(let j=0;j<=n;j++){
  const a=t+(b-t)*j/n
  f.block(x,.024,a,.051,h-.027,.054,c)
 }
 for(let i=0;i<3;i++)f.block(x,.241+i*.261,(t+b)/2,.029,.033,abs(b-t),c)
}
// An inclined flight with real depth, horizon occlusion and an illuminated
// landing. The aperture in both terrain layers exactly matches the well.
export function descent(K,p,{belt=0,wall=0xbfb4a1,band=red,split=false,sign='↓   Trains'}={}){
 const f=K.plane(p),[l,r,b,t]=p.well,d=t-b,w=r-l,a=(l+r)/2
 const run=d-.886,n=max(9,round(run/.313)),step=run/n,rise=.163,depth=n*rise
 const top=.086,base=top-depth
 // Shadow gets deeper along the stringers. Leave the gap below the
 // lintel dark enough to read as a corridor behind the last tread.
 f.block(a,base-.187,b+.47,w+.03,.19,1.13,0x716c62,4)
 f.block(a,base-.073,b-.044,w+.077,depth+.271,.105,black)
 f.block(a,-.635,b+.038,w+.09,.702,.117,wall,5)
 f.block(a,-.691,b+.048,w+.003,.152,.129,band)
 f.block(a,-.766,b+.107,w*.663,.054,.123,led,16)
 if(depth>2.411)word(K,f,a,-.48,b+.124,w*.59,.292,sign)
 f.block(a,-.17,t+.127,w+.224,.251,.274,stone,4)
 f.block(a,.081,t+.051,w,.015,.132,0xedb94d)
 for(const side of sides){
  const edge=a+side*(w/2+.052)
  f.block(edge,base-.125,b+d/2,.143,depth+.197,d+.099,wall,5,.701)
  f.block(edge,.049,b+d/2,.173,.047,d+.113,metal)
  f.block(edge-side*.074,-.746,b+d*.295,.032,.162,d*.586,band)
  f.block(edge-side*.082,-.317,b+d*.393,.041,.037,d*.731,led,16)
 }
 for(let j=0;j<n;j++){
  const z=t-step*(j+.5),y=top-rise*(j+1),lum=1-.68*j/n
  const color=0xaba494
  f.block(a,y-.194,z,w,.194,step+.016,color,4,lum)
  f.block(a,y,z+.5*step-.036,w-.019,.012,.061,j===n-1?0xe9b041:0xe0cda9,0,lum)
 }
 for(const x of [l+.141,r-.141,...(split?[a]:[])]){
  const X=x<a?l:r
  const point=k=>[x,1.016-k*rise,t-k*step]
  f.beam([x,1.016,t+.323],point(0),.034,metal,8)
  f.beam(point(0),point(n),.034,bright,8)
  f.beam(point(n),[x,1.016-depth,b+.294],.034,metal,7)
  for(let j=0;j<n;j+=4){
   const q=point(j)
   f.beam(q,[x===a?x:X,q[1]-(x===a?.988:.106),q[2]],.02,metal)
  }
 }
 if(!belt)return
 const bank=min(w-.132,abs(belt)*1.32+.13),side=Math.sign(belt)
 const mid=a+side*(w/2-.059-bank/2),slope=rise/step
 const edge=(x,z,h)=>[x,top+h-(t-z)*slope,z]
 const mark=(x,z,h)=>f.p(...edge(x,z,h))
 // Ribbed treads, yellow comb plate, brushed cheeks, rounded handrail ends.
 for(let j=0;j<n;j++){
  const z=t-step*(j+.5),y=top-rise*(j+1)+.039
  f.block(mid,y-.029,z,bank,.029,step,.884*j>n/2?0x3a4248:0x5b6164,7)
  f.block(mid,y,z+step*.5-.017,bank,.017,.032,0xdcb140)
 }
 const end=t-run
 for(let i=0;i<=abs(belt);i++){
  const x=mid+bank*(i/abs(belt)-.5)
  for(const [lo,hi,tone] of [[-.153,.225,metal],[.225,.77,0x699295],[.77,.893,bright]]){
   K.T.poly([mark(x,t,lo),mark(x,end,lo),mark(x,end,hi),mark(x,t,hi)],tone)
  }
  f.beam(edge(x,t,.895),edge(x,end,.895),.069,ink,7)
  const endPoint=i=>[x,top+.57+.327*cos(i*PI/8),t+.327*sin(i*PI/8)]
  for(let j=0;j<8;j++)f.beam(endPoint(j),endPoint(j+1),.063,ink,7)
  f.block(x,.075,t+.117,.149,.814,.271,metal)
  f.block(x,.401,t+.264,.088,.21,.043,i?0x72c885:0xf25435,16)
 }
}
export function lift(K,p,{tone=frame,roof=metal,name='Elevator',h=3.67}={}){
 const {b,t,gl}=K.pair(p),w=p.w,d=p.d
 b.block(0,-.174,-d/2,w,.393,d,0x968f86,4)
 b.block(0,h-.19,-d/2,w+.212,.237,d+.201,roof)
 b.block(0,h+.041,-d/2,w+.293,.067,d+.267,bright)
 b.block(0,h-.246,-d/2,w-.174,.059,d-.371,led,16)
 b.block(0,.21,-d+.169,w-.153,h-.228,.333,metal,7)
 for(const s of sides){
  const q=K.pair(p,s*w/2,-d/2,-s*PI/2)
  curtain(q,0,0,d,h-.177,3,tone)
  b.block(s*(w/2-.374),.189,-d*.574,.143,h-.37,.213,tone)
  b.block(s*(w/2-.383),.275,-d*.598,.083,h-.573,.293,bright)
  t.block(s*.428,.111,-.042,.851,2.124,.071,0x44585b)
  gl.panel(s*.439,.342,.014,.751,1.715,0xe8fbfb)
  for(const a of [.049,.808,.93])t.block(s*a,.159,.016,.073,2.066,.124,metal)
  for(const y of [.313,1.144,2.082])t.block(s*.426,y,.014,.773,.068,.13,metal)
  t.block(s*(w*.25+.432),.194,-.02,w*.5-.855,2.081,.176,tone)
  t.block(s*(w/2-.032),.118,-.016,.121,h-.233,.174,bright)
  for(const l of [.639,.694,.726])t.block(s*(w/2-.558),.261,-d*l,.027,h-.523,.024,black)
 }
 t.block(0,2.253,-.057,w,h-2.398,.216,tone)
 t.block(0,h-.652,.06,w,.106,.047,red)
 word(K,t,0,2.46,.073,w-.25,.423,name.toUpperCase())
 const call=Math.min(1.136,w*.5-.14)
 t.block(call,1.022,.119,.163,.369,.091,metal)
 t.block(call,1.143,.167,.081,.096,.017,0x6cef88,16)
 word(K,t,call,1.559,.087,.273,.325,'⇅','#175483')
 K.light(p,0,2.69,.412,.284)
}
// Fare media wall and ticket validators inside a weather lobby.
export function ticket(K,p,x,z,a=0,base=K.level(p)){
 const f=K.plane(p,x,z,a,base)
 f.block(0,.067,0,.874,1.998,.541,ink)
 f.block(0,.126,.236,.838,1.846,.132,metal)
 f.panel(0,.826,.307,.804,1.102,0xe5b43c)
 f.panel(0,1.164,.322,.579,.464,ink)
 f.panel(0,1.184,.33,.538,.413,0x6097b2,32)
 f.block(0,.698,.32,.632,.162,.077,ink)
 f.panel(.207,.964,.325,.217,.058,frame)
 f.block(-.175,.897,.318,.226,.129,.032,black)
 word(K,f,0,1.722,.336,.733,.154,'Tickets')
}
export function fareGate(K,p,x,z,n,a=0,base=K.level(p)){
 const f=K.plane(p,x,z,a,base)
 for(let i=0;i<=n;i++){
  const A=(i-n/2)*1.075
  f.block(A,.072,0,.276,.917,1.382,metal)
  f.block(A,.96,0,.282,.066,1.401,ink)
  f.block(A,1.023,.368,.216,.037,.243,0xe9c444)
  f.panel(A,.681,.698,.154,.153,0x5be790,16)
  if(i<n)f.block(A+.537,.33,0,.741,.531,.082,0x8bbab5)
 }
}

// Pressed glass block with a thick pale rim and darker curved interior.
// One 5×5 course fits both the flanking piers and the tall transoms.
export function glassBlock(K,f,x,y,z,w,h){
 const paint=K.art.plate('glass block',155,155,(c,W,H)=>{
  c.fillStyle='#bac3bd';c.fillRect(0,0,W,H)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const x=i*31,y=j*31
   const g=c.createLinearGradient(x+2,y+6,x+29,y+25)
   const tones=['#cfdfd4','#719293','#b9d7d6','#7397a0','#a4cac7','#deebe3']
   for(let k=0;k<6;k++)g.addColorStop(k/5,tones[k])
   c.fillStyle='#536a70';c.fillRect(x+1,y+1,29,29)
   c.fillStyle=g;c.fillRect(x+2,y+2,27,27)
   c.fillStyle='#e0eee5';c.fillRect(x+3,y+4,24,1)
   c.fillStyle='#4c7077';c.fillRect(x+6,y+25,19,1)
   c.beginPath();c.arc(x+16,y+14,10,.4+j*.18,3.19+i*.315)
   c.lineWidth=2.09;c.strokeStyle='#e1fff980';c.stroke()
  }
 })
 const a=max(1,round(w/1.417)),b=max(1,round(h/1.417))
 for(let i=0;i<a;i++)for(let j=0;j<b;j++)
  paint(f,x+w*((i+.5)/a-.5),y+j*h/b,z,w/a,h/b)
}
