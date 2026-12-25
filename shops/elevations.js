import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'
const {max,min,round,ceil,sin,cos,PI}=Math
const putty=0xe0d1b5,stone=0xb6a48d,dark=0x302e30,iron=0x252628,glass=0xf1f5fb

// House ornaments in shop coordinates. The face may start several metres
// behind an extended display or project past it (e.g. an oriel or arcade).
export function windowUnit(f,x,base,z,w,h,trim,options={}){
 const {panel,block}=f
 const {frame=iron,sashes=1,lintel=.119,headers=false,divide=.568,reflect=glass}=options
 panel(x,base-.077,z,w+.194,h+.166,0x493a31)
 block(x,base+h+.036,z+.034,w+.386,lintel,.219,trim)
 block(x,base-.149,z+.056,w+.345,.135,.296,trim)
 panel(x,base,z+.017,w,h,reflect,11)
 for(let j=0;j<=sashes;j++){
  const X=x+w*(j/sashes-.5)
  block(X,base,z+.052,.076,h,.09,frame)
  if(headers&&(j===0||j===sashes))block(X+(j===0?-.113:.113),base-.063,z+.035,.152,h+.216,.145,trim,5)
 }
 if(divide)block(x,base+h*divide,z+.086,w,.064,.102,frame)
 if(options.muntins){
  for(let j=0;j<sashes;j++)block(x+w*((j+.5)/sashes-.5),base,z+.069,.024,h,.043,frame)
  for(const i of [.267,.792])block(x,base+h*i,z+.069,w,.022,.041,frame)
 }
 if(options.apron){
  const h=min(.434,base-.2)
  panel(x,base-.188-h,z-.012,w-.046,h,trim,4)
  panel(x,base-.12-h,z+.002,w-.187,h-.124,options.apron,0,.86)
 }
 if(options.balcony){
  const len=w+.434
  block(x,base-.241,z+.258,len,.118,.683,trim)
  for(let i=0;i<=round(len/.148);i++)block(x+len*(i/round(len/.148)-.5),base-.15,z+.582,.023,.877,.032,iron)
  for(const y of [base-.059,base+.63,base+.721])block(x,y,z+.579,len+.059,.032,.048,iron)
  for(const side of [-1,1])block(x+side*len*.5,base+.721,z+.338,.028,.038,.641,iron)
 }
}
export function cornice(f,x,y,z,w,base,cap,count=0){
 f.block(x,y-.362,z-.045,w,.188,.343,base,5)
 f.block(x,y-.182,z+.096,w+.071,.069,.436,cap)
 f.block(x,y-.113,z+.177,w+.135,.124,.532,base)
 f.block(x,y+.011,z+.245,w+.16,.061,.635,cap)
 if(count)for(let i=0;i<count;i++)f.block(x+w*((i+.5)/count-.5),y-.351,z+.224,.119,.183,.32,base)
}
export function upper(ctx,q,o={}){
 const {f,B}=ctx
 const {from=-q.width*.5,to=q.width*.5,start=q.height-.082,top=16.4,body=0xb58261,
  shade=stone,frame=iron,grain=2,depth=.196,levels=4,n=3,size=.64,sill=.16,lit=.685,
  sashes=1,header=false,pier=false,muntins=false,balcony=0,band=0,arch=0,quoin=false,
  division=.522,recess=.506,cap=shade,trim=.158}=o
 const {panel,block}=f
 const X=(from+to)*.5,w=to-from
 const {curve}=stonework(B)
 const pitch=(top-start-.25)/levels,width=(w-2*trim)/n
 block(X,start,depth-recess/2,w,top-start,recess,body,grain)
 const glassAt=depth+.042
 for(let k=0;k<levels;k++){
  const h0=start+pitch*k
  if(k&&band){
   block(X,h0-.094,depth+.056,w,.211,.15,band)
   block(X,h0+.111,depth+.14,w,.059,.235,shade)
  }
  const tol=sill*pitch,H=lit*pitch
  for(let j=0;j<n;j++){
   const x=from+trim+width*(j+.5),W=size*width
   const y=h0+tol
   windowUnit(f,x,y,glassAt,W,H,shade,{frame,sashes,headers:header,divide:division,muntins,balcony:balcony&(1<<k),apron:o.apron,lintel:o.lintel})
   if(pier)block(x-width*.5,y-tol,depth+.076,(1-size)*width*.466,pitch,.172,pier,grain)
   if(arch&(1<<k)){
    const R=W*.498,Y=y+H
    curve(f,x,Y,glassAt+.196,R,.11,shade,{depth:.194})
    for(let i=0;i<12;i++){
     const p=j=>f.p(x+R*cos(j*PI/12),Y+R*sin(j*PI/12),glassAt+.077)
     B.poly([p(i),p(i+1),f.p(x,Y,glassAt+.079)],0x42484e)
    }
   }
   if(o.keys){
    const t=y+H+.061
    for(let j=-1;j<=1;j++){
     const a=x+W*j*.416
     B.poly([f.p(a-.086,t,depth+.183),f.p(a+.086,t,depth+.183),f.p(a+.166+j*.119,t+.244,depth+.183),f.p(a-.166+j*.119,t+.244,depth+.183)],shade)
    }
   }
  }
 }
 if(pier)block(to-trim,start,depth+.077,(1-size)*width*.466,top-start,.171,pier,grain)
 for(const x of [from+.106,to-.11]){
  if(header||grain!==2)block(x,start,depth+.054,.218,top-start,.168,shade,grain)
  if(quoin){
   const n=ceil((top-start)/.389),h=(top-start)/n
   for(let j=0;j<n;j++)block(x+(x<X?.033:-.033),start+h*j,depth+.084,j%2?.32:.511,h-.027,.184,shade,5)
  }
 }
 if(o.crown!==false)cornice(f,X,top,depth,w,shade,cap,o.dentils?round(w/.326):0)
}
export function gilded(ctx,f,name,x,y,z,w,h,fg='#bfad86',font='bold'){
 const sign=ctx.signs.plate('engraved'+name,Math.min(978,Math.max(167,name.length*48)),87,(c,W,H)=>{
  c.shadowOffsetX=1;c.shadowOffsetY=2;c.shadowBlur=2;c.shadowColor='#1d140b9a'
  ink(c,name,W/2,45,52,W-4,fg,font)
 })
 sign(f,x,y,z,w,h)
}
export function finials(f,l,r,y,z,n,trim=putty){
 for(let j=0;j<=n;j++){
  const x=l+(r-l)*j/n
  f.lathe(x,z,[[.119,y],[.106,y+.108],[.077,y+.135],[.096,y+.273],[.052,y+.403],[.066,y+.439],[.098,y+.476]],trim,6)
 }
 f.block((l+r)*.5,y+.475,z,r-l+.316,.119,.239,trim)
}

