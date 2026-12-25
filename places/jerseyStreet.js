// Jersey Street runs along local +x from Brookline toward Van Ness.
// The municipal surface joins two lots across Arthur's Way into one
// polyhedron. Keep its walk-through link and roofline, cutting only below
// the shop lintels. The western streetwall faces the ballpark along -z.
import {frontage} from './frontage.js'
import {host} from './entry.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'
import {glassEntry,glassWall} from '../shops/flagships.js'
import {dice} from '../architectural.js'
const {cos,sin,PI,max,abs,round}=Math
const ivory=0xe1ddd3,cream=0xf0ede2,lime=0xc7bfb0,metal=0x656d6a,black=0x292a29,pine=0x20483f,trim=0x487268,navy=0x192c4a,light=0x35538c,red=0xbc2537
const blue='#122644',white='#fff7e6',sox='#d83542',slab='900 54px Georgia'
export function jerseySurvey(stores,data,blocks,plan){
 const r=host(blocks,71690)
 if(!r)return
 // The raised edge in this mesh is almost two metres above the
 // flat roof. The fluted corner ends just above the second floor.
 for(let i=0;i<r.verts.length;i+=3){
  if(r.verts[i+1]!==772)continue
  const {a,d}=plan.local(r.X+r.verts[i]*.02,r.Z+r.verts[i+2]*.02)
  if(a<.14&&a>-42&&d>-29.94)r.verts[i+1]=686
 }
 r.trimmed=(x,z)=>{
  const {a,d}=plan.local(x,z)
  return d>-36.32&&a<78&&a>-44
 }
 const annex=host(blocks,71808)
 if(annex)annex.trimmed=()=>true
 const u=-cos(plan.yaw),v=sin(plan.yaw)
 for(const [l,b,k,top]of [[-18.23,-12.681,18.7,8.2],[10.38,34.03,17.28,8.309],[34.86,69.87,18.5,8.25]]){
  const {x,z}=plan.world(.5*(l+b),-k)
  ;(r.outlets??=[]).push({x,z,u,v,datum:2.6,depth:2.87,width:b-l,cut:top-2.6,opt:{joint:0,clearance:1.5}})
 }
 stores.rows=stores.rows.filter(a=>!(a[3]===71690&&/Dunkin/.test(a[0])))
 for(const q of stores.rows){
  if(q[3]===2371&&q[0]==='The Sausage Guy'||q[3]===17268||q[3]===71690&&q[0]!=='Fenway Johnnies')q[10]='custom'
 }
}
function awning(ctx,x,y,z,w,d,h,col,drawer,valance=.24){
 const {B,f}=ctx,L=x-w*.5,R=x+w*.5
 const v=[[L,y,z+d],[R,y,z+d],[R,y+h,z],[L,y+h,z]].map(p=>f.p(...p))
 if(drawer)drawer.face(v)
 else B.poly(v,col,4,[0,0,w/2.4,0,w/2.4,.65,0,.65])
 f.block(x,y-valance,z+d-.02,w,valance+.018,.051,col)
 f.block(x,y-valance+.024,z+d+.008,w,.019,.008,0xffffff,4)
 for(const a of [L+.057,R-.057]){
  f.beam([a,y-.053,z+d-.07],[a,y+h-.049,z],.033,metal,5)
  f.beam([a,y-valance,z],[a,y-.032,z+d-.072],.019,metal,5)
  f.beam([a,y-.047,z+d],[a,y-.048,z],.026,metal,5)
  f.beam([a,y+h-.052,z],[a,y-valance-.28,z],.032,metal,5)
 }
}
function workLight(f,x,y,z){
 f.block(x,y,z,.229,.181,.186,metal)
 f.beam([x,y+.092,z],[x,y+.147,z+.506],.033,metal,5)
 f.block(x,y+.08,z+.519,.363,.087,.221,black)
 f.block(x,y+.049,z+.527,.294,.054,.184,0xfff0c6,16)
}
function column(f,x,z){
 f.block(x,-.28,z,.905,.536,.939,lime,4)
 const ring=[[.441,.236],[.438,.361],[.404,.388],[.429,.435],[.371,.528],[.333,.597],[.315,7.911],[.356,7.958],[.348,8.017],[.391,8.114],[.449,8.149],[.451,8.21]]
 f.lathe(x,z,ring,cream,22)
 for(let j=0;j<22;j++){
  const a=2*PI*j/22
  f.beam([x+.329*cos(a),.513,z+.329*sin(a)],[x+.314*cos(a),7.953,z+.314*sin(a)],.026,ivory,4)
 }
 f.block(x,8.2,z,.929,.14,.935,cream,5)
}
function casing(f,y,x,w){
 for(const [h,d,b,col] of [[8.055,.296,.121,lime],[8.173,.373,.084,ivory],[8.243,.442,.101,cream],[8.341,.421,.141,ivory],[8.451,.305,.395,cream],[8.847,.676,.133,pine],[8.962,.799,.095,trim],[9.048,.856,.109,pine],[9.157,.763,.282,trim],[9.438,.872,.224,pine],[9.657,.867,.11,cream]]){
  f.block(x,y+h,.011,w+.106,b,d*2,col)
 }
}
function transom({f},x,w){
 f.block(x,4.338,.147,w+.054,3.815,.203,lime,4)
 f.block(x,4.679,.263,w-.221,3.197,.152,pine)
 f.block(x,4.51,.287,w+.134,.177,.313,cream,4)
 for(let j=0;j<3;j++){
  const l=x+(j-1)*w*.312
  f.panel(l,4.78,.354,.313*w,1.819,0xa99f8b,8)
  f.block(l,6.646,.323,.307*w,.769,.082,trim)
  if(j===1)f.panel(l,4.783,.371,.042,1.833,lime)
 }
 for(const h of [4.722,6.545,7.432])f.block(x,h,.355,w-.152,.112,.222,pine)
 for(const a of [-.47,-.21,.21,.47]){
  f.block(x+a*w,4.697,.361,.089,3.101,.204,pine)
  f.block(x+a*w,4.728,.472,.057,3.079,.059,trim)
 }
 f.block(x,4.466,.409,w+.06,.072,.261,lime,4)
 for(let j=0;j<w-.1;j+=.131)f.block(x-w/2+j,4.389,.366,.073,.076,.124,cream)
}
function shutter(f,x,y,z,w,h,style=pine){
 f.block(x,y-.488,z-.045,w,h+.488,.158,style,7)
 f.block(x,y,z+.06,w,.086,.087,black)
 for(const a of [-1,1])f.block(x+a*w/2,y-.352,z+.061,.119,h+.489,.119,black)
}

