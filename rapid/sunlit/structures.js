// Reusable components in local station coordinates. Entrances face +Z,
// stairs climb +X, vaults and bridges also run in X.
import {paint as p} from './kit.js'
const {ceil,max,min,PI,sin,cos}=Math

export function curtain(f,width,height,{step=1.66,rail=p.iron,tint=p.glass,band=.108,bottom=.221}={}){
 const n=max(1,ceil(width/step)),m=max(1,ceil((height-bottom)/2.43))
 f.glass.panel(0,bottom,0,width,height-bottom,tint)
 if(bottom)f.block(0,-.307,0,width,.31+bottom,.169,rail,6)
 for(let j=0;j<=m;j++)f.block(0,bottom+(height-bottom-band)*j/m,.011,width,band,.108,rail)
 for(let i=0;i<=n;i++)f.block(width*(i/n-.5),bottom,.025,band,height-bottom,.143,rail)
}

export function faregates(f,count=5){
 const d=f.detail
 for(let i=0;i<=count;i++){
  const x=(i-count*.5)*1.007
  d.block(x,0,0,.234,.844,1.292,p.rail)
  d.block(x,.839,0,.256,.135,1.338,p.alum)
  d.block(x,.93,.492,.23,.099,.332,p.coal)
  d.block(x,.961,.553,.113,.073,.15,0x54b3cb,16)
  d.block(x,.694,.659,.116,.079,.036,i===0?p.red:0x52cf76,16)
  if(i===count)break
  for(const t of [-1,1]){
   d.block(x+.504+t*.218,.354,0,.361,.574,.037,p.red)
   d.block(x+.504+t*.218,.847,.023,.346,.039,.013,p.putty)
  }
 }
}

export function entrance(k,id,{
 width=9,height=4.28,metal=p.steel,bands=p.coal,light=p.glow,board=k.art.sign,shade=1.143,
 gates=true,doors=4,address='',top=3.636,disc=true
}={}){
 const f=k.gate(id),d=f.detail,w=.975*doors
 const {art}=k
 const wing=(width-w)*.5
 f.block(0,-.479,0,width+.04,.506,.367,p.granite)
 f.block(0,.032,0,w+.175,.034,.519,p.alum)
 for(const t of [-1,1]){
  const a=(w+wing)*.5*t
  curtain(f.move(a,0,0),wing,2.374,{rail:metal,bottom:.292})
  f.block(w*.508*t,.046,.042,.117,2.321,.203,bands)
 }
 curtain(f.move(0,2.368,0),width,height-2.368,{rail:metal,bottom:0})
 for(let j=0;j<doors;j++){
  const x=(j-(doors-1)*.5)*.975,s=j%2===0?1:-1
  f.glass.panel(x,.222,.012,.941,2.095,0x5f7775)
  for(const t of [-1,1])d.block(x+.447*t,.038,.042,.081,2.334,.077,metal)
  for(const [h,H] of [[.054,.215],[.882,.136],[2.259,.11]])d.block(x,h,.042,.856,H,.08,metal)
  d.block(x,.943,.087,.804,.045,.011,k.line,32)
  d.block(x+s*.332,.823,.152,.042,.52,.042,p.alum)
  for(const h of [.828,1.313])d.block(x+s*.332,h,.105,.04,.04,.111,p.alum)
 }
 const W=min(width+.42,8.625)
 if(shade){
  f.block(0,top-.147,shade*.42,W,.159,shade+.69,metal,6)
  f.block(0,top-.039,shade+.311,W,.15,.079,bands)
  for(const t of [-1,1]){
   const x=t*(W/2-.533)
   d.beam([x,top+.565,-.069],[x,top+.026,shade+.113],.036,p.alum)
   k.strip(f,t*W*.248,top-.211,shade*.391,W*.372,.066,.193,.547,light)
  }
 }
 const span=min(5.704,width-1.101)
 const offset=address? .192 : .124
 f.block(0,top-1.104,offset,span+.128,.899,.246,bands)
 board(f,0,top-1.076,offset+.133,span,.842)
 if(disc)art.subway(f,-span*.5-.612,top-1.14,offset+.17,.946)
 if(wing>1.07){
  const x=w*.5+wing*.486
  d.block(x,.368,.103,.933,1.828,.09,p.iron)
  art.directory(f,x,.439,.169,.824,1.563)
  art.help(f,-x,1.202,.163,.486,.574)
  d.block(-x,.613,.15,.38,.592,.151,p.alum)
  d.block(-x,.968,.231,.11,.102,.035,p.red)
 }
 if(address)art.label(address,'',undefined,undefined,227)(f,0,2.369,.134,min(w,3.22),.171)
 if(gates)faregates(f.move(0,.031,-3.39),min(6,doors+1))
 // Metallic waste/recycling pairs flank the glass. Hold the center clear
 // for the normal 4–6 m sidewalk spawn and the street-facing camera.
 if(width>8)for(const t of [-1,1]){
  const x=(width*.5-.376)*t
  d.lathe(x,.372,[[.297,-.232],[.303,.686],[.337,.731,p.steel],[.319,.838,p.steel],[.2,.86,p.rail],[.17,.667,p.coal],[0,.666,p.coal]],p.rail,8)
  d.block(x,.476,.681,.17,.152,.023,t>0?p.blue:p.iron)
 }
}

