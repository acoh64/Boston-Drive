import {courser} from '../courser.js'
import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'
import {gilded,cornice,upper,windowUnit} from './elevations.js'
import {marquee,lettering} from './signs.js'
import {patio} from './sidewalk.js'
import {fitout,bistro} from './showcases.js'
import {booths,barTop} from './guests.js'

const {round,abs,sin,cos,PI,max}=Math
const dark=0x26262a,steel=0x818989,stone=0xb4aa9f,white=0xedebde,silver=0xc5c5c3,red=0xa12925
const black=0x171918,brick=0xac6954,bronze=0x654635,blue=0x193681,shade=0x444847

// The pair in the two outdoor dining areas face the sidewalk. The horse
// is about 2.4m at its ears, plus the high stone plinth.
function gilt(ctx,x0,z0,side){
 const {f,B}=ctx
 f.block(x0,-.081,z0,1.223,1.104,2.391,0x392f29,5)
 f.block(x0,.998,z0,1.276,.112,2.451,0x7a7063,4)
 const [x,y,z]=f.p(x0,1.101,z0)
 const d=side*.302
 const m=f.p(cos(d),0,sin(d)),p=f.p(0,0,0)
 const F=B.frame(x,z,m[0]-p[0],m[2]-p[2],y)
 courser(B,F)
}


