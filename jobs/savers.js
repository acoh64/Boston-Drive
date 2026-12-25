import * as T from 'three'
import {moving} from '../daylight/mobility.js'
import {batch,dice} from '../architectural.js'
import {sculpture} from '../forms.js'
import {cone} from '../rescue.js'
import {panelAtlas,rect,ink} from '../panels.js'

const {PI,sin,cos}=Math
const blue=0x143e72,red=0xc72c2c,white=0xebe8dc,alloy=0xb2b5b3,tubing=0xd7d9da
export const saverNames=['chair','ironing board','trash barrel','cone','flamingo','milk crates','shovel','lobster pot']
function chair(B,f,art){
 const chair=art.plate('folding',318,204,(c,w,h)=>{
  rect(c,0,0,w,h,'#efeee7')
  for(let i=0;i<7;i++)rect(c,0,h*i*2/13,w,h/13,'#bf3438')
  rect(c,0,0,142,111,'#19437e')
  for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
   c.beginPath()
   for(let n=0;n<10;n++){
    const a=n*PI/5,r=n%2?2.25:5.45
    c.lineTo(11.6+23.6*j+i%2*11.8+r*sin(a),6.1+12.4*i-r*cos(a))
   }
   c.fillStyle='white';c.fill()
  }
 })
 for(const s of [-1,1]){
  const x=.277*s
  f.beam([x,.015,.289],[x,.624,-.24],.019,tubing)
  f.beam([x,.015,-.276],[x,.427,.26],.021,tubing)
  f.beam([x,.34,-.163],[x,1.129,-.393],.018,tubing)
  f.beam([x,.644,.186],[x,.272,.148],.014,tubing)
  f.block(x,.625,-.035,.078,.038,.565,0x95673f)
  f.beam([x,.265,-.007],[x*1.09,.265,-.007],.024,alloy)
 }
 for(const [y,z] of [[.026,.279],[.026,-.265],[.433,.252],[1.119,-.393]])f.beam([-.278,y,z],[.278,y,z],.019,tubing)
 f.block(0,.411,.017,.582,.037,.443,blue)
 f.block(0,.399,-.22,.562,.358,.102,blue)
 for(const s of [-.012,.012]){
  const a=[[-.275,.706,-.267+s],[.275,.706,-.267+s],[.275,1.109,-.392+s],[-.275,1.109,-.392+s]]
  chair.face(a.map(v=>f.p(...v)))
 }
}

