// Recessed Boston brick fronts. Dimensions in metres along the
// facade. Keep Flemish courses continuous across cut stone heads.
import {stonework} from '../stonework.js'
import {dice} from '../architectural.js'

const cream=0xe4dcc5,stone=0xb9b3a7,iron=0x272525,ebony=0x222429,ivory=0xefe8d4
const {sin,cos,PI,min,max,ceil}=Math
const ends=[-1,1]
export function masonry(B,f,F,D,color,seed=201){
 const {p,block,panel}=f,detail=F.block,rand=dice(seed)
 const {curve}=stonework(B,null),trim=stonework(D,null).curve

 function wall(l,r,y,Y,tone=color,a=y,A=Y){
  if(r-l<.0005||max(Y-y,A-a)<.0001)return
  const xy=[[l,y],[r,a],[r,A],[l,Y]]
  const ao=k=>.882+min(1,max(0,k+1)*.45)*.118
  B.poly(xy.map(([x,v])=>p(x,v,0)),tone,2,xy.flatMap(([u,v])=>[u/1.661,v/1.48]),[ao(y),ao(a),ao(A),ao(Y)])
 }
 // Face of a window, door or fan. The opening is actually cut out
 // of the wall. The reveals are visible even at a grazing angle.
 function cut(x,b,s,w,d,inside=0x97705a,arched=false){
  const r=w*.5
  for(const k of ends){
   const l=x+k*r
   B.poly([p(l,b,-d),p(l,b,0),p(l,s,0),p(l,s,-d)],inside,0,null,k<0?.71:.84)
  }
  if(!arched)B.poly([p(x-r,s,0),p(x+r,s,0),p(x+r,s,-d),p(x-r,s,-d)],inside,0,null,.6)
  else for(let i=0,n=w>1.6?32:18;i<n;i++){
   const P=(j,D)=>p(x-r*cos(j*PI/n),s+r*sin(j*PI/n),D)
   const a=s+r*sin(i*PI/n),A=s+r*sin((i+1)*PI/n)
   wall(x-r*cos(i*PI/n),x-r*cos((i+1)*PI/n),a,s+r,color,A,s+r)
   B.poly([P(i,0),P(i+1,0),P(i+1,-d),P(i,-d)],inside,0,null,.667)
   B.poly([P(i,-d),P(i+1,-d),p(x,s,-d)],0x495152,8)
  }
 }
 // Each vertical strip has one window per floor. Its brickwork
 // and lintels share the same plane as the narrow connecting piers.
 function pier(x,w,base,cap,rows){
  const l=x-w*.5,r=x+w*.5
  let y=base
  for(const a of rows){
   const [b,s,width,callback,arc=false]=a
   const Y=s+(arc?width*.5:0)
   wall(l,r,y,b)
   wall(l,x-width*.5,b,Y)
   wall(x+width*.5,r,b,Y)
   callback(x,b,s,width,arc)
   y=Y
  }
  wall(l,r,y,cap)
 }
 function consoleAt(x,y,k=1){
  const size=.38*k
  const profile=[[.49,.02,.139],[.52,.077,.172],[.66,.195,.194],[.56,.23,.192],[.58,.318,.252],[.63,.343,.274]]
  for(let i=1;i<profile.length;i++){
   const a=profile[i-1],b=profile[i]
   const q=(row,K,d)=>F.p(x+K*row[0]*size,y+row[1]*k,(d?row[2]:.028)*k)
   D.poly([q(a,-1,1),q(a,1,1),q(b,1,1),q(b,-1,1)],i===2?stone:ivory)
   for(const s of ends)D.poly([q(a,s,0),q(a,s,1),q(b,s,1),q(b,s,0)],cream)
  }
  for(const delta of [-.128,0,.128]){
   trim(F,x+delta*k,y+.22*k,.211*k,.04*k,.023*k,cream,{steps:8,depth:.054*k})
   for(const s of ends)detail(x+k*(delta+s*.036),y+.116*k,.195*k,.029*k,.11*k,.056*k,cream)
  }
  detail(x,y+.339*k,.113*k,1.42*size,.063*k,.418*k,ivory)
 }
 function head(x,y,w,style=1){
  block(x,y,-.041,w+.268,.241,.225,cream,4)
  if(!style)return
  if(style===1||style===3){
   block(x,y+.232,.008,w+.363,.069,.265,ivory)
   detail(x,y+.305,.042,w+.425,.033,.309,cream)
   if(style===3)for(let i=-9;i<=9;i++)detail(x+i*(w+.31)/19,y+.176,.106,.042,.064,.046,stone)
  }else{
   for(const k of ends){
    const L=x+k*(w*.5+.127)
    D.poly([p(L,y,.074),p(L+k*.165,y+.237,.074),p(L-k*.009,y+.237,.074)],cream)
   }
   consoleAt(x,y,.867)
  }
 }
 function voussoirs(x,y,w,Y,keys=false){
  const r=w*.5
  curve(f,x,y,.088,r,.214,cream,{depth:.147,alt:0xd5cdbd,steps:20})
  trim(F,x,y,.119,r+.172,.051,ivory,{steps:20,depth:.079})
  trim(F,x,y,.104,r+.026,.038,stone,{steps:20,depth:.044})
  for(const k of ends){
   const a=x+k*(r+.11)
   block(a,Y,.009,.222,y-Y,.119,cream,4)
   for(let j=0;j<5;j+=2)detail(a+k*.132,Y+(y-Y)*j/5,.001,.092,(y-Y)/5,.097,cream,4)
   block(a,y-.056,.022,.362,.071,.184,stone)
   block(a,y+.012,.073,.408,.074,.197,ivory)
  }
  if(keys)consoleAt(x,y+r-.058)
 }
 function sash({trimColor=0x484748,bars=false,shutters=false,box=false,flowers=false,style=1,lights=3,lit=false,lintel=true}={}){
  return (x,b,s,w,arc)=>{
   const h=s-b,r=w/2,t=trimColor,d=.148,archTop=s+(arc?r:0)
   cut(x,b,s,w,d,0x826453,arc)
   panel(x,b,-d,w,h,lit?0xc6baa0:rand()<.5?0x687072:0x73818a,lit?11:8)
   for(const k of ends){
    block(x+k*(r-.036),b,-.112,.067,h,.067,t)
    detail(x+k*(r-.079),b,-.105,.021,h,.065,stone)
    if(shutters){
     const a=x+k*(r+.292*w)
     block(a,b,.062,.473*w,archTop-b,.092,ebony)
     F.panel(a,b+.084,.112,.38*w,h-.168,0x44494c,7)
     for(const v of [.5,.73])detail(a,b+h*v,.124,.39*w,.061,.026,ebony)
    }
   }
   for(const level of [b+.023,b+h*.507,s-.071])block(x,level,-.091,w-.032,.061,.062,t)
   const color=lights>2?0xafaca0:t
   for(let i=1;i<lights;i++){
    const a=x+(i/lights-.5)*(w-.166)
    detail(a,b+.068,-.122,.019,h-.117,.037,color)
    if(arc)detail(a,s,-.125,.019,Math.sqrt(r*r-(a-x)**2),.031,color)
   }
   if(lights>1)for(const k of [.25,.75])detail(x,b+h*k,-.118,w-.11,.018,.034,color)
   if(arc){
    voussoirs(x,s,w,b,true)
    curve(f,x,s,-.086,r-.086,.084,t,{depth:.065})
    F.panel(x,s+r*.56,-.109,w*.748,.018,color)
   }else if(lintel)head(x,s,w,style)
   block(x,b-.084,-.014,w+(arc?.67:.244),.094,.322,stone,4)
   detail(x,b-.012,.006,w+(arc?.657:.286),.022,.36,cream)
   if(bars){
    for(let i=0,n=ceil(w/.172);i<=n;i++)detail(x+w*(i/n-.5),b,-.022,.024,h,.033,ebony)
    for(const q of [.167,.78])detail(x,b+h*q,-.028,w,.026,.022,ebony)
   }
   if(box||flowers){
    block(x,b+.024,.099,w+.127,.161,.253,iron)
    detail(x,b+.161,.112,w+.178,.027,.283,ebony)
    if(flowers)for(let i=0;i<59;i++){
     const a=x+(rand()-.5)*w,high=rand()*.323
     const c=i%6?i%3===0?0x476234:0x718542:i%5?0xd25354:0xf4abaf
     F.lathe(a,.052+rand()*.192,[[.003,b+.102],[.062,b+.177+high],[0,b+.246+high]],c,4)
    }
   }
  }
 }
 function cornice(x,y,w,col=cream){
  for(const [l,h,r,c] of [[-.447,.059,.108],[ -.376,.209,.106],[ -.163,.073,.211],[ -.078,.102,.33],[.025,.068,.379,stone],[.092,.054,.307,0x736961]]){
   block(x,y+l,r*.5-.035,w+.09,h,r+.121,c??col)
  }
  const n=ceil(w/.185)
  for(let i=0;i<n;i++){
   const a=x+w*((i+.5)/n-.5)
   detail(a,y-.204,.198,.082,.087,.113,col)
   if(i%4===1){
    detail(a,y-.366,.154,.218,.147,.191,col)
    detail(a,y-.319,.216,.119,.205,.153,col)
   }
  }
 }
 return {wall,cut,pier,consoleAt,head,voussoirs,sash,cornice}
}
