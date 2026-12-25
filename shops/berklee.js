import {ink,rect} from '../panels.js'
import {bistro} from './showcases.js'
import {doorTree,boxFlowers} from './sidewalk.js'
import {balustrade,cornice,gilded,windowUnit,upper,oriel} from './elevations.js'
const {PI,cos,sin,round}=Math
const granite=0xb6aa99,white=0xf2ead7,sand=0xc7b599,dark=0x2e302d,red=0x944530
const limestone=0xcdbfa8,amber=0xc39660,soot=0x211e1c,cream=0xe2d2b8,metal=0x443d34

function beerGarden({B,f,micro,outside:q,signs},w){
 const {block,p}=f
 block(-8.59,-.173,-5.613,9.818,.25,11.823,0xab8e74,3)
 block(-13.186,-.329,-5.744,.372,2.094,11.706,red,2)
 for(let i=0;i<4;i++){
  const x=-7.32-1.939*i
  block(x,.006,.097,i===3?.779:.511,1.807,.505,red,2)
  block(x,1.812,.097,i===3?.866:.564,.067,.628,granite)
  if(i===3)break
  balustrade(f,x-.971,.616,.21,1.493,.824,dark)
  block(x-.939,.005,.111,1.765,.646,.418,red,2)
  if(i%2===0)boxFlowers(micro,q,x-.95,.12,1.278,1.413,soot)
 }
 for(const x of [-8.312,-10.656])for(let j=0;j<4;j++){
  const d=-1.237-2.23*j
  bistro(q,x,d,dark,0x96684b,.013,j)
  if(!j||j%2)continue
  q.lathe(x,d,[[.04,.668],[.034,2.631]],dark,6)
  for(let i=0;i<8;i++)B.poly([p(x,2.68,d),p(x+1.18*cos(PI*i/4),2.259,d+1.18*sin(PI*i/4)),p(x+1.18*cos(PI*(i+1)/4),2.259,d+1.18*sin(PI*(i+1)/4))],0x2d3132)
 }
 for(let k=0;k<3;k++){
  const z=-1.37-k*3.912
  block(-12.844,.013,z,.102,3.274,.11,dark)
  const start=-12.844
  const at=i=>[start+.565*i,3.288-.471*sin(PI*i/16),z]
  for(let j=0;j<16;j++){
   f.beam(at(j),at(j+1),.018,dark,4)
   const [x,y]=at(j)
   q.lathe(x,z,[[.02,y-.163],[.047,y-.138],[.04,y-.082],[.018,y-.073]],0xffecaf,5,16)
  }
 }
 const banner=signs.plate('dillons-side',631,73,(c,W,H)=>{
  rect(c,0,0,W,H,'#2c2724')
  ink(c,"DILLON’S",156,36,39,255,'#f5eee1','bold 51px Georgia')
  ink(c,'RESTAURANT AND BAR',460,38,22,283,'#fffff7')
 })
 block(-3.958,3.045,-4.929,.221,.787,7.11,soot)
 const [x,y,z]=p(-4.092,0,-4.929),[X,Y,Z]=p(-4.092,0,-3.929)
 banner(B.frame(x,z,X-x,Z-z,y),0,3.054,.033,7.068,.767)
}
function westStone(ctx,q){
 const {f}=ctx,{block}=f
 const {width:w,number:num,name}=q
 switch(num){
  case '899':
   upper(ctx,q,{top:14.919,body:0xcebda1,shade:sand,grain:5,n:2,levels:2,header:true,division:.655,sashes:3,band:limestone,lit:.736,pier:sand})
   for(const x of [-1,1]){
    block(x*(w/2-.247),-.138,.189,.548,14.713,.452,sand,5)
    for(let j=0;j<18;j++)block(x*(w/2-.247),j*.798,.25,.562,.067,.414,0xae9b82)
   }
   break
  case '903':
   upper(ctx,q,{top:9.934,body:0x98503c,shade:limestone,levels:1,n:2,muntins:true,lit:.617,keys:true,dentils:true})
   break
  case '909':case '911':{
   const side=num==='911'?1:-1
   const brick=side>0?0x854637:0xa04a35
   upper(ctx,q,{top:16.853,body:brick,shade:sand,frame:dark,levels:3,n:0,depth:.086,recess:1.26,dentils:true,band:0x8c4a35})
   oriel(ctx,side*1.244,4.243,.092,w-2.987,12.148,{body:brick,proud:1.431,center:.427,shade:side>0?0xb1896b:limestone,levels:3,muntins:true,panels:brick,sashes:2})
   for(let j=0;j<3;j++)windowUnit(f,-side*2.194,4.987+j*3.967,.188,1.327,2.502,limestone,{muntins:true,frame:dark})
   break
  }
  case '921':
   upper(ctx,q,{top:23.924,body:0x995a46,shade:sand,levels:5,n:5,keys:true,dentils:true,quoin:true,arch:16,lit:.608})
   break
  case '939':
   upper(ctx,q,{top:21.736,body:0x95432b,shade:limestone,levels:4,n:name?5:9,size:.774,sashes:2,pier:0x8f4935,lit:.721,muntins:true,dentils:true,band:0x96523a,depth:.247})
   if(name){
    block(4.028,5.05,.615,2.374,7.963,.308,0xb42327)
    for(let j=0;j<5;j++)block(3.84,6.247+j*.37,.821,1.239,.084,.069,white)
    gilded(ctx,f,'Berklee',4.028,10.727,.814,2.153,1.194,'#f9f1db','bold 57px Georgia')
   }
   break
  case '955':
   block(0,4.097,-.855,w,3.352,1.967,0x964831,2)
   for(let i=-1;i<=1;i++)windowUnit(f,i*2.198,4.742,.178,1.328,2.179,granite,{frame:dark,sashes:2})
   for(let j=0;j<11;j++)for(const s of [-1,1])block((w/2-.247)*s,j*.369,.255,.551,.348,.395,granite,5)
   cornice(f,0,4.394,.144,w,sand,granite,19)
   cornice(f,0,7.559,.144,w,0x4d5148,metal,28)
   beerGarden(ctx,w)
   break
 }
}