function arcade(ctx,q,{atrium,entry,wall}){
 const {f,r,B,outside:o,micro,signs,print}=ctx,w=q.width,L=-w/2,R=-L
 const {block,panel,beam}=f
 const h=6.804
 atrium(ctx,q)
 wall(ctx,0,.162,0,w-.3,h-.278,24,2,bronze)
 for(let i=0;i<=20;i++){
  const x=(i/20-.5)*(w-2.41)
  const k=i%5
  if(i%2===0)booths(ctx,q,3,x,-7.96,w/11,i)
  if(k<3)barTop(ctx,x,-5.83,w/20,i)
  if(abs(x)>.971) bistro(r,x,-1.431,0x772c26,0xb3724e,.089,i)
  const y=k/4
  r.beam([x,h,-1.612],[x,2.724+y*.513,-1.612],.017,dark)
  r.lathe(x,-1.612,[[.062,2.693+y*.513],[.275,2.541+y*.513,0xfa5834,16],[.273,2.287+y*.513,0xad2523,16],[.055,2.182+y*.513,0xeb472a,16],[0,2.097+y*.513]],dark,10)
  if(i%4===1){
   const s=print.plate('brushwork'+k,228,271,(c,W,H)=>{
    rect(c,0,0,W,H,'#692725')
    for(let j=0;j<13;j++){
     const t=j*2.73+k
     c.beginPath();c.arc(W*.478,H*.41,18+58*abs(sin(t*2.5)),t,t+1.871)
     c.strokeStyle=j%3?'#d8b37c':'#e28f58';c.lineWidth=j+3;c.stroke()
    }
   })
   s(r,x,2.531,-6.728,2.761,2.939)
  }
 }
 for(let i=0;i<=6;i++){
  const x=w*(i/6-.5)
  if(i===3)continue
  const pier=i===0||i===6?1.214:.869
  block(x,-.289,.148,pier,7.234,.674,brick,2)
  block(x,.196,.32,pier+.063,.085,.492,stone)
 }
 // Dark projecting entrance portals with the two gilt horses at the ends
 // of the brick elevation, on either side of the canopied dining rooms.
 for(const s of [-1,1]){
  const x=s*(R-.194)
  gilt(ctx,x-s*1.408,1.756,-s)
  const door=s*4.127
  block(door,3.829,.69,4.51,2.971,1.793,shade)
  for(const a of [-1,1])block(door+a*1.901,-.152,.701,.627,4.24,1.842,shade)
  entry(ctx,door,.07,.44,2,2.392,2.701,dark)
  block(door,.056,.123,4.306,.073,2.879,0xa29885,5)
  for(let j=-1;j<=1;j++)block(door+j*.617,3.756,1.043,.113,.077,.113,0xffe6bf,16)
  const ax=s*13.351
  for(let i=-1;i<=1;i++){
   const a=ax+i*4.664
   const p=(x,y,d)=>f.p(a+x,y,d)
   B.poly([p(-2.324,3.102,1.369),p(2.324,3.102,1.369),p(2.324,3.851,.191),p(-2.324,3.851,.191)],dark)
   block(a,2.872,1.359,4.657,.273,.04,black)
   gilded(ctx,f,'P.F. CHANG’S',a,2.889,1.399,2.238,.229,'#eeeade','bold 42px Georgia')
   for(let j=-4;j<=4;j++)o.lathe(a+.485*j,1.341,[[.019,2.889],[.046,2.806,0xffe6bf,16],[0,2.767,0xffce89,16]],black,6)
  }
  const [X,Y,Z]=f.p(ax,0,.192),frame=micro.frame(X,Z,q.u,q.v,Y)
  patio(micro,frame,{...q,width:13.934,opt:{patio:0x9d2333,seat:0x9b2024,terrace:2.641}},0,1.348)
  marquee(signs,{...q,ink:0xefbb5a},f,'CHANG’S',x-s*.383,3.328,3.407)
 }
 block(0,6.798,1.764,w+.212,.346,4.178,0xd5cdb7)
 for(let i=0;i<12;i++)block(w*((i+.5)/12-.5),6.729,1.761,.164,.091,.169,0xffebc4,16)
}
function pepper(ctx,q,wall,entry){
 const {f,r,B,signs}=ctx,w=q.width
 fitout(ctx,q,w*.385,1.676)
 const {block}=f
 wall(ctx,0,.162,.065,w-.237,6.091,5,2,silver)
 block(0,2.843,.164,w-.32,.81,.063,0x3c3936)
 block(0,6.121,.141,w-.239,.796,.106,stone,7)
 for(const s of [-1,1])block(s*(w*.5-.163),-.283,.111,.641,7.373,.78,brick,2)
 const color=0x842921,logo=lettering(signs,q,2.91,.547,{sign:'CHIPOTLE',bg:color,mark:'pepper',font:'sans'})
 logo(f,0,2.984,.226,2.91,.547)
 entry(ctx,w*.381,.07,.189,1,1.363,2.736,dark)
 for(let j=0;j<3;j++)bistro(f,(j-1)*1.96-.852,1.641,shade,black,.083,j)
 const d=lettering(signs,q,1.278,1.298,{sign:'',mark:'pepper',transparent:true})
 for(const s of [-1,1]){
  const p=(u,v)=>f.p(w/2+.11*s,4.211+v,1.107-s*u)
  d.face([p(-.587,-.587),p(.587,-.587),p(.587,.587),p(-.587,.587)])
 }
 f.beam([w/2-.091,4.211,1.107],[w/2+.092,4.211,1.107],.523,dark,24)
 block(w/2,4.062,.588,.122,.161,.996,dark)
 block(0,6.798,1.664,w+.109,.338,4.034,white)
}