export function flag(k,f,height=4.14){
 f.lathe(0,0,[[.124,-.426],[.114,.173],[.085,.231],[.066,height]],p.iron,8)
 for(const t of [-1,1]){
  const g=f.move(0,0,0,0,t)
  k.art.subway(g,0,height-.192,.079,1.07)
  k.art.blade(g,0,height-.628,.078,1.591,.253)
 }
}

export function stairs(f,width,rise,run,{moving=false,rail=p.rail,trim=p.pewter}={}){
 const n=ceil(rise/.176),step=run/n,h=rise/n,d=f.detail
 const walk=moving?min(width*.486,1.21):0
 // Four points per sloped cheek preserve the open underside of the run.
 const colors=moving?[p.iron,p.steel]:[p.concrete,p.putty]
 for(let j=0;j<n;j++){
  const a=step*(j+.5),y=h*(j+1)
  d.block(a,y-h,0,step+.004,h,width,p.concrete,4)
  d.block(a-step*.426,y+.002,0,step*.153,.009,width,p.granite)
  if(moving)d.block(a,y-h+.006,(walk-width)*.5,step+.005,h,walk,p.steel,7)
  if(!j||j===n-1||moving)d.block(a-step*.426,y+.013,(walk-width)*.5*(+moving),.028,.008,walk||width,p.safety)
 }
 for(const z of moving?[-width*.5,width*.5,-width*.5+walk]:[-width*.5,width*.5]){
  const t=moving?.116:.046,b=moving?.89:.273
  const m=f.move(0,0,z)
  for(const q of [-1,1]){
   const Z=t*q
   const points=[m.p(0,-.206,Z),m.p(run,rise-.206,Z),m.p(run,rise+b,Z),m.p(0,b,Z)]
   m.poly(points,trim,6)
   m.detail.beam([0,b,Z],[run,rise+b,Z],.043,rail,4)
  }
  if(!moving)for(let j=0;j<=n;j+=4){
   const a=j*step
   d.block(a,j*h,z,.051,1.005,.051,rail)
  }
  d.beam([0,1.009,z],[run,rise+1.009,z],moving?.083:.044,moving?p.coal:rail,6)
  d.beam([0,.503,z],[run,rise+.503,z],moving?.072:.027,colors[1],5)
  if(moving){
   d.block(-.211,0,z,.45,.906,.215,p.steel)
   d.beam([-.383,.208,z],[-.439,.91,z],.09,p.coal)
   d.beam([-.439,.91,z],[0,1.009,z],.09,p.coal)
  }
 }
 // Underside and central steel stringers.
 f.poly([f.p(0,-.184,-width*.5),f.p(0,-.184,width*.5),f.p(run,rise-.184,width*.5),f.p(run,rise-.184,-width*.5)],p.smoke,4)
 for(const t of [-.27,.27])f.beam([-.04,-.251,t*width],[run,rise-.251,t*width],.129,colors[0],4)
}