import {stonework} from '../stonework.js'
import {insetFrame,fanlight,finials,pediment} from './elevations.js'

function recital(ctx,q,entry){
 const {f,B,signs,r}=ctx,{block,panel,p}=f
 const {width:w,axis:x}=q,{column}=stonework(B)
 const main=q.kind==='college',left=x>-1074
 const n=main?5:left?6:7
 const top=x<-1097?18.896:22.883
 const body=0xb29069,sash=0x422e24,stone=0xcabdac
 const d=main?.173:left?.126:.95
 const levels=x<-1097?4:5
 const width=w/n
 block(0,3.723,d-1.032,w,top-3.802,2.163,body,1)
 const l=w/2
 r.block(0,-.127,-2.345,w,.529,4.991,stone)
 r.block(0,.291,-3.361,w,3.997,.286,0x6f5037)
 r.block(0,3.641,-1.419,w,.524,3.966,0xcdb594)
 for(let i=0;i<=n;i++){
  const X=i*width-l
  if(i>0&&i<n)block(X,-.044,d-.427,width-1.744,4.147,1.126,stone,5)
  else block(X+(i?-1:1)*.25,-.183,d-.44,.551,4.267,1.117,stone,5)
  if(i===n)continue
  const x=X+width/2
  const front=main&&i===2
  if(front){
   entry(ctx,0,.462,.154,2,2.095,2.509,sash)
   for(let k=0;k<4;k++)block(0,k*.118,d+1.034-k*.289,4.921,.132,1.155,granite,5)
   block(0,3.188,d+.644,6.73,.657,1.669,stone,5)
   for(let s of [-1,1]){
    for(let k=0;k<2;k++)column(f,s*(1.804+k*.991),d+.982,.013,3.262,.252,limestone,white)
    f.beam([s*1.602,1.312,.481],[s*1.602,.927,2.124],.044,dark,7)
    block(s*1.602,.141,2.124,.054,.797,.054,dark)
   }
   gilded(ctx,f,'1 1 4 0    B O Y L S T O N    S T',0,3.29,d+1.512,5.125,.481,'#4b382a','bold 60px Georgia')
   const redBanner=signs.plate('berklee-banner',232,139,(c,W,H)=>{
    rect(c,0,0,W,H,'#cc2726')
    ink(c,'Berklee',116,75,42,192,'#fffaf3','bold 47px Georgia')
   })
   f.beam([.147,5.837,.181],[.147,8.778,4.472],.052,amber,8)
   redBanner.face([p(-1.455,6.683,4.091),p(.124,7.018,2.433),p(.128,8.771,4.412),p(-1.416,8.39,6.037)])
  }else{
   block(x,-.084,d-.431,width,1.107,1.116,stone,5)
   block(x,3.095,d-.403,width,.926,1.084,stone,5)
   windowUnit(f,x,1.003,d-.172,1.797,2.119,limestone,{frame:sash,divide:.677})
   r.block(x,3.587,-1.307,.217,.086,1.471,0xffe2b6,16)
   for(let k=0;k<5;k++){
    f.beam([x-.311+k*.155,3.125,d+.143],[x-.373+k*.188,3.812,d+.143],.009,0x8e7b61,4)
   }
  }
  const pitch=(top-4.146)/levels
  for(let j=0;j<levels;j++){
   const Y=4.069+j*pitch
   windowUnit(f,x,Y+.534,d+.12,1.493,pitch*.645,cream,{frame:sash,apron:j===1?body:null,balcony:j===1,headers:j===1||j===2})
   if(j===0||j===2||j===1){
    for(let t=-2;t<=2;t++){
     const yy=Y+pitch*.65+.567
     const pt=(s,y)=>p(x+s*(y?.249:.172),yy+y*.361,d+.323)
     B.poly([pt(t-.384,0),pt(t+.384,0),pt(t+.384,1),pt(t-.384,1)],cream,5)
    }
   }
   if(!j||j===levels-2)block(x,Y+pitch-.161,d+.131,width,.144,.272,stone)
  }
 }
 const pitch=(top-4.146)/levels
 for(let j=0;j<4;j++)block(0,4.041+j*.733,d+.132,w,.144,.133,cream,5)
 for(let k=0;k<=levels;k+=levels-1)cornice(f,0,k?top-pitch:3.913,d+.168,w,stone,cream,round(2*w))
 cornice(f,0,top,d+.189,w,stone,cream)
 const loc=left?[-.34*w,.194*w]:main?[.271*w]:[-.295*w,.273*w]
 for(const x of loc){
  oriel(ctx,x,3.935,d+.102,4.551,top-3.94,{proud:1.146,grain:1,shade:cream,body,frame:sash,levels,trim:.337,panels:body,center:.373})
  for(const s of [-1,1])column(f,x+s*2.396,d+.344,7.421,top-pitch-7.621,.168,cream,stone)
 }
 for(let i=-1;i<=1;i+=2){
  const a=main?4.667:6.653
  f.block(a*i,.04,d+.785,2.671,.451,1.308,granite,4)
  boxFlowers(ctx.micro,ctx.outside,a*i,d+.828,.446,2.481,0x474530)
 }
 if(left){
  // Cylindrical end of the acute Ipswich corner.
  for(let i=0;i<9;i++){
   const t=j=>j*PI/12
   const pt=j=>[2.681*sin(t(j))-l+.946,2.681*cos(t(j))+d-1.184]
   const [s,L]=insetFrame(B,f,...pt(-i-1),...pt(-i))
   s.block(0,.017,-.108,L+.033,top,.282,body,2)
   s.block(0,-.112,-.105,L+.033,4.11,.309,stone,5)
   for(let j=0;j<4;j++)s.block(0,4.092+j*.732,.048,L+.039,.167,.131,cream)
   for(const y of [3.998,7.364,top-pitch,top])s.block(0,y-.241,.114,L+.091,.311,.341,cream,5)
   for(let j=0;j<=levels;j++)if(i>0&&i<5)s.panel(0,j?4.492+(j-1)*pitch:1.011,.069,L-.05,2.294,0xe0ddcf,11)
  }
 }
}

