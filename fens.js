import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site,areaDetail,bench,shrub} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {stonework} from './stonework.js'
import {cornice,fanlight,windowUnit,oriel,balustrade,pediment} from './shops/elevations.js'

const {cos,sin,PI,round,max,hypot,abs}=Math
const a=Math.atan2(-64.4,176.2)
const metal=0x2a3434,stone=0xb3aa99,dull=0x8b8479,lime=0xd0c5b0,ivory=0xe4ded0
const wood=0x815d46
function hedge(B,f,x,z,w,high,c){
 shrub(B,f,x,0,z,w,high,c,z*.198)
}
function apartment(B,J,art,j,L,R,tag){
 const rand=dice(368+j),W=R-L,X=(L+R)/2
 const buff=j<6,brick=buff?0xc3b69f:0x976855,trim=buff?0xc4bbab:0xb1a491
 const D=-27.067-X*.0024
 const f=J.ground(X,D)
 const {panel,block,beam,lathe}=f
 const base=.98,h=3.527
 const {column,ring}=stonework(B)
 block(0,-.308,-.872,W,19.257,2.186,brick,2)
 block(0,-.334,.025,W,1.587,.491,stone,5)
 block(0,1.137,.267,W,.179,.172,trim,5)
 if(buff)block(0,1.303,.097,W,3.029,.316,stone,5)
 for(const y of [4.335,11.392,18.432])cornice(f,0,y,.157,W,trim,stone,y>18?round(W/.391):0)
 // The bay pairs, double sashes and etched surrounds follow one continuous
 // roofline but step very slightly down the hill at the stair halls.
 const window=(x,y,width=1.055,pair=false)=>{
  const barred=!buff&&y<2
  windowUnit(f,x,y,.299,width,1.973,trim,{frame:ivory,sashes:pair?2:1,headers:pair,reflect:0xefe9db})
  if(barred)balustrade(f,x,y,.485,width,1.98)
 }
 for(let k=0;k<5;k++){
  const y=1.627+k*h
  if(k)window(0,y,2.312,true)
  if(k===1||k===4){
   block(0,y+2.067,.517,2.955,.163,.61,stone)
   pediment(B,f,0,y+2.327,.698,2.802,.549,dull)
   ring(f,0,y+2.649,.828,.166,.093,trim)
  }
  for(const s of [-1,1]){
   window(2.635*s,y)
   window((W*.5-1.153)*s,y)
  }
 }
 for(const s of [-1,1]){
  const x=s*(W*.239+1.221)
  const bay=4.196
  oriel({B,f},x,base,.225,bay,h*5+.035,{levels:5,lit:.548,base:.174,trim:.716,center:.504,body:brick,shade:trim,proud:1.119,frame:ivory,brackets:false})
  block(x,-.173,.629,bay-.372,1.248,1.382,stone,5)
  panel(x,.367,1.329,1.311,.479,metal)
  block(x,1.054,1.276,2.202,.164,.404,stone)
  if(!buff)balustrade(f,x,1.577,1.64,1.348,2.021)
  for(const y of [4.933,11.893,15.419]){
   pediment(B,f,x,y+2.365,1.632,1.766,.353,dull)
   block(x,y+2.116,1.429,2.127,.214,.328,stone)
  }
  const depth=1.745
  if(rand()<.6){
   const y=5.128+h*round(rand()*2)
   block(x,y,depth-.158,1.064,.439,.485,ivory)
   for(let l=0;l<10;l++)block(x-.371+.08*l,y+.042,depth+.098,.044,.298,.041,dull)
  }
  J.path(X+s*2.07,D+4.377,X+s*(W/2-.074),D+4.377,7.824,0x654934,4,.028)
  for(let l=0;l<6;l++)hedge(B,f,s*(2.639+rand()*(W*.5-3.4)),2.125+rand()*5.441,1.355+rand(),.666+rand(),[0x547137,0x325639,0x66763e][l%3])
 }
 J.path(X,D+.289,X,-10.904,3.569,0xcac4b4,5,.041)
 const level=buff?.798:.076
 for(let k=0;k<(buff?5:1);k++)block(0,-.221,1.794+k*.302,3.978,level+.221-k*.151,1.135,stone,4)
 block(0,level,.311,2.102,2.717,.102,metal)
 for(const s of [-1,1]){
  panel(s*.521,level+.224,.393,.86,2.302,0xf5e9d0,11)
  block(s*.09,level+1.085,.481,.034,.533,.061,stone)
 }
 const d=buff?.659:1.489
 for(const s of [-1,1]){
  const x=1.548*s
  block(x,.01,.477,1.038,3.987,.785,stone,5)
  if(buff){
   for(const t of [-1,1])column(f,x+t*.248,1.184,level,3.187,.187,trim,stone)
   lathe(x,1.105,[[.293,4.572],[.125,4.734],[.324,5.041],[.357,5.279],[.217,5.393],[0,5.493]],stone,9)
  }else{
   block(x,0,.804,.967,4.12,1.246,trim,5)
   for(let k=0;k<7;k++)block(x,.194+k*.519,1.423,.979,.039,.041,dull)
  }
 }
 fanlight(B,f,0,3.098,.393,1.014,trim,{bays:4,trim:stone,rib:metal,depth:d-.196,lip:.192})
 block(0,3.984,.835,4.083,.426,1.464,trim,5)
 cornice(f,0,4.583,1.317,4.554,dull,stone,13)
 if(tag){
  art.plate('number-'+tag,134,48,(c,W,H)=>ink(c,tag,W*.5,25,44,127,'#4d271b','bold 45px Georgia'))(f,0,4.017,1.633,.853,.261)
 }

}