function foodCourt(ctx,q,{entry,wall,atrium}){
 const {f,r,B,signs}=ctx,w=q.width,L=-w/2,R=-L
 const {block,beam,panel}=f
 atrium(ctx,q)
 wall(ctx,0,.061,.113,w-.148,9.458,10,3,dark)
 entry(ctx,-1.775,.075,.334,4,5.059,2.776,dark)
 for(let j=0;j<7;j++){
  const x=w*((j+.5)/7-.5)
  r.block(x,8.744,-2.718,.134,.098,4.733,white,32)
  r.block(x,3.15,-3.393,.053,.142,3.615,white,32)
  if(j<5)barTop(ctx,x,-3.883,w/7,j)
 }
 for(const [x,d] of [[L+.319,7.358],[1.788,9.311],[R-.258,6.298]]){
  block(x,-.377,d*.496,.91,9.862,d-.083,brick,2)
  block(x,-.143,d,.957,9.988,.971,brick,2)
 }
 for(const a of [-1,1])for(let i=0;i<6;i++){
  const x=a*(R-.94)
  block(x,3.185,.541+1.131*i,.241,.106,.929,0xffe4be,16)
 }
 block(0,9.548,4.306,w+.216,.417,9.928,white)
 for(let i=0;i<=10;i++)block(i*1.466-7.326,9.435,6.484,.391,.132,.187,0xffe4be,16)
 block(0,3.356,-1.124,w-.152,.331,2.21,stone)
 wall(ctx,L+2.826,3.286,.283,5.345,2.812,3,1,dark)
 block(0,6.03,.248,w,1.011,.663,brick,2)
 const d=signs.plate('cityplace',295,363,(c,W,H)=>{
  rect(c,0,0,W,H,'#1b3158')
  c.beginPath();c.ellipse(W/2,H/2,124,121,-.257,0,2*PI)
  c.lineWidth=7;c.strokeStyle='#d3b675';c.stroke()
  for(const [s,y]of [['City',128],['Place',216]])ink(c,s,148,y,84,217,'#f1e4cc','italic bold 81px Georgia')
 })
 d(f,1.776,5.112,9.895,1.174,1.438)
 f.block(1.776,5.069,9.758,1.288,1.553,.232,blue)
 const text=signs.plate('market-banner',149,363,(c,W,H)=>{
  rect(c,0,0,W,H,'#eddbaa')
  ink(c,'FOOD',74,168,35,134,'#2f3845')
  ink(c,'COURT',74,214,35,137,'#2f3845')
  for(const y of [4,291])rect(c,0,y,W,62,'#294860')
 })
 text(f,1.797,2.502,9.975,.937,2.447)
 for(let j=-1;j<=1;j++){
  const x=R*.686+j*1.186
  block(x,0,6.224,.073,3.357,.08,bronze)
  block(x,3.079,6.338,.722,.043,.481,0xffecce,16)
 }
}
function leasing(ctx,q,wall){
 const {f,r,signs,print}=ctx,w=q.width
 const {block}=f
 fitout(ctx,q,0,1.397)
 wall(ctx,0,.161,.078,w-.111,5.291,8,2,stone)
 const wrap=print.plate('lease-poster',561,329,(c,W,H)=>{
  rect(c,0,0,W,H,'#d9cdb0')
  for(let i=0;i<85;i++)rect(c,(81*i+77)%W,i*143%H,18+i%38,18+i%26,['#c5b78f','#a5bc81','#9ca480'][i%3])
  for(let i=-9;i<12;i++){
   c.save();c.translate(i*107,0);c.rotate(-.691);rect(c,0,0,18,770,'#faf4e4');c.restore()
   rect(c,0,i*69,W,4,'#fff8e8')
  }
  rect(c,23,24,161,291,'#364970');ink(c,'RETAIL',103,93,26,115,'#fff')
  ink(c,'SPACE',103,129,25,128,'#fff');ink(c,'AVAILABLE',103,198,18,117,'#e7d5bb')
  rect(c,404,215,145,94,'#223266');ink(c,'10',469,254,39,93,'#efe1b7');ink(c,'PARK PLAZA',470,290,18,117,'#efe1b7')
 })
 for(const s of [-1,1]){
  const x=s*w*.25
  wrap(f,x,.174,.229,w*.5-.247,3.08)
  block(x,3.284,.164,w*.5-.231,1.731,.063,0x353d34)
  gilded(ctx,f,s===-1?'10   PARK PLAZA':'IN THE CENTER OF IT ALL',x,3.767,.224,s===-1?3.089:4.586,.736,'#fff')
  for(let j=0;j<5;j++)block(x+(j-2)*w/8,.09,.261,.093,5.207,.082,stone)
  block(x,3.072,.247,w*.5,.083,.109,silver)
 }
 for(const k of [-1,0,1])block(k*w*.5,-.134,.181,1.072,5.991,.93,brick,2)
 block(0,5.531,1.978,w+.121,.484,4.521,white)
}
function garage(ctx,q){
 const {f,r,B,detail,signs}=ctx,w=q.width
 const {block,panel,beam}=f
 for(const j of [-1,0,1]){
  const a=j*(w*.5-.58)
  block(a,-.334,.06,1.32,6.17,.961,shade)
  block(a,0,5.731,1.286,5.697,1.339,brick,2)
  block(a,0,5.759,1.438,.296,1.46,0x7d5547,2)
  if(j!==1)for(const t of [0,1]){
   const x=a+2.949+t*5.773
   r.block(x,.019,-10.423,5.851,5.604,.174,0x181918)
   r.block(x,.076,-5.221,5.733,.052,10.756,0x474740)
   for(let k=0;k<4;k++)r.block(x,2.977,-1.379-k*2.8,2.518,.06,.18,0xffc482,16)
   r.block(x,.079,-3.49,.092,.027,5.776,white)
  }
 }
 for(const s of [-1,1]){
  const a=s*w*.25
  block(a,3.861,-5.361,w*.5+.109,1.914,11.839,0x44484a)
  block(a,3.212,.031,w*.5-.192,.913,.943,0x474946)
  block(a,2.847,.434,8.798,.325,.174,dark)
  gilded(ctx,f,s===-1?'E X I T':'E N T E R',a,2.865,.556,1.933,.271,s===-1?'#ffc495':'#79fcb5')
  for(const b of [-2.878,2.878])block(a+b,2.904,.587,.162,.17,.023,s<0?0xff3528:0x54eb8d,16)
  block(a,0,1.717,.928,.21,5.997,silver,5)
  block(a,.145,1.818,.705,1.035,.996,blue)
  block(a,1.037,2.32,.279,.254,.078,0xe9cb66,16)
  block(a,.91,1.276,10.853,.115,.117,white)
  for(let j=-9;j<=9;j++)block(a+j*.55,.914,1.343,.241,.113,.023,red)
  for(const b of [-1,1]){
   const x=a+b*5.506
   block(x,0,-5.369,.16,3.984,11.78,silver)
   f.lathe(x,5.876,[[.192,-.157],[.19,.118],[.154,.672],[.197,.692],[.161,.786],[.052,.833],[0,.837]],shade,9)
  }
 }
 block(0,5.54,3.985,w+.244,.247,8.878,white)
 for(let j=0;j<8;j++)block(w*((j+.5)/8-.5),5.477,4.597,1.354,.072,.244,0xffffed,32)
 block(0,5.98,7.672,9.664,1.234,1.977,blue)
 const sign=lettering(signs,q,9.189,.87,{sign:'P U B L I C   P A R K I N G',ink:blue,bg:0xffeacd,font:'condensed'})
 sign(f,0,6.176,8.691,9.189,.87)
 for(const x of [-3.552,3.552]){
  block(x,7.191,8.455,1.008,1.729,.219,blue)
  gilded(ctx,f,'P',x,7.501,8.573,.738,1.147,'#ffebc1')
 }
 block(0,7.152,8.43,6.582,1.594,.246,blue)
 gilded(ctx,f,'CityPlace   •   PARKING',0,7.702,8.581,5.731,.668,'#efe2b7')
}