function ensemble(ctx,q){
 const {f,B}=ctx,{p}=f
 const {ring,column}=stonework(B)
 const stone=0xd9cfc0,shade=0xac9f8f
 const area=(l,r,front,w,n,kind)=>{
  const [g,L]=insetFrame(B,f,l,r,front,w)
  const {panel,block}=g
  block(0,-.249,-.56,L,12.468,1.171,stone,5)
  block(0,-.218,.089,L,1.103,.524,granite,5)
  for(let i=0;i<=n;i++){
   const x=L*(i/n-.5),H=8.691
   column(g,x,.39,.121,H,.517,stone,cream)
   for(let s of [-1,1]){
    ring(g,x+s*.423,H-.312,1.045,.214,.072,shade,16)
    ring(g,x+s*.423,H-.312,1.048,.119,.064,cream,12)
   }
   if(i===n)break
   const W=L/n,mid=x+W*.5
   const y=kind?1.311:.887
   const h=kind?4.295:7.546
   windowUnit(g,mid,y,.153,W-1.268,h,stone,{frame:dark,sashes:2,divide:.468})
   if(!kind)block(mid,3.943,.278,W-1.204,1.362,.116,soot)
   else{
    block(mid,5.598,.386,W-1.113,.327,.621,shade)
    const plaque=ctx.print.plate('State Street Trust',256,134,(c,W,H)=>{
     for(let [j,str] of ['Berklee','college of','music'].entries())ink(c,str,128,22+43*j,44,194,'#342a24','44px Georgia')
    })
    plaque(g,mid,6.435,.205,2.483,1.815)
    ring(g,0,12.144,.511,1.009,.189,shade,32)
    ring(g,0,12.144,.516,0,1.014,stone,32)
    gilded(ctx,g,'1919',0,11.858,.534,1.266,.598,'#978579','41px Georgia')
   }
   block(mid,11.631,.225,W,.421,.387,stone,5)
   finials(g,mid-W*.448,mid+W*.448,11.931,.209,10,shade)
  }
  for(const y of [8.785,9.213,10.051,10.695])block(0,y,.195,L,.217,1.189,stone,5)
  cornice(g,0,10.689,.536,L,stone,shade,round(L/.267))
  block(0,12.467,.221,L,.219,.478,stone)
 }
 const w=q.width
 area(-w*.5,.124,w*.5,.124,5,false)
 area(w*.5,.124,w*.5+3.079,-2.893,1,true)
 area(w*.5+3.079,-2.893,w*.5+3.224,-20.437,5,false)
}
function theater(ctx,q,entry){
 const {f,r,B,signs}=ctx,{block,panel}=f,{width:w}=q
 const {column}=stonework(B)
 r.block(0,.016,-1.556,w,.083,3.857,0xb6aa95,5)
 r.block(0,.04,-3.689,w,5.826,.155,0x824132)
 block(0,5.653,-.31,w,10.73,.939,white,5)
 for(let i=-1;i<=1;i++){
  const x=i*w*.326
  windowUnit(f,x,6.451,.218,3.746,6.589,cream,{frame:dark,divide:.546,sashes:3})
  fanlight(B,f,x,13.041,.242,1.884,white,{trim:sand,rib:dark,mid:true})
  finials(f,x-1.826,x+1.826,6.002,.571,12,cream)
  for(let s of [-1,1]){
   const X=x+s*2.367
   column(f,X,.519,5.989,7.364,.247,white,stoneColor(s))
   block(X,-.135,-.436,1.539,6.049,1.359,cream,5)
   for(let j=0;j<15;j++)block(X,j*.389,.244,1.562,.352,.182,0xddd2c1,4)
  }
  if(!i){
   entry(ctx,x,.107,-.822,4,4.119,2.393,metal)
   block(0,2.531,.757,5.83,.621,2.728,0x4a3425)
   gilded(ctx,f,'BERKLEE   PERFORMANCE   CENTER',0,2.636,2.141,5.613,.376,'#ffda90')
   for(let j=0;j<26;j++)block((j-12.5)*.219,2.564,2.135,.063,.06,.099,0xffedb4,16)
   panel(0,3.086,-.38,4.441,1.142,soot)
   block(0,4.118,-.72,4.627,1.993,.336,cream,5)
   fanlight(B,f,0,4.181,.181,1.966,cream,{lip:.127,mid:true})
  }else{
   block(x,-.214,-.216,3.756,6.263,.837,cream,5)
   panel(x,1.025,.371,1.802,1.963,dark)
   fanlight(B,f,x,2.978,.363,.901,granite)
   const poster=signs.plate('berkshow'+i,138,179,(c,W,H)=>{
    rect(c,0,0,W,H,i<0?'#6c2e2f':'#23475d')
    for(let j=0;j<27;j++)rect(c,5+j*5,6,2,57+37*sin(j*.491),'#fbc88e')
    ink(c,i<0?'JAZZ':'LIVE',68,115,33,116,'#ffffff')
    ink(c,'B E R K L E E',68,159,17,94,'#fff5e4')
   })
   poster(f,x,1.194,.393,1.441,1.642)
  }
 }
 for(let y of [5.973,15.988])cornice(f,0,y,.409,w,white,limestone,59)
 function stoneColor(s){return s<0?limestone:sand}
}