// Fit each row to the paths in the local survey, then grow the garden
// contents from a stable per-plot seed. The planting is intentionally varied.
function plots(B,S,art){
 const rows=[],p=(x,y)=>[315.357+.34636*x-.12068*y,-127.095+.1543*x+.35155*y]
 const rand=dice(1942)
 const row=(x,z,X,Z,n)=>rows.push([...p(x,z),...p(X,Z),n])
 row(136,349,383,68,29)
 for(let j=0;j<8;j++){
  const left=424-j*25.94,top=90+j*29.28
  const width=[69,91,118,153,172,129,88,74][j]
  row(left,top,left+width*.787,top+width*.644,round(width/14))
 }
 for(let j=0;j<6;j++){
  const y=426+j*46
  const w=j<4?94:139
  row(133-j*10.9,y,133-j*10.9+w,y+.202*w,round(w/13))
 }
 for(let j=0;j<6;j++){
  const y=378+j*50.5
  const left=j<3?291-j*8.6:j===5?284:352-j*5
  const right=[477,488,483,468,457,401][j]
  row(left,y,right,y+(right-left)*.202,round((right-left)/13))
 }
 row(272,672,343,681,6)
 const colors=[0x4c733b,0x69913b,0x819b46,0x2e6039,0x588844,0x739147]
 const blossoms=[0xf1d360,0xe5933e,0xc44a44,0xece0ba,0xc7719b,0x9586b8]
 const paths=[
  [[334,42],[385,39],[404,39],[419,45],[432,54],[447,79]],
  [[339,116],[352,94],[348,58],[314,24],[304,19]],
  [[406,159],[421,143],[432,120],[472,7],[471,-19],[459,-48]],
  [[459,-48],[303,40],[251,125]],
  [[459,-48],[453,-60],[323,12],[314,24]],
  [[315,163],[334,167],[387,166],[406,159]],
  [[243,114],[281,150],[315,163],[339,116]],[[339,116],[406,159]],
  [[459,-48],[485,-69]]
 ]
 const closeToWalk=(x,z)=>paths.some(p=>p.some(([X,Z],j)=>{
  if(!j)return false
  const [a,b]=p[j-1],u=X-a,v=Z-b
  const t=Math.min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  return (a+u*t-x)**2+(b+v*t-z)**2<4.383**2
 }))
 for(const [x,z,X,Z,n] of rows){
  const d=hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d
  const rad=d/n*.449
  const span=4.772
  for(let i=0;i<n;i++){
   const cx=x+d*i*u/n,cz=z+d*i*v/n
   if(cx>456&&cz>5||cx<261&&cz>100||closeToWalk(cx,cz)||closeToWalk(cx+v*2,cz-u*2)||closeToWalk(cx-v*2,cz+u*2))continue
   const f=S.ground(cx,cz,u,v)
   const {block,beam,lathe}=f
   const side=rand()>.6?1:-1
   block(0,-.071,0,rad*2,.15,span*1.912,rand()>.5?0x584436:0x6f5841,4)
   block(-rad,-.042,0,.089,.364,span*1.974,wood)
   block(rad,.064,0,.076,.203,span*1.974,dull)
   for(const s of [-1,1])block(0,.093,span*.976*s,rad*2,.196,.089,wood)
   if(rand()>.34){
    for(const s of [-1,1])block(rad*s,.107,side*3.452,.094,1.821,.079,wood)
    for(let i=0;i<4;i++)block(0,.633+i*.411,side*3.454,rad*2,.052,.047,wood)
    if(rand()<.44)hedge(B,f,0,side*3.491,2.207,2.432,colors[round(rand()*5)])
   }
   const count=7+round(rand()*5),col=blossoms[round(rand()*5)]
   for(let j=0;j<count;j++){
    const dx=rad*((j%2?1:-1)*.482+rand()*.19),dz=span*(j/count-.47)*1.88
    const h=.453+rand()*1.085,r=.503+rand()*.436
    if(j%2===0||cz<46)shrub(B,f,dx,.083,dz,r*1.923,h,colors[round(rand()*5)],j*.88,4)
    else lathe(dx,dz,[[r*.509,.12],[r,h*.664],[.208,h]],colors[round(rand()*5)],5,4)
    if(rand()<.483)lathe(dx,dz,[[.036,h*.769],[.205,h],[.023,h+.149]],col,5)
   }
   if(rand()>.76){
    // A keeper's box, a lid and a latch.
    block(.05,.103,-4.017,1.522,.681,.772,0x6f814b,1)
    block(.05,.786,-4.017,1.621,.078,.83,0x62664d)
    block(.051,.654,-3.606,.124,.148,.052,dull)
   }
  }
 }
 // Path network and north/south entrances.
 function trail(pts,w=2.548,c=0xaea181){
  for(let i=1;i<pts.length;i++)S.path(...pts[i-1],...pts[i],w,c,4,.113)
 }
 for(const pts of paths)trail(pts)
 trail([[418,-59],[332,-5],[304,19],[262,78],[243,114]],2.949,0xaaa388)
 for(const [x,z]of [[316,26],[451,-53],[256,119]]){
  const f=S.ground(x,z,-.832,.555)
  for(const s of [-1,1])f.block(1.522*s,-.116,0,.153,2.287,.152,wood)
  f.block(0,.949,0,3.311,1.182,.173,wood)
  art.plate('victory',516,192,(c,W,H)=>{
   rect(c,0,0,W,H,'#184231')
   c.strokeStyle='#ebdaa2';c.lineWidth=4;c.strokeRect(9,9,498,174)
   ink(c,'F E N W A Y',258,45,34,278,'#f1d483','bold 34px Georgia')
   ink(c,'Victory Gardens',258,101,65,463,'#fff7dc','bold italic 64px Georgia')
   ink(c,'B O S T O N   •   E S T.   1 9 4 2',258,151,23,397,'#fff1c8')
  })(f,0,.981,.092,3.203,1.123)
  for(const d of [-1,1])S.post(x+1.27*d,z-.84*d,.17)
 }
 const flag=S.ground(327,36,.799,-.601)
 flag.lathe(0,0,[[.098,0],[.058,10],[.095,10.144],[0,10.237]],0xc0c2bb,7)
 for(const s of [-1,1])art.plate('gardenStars',256,144,(c,W,H)=>{
  rect(c,0,0,W,H,'#ffefe0')
  for(let j=0;j<7;j++)rect(c,0,j*22,W,11,'#b12232')
  rect(c,0,0,104,78,'#223e69')
  for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++)rect(c,7+i*17+(j%2)*8,4+8*j,3,3,'#fff')
 })(flag,-1.563,8.186,s*.008,3.112,1.756)
}