function drugstore(ctx,q,wall,entry){
 const {f,r,signs}=ctx,w=q.width,corner=q.name!==''
 const {block}=f
 const door=corner?-w*.5+2.227:w*.5-1.958
 fitout(ctx,q,door,2.651)
 wall(ctx,0,.173,.084,w-.269,4.168,round(w/1.952),2,dark)
 const span=w-4.612,x=corner?2.234:-2.234
 block(x,.319,.178,span,1.991,.051,0xc24233)
 const print=signs.plate('pharmacy-wrap',383,233,(c,W,H)=>{
  rect(c,0,0,W,H,'#f9edda')
  for(let j=0;j<6;j++)for(let k=0;k<4;k++)ink(c,'♥',31+j*63,26+60*k,54,59,'#d34c4a')
 })
 for(let i=0;i<5;i++){
  const a=x+span*((i+.5)/5-.5)
  if(i%2===0)print(f,a,.337,.246,span/5-.039,1.713)
  block(a-span*.1,.163,.236,.073,3.431,.138,dark)
 }
 block(x,3.097,.355,span,.277,.592,red)
 block(x,4.417,.142,span,1.649,.481,brick,2)
 gilded(ctx,f,'♥ CVS pharmacy',x,4.774,.433,Math.min(span-.473,9.951),1.094,'#fb4738')
 entry(ctx,door,.092,.267,2,2.691,2.788,steel)
 block(door,3.969,1.126,5.213,.461,2.761,white)
 block(door,4.156,2.419,5.193,.475,.264,silver)
 gilded(ctx,f,'♥ CVS/pharmacy',door,4.247,2.566,4.681,.539,'#ff3622')
 for(const s of [-1,1])block(door+s*1.932,3.87,1.634,.331,.103,.157,0xffffde,32)
}
function overhang(ctx,q){
 // Long continuous apertures are inset into the brick, shaded by the
 // projecting band of masonry above. Keep it coherent across shop seams.
 const {f}=ctx,w=q.width,{axis:x,opt:o}=q
 const a=q.id===1313?0:x
 const low=q.cut-.324,high=a<106?25.97:a<149?29.814:29.452
 const d=a<91?5.561:a<107?10.405:a<123?4.372:a<149?7.903:1.242
 const {block,panel}=f
 block(0,low-.094,d*.5,w+.059,.411,d+.398,0xe0d7c6)
 for(let i=0;i<round(w/2.785);i++)block(w*((i+.5)/round(w/2.785)-.5),low-.113,d*.62,.319,.026,.157,0xffe0ae,16)
 const tall=q.opt.edge||a>149,h=tall?6:5
 const steps=round(w/(tall?5.566:10.119))||1
 const N=max(1,steps),pitch=w/N,row=3.811
 const base=a>90&&a<107?10.483:6.672
 block(0,low+.081,d-1.192,w+.094,high-low+.293,2.472,brick,2)
 for(let b=0;b<7;b++){
  const y=base+b*row
  if(y>high-2)break
  for(let j=0;j<N;j++){
   const x=w*((j+.5)/N-.5)
   const n=max(2,round((pitch-1.688)/1.65)),len=pitch-(tall?.779:1.593)
   panel(x,y+.659,d+.061,len,1.993,0x261e18)
   for(let i=0;i<n;i++){
    const k=x+len*((i+.5)/n-.5)
    panel(k,y+.734,d+.077,len/n-.065,1.807,0x96a099,11)
    block(k-len/(2*n),y+.705,d+.103,.044,1.888,.084,stone)
   }
   block(x,y+.652,d+.215,len+.15,.113,.397,0xc3a189)
   block(x,y+2.629,d+.223,len+.128,.176,.379,0xa45c4b,2)
   if(tall)block(x,y+1.398,d+.121,len,.057,.098,stone)
  }
 }
 block(0,high,d-1.163,w+.091,.331,2.871,brick,2)
}
function entrance(ctx,q,api){
 const {f,signs}=ctx,{width:w}=q
 const {block,beam}=f,L=-w/2,R=-L
 fitout(ctx,q,0,3.623)
 api.wall(ctx,0,.101,.015,w-.305,5.703,17,2,shade)
 api.entry(ctx,0,.082,.297,4,5.741,3.541,shade)
 for(const x of [-4.921,4.921]){
  block(x,-.313,.78,1.421,5.562,2.37,stone,5)
  block(x,.05,2.037,.556,1.713,.154,black)
  block(x,1.026,2.224,.232,.456,.044,0xffe0ad,16)
 }
 block(0,4.666,2.615,11.321,.327,5.967,0x73837b)
 for(let j=-8;j<=8;j++){
  const x=j*.666
  block(x,4.942,2.675,.151,.363,5.995,silver)
  beam([x,5.273,.229],[x,5.273,5.651],.022,white)
 }
 block(0,4.63,5.537,11.477,.439,.192,silver)
 gilded(ctx,f,'1    C H A R L E S',0,4.673,5.65,3.121,.353,'#413637')
 for(const s of [-1,1])for(let k=0;k<4;k++)block(s*(5.98+k*1.821),0,.228,.653,5.657,.922,stone,5)
}
function tower(ctx,q){
 const {axis:x,width:w,number:n}=q,f=ctx.f,{block,panel}=f
 const side=q.opt.edge&&x>167,bevel=q.opt.edge&&!side
 const corner=x>156,front=x<102,mid=x>103&&x<126
 const top=bevel||corner?29.52:mid?47.589:front?46.718:31.264
 const bottom=mid?6.353:4.402
 const body=0x936959
 const base=side?.63:mid?.38:front?.873:x<144?1.469:.698
 const floor=7.116,span=corner||mid||front?3.518:3.642
 const left=-w/2,right=w/2
 const rows=round((top-floor)/span)
 block(0,bottom,base-.862,w+.196,floor-bottom+.174,1.857,stone,5)
 const lip=base+.106
 for(let i=0;i<round(w/1.19);i++){
  const a=round(w/1.19),k=w*((i+.5)/a-.5)
  panel(k,5.239,lip+.031,w/a-.046,1.214,0x6c7170,11)
 }
 for(const y of [4.519,6.534])block(0,y,lip,w+.061,.476,.362,steel)
 if(corner&&!side){
  const X=x>166?0:.668
  block(0,4.317,base-.299,w+.094,2.801,.641,body,2)
  if(bevel){
   block(0,-.254,.531,w+.051,5.361,.39,body,2)
   block(X,1.284,.822,2.697,.433,.249,silver)
   gilded(ctx,f,'O S T R A',X,1.352,.959,2.161,.307,'#282b2a')
  }
 }
 if(side){
  for(let j=0;j<4;j++)block(w*(j/4-.377),0,.525,.939,4.89,.733,stone,5)
 }
 const bays=max(1,round(w/(corner?5.509:6.287))),pitch=w/bays,height=(top-floor)/rows
 block(0,floor-.047,base-2.023,w+.104,top-floor+.169,4.067,body,2)
 for(let j=0;j<bays;j++){
  const curtain=mid&&j%3===1||corner&&!side||side&&j===bays-1||front&&j===bays-1||x>126&&x<144&&j===0
  const veranda=mid&&j%3===0||front&&j===0||x>126&&x<144&&j===1
  const offset=pitch*(j-(bays-1)*.5)
  const depth=base+(curtain?1.251:veranda?.249:.127)
  if(curtain)block(offset,floor,depth-.636,pitch,top-floor,1.339,0x6f838c)
  for(let k=0;k<rows;k++){
   const y=floor+height*k
   if(curtain){
    const n=max(3,round(pitch/1.141))
    for(let i=0;i<n;i++){
     const at=offset+pitch*((i+.5)/n-.5)
     panel(at,y+.239,depth+.063,pitch/n+.014,height-.14,0xdbe7fc,11)
     block(at-pitch/n*.5,y+.211,depth+.113,.071,height-.056,.141,silver)
    }
    for(const a of [-1,1])for(let i=0;i<2;i++){
     const at=offset+pitch*.499*a
     const plane=(z,l)=>f.p(at+a*.026,y+l,z+depth)
     ctx.B.poly([plane(i*.6-1.182,.241),plane(i*.6-.595,.241),plane(i*.6-.595,height),plane(i*.6-1.182,height)],0xb8c9d9,11)
    }
    block(offset,y,depth-.494,pitch+.155,.449,1.452,silver)
    block(offset,y+.918,depth+.164,pitch+.059,.078,.101,silver)
   }else if(veranda){
    panel(offset,y+.104,depth,pitch-.116,height-.549,0x646976,11)
    block(offset,y-.186,depth+.573,pitch,.261,1.588,stone,5)
    for(let j=0;j<=9;j++)block(offset+pitch*(j/9-.5),y+.03,depth+1.253,.043,1.004,.037,dark)
    for(const Y of [.131,1.011])block(offset,y+Y,depth+1.24,pitch,.045,.064,dark)
   }else{
    for(const a of [-1,1]){
     windowUnit(f,offset+a*pitch*.251,y+.484,depth,pitch*.384,height*.532,0xc9aa91,{frame:bronze,divide:.094})
    }
    for(let i=0;i<11;i++)block(offset,y+.334+i*(height-.97)/11,depth+.078,pitch*.115,.114,.133,0x865040,2)
   }
  }
  block(offset,top,depth-.503,pitch+.126,.289,1.542,stone)
 }
 if(q.name==='SieMatic'){
  block(-4.662,2.881,.164,3.306,1.22,.173,dark)
  gilded(ctx,f,'SieMatic',-4.664,3.188,.39,2.624,.532,'#f9e9dc','49px Georgia')
 }
 if((!q.name||q.name==='Ostra')&&!bevel){
  for(let i=0;i<round(w/3.741);i++){
   const n=round(w/3.741),k=w*((i+.5)/n-.5)
   if(i===0&&corner&&!side)continue
   block(k,.569,.347,w/n-.613,1.192,.029,0x9aaca8)
   block(k-w/n*.5,-.193,.342,.641,4.986,.432,stone,5)
  }
 }
}