function board(B,f){
 for(const s of [-1,1]){
  f.beam([s*.511,.017,0],[-s*.431,.898,0],.024,alloy)
  f.beam([s*.511,.021,-.201],[s*.511,.021,.201],.019,tubing)
  for(const k of [-1,1])f.beam([s*.511,.021,.191*k],[s*.511,.021,.234*k],.026,0x2b2c32)
  f.beam([.311*s,.848,-.182],[.311*s,.848,.182],.027,alloy)
 }
 const {loft,oval}=sculpture(B,f)
 loft('x',[[-.757,.902,0,.013,.041],[-.67,.902,0,.032,.068],[-.314,.902,0,.032,.201],
  [.62,.902,0,.032,.202],[.681,.902,0,.031,.171],[.705,.902,0,.01,.04]],0x62a8ac)
 for(let i=0;i<5;i++)oval(-.338+.199*i,.931,0,.074,.004,.074,i%2?0x2b727f:0xb3d2c5)
}
function barrel(B,f){
 const dark=0x272b2c
 f.block(0,.076,0,.544,.847,.671,dark)
 f.block(0,.896,0,.624,.133,.737,0x275780)
 f.block(0,.587,0,.593,.317,.693,dark)
 f.block(0,1.023,0,.172,.051,.073,0x608192)
 for(const s of [-1,1]){
  f.beam([s*.232,.114,-.267],[s*.349,.114,-.267],.111,dark,16)
  for(let i=-2;i<=2;i++)f.block(.11*i,.274,.337*s,.029,.503,.051,0x32383c)
 }
 for(let j=-1;j<=1;j++)f.block(.149*j,.469,.36,.056,.121,.021,0xc3cbd1)
}
function flamingo(B,f){
 const {oval}=sculpture(B,f)
 for(const s of [-1,1])f.beam([s*.043,.02,0],[s*.023,.648,0],.012,0x282831)
 const pink=0xff4477
 oval(.032,.63,0,.241,.127,.111,pink,16,9)
 oval(.157,.615,.013,.178,.064,.088,0xda2654)
 const curve=[[-.145,.647,0],[-.239,.761,0],[-.208,.897,0],[-.107,1.016,0],[-.151,1.11,0]]
 for(let i=1;i<curve.length;i++){
  f.beam(curve[i-1],curve[i],.033,pink)
  oval(...curve[i],.033,.033,.033,pink)
 }
 oval(-.174,1.12,0,.082,.07,.062,pink)
 f.beam([-.209,1.102,0],[-.291,1.076,0],.032,0xf39237)
 f.beam([-.291,1.076,0],[-.32,1.021,0],.026,0x17191e)
 for(let s of [-1,1])oval(-.198,1.138,s*.056,.011,.012,.007,0x162329)
}
function crates(B,f){
 for(let j=0;j<3;j++){
  const y=j*.31,tone=[0x245684,0xb3331c,0x315e4b][j]
  f.block(0,y,0,.416,.041,.412,tone)
  for(let s of [-1,1]){
   for(let i=-3;i<=3;i++){
    f.block(i*.062,y,s*.193,.022,.309,.031,tone)
    f.block(s*.192,y,i*.062,.031,.309,.019,tone)
   }
   for(const h of [.103,.191,.268]){
    f.block(0,y+h,s*.196,.417,.042,.035,tone)
    f.block(s*.195,y+h,0,.035,.042,.413,tone)
   }
  }
 }
}
function shovel(B,f){
 f.block(0,.016,0,.552,.346,.074,red)
 f.block(0,.007,.073,.544,.023,.148,alloy)
 f.beam([0,.229,0],[0,1.223,-.155],.023,0xbb8344)
 for(const s of [-1,1]){
  f.beam([0,1.146,-.146],[s*.081,1.286,-.164],.018,red)
  f.beam([.116*s,.018,.037],[.063*s,.361,.043],.012,0xda3730)
 }
 f.beam([-.081,1.286,-.164],[.081,1.286,-.164],.019,red)
 cone(f,.156,.012,-.269,.589)
}
function lobster(B,f){
 const line=0x26634b
 for(const s of [-1,1])for(const y of [.014,.438])f.block(0,y,s*.256,.988,.028,.036,line)
 for(let i=0;i<=14;i++){
  const x=i*.068-.476
  for(const s of [-1,1])f.block(x,.016,.246*s,.012,.451,.012,line)
  for(const y of [.017,.447])f.block(x,y,0,.012,.012,.523,line)
 }
 for(let i=-4;i<=4;i++)f.block(0,.439,.064*i,.979,.012,.012,line)
 f.lathe(.29,0,[[.041,.456],[.077,.49],[.074,.686],[.073,.709,red],[.04,.746,red],[.014,.752]],white,10)
 f.beam([.29,.689,0],[.29,.989,0],.012,0xb68955)
}
export function savers(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide})
 const models=new Map()
 return type=>{
  if(!models.has(type)){
   const B=batch(T,m),f=B.frame(0,0),art=new T.Group()
   if(type===0){
    const atlas=panelAtlas(512)
    chair(B,f,atlas);atlas.finish(art,'Chair · canvas')
   }else if(type===3)cone(f,0,.009,0,1.23)
   else [null,board,barrel,null,flamingo,crates,shovel,lobster][type](B,f)
   art.add(B.mesh(saverNames[type]));models.set(type,moving(art))
  }
  return models.get(type).clone()
 }
}
// Fine, dirty bands on the street edge of the snow. Tie the profile to
// the actual curb height, including the approaches up Telegraph Hill.
export function windrows(g,root,rows){
 const B=batch(T,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})),r=dice(116673)
 for(const {path,from=14,to=path.length-14,w=4.18} of rows){
  for(const s of [-1,1]){
   let last
   for(let d=from;d<=to;d+=.85+r()*.61){
    const h=.44+.14*cos(.16*d)+.32*r(),k=.8+.44*r()
    const cuts=[[-.69,-.01],[-.52,.193],[-.39,.506],[-.215,.945],[.044,1],[.349,.73],[.841,.187],[1,-.033]]
    const pts=cuts.map(([l,u])=>{
     const q=path.sample(d,(w+k*l)*s,3.5)
     return [q.x,g.height(q.x,q.z)+h*u+r()*.061,q.z]
    })
    if(last){
     for(let i=1;i<pts.length;i++){
      B.poly([last[i-1],last[i],pts[i],pts[i-1]],i===1?0x9e9e97:i===2?0xbdbdb5:0xe2e6e8,0,null,.878+r()*.132)
     }
    }
    last=pts
   }
  }
 }
 root.add(B.mesh('Fresh windrows and road grit'))
}