// Brookline corner. The shop floors follow the sidewalk while the office
// transoms and cornice stay level around the chamfer.
function cornerStore(K){
 const {S,art}=K,C=K.along(.02,18.682,-37.118,18.497,4.025)
 const corner=K.along(-37.118,18.497,-41.26,25.572,4.025)
 const side=K.along(-41.26,25.572,-20.4,58.9,4.025)
 const label=(s,font=slab,col=white,width=312)=>type(art,s,col,font,width,66)
 const draw=label('CORNER   STORE'),head=label('NEW ERA','italic 900 51px Arial')
 for(const [ctx,n]of [[C,6],[corner,1],[side,5]]){
  const straight=ctx===C,w=ctx.w/n,f=ctx.f
  casing(f,0,ctx.w/2,ctx.w)
  for(let i=0;i<n;i++){
   const x=(i+.5)*w
   const base=straight?-.398+.094*i:ctx===side?.022-i*.192:.143
   f.block(x,4.014,.072,w+.027,4.887,.197,ivory,5)
   for(const h of [-1,1]){
    const X=x+h*(w/2-.316)
    f.block(X,-1.41,.138,.66,9.512,.305,ivory,5)
    for(const y of [3.987,7.836,8.029])f.block(X,y,.264,.704,.156,.171,cream)
   }
   transom(ctx,x,w-1.138)
   if(i||straight)workLight(f,x-w/2+.093,5.301,.292)
   if(!straight||i!==2){
    const deep=straight&&!i
    shutter(f,x,base,.113,w-1.031,4.154-base,deep?0x222323:i===1?0x255845:0x596552)
    if(straight&&i===1){
     awning(ctx,x,2.897,.197,w-.251,1.457,.855,0x346b5a)
     f.block(x,3.737,.242,w-.257,.553,.462,0x366151)
     label('XFINITY ZONE','bold')(f,x,3.818,.486,4.581,.425)
     label('xfinity   |   B','italic bold',white)(f,x,.718,.221,4.168,1.09)
    }else{
     const last=straight&&i===5||ctx===corner||ctx===side&&!i
     f.block(x,3.53,.439,w-.807,.721,.779,deep?black:last?navy:trim)
     if(deep){
      head(f,x,3.579,.839,3.117,.539)
      label('NE','italic 900 73px Arial',white,116)(f,x,.683,.229,2.216,1.494)
     }
     if(last){
      draw(f,x,3.609,.846,w*.505,.486)
      for(const a of [-1,1])label(a>0?'COLLECTIBLES':'MEMORABILIA','900 48px Georgia',white,188)(f,x+a*.344*w,3.765,.846,w*.168,.234)
      if(ctx===corner)label('FENWAY','900 54px Georgia')(f,x,1.062,.209,3.04,.71)
     }
    }
   }else{
    const z=-1.096
    f.block(x,-.813,z,w+.069,5.203,.163,pine)
    f.block(x,3.477,-.591,w+.162,.555,1.619,pine)
    f.block(x,base-.71,-.641,w,.787,1.536,black)
    for(const k of [-1,1])f.block(x+k*(w/2-.57),-.851,-.803,.402,5.157,2.02,trim)
    f.block(x,base-.26,-.02,w-1.095,1.367,.509,pine)
    f.block(x,base+1.107,.022,w-.994,.121,.596,metal)
    for(let j=0;j<5;j++){
     const a=x+(j-2)*.918
     for(let i=0;i<4;i++)f.block(a,1.379+.273*i,-.796,.882,.188,.19,[0xf3d592,0xc22427,0xc9b38c][(i+j)%3])
     f.panel(a,.049,.243,.893,.719,red,4)
    }
    glassWall(ctx,x,1, .052,w-1.162,2.441,4,2,pine,.09)
    awning(ctx,x,2.941,.313,w-.321,1.46,.674,red,null,.334)
    label('The Best Sausage Co.','bold',white,362)(f,x,2.618,1.793,w*.697,.324)
    label('H O T   S A U S A G E','900',white)(f,x,.256,.254,3.622,.289)
    f.block(x,2.56,-.411,4,.106,.157,0xffe495,16)
   }
  }
 }
 for(const i of [.661,corner.w-.671])column(corner.f,i,.714)
 const narrow=K.frame(.173,18.83,0,-1,4.022).f
 for(const a of [-1,1]){
  const b=S.F(-.778,17.973,0,a,4.022)
  b.block(0,4.334,0,1.371,2.98,.167,black)
  head(b,0,4.92,.108,1.225,.244)
 }
 narrow.block(-6.9,-.766,.041,13.9,11.99,.228,ivory,5)
 shutter(narrow,-2.977,-.486,.197,5.225,3.617,black)
 narrow.block(-2.92,3.036,.411,5.416,.927,.94,black)
 head(narrow,-2.953,3.234,.903,3.136,.52)
}