// A masonry arch with a recessed fanlight and individually spaced mullions.
export function fanlight(B,f,x,y,z,r,c,options={}){
 const {p,block}=f
 const {curve}=stonework(B)
 const {rib=dark,trim=stone,steps=24,depth=.241,bays=5,lip=.113,mid=false}=options
 const at=i=>p(x+r*cos(i*PI/steps),y+r*sin(i*PI/steps),z)
 for(let i=0;i<steps;i++){
  const uv=i=>[.5+.49*cos(i*PI/steps),.023+.96*sin(i*PI/steps)]
  B.poly([p(x,y,z),at(i),at(i+1)],0xf2f0ef,11,[.5,.023,...uv(i),...uv(i+1)])
 }
 for(let i=1;i<bays;i++){
  const dx=r*(2*i/bays-1),h=Math.sqrt(r*r-dx*dx)
  block(x+dx,y,z+.038,.071,h,.086,rib)
 }
 if(mid)block(x,y+r*.31,z+.038,r*1.903,.062,.088,rib)
 curve(f,x,y,z+.089,r-.056,.059,rib,{steps,depth:.097})
 curve(f,x,y,z+depth,r,.152,c,{steps,depth,alt:options.alt})
 curve(f,x,y,z+depth+.043,r+.152,lip,trim,{steps,depth:.193})
 block(x,y-.041,z+.058,r*2,.083,.131,rib)
}
export function balustrade(f,x,y,z,w,h=.871,c=iron){
 const {block}=f
 const n=round(w/.127)
 for(let j=0;j<=n;j++)block(x+w*(j/n-.5),y,z,.023,h,.027,c)
 for(const Y of [y+.077,y+h-.131,y+h-.015])block(x,Y,z,w+.079,.033,.043,c)
}
export function pediment(B,f,x,y,z,w,h,c=putty){
 const {p,block,beam}=f
 B.poly([p(x-w/2,y,z),p(x+w/2,y,z),p(x,y+h,z)],c,5)
 block(x,y-.083,z,w+.15,.156,.367,c)
 for(const d of [-1,1])beam([x,y+h,z+.084],[x+d*w*.536,y,z+.084],.103,c,5)
}

// Local, splayed panels for an oriel, bay window or corner shop.
// Every facet has its own sill, upright sash and projecting lintel.
export function insetFrame(B,f,left,near,right,far){
 const [x,y,z]=f.p(left,0,near),[X,Y,Z]=f.p(right,0,far)
 const w=Math.hypot(X-x,Z-z)
 return [B.frame((x+X)/2,(z+Z)/2,(X-x)/w,(Z-z)/w,y),w]
}
export function oriel({B,f},x,y,d,w,h,o={}){
 const {proud=1.002,center=.486,body=0xb06b50,shade=putty,frame=iron,levels=3,
  grain=2,sashes=1,lit=.634,sideSash=1,division=.507,base=.161,panels=0,trim=.368,
  muntins=false,glazed=0,brackets=true}=o
 const a=w*.5,u=w*.5*center
 const rim=[[-a,0],[-u,proud],[u,proud],[a,0]]
 const point=(i,Y)=>f.p(x+rim[i][0],Y,d+rim[i][1])
 const pitch=(h-.24)/levels
 for(let i=0;i<3;i++){
  const [g,L]=insetFrame(B,f,x+rim[i][0],d+rim[i][1],x+rim[i+1][0],d+rim[i+1][1])
  g.block(0,y,-.099,L+.074,h,.218,body,grain)
  for(let k=0;k<levels;k++){
   const Y=y+pitch*k
   const C=i===1?sashes:sideSash
   if(C>0)windowUnit(g,0,Y+pitch*base,.032,L-Math.min(trim,L*.415),pitch*lit,shade,
    {frame,sashes:C,muntins,divide:division,apron:panels,reflect:glazed||glass})
   g.block(0,Y,.042,L+.12,.128,.207,shade,5)
  }
  g.block(0,y+h-.278,.017,L+.139,.187,.291,shade)
  g.block(0,y+h-.091,.081,L+.213,.139,.371,shade)
  if(brackets)for(let j=0;j<3;j++){
   const X=L*(j-1)*.343
   g.block(X,y+h-.446,.059,.121,.193,.196,shade)
  }
 }
 for(const k of [0,1])B.poly([0,1,2,3].map(i=>point(i,y+h*k)),k?0x474344:0x61504b)
 if(brackets)for(const s of [-1,1])f.beam([x+s*u*.926,y-.575,d],[x+s*u,y-.009,d+proud*.857],.106,shade,4)
}