function greenLine(ctx,q){
 const {f,r,B}=ctx,{block,panel}=f,{width:w}=q
 const head=q.id===64195
 r.block(0,-.272,-1.735,w,.348,4.722,0xa68663,4)
 r.block(0,-.03,-3.711,w,4.418,.247,0x6c5f4f)
 r.block(0,3.511,-1.677,w,.679,4.469,0xb8b490)
 if(head){
  block(0,-.172,-.186,w,4.261,.496,red,2)
  const [g,L]=insetFrame(B,f,-w/2-.079,-16.96,-w/2-.079,.11)
  g.block(0,.034,.014,L,8.271,.334,red,2)
  g.block(0,.103,.216,L,.641,.274,0xb5aa8b,4)
  for(let j=0;j<3;j++){
   g.block((j-1)*4.96,.636,.173,4.258,2.583,.087,0x984338)
   g.block((j-1)*4.96,3.239,.173,4.258,.209,.146,0x794337,2)
  }
  cornice(g,0,4.074,.162,L,0x834a39,granite,59)
  cornice(f,0,4.027,.206,w,0x794337,granite,31)
  block(0,.026,.101,5.273,3.661,.462,0x5d3422,2)
  for(let j=-1;j<=1;j++){
   const x=j*1.081
   block(x,.052,.336,1.063,2.442,.121,0x594b37)
   panel(x,1.14,.404,.809,.829,0x222721,11)
   block(x+.409,.922,.472,.031,.524,.049,0xb7ad9e)
  }
  block(0,2.548,.284,4.151,.718,.278,sand)
  block(0,3.219,.337,5.472,.169,.641,granite,4)
  block(0,3.969,.048,w,.412,.391,limestone,4)
  // The event-only Boylston Street passage usually has a closed gate.
  block(0,-.273,7.63,w+.137,.337,15.673,red,2)
  for(let i of [-1,1])for(let j=0;j<71;j++)block(i*3.949,.047,j*.205,.034,1.251,.033,soot)
  for(let i of [-1,1])for(let y of [.212,1.131])block(i*3.949,y,7.179,.067,.046,14.412,soot)
  balustrade(f,0,0,14.282,7.897,1.303,soot)
  for(let x of [-4,4])block(x,-.157,14.279,.692,1.896,.712,red,2)
 }else{
  block(0,.055,-.582,5.733,3.719,.139,0x464337)
  for(let j=-1.5;j<2;j++){
   let x=j*1.129
   block(x,.076,-.441,1.097,2.581,.141,0x59584e)
   panel(x,1.029,-.353,.762,1.218,0x707677,11)
   block(x+.439,.865,-.269,.045,.667,.044,granite)
   for(let k=0;k<4;k++)block(x,2.669+k*.077,-.411,1.052,.049,.096,dark)
  }
  for(let s of [-1,1])block(s*2.795,-.138,-.327,1.117,4.765,1.11,0x987b6c,4)
  block(0,3.048,-.082,w,.963,.448,0x4d4948)
  block(0,4.14,.831,w+9.035,.272,2.345,0x65716b)
  for(let i=-3;i<=3;i++)f.beam([i*2.291,4.288,1.741],[i*2.291,7.439,-.12],.163,0xb9bab5,4)
  const badge=ctx.signs.plate('t-hynes',129,129,(c,W,H)=>{
   c.beginPath();c.arc(64,64,63,0,2*PI);c.fillStyle='#141519';c.fill()
   c.beginPath();c.arc(64,64,55,0,2*PI);c.fillStyle='#f5f3e7';c.fill()
   rect(c,26,33,76,16,'#141519');rect(c,55,49,18,55,'#141519')
  })
  block(0,3.495,.533,.093,.107,.992,dark)
  badge.face([f.p(-.033,2.883,.471),f.p(-.033,2.883,1.763),f.p(-.033,4.175,1.763),f.p(-.033,4.175,.471)])
  gilded(ctx,f,'HYNES',-1.438,3.383,.167,1.585,.37,'#bcb5a1')
 }
}
function lyrik(ctx,q){
 const {f}=ctx,{block,panel}=f,{width:w,axis:x}=q
 const brass=0xcbb484,black=0x362e27,light=0xffdda0
 const n=round(w/1.797),pitch=w/n
 block(0,5.089,-.413,w,11.496,1.839,black)
 for(let j=0;j<n;j++){
  const X=w*((j+.5)/n-.5)
  for(let k=0;k<2;k++){
   const y=5.748+k*5.444
   panel(X,y,.518,pitch-.079,4.395,0xbecbc5,11)
   block(X-pitch/2,y-.538,.546,.094,5.446,.125,brass)
   block(X,y+3.283,.562,pitch,.065,.083,black)
  }
 }
 for(const y of [5.139,10.213,15.611]){
  block(0,y,.502,w,.496,.484,black)
  block(0,y+.066,.749,w,.041,.014,light,16)
  block(0,y+.397,.747,w,.036,.019,brass)
 }
 if(q.name==='Lyrik Back Bay'){
  // The office tower is offset west from the lobby. Its paired,
  // full-height piers end above the dark bronze podium.
  const right=33.422,left=-20.431
  block(5.673,16.276,-.264,64.031,3.751,1.613,0xd7c9b0,5)
  block(5.673,16.372,.514,64.044,.099,.067,brass)
  block(5.673,16.484,.512,64.044,.064,.065,0xfeedcd,16)
  const w=right-left,n=11
  for(let i=0;i<n;i++){
   const X=left+(i+.5)*w/n
   const z=i<9?.348:-1.853
   block(X,19.646,z-.339,w/n,52.556,.562,0x38525e)
   for(let k=0;k<12;k++){
    const y=20.012+4.318*k
    panel(X,y,z,w/n-.181,3.612,0xbbd0d9,11)
    block(X,y+3.645,z-.013,w/n,.636,.174,0x556361)
    for(let s of [-1,1])block(X+s*w/n/6,y,z+.034,.058,3.679,.104,0x303939)
   }
   block(X-w/n*.5,19.694,z+.223,.629,52.363,.991,cream,5)
   block(X-w/n*.5,19.716,z+.718,.129,52.338,.111,0xb6ab92)
   block(X,71.662,z+.225,w/n,.912,1.008,cream,5)
  }
  for(let j=-4;j<5;j++){
   block(j*1.364,4.132,1.341,.121,.116,2.733,black)
   block(j*1.364,4.085,2.062,.047,.034,1.124,light,16)
  }
  block(0,4.239,1.391,11.419,.242,2.753,black)
 }
}