// Painted script on the awning slopes. Keep the larger lettering legible
// even at the grazing angle of the approach from Van Ness.
function canvas(art,text,sub){
 return art.plate('canvas '+text,425,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [x,q]of [[0,'#101c37'],[.18,'#283b6c'],[.68,'#203368'],[1,'#152754']])g.addColorStop(x,q)
  rect(c,0,0,w,h,g)
  for(const x of [7,15,w-7,w-15])rect(c,x,0,1,h,'#b0baf139')
  c.font='900 69px Georgia';c.strokeStyle='#fef8ec';c.lineWidth=5;c.textAlign='center';c.textBaseline='middle'
  c.strokeText(text,w/2,48,w*.86)
  c.fillStyle=sox;c.fillText(text,w/2,48,w*.86)
  if(text==='RED SOX')rect(c,31,81,w-62,32,white,6)
  ink(c,sub,w/2,98,33,w*.739,text==='RED SOX'?blue:white,'900 34px Georgia')
 })
}
function startingNine(art){
 const title=art.plate('roster board',556,195,(c,w,h)=>{
  rect(c,0,0,w,h,blue)
  for(const x of [5,w-10])rect(c,x,4,5,h-8,sox)
  rect(c,5,5,w-10,5,sox);rect(c,6,h-10,w-12,5,sox)
  c.font='900 76px Georgia';c.strokeStyle=white;c.lineWidth=4;c.textAlign='center';c.textBaseline='middle'
  c.strokeText('BOSTON RED SOX',w/2,56,513)
  c.fillStyle=sox;c.fillText('BOSTON RED SOX',w/2,56,513)
  ink(c,'★      F E N W A Y   P A R K      ★',w/2,105,23,418,white)
  ink(c,'STARTING  LINE-UP',w/2,149,48,512,white,'900 52px Georgia')
 })
 // Original, fictional card illustrations. No photographic faces.
 const cards=Array.from({length:10},(_,i)=>art.plate('position '+i,94,162,(c,w,h)=>{
  rect(c,0,0,w,h,i%2?'#203660':'#1e3159')
  rect(c,4,4,w-8,h-8,'#bd9a54',11)
  rect(c,7,6,w-14,h-13,'#102036',9)
  ink(c,'BOSTON',47,17,13,69,white,'900 13px Georgia')
  rect(c,9,28,76,101,['#81b3ce','#64a099','#5b7287','#c98b6d'][i%4])
  function disk(x,y,r,col){
   c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()
  }
  const a=46+sin(i*17)*16
  disk(a,57,14,'#172336')
  rect(c,a-14,40,35,11,'#132132',6)
  rect(c,a-8,65,13,14,'#131c2e')
  disk(a,93,24,i%3?'#efe9d5':sox)
  rect(c,a-16,94,33,34,i%3?'#efe9d5':sox)
  ink(c,String(12+5*i),a,94,22,35,blue,'900')
  ink(c,['RF','SS','DH','1B','LF','3B','CF','C','2B','P'][i],47,143,18,58,white,'900 18px Georgia')
 }))
 return (f,x,y,z,w,h)=>{
  f.block(x,y-.079,z-.129,w+.187,h+.176,.247,black)
  title(f,x+w*.355,y,z+.022,w*.29,h)
  f.panel(x-w*.145,y,z+.009,w*.71,h,navy)
  for(let j=0;j<10;j++){
   const a=x-w*.46+.07*w*j
   cards[j](f,a,y+.072,z+.031,w*.066,h-.137)
   f.block(a-w*.035,y,z+.065,.041,h,.109,black)
  }
 }
}
function corrugated(f,x,y,z,w,h,col=0x718675){
 f.block(x,y,z-.069,w,h,.157,col,4)
 f.block(x,y+h-.042,z,w+.095,.141,.206,black)
 const n=round(w/.283)
 for(let i=0;i<n;i++)f.block(x+w*((i+.5)/n-.5),y,z+.039,.068,h,.083,col)
 f.block(x,y,z,w,.053,.189,metal)
}
function bullpen(K){
 const {art,S}=K,ctx=K.along(34.572,17.25,10.133,17.135,3.147),{f,w}=ctx
 const l=.546,r=w-.482
 f.block(w/2,-1.033,-1.512,w,1.39,3.634,0x929187,4)
 f.block(w/2,3.638,-1.12,w,1.723,2.967,0x303b3f,4)
 corrugated(f,w/2,8.472,.357,w+.236,6.342,0x4d6259)
 const lo=4.828
 f.block(w/2,lo,-.088,w+.389,3.891,3.683,metal,6)
 f.block(w/2,lo-.202,.66,w+.221,.234,2.365,ivory,6)
 for(let a=0;a<w;a+=.436)f.block(a,lo-.274,.9,.067,.086,1.705,lime)
 startingNine(art)(f,w/2,lo+.28,1.784,w-.103,3.401)
 for(const a of [.362,4.247,19.97,w-.36]){
  f.block(a,-.426,-.121,.655,5.816,.901,ivory,2)
  for(let k=0;k<2;k++)f.block(a,4.119+.211*k,.203,.821,.156,.564,cream,5)
 }
 for(const [a,b,food]of [[l,3.925,false],[4.512,19.585,true],[20.23,r,false]]){
  const x=(a+b)/2,W=b-a
  f.block(x,.268,-2.59,W+.372,3.994,.236,0x41291b,2)
  for(const side of [a,b])f.block(side,.243,-1.237,.247,3.719,2.71,black)
  if(!food){
   glassEntry(ctx,x,.41,-.039,2,W-.055,2.995,pine)
   type(art,a===l?'SINCE   1947':'TEAM  STORE',white,'900 35px Georgia',242,42,blue)(f,x,2.881,.106,W-.143,.461)
   type(art,'B',sox,'900 129px Georgia',149,154,white)(f,x,1.12,-2.467,1.485,1.44)
   continue
  }
  f.block(x,.261,-.093,W,.841,.282,pine)
  f.block(x,1.102,.099,W,.107,.546,0x946842,4)
  for(let j=0;j<6;j++){
   const a=x+W*((j+.5)/6-.5)
   f.block(a,.291,.088,W/6-.089,.748,.048,[navy,pine,red][j%3])
   type(art,['BOSTON','BULLPEN','KITCHEN + TAP'][j%3],white,'900 45px Georgia',219,53)(f,a,.494,.121,W/6-.31,.325)
   f.block(a,1.22,-1.898,W/6-.226,.133,.428,metal)
   f.block(a,2.359,-1.919,W/6-.329,.334,.362,0x3e3c38)
   f.block(a,2.341,-1.791,W/6-.453,.094,.154,0xffd585,16)
   for(let h=0;h<7;h++){
    const A=a+.21*(h-3)
    f.block(A,1.334,-1.877,.09,.249,.118,[0xa58149,red,0x79886f][(j+h)%3])
    f.block(A,1.572,-1.872,.052,.094,.043,lime)
   }
  }
  for(let k=1;k<3;k++)f.block(a+W*k/3,1.169,.021,.139,2.748,.343,pine)
  f.block(x,2.716,0,W,.492,.368,black)
  const menu=type(art,'ICE  COLD  BEER       BURGERS       HOT  DOGS       KIDS  MENU       FULL  BAR',white,'900',613,36)
  for(const s of [-1,1])menu(f,x+W*.25*s,2.811,.195,W*.452,.295)
  awning(ctx,x,3.423,.268,W+.107,1.914,.91,navy,null,.414)
  type(art,'THE  BULLPEN   KITCHEN  +  TAP',sox,'900 46px Georgia',603,53)(f,x,3.039,2.208,9.706,.357)
  const sign=type(art,'THE  BULLPEN','#ff7063','italic 900 58px Georgia',398,73)
  sign.face([f.p(x-2.73,3.555,1.955),f.p(x+2.73,3.555,1.955),f.p(x+2.73,4.128,.757),f.p(x-2.73,4.128,.757)])
  for(let j=0;j<19;j++){
   const a=x+.8*(j-9)
   f.lathe(a,1.917,[[.028,2.84],[.068,2.881,0xffe0a5,16],[.043,2.959],[.041,3.041]],black,6)
  }
 }
 const face=K.frame(7.313,18.36,0,1,3.545).f
 corrugated(face,7.7,-.208,.098,15.45,14.373,0x465f52)
 type(art,'B',sox,'900 241px Georgia',228,261,blue)(face,4.109,3.896,.234,6.728,7.569)
 const link=K.frame(7.316,26.412,-1,0,6.915).f
 corrugated(link,3.694,-.112,.05,7.509,5.994)
 link.block(3.698,-.158,-1.55,7.606,.219,3.269,metal,6)
 for(const x of [1.53,3.72,5.889]){
  link.block(x,1.683,.163,1.799,2.261,.115,trim)
  link.panel(x,1.802,.224,1.647,2.068,ivory,8)
  link.block(x,1.733,.265,.071,2.07,.078,black)
 }
 const corner=K.frame(10.203,18.279,-1,0,3.537).f
 corner.block(1.463,-.366,.06,3.018,5.174,.505,cream,5)
 type(art,'F E N W A Y   P A R K',white,'bold',267,42,'#364f43')(corner,1.501,1.84,.334,2.339,.319)
 ballMap(art)(corner,1.501,.362,.332,2.342,1.514)
 corrugated(corner,1.516,4.785,.223,2.933,9.29,0x4e6658)
 type(art,'STORE   →',blue,'bold',275,84,'#fffef3')(corner,1.492,2.566,.326,2.918,1.035)
 S.light(K.scene,21.316,14.262,4.043,0xffca96,.811)
}
function ballMap(art){
 return art.plate('visitor guide',288,174,(c,w,h)=>{
  rect(c,0,0,w,h,'#93242b')
  rect(c,6,6,w-12,h-12,'#efece3')
  c.save();c.translate(98,88);c.rotate(.309)
  c.fillStyle='#2a5245'
  c.beginPath();c.moveTo(-71,-47);c.lineTo(43,-58);c.lineTo(77,-31);c.lineTo(58,41);c.lineTo(23,56);c.lineTo(-60,50);c.fill()
  rect(c,-62,-43,102,82,'#cad7bf',16)
  rect(c,-20,9,27,27,'#ae8258',8)
  c.restore()
  for(let k=0;k<7;k++){
   rect(c,193,21+k*18,14,13,[sox,blue,'#345','#688','#112'][k%5])
   ink(c,['TICKETS','GATE A','RED SEATS','BOXES','TEAM SHOP','FOOD','GATE D'][k],240,27+k*18,9,58,blue)
  }
 })
}
function teamDisplays({f,art},x,w,y,seed){
 const rand=dice(seed+17324)
 const n=max(1,round((w-.24)/1.451))
 f.block(x,y,-2.352,w,3.502,.163,0x624b3e,2)
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5),width=w/n-.196
  f.block(a,y+.15,-2.144,width,2.554,.379,black)
  for(let j=0;j<5;j++){
   f.block(a,y+.331+.501*j,-1.852,width,.061,.346,metal)
   for(let k=-1;k<=1;k++){
    const c=a+.313*k,b=y+.406+.501*j
    const col=[red,navy,navy,cream,0x558d91][Math.floor(rand()*5)]
    f.lathe(c,-1.875,[[.143,b],[.144,b+.096],[.132,b+.132],[.073,b+.176],[.001,b+.181]],col,7)
    f.block(c,b,-1.727,.253,.024,.191,col)
    f.panel(c,b+.054,-1.723,.043,.044,cream)
   }
  }
  if((i+seed)%4===1)continue
  const j=seed+i,hue=[red,cream,navy,0x89b5cb][j%4]
  const t=y+.704,b=-.767
  f.beam([a,y,b],[a,t,b],.025,black,6)
  f.lathe(a,b,[[.206,t],[.174,t+.276],[.243,t+.531],[.189,t+.628],[.066,t+.699]],hue,11)
  for(const s of [-1,1])f.beam([a+s*.134,t+.549,b],[a+s*.319,t+.317,b],.103,hue,7)
  f.lathe(a,b,[[.063,t+.652],[.063,t+.72],[.081,t+.747],[.108,t+.855],[.089,t+.972]],0xd5c7af,8)
  f.lathe(a,b,[[.121,t+.932],[.129,t+.996],[.103,t+1.06],[.004,t+1.102]],j%3?navy:red,10)
  f.block(a,t+.93,b+.148,.217,.019,.136,j%3?navy:red)
  type(art,'BOSTON',hue===cream?sox:white,'900 28px Georgia',142,41)(f,a,t+.419,b+.239,.318,.091)
  type(art,String([9,14,34,8,45,26,6][j%7]),hue===cream?sox:white,'900 53px Georgia',86,71)(f,a,t+.122,b+.211,.199,.182)
  for(let k=0;k<3;k++)f.block(a,y+.081+k*.069,b+.071,.401,.063,.323,k===2?navy:k?cream:red)
 }
 f.block(x,y+2.837,-1.608,w,.091,.124,0xffe6b5,16)
}
function shopDoor(ctx,x,w,y,seed){
 const {f,art}=ctx
 for(const k of [x-w/2+.31,x+w/2-.31]){
  f.block(k,-.678,-1.127,.685,5.614,2.9,ivory,2)
  f.block(k,-.585,.168,.759,1.588,.446,lime,4)
  f.block(k,1,.213,.506,3.317,.426,cream,5)
  f.block(k,4.154,.322,.617,.303,.398,lime,5)
  for(const a of [-1,1])f.block(k+a*.207,1.109,.448,.037,2.999,.061,ivory)
 }
 f.block(x,-.709,-1.196,w, .708+y,2.99,0xaaa69d,4)
 f.block(x,y+3.047,-1.163,w,1.524,3.085,black,4)
 const width=w-.744,doors=width*.438
 f.block(x,y,-2.348,width,3.452,.217,0x6f4932,2)
 glassEntry(ctx,x,y+.03,-.068,4,doors,2.589,black)
 glassWall(ctx,x,y+2.619,-.068,doors,.51,4,1,black)
 for(let i=0;i<4;i++)f.block(x+doors*((i+.5)/4-.5),y+1.036,-.101,.631,.158,.088,0x8d948e)
 f.block(x,y+2.653,-1.467,doors-.149,.092,.188,0xfff1c6,16)
 type(art,'B O S T O N',white,slab,298,62,blue)(f,x,y+1.372,-2.212,doors-.285,.699)
 for(const side of [-1,1]){
  const a=x+side*(doors+width)*.25,W=(width-doors)/2
  teamDisplays(ctx,a,W,y,seed+(side<0?0:2))
  glassWall(ctx,a,y+.161,.035,W-.081,2.937,2,1,black)
  f.block(a,y,-.018,W,.236,.443,0x242c2c)
  f.block(a-side*W/2,y,-.671,.101,3.124,1.753,metal)
  const [t,s]=seed?(side>0?['SINCE','1947']:['SOUVENIRS','AND  GIFTS']):(side>0?['SOUVENIRS','AND  GIFTS']:['GAME USED','MEMORABILIA'])
  awning(ctx,a,3.49,.333,W,1.633,1.274,navy,canvas(art,t,s))
 }
 awning(ctx,x,3.49,.333,doors,1.633,1.274,navy,canvas(art,'RED SOX','T E A M   S T O R E'))
 for(const n of [-1,0,1])workLight(f,x+n*w*.327,4.978,.443)
 f.block(x,4.821,.195,width+.493,.233,.776,ivory,5)
 f.block(x,5.065,.208,width+.339,.142,.688,lime)
 f.block(x,5.201,.168,width+.186,.458,.451,cream,2)
 for(let h=0;h<w-.941;h+=.372)f.block(x-w/2+.688+h,5.327,.364,.168,.567,.255,ivory)
}
function teamStore(K){
 const ctx=K.along(70.513,18.286,34.049,18.696,3.017)
 const {f,art,w}=ctx
 const h=6.948
 f.block(w/2,4.532,-.139,w,2.512,.813,ivory,2)
 f.block(w/2,6.832,.096,w,.231,.584,cream)
 corrugated(f,w/2,h,.087,w,10.387,0x748571)
 for(let j=0;j<5;j++){
  const a=3.109+7.496*j
  f.block(a,8.057,.153,1.462,1.383,.153,cream)
  f.panel(a,8.103,.232,1.355,1.288,ivory,8)
  f.block(a,8.11,.269,.061,1.281,.074,ivory)
  for(const b of [7.291,9.481])f.beam([a+2.255,b,.127],[a+2.255,b,1.169],.036,black)
  const X=70.513-(a+2.255),Z=18.336+.0114*(a+2.255)
  for(const side of [-1,1]){
   const v=K.frame(X,Z-.621,0,side,3.017)
   v.f.block(0,7.322,.001,.991,2.115,.036,black)
   type(art,'SINCE',white,'900 25px Georgia',163,48)(v.f,0,8.611,.028,.877,.259)
   type(art,'’47',white,'900 54px Georgia',129,87)(v.f,0,8.048,.037,.708,.525)
  }
 }
 for(const [a,W]of [[1.833,3.743],[18.122,1.234],[34.66,3.766]]){
  f.block(a,-.65,-.913,W,7.372,2.496,cream,2)
  f.block(a,-.561,.279,W,.97,.352,lime,4)
  f.block(a,4.973,.317,W,.193,.269,ivory)
  if(W>2){
   f.block(a,5.61,.349,1.586,.867,.259,black)
   const poster=art.plate('game used',236,301,(c,w,h)=>{
    rect(c,0,0,w,h,'#dd3d42')
    rect(c,6,6,w-12,h-12,blue)
    for(const [i,s]of ['GAME USED','MEMORABILIA','Available in our','RED SOX','CLUBHOUSE'].entries())ink(c,s,118,[48,101,144,194,252][i],[48,44,19,56,50][i],212,i===2||i===4?white:sox,i===3?'900 48px Georgia':'900')
   })
   poster(f,a,.999,.374,2.886,3.57)
   workLight(f,a,4.8,.409)
  }else{
   f.block(a,.151,.382,.919,3.191,.151,lime)
   f.panel(a,.266,.471,.76,2.989,0x969481,7)
  }
 }
 shopDoor(ctx,10.591,14.058,.153,0)
 shopDoor(ctx,25.759,14.221,.772,1)
 // Wide landing with steps on its left and an accessible return ramp.
 f.block(22.314,-.368,1.098,7.264,1.138,2.51,0xaea99e,4)
 for(let i=0;i<4;i++){
  const z=2.345+(i+.5)*.307
  f.block(22.317,-.404,z,7.257,1.016-i*.156,.311,0x99968c,4)
  f.block(22.317,.57-i*.156,z+.124,7.281,.048,.067,cream)
 }
 for(const z of [.376,2.318]){
  const r=ctx.f
  r.beam([25.924,1.676,z],[33.538,.942,z],.034,black)
  for(let i=0;i<6;i++){
   const x=25.92+i*1.52
   r.beam([x,.608-.141*i,z],[x,1.672-.147*i,z],.034,black)
  }
 }
 for(const a of [18.774,21.425,25.785]){
  f.beam([a,1.689,.446],[a,1.689,2.308],.035,black)
  f.beam([a,1.689,2.308],[a,1.014,3.626],.035,black)
  for(const [z,y]of [[.456,.713],[2.316,.726],[3.536,.099]])f.beam([a,y,z],[a,y+.964,z],.036,black)
 }
 const points=[[25.883,.765],[33.538,.067],[33.538,-.297],[25.883,-.297]]
 for(const z of [.213,2.312])K.B.poly(points.map(([x,y])=>f.p(x,y,z)),lime,4)
 K.B.poly([f.p(25.883,.767,2.312),f.p(33.538,.069,2.312),f.p(33.538,.069,.213),f.p(25.883,.767,.213)],lime,4)
 for(let a=26;a<33.48;a+=.513)f.block(a+ .19,.274, -.015,.384,.08,.267,metal)
 K.S.light(K.scene,44.65,16.213,3.196,0xffedcc,.914)
 K.S.light(K.scene,60.419,16.011,3.012,0xffedcc,.943)
}
function annex(K){
 const {art,S}=K,ctx=K.along(96.312,15.995,76.27,15.856,3.104),{f,w}=ctx
 // The last scanner lane feeds the open bay under the Team Store awning.
 // Its returns screen the queue as it steps through the old shutter line.
 const bay=.7*w,L=bay-w/10,R=bay+w/10
 f.block(L/2,-.744,-1.332,L,6.106,3.013,pine)
 f.block((R+w)/2,-.744,-1.332,w-R,6.106,3.013,pine)
 f.block(bay,2.788,-1.332,R-L,2.574,3.013,pine)
 f.block(bay,-.744,-1.332,R-L,.717,3.013,0x615d53,4)
 f.block(bay,-.03,-2.702,R-L,2.833,.224,0x192320,4)
 f.block(bay,2.714,-.764,2.784,.068,.21,0xffedc9,16)
 const entry=bay-.54
 for(const s of [-1,1]){
  const edge=entry+s*.889
  f.block(edge,-.058,-.649,.156,2.863,1.942,trim)
  f.block(edge,-.067,.346,.225,2.912,.145,black)
 }
 // A lit rack of caps to one side of the opening.
 const rack=entry+1.751
 f.block(rack,-.05,-.682,1.476,2.849,.348,0x3e2c24,4)
 for(let j=0;j<4;j++){
  const y=.739+j*.381
  f.block(rack,y,-.213,1.469,.061,.628,0xc69a65,4)
  for(let n=0;n<4;n++){
   const x=rack+.347*(n-1.5),c=[navy,red,cream,navy][(n+j)%4]
   f.lathe(x,-.204,[[.117,y+.062],[.109,y+.168],[.068,y+.212],[0,y+.225]],c,9)
   f.block(x,y+.067,-.06,.189,.02,.146,c)
  }
 }
 S.post(82.83,18.536,.292)
 f.block(w/2,4.252,.269,w,.92,.617,navy)
 for(let j=0;j<5;j++){
  const a=w*((j+.5)/5)
  if(j===3)shutter(f,a,3.207,.247,w/5-.139,.429,0x596962)
  else shutter(f,a,-.081,.247,w/5-.139,3.717,0x596962)
  f.block(a-w/10,.026,1.643,.059,3.376,.054,pine)
 }
 for(let n=0;n<3;n++){
  f.block(w*(n+.5)/3,4.288,.585,w/3-.023,.834,.048,red)
  const s=type(art,['SOUVENIRS','TEAM   STORE','RED  SOX'][n],white,'900 54px Georgia',377,64,blue)
  s(f,w*(n+.5)/3,4.313,.623,w/3-.082,.781)
 }
 awning(ctx,w/2,3.337,.294,w+.204,1.455,.874,light)
 for(const x of [78,94])S.light(K.scene,x,15.138,3.51,0xffedc3,.575)
}
function returns(K){
 const {S}=K
 const {f,w}=K.along(61.55,54.292,70.642,18.264,3.022)
 f.block(w/2,-1.144,-.083,w+.312,8.013,.514,ivory,2)
 f.block(w/2,6.75,.078,w+.37,.247,.477,cream)
 corrugated(f,w/2,6.974,.121,w+.229,10.294)
 for(let i=0;i<4;i++){
  const x=3.44+i*7.315
  shutter(f,x,-.24,.203,5.873,4.176,0x455043)
  workLight(f,x,4.66,.313)
  f.panel(x+3.152,3.006,.185,.457,.529,0x993628)
 }
 const turn=K.along(34,18.792,34.518,17.118,3.134)
 turn.f.block(turn.w/2,-.257,.024,turn.w,7.315,.32,cream,2)
 corrugated(turn.f,turn.w/2,7,.127,turn.w+.107,10.313)
 const m=K.frame(10.136,17.082,0,-1,3.394)
 m.f.block(-.666,-.457,.122,1.413,5.434,.168,cream,2)
 corrugated(m.f,-.633,4.669,.071,1.579,9.667,0x506959)
 const angle=S.F(9.713,17.456,0,1,3.545)
 angle.block(.866,4.566,.09,1.866,9.756,.604,0x465f52)
}
function welcome(K){
 const {S,art}=K
 for(const x of [-35.85,85.53]){
  const y=S.Y(x,9.71)+6.473
  const f=S.F(x,9.424,0,1,y)
  for(const h of [0,1.325]){
   f.beam([-9.684,h+.741,0],[-5.133,h,0],.023,black)
   f.beam([5.133,h,0],[9.684,h+.642,0],.023,black)
  }
  f.block(0,0,0,10.247,1.325,.045,navy)
  for(const i of [-1,1]){
   const side=S.F(x,9.424,0,i,y)
   type(art,'★     F E N W A Y    P A R K     ★',white,'900 58px Georgia',670,78)(side,0,.136,.028,9.881,.952)
   type(art,'WELCOME  TO',white,'900',168,28)(side,0,1.017,.028,1.492,.206)
  }
 }
}
export function jerseyStreet(scene,g,mat,plan){
 const K=frontage(scene,g,mat,plan,2048)
 const {S}=K
 S.clear((x,z)=>z>12&&z<33&&x>-44&&x<98)
 cornerStore(K);bullpen(K);teamStore(K);returns(K);annex(K);welcome(K)
 parkEdge(K,g)
 for(const x of [-32.145,-16.207,-.943,15.13,31.187,47.261,63.491,79.514,88.103]){
  const z=14.154
  const f=S.ground(x,z),lo=4.859
  f.lathe(0,0,[[.235,-.15],[.23,.085],[.19,.144],[.161,.568],[.115,.641],[.074,.728],[.061,lo-.268],[.153,lo-.183],[.168,lo-.057],[.232,lo+.118,0xfff0cc,16],[.199,lo+.318,0xfff0cc,16],[.062,lo+.424,0xfff0cc,16],[.011,lo+.544]],pine,10)
  S.light(scene,x,z,5.104,0xffedc5,.863)
  S.post(x,z,.108)
 }
 K.finish('Arthur’s Way · corner concessions, lineup board and Jersey Street stores',392,28,14)
}