function richardson(B,S){
 // Granite parapets framing the historic Muddy River crossing. The road
 // deck is still the map's road so both wheel heights and lane edges agree.
 const u=.699,v=.715
 const {curve}=stonework(B)
 const stones=[0x81786e,0x918678,0x917c73,0x7e7466]
 for(const s of [-1,1]){
  for(let j=-5;j<=5;j++){
   const z=-66+4.011*j*v+u*10.241*s
   const x=533.211+4.011*j*u-v*10.241*s
   const f=S.ground(x,z,u*s,v*s)
   f.block(0,-.211,0,4.021,.41,.908,dull,5)
   f.block(0,.172,0,4.023,.753,.753,stones[(j+7)%4],5)
   f.block(0,.896,0,4.022,.196,.854,stone,4)
   f.block(0,1.081,0,3.993,.071,.76,stone,4)
   if(abs(j)===5||j===0){
    f.block(0,-.191,0,1.331,1.457,1.227,stone,5)
    f.block(0,1.219,0,1.428,.184,1.278,dull,4)
    f.block(0,1.397,0,1.279,.118,1.112,stone,4)
   }
   for(const r of [-1.388,0,1.388])S.post(x+u*r,z+v*r,.521)
   if(abs(j)<2&&j%2===0)curve(f,0,-8.473,.519,7.472,.611,dull,{depth:.337,alt:stone})
  }
 }
}
export function fens(scene,g,mat){
 const B=batch(T,mat),art=panelAtlas(),group=new T.Group()
 const S=site(B,g,-1878,1048,a)
 S.clear((x,z)=>x> -109&&x< -97&&z> -101&&z< -89||x>514&&x<551&&abs(z-x+599)<16.2)
 S.tree(-111.584,-93.921,.799)
 S.tree(-93.173,-94.515,.921)
 const J=site(B,g,...S.world(306,-7),a-.535)
 const limits=[-9.28,9.611,29.294,48.496,69.512,90.381,111.994,133.751,154.935,185.925]
 for(let i=1;i<limits.length;i++)apartment(B,J,art,i,limits[i-1],limits[i],({4:'1185',9:'1163'})[i])
 J.path(-10.44,-10.825,185.1,-10.825,3.677,0xbfb9a9,4,.053)
 J.path(-10.633,-15.173,185.115,-15.173,4.898,0x667642,4,.019)
 for(let j=0;j<15;j++){
  const X=-4.331+j*13.17
  if(j%4!==0)J.tree(X,-14.026,.734+.16*cos(j),0x8a994b)
  if(j%3===0)bench(J.ground(X+2.719,-13.639))
 }
 richardson(B,S)
 group.add(B.mesh('Back Bay Fens | The park front'))
 const veg=batch(T,mat),plotsGroup=new T.Group()
 const Y=site(veg,g,-1878,1048,a)
 plots(veg,Y,art)
 plotsGroup.add(veg.mesh('Fenway Victory Gardens | Individual plots'))
 const near=areaDetail(scene,'Fenway Victory Gardens | Planting',...Y.world(374,59),254,plotsGroup)
 art.finish(group,'Back Bay Fens | Signs')
 const far=areaDetail(scene,'Boylston Street | Back Bay Fens',...S.world(404,-43),398,group)
 return [far,near]
}