export function berkleeSpecial(ctx,q,entry){
 switch(q.opt.design){
  case 'berk':recital(ctx,q,entry);return true
  case 'ensemble':ensemble(ctx,q);return true
  case 'concert':theater(ctx,q,entry);return true
  case 'hynesT':case 'annex':greenLine(ctx,q);return true
 }
 return false
}
export function berklee(ctx,q){
 const {id,width:w,axis:x,number:n}=q
 switch(id){
  case 58647:case 59657:return westStone(ctx,q)
  case 54504:return lyrik(ctx,q)
  case 61132:case 60680:{
   const {f}=ctx
   const body=id===61132?0x99432f:0x78513a
   const top=id===61132?21.205:17.301
   upper(ctx,q,{top,levels:id===61132?5:4,body,n:2,shade:cream,keys:true,dentils:true,muntins:true,quoin:true,lit:.622})
   for(let s of [-1,1])oriel(ctx,4.953*s,.191,-1.579,4.271,top-.349,{proud:1.532,body,frame:metal,shade:cream,panels:body,levels:id===61132?6:5})
   pediment(ctx.B,f,0,3.883,.467,4.516,1.53,limestone)
   break
  }
  case 58729:{
   const body=+n<1090?0x985537:+n<1096?0x9f5137:+n<1124?0xb46745:0xa78261
   const top=+n>=1124?23.929:+n<1090?({1076:13.26,1080:16.773,1084:14.832,1088:12.339})[n]:13.436
   const levels=round((top-q.height)/3.584)
   upper(ctx,q,{top,levels,n:round(w/2.488),body,shade:+n<1096?granite:sand,frame:dark,size:.568,lit:.657,quoin:n==='1080',keys:+n>=1124,dentils:true,arch:+n===1084?4:0,band:+n>=1124?limestone:null})
   if(n==='1090'){
    ctx.f.block(0,9.714,.602,3.793,2.648,.517,0xb62424)
    gilded(ctx,ctx.f,'Berklee',0,10.317,.866,3.278,1.155,'#ffffff','bold 69px Georgia')
   }
   break
  }
 }
}