function parkEdge({S,scene,art},g){
 for(const a of [-4.325,14.413,31.358,52.885,71.474]){
  const z=4.961,F=S.ground(a,z),t=a>20?1.225:1.087
  S.tree(a,z,t,0xb0c471)
  Object.assign(g.planted.at(-1),{locust:true,sy:t*1.299})
  S.post(a,z,.381)
  S.surface([[a-1,z-.88],[a-1,z+.915],[a+1,z+.915],[a+1,z-.88]],0x463933,4,.071)
  for(const k of [-.975,.975]){
   for(const d of [-.845,.85])F.beam([k,0,d],[k,.56,d],.021,black,5)
   for(let j=0;j<9;j++){
    const q=j=>[k,.487-.184*sin(PI*j/9),-.847+j*1.695/9]
    F.beam(q(j),q(j+1),.011,black,4)
   }
  }
 }
 for(const x of [-28.07,-2.59,18.41,35.7,49.5,67.71,84.61]){
  const z=5.232,f=S.ground(x,z)
  f.lathe(0,0,[[.218,-.177],[.224,.122],[.168,.198],[.141,.489],[.073,.702],[.067,3.831],[.166,3.892],[.208,4.069,0xfff3dc,16],[.181,4.307,0xfff3dc,16],[.051,4.399,0xfff3dc,16],[.009,4.517]],trim,10)
  f.block(0,2.339,.047,.279,.507,.081,ivory)
  type(art,'TOW ZONE',sox,'900',128,32,'#fffdf1')(f,0,2.655,.093,.276,.13)
  for(let i=0;i<3;i++)f.panel(0,2.449+i*.062,.096,.189,.017,pine)
  S.light(scene,x,z,4.201,0xffecd2,.699)
  S.post(x,z,.125)
 }
 const old=g.sidewalkClaim,surface=g.walkY
 g.sidewalkClaim=(x,z)=>{
  if(old?.(x,z))return true
  if(abs(x+1937)>78||abs(z-873)>107)return false
  const [a,d]=S.local(x,z)
  return a>-41&&a<98&&(d>13.883&&d<18.985||d<6.129&&d>-.13&&a>19&&a<65)
 }
 g.walkY=p=>{
  const y=surface?surface(p):g.height(p.x,p.z)
  if(p.deck||abs(p.x+1939)>19||abs(p.z-899)>18)return y
  const [a,d]=S.local(p.x,p.z),x=70.513-a,z=18.286+.01124*x-d
  if(x>=18.495&&x<25.874&&z>-.091&&z<3.584)return max(y,3.732-max(0,(z-2.299)*.505))
  if(x>=25.847&&x<33.554&&z>-.092&&z<2.391)return max(y,3.732-(x-25.847)*.091)
  return y
 }
 for(const a of [18.774,21.425,25.785])for(const z of [.401,1.039,1.676,2.269,2.883,3.48])S.post(70.513-a,18.286+.01124*a-z,.092)
 for(let a=25.989;a<33.56;a+=.578)S.post(70.513-a,18.286+.01124*a-2.318,.073)
}