export function parkDesign(ctx,q){
 if(q.id===58767)return tower(ctx,q)
 const {B,f,signs}=ctx,w=q.width
 upper(ctx,q,{levels:5,top:25.743,n:max(2,round(w/2.543)),frame:dark,shade:0x844f3f,sill:.143,lit:.594,body:0x96513f,cap:bronze,header:true})
 if(q.name==='E Market'){
  const {curve}=stonework(B)
  f.block(0,3.119,.119,w,1.264,.531,0x6a4634,2)
  curve(f,0,2.694,.404,w*.348,.114,stone,{steps:18,depth:.2})
  f.block(0,3.738,.418,w-.205,.603,.105,bronze)
  gilded(ctx,f,'E',-1.849,3.796,.617,.615,.534,'#ee4332')
  gilded(ctx,f,'MARKET',.398,3.818,.617,3.542,.449,'#e7dfd1')
  gilded(ctx,f,'OPEN',-.989,1.661,.587,1.034,.272,'#ff5231')
 }
 if(q.number==='2')gilded(ctx,f,'S T A R B U C K S',0,3.377,.401,3.801,.416,'#f6efcb')
 if(q.number==='2')for(const a of [-.54,.642])bistro(f,a,1.214,0x175736,black,.057,1)
}
export function plazaFlagship(ctx,q,entry,wall,atrium){
 const api={entry,wall,atrium}
 switch(q.opt.design){
  case 'horses':arcade(ctx,q,api);break
  case 'pepper':pepper(ctx,q,wall,entry);break
  case 'cityplace':foodCourt(ctx,q,api);break
  case 'leasing':leasing(ctx,q,wall);break
  case 'pilgrim':garage(ctx,q);break
  case 'stuart-drug':drugstore(ctx,q,wall,entry);break
  case 'one-charles':entrance(ctx,q,api);tower(ctx,q);return true
  default:return false
 }
 overhang(ctx,q)
 return true
}