export function lift(k,f,w,top,{metal=p.rail,outer=p.glass,side=1}={}){
 const d=f.detail,face=f.move(0,0,w*.5)
 for(const t of [-1,1])curtain(f.move(w*.5*t,0,0,t,0),w,top+2.993,{rail:metal,step:1.226,tint:outer})
 curtain(f.move(0,0,-w*.5,0,-1),w,top+2.993,{rail:metal,step:1.226,tint:outer})
 curtain(face,w,top+2.993,{rail:metal,tint:outer})
 for(const h of [0,top]){
  face.block(0,h,.115,w*.823,2.472,.143,p.iron)
  for(const t of [-1,1]){
   face.detail.block(t*w*.167,h,.208,w*.323,2.198,.058,p.alum,6)
   face.detail.block(t*w*.167,h+1.17,.242,w*.159,.756,.055,p.coal)
   face.detail.block(t*w*.167,h+1.202,.275,w*.14,.68,.018,p.glass)
  }
  k.art.label('Elevator','',undefined,undefined,156)(face,0,h+2.239,.202,w*.676,.197)
  d.block(side*w*.442,h+1.094,w*.5+.126,.087,.132,.043,p.orange,16)
 }
 f.block(0,0,0,w*.811,2.104,w*.775,p.steel,6)
 f.block(0,top+2.992,0,w+.279,.313,w+.279,metal,6)
}


// Cast or rolled ribs surround a barrel skylight. The near batch picks up
// the narrow glazing bars and the smaller return on each rib.
export function vault(f,length,width,rise,{
 color=p.enamel,rib=p.steel,step=6.16,sky=.36,open=false,tiles=6,edges=true,n=14
}={}){
 const points=[]
 for(let j=0;j<=n;j++){
  const a=PI*(j/n-.5)
  points.push([rise*cos(a),width*.5*sin(a)])
 }
 const m=ceil(length/step),s=length*.5
 for(let j=0;j<n;j++){
  const [a,z]=points[j],[b,Z]=points[j+1]
  const window=sky>=1||Math.abs((j+.5)/n-.5)<sky*.5
  const panel=[f.p(-s,a,z),f.p(-s,b,Z),f.p(s,b,Z),f.p(s,a,z)]
  if(window)f.detail.glaze(panel,p.sky)
  else {
   const span=length/2.4
   f.poly(panel,color,tiles,[0,0,0,.67,span,.67,span,0],.94+j%2*.06)
  }
  if(j&&window)f.detail.block(0,a-.029,z,length,.047,.045,rib)
  if(!open)for(const x of [-s,s])f.detail.glaze([
    f.p(x,0,z),f.p(x,0,Z),f.p(x,b,Z),f.p(x,a,z)
   ],p.glass)
 }
 for(let i=0;i<=m;i++){
  const x=length*(i/m-.5),r=i===0||i===m?.171:.094
  for(let j=0;j<n;j++){
   const [a,z]=points[j],[b,Z]=points[j+1]
   f.beam([x,a,z],[x,b,Z],r,rib,4)
  }
  if(!i||i===m){
   if(!open)for(let j=1;j<n;j++){
    const [h,z]=points[j]
    f.detail.block(x,0,z,.082,h,.071,rib)
   }
  }
 }
 if(edges)for(const t of [-1,1]){
  f.block(0,-.242,t*width*.5,length+.232,.311,.31,rib)
  f.detail.block(0,-.24,t*(width*.5-.559),length,.077,.127,p.glow,16)
 }
}

export function bridge(f,length,width,height=3.415,{metal=p.enamel,frame=p.rail,glass=p.sky}={}){
 f.block(0,-.567,0,length,.558,width+.45,p.smoke,4)
 f.block(0,-.263,0,length,.259,width+.516,metal,6)
 f.block(0,height,0,length,.294,width+.681,metal,6)
 f.block(0,height+.252,0,length+.096,.121,width+.755,frame)
 const n=ceil(length/3.764)
 for(const t of [-1,1]){
  const g=f.move(0,0,t*width*.5,0,t)
  curtain(g,length,height,{rail:frame,tint:glass,step:1.841,bottom:.506})
  for(let j=0;j<n;j++){
   const a=(j/n-.5)*length,b=((j+1)/n-.5)*length,y=j%2?.352:height-.132
   g.beam([a,y,.143],[b,height+.221-y,.143],.091,metal,5)
   g.detail.block((a+b)/2,height-.171,-.581,(b-a)*.737,.116,.141,p.glow,16)
   g.detail.block((a+b)/2,.985,-.253,b-a,.074,.081,p.alum)
  }
 }
}

export function handrail(k,f,width,metal=p.steel){
 const n=ceil(width/2.572)
 f.block(0,1.076,0,width,.073,.078,metal)
 for(let i=0;i<=n;i++){
  const a=width*(i/n-.5)
  f.detail.block(a,-.156,0,.072,1.274,.086,metal)
  if(i)k.art.barrier(f,a-width*.5/n,.058,0,width/n,1.013)
 }
}
