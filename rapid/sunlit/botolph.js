// The city survey joins the station and the projecting brick apartments
// into one mesh. Rebuild both, including the tower on St Botolph Street.
import {paint as p} from './kit.js'
import {curtain} from './structures.js'

const {PI,hypot,cos,sin}=Math
const brick=0xae563d,umber=0x843e29,sand=0xcdb293,stone=0xbfa484,slate=0x485457
const height=21.342
const sides=[-1,1]
function sash(f,x,h,w=1.024,H=2.088){
 f.panel(x,h,.023,w+.156,H+.207,0x513927)
 f.panel(x,h+.089,.053,w,H,0xc5c4b9,8)
 const d=f.detail
 d.panel(x,h+H*.5+.044,.069,w,.077,0xe6d7bf)
 for(const t of sides)d.panel(x+t*w*.5,h+.058,.067,.071,H+.136,0xd8c8aa)
 d.block(x,h-.052,.081,w+.254,.133,.197,sand)
 d.block(x,h+H+.072,.047,w+.214,.184,.177,stone)
}

function stack(f,w,base=false){
 for(let level=0;level<5;level++)sash(f,0,4.681+3.187*level,w,level===4?1.841:2.146)
 if(base)sash(f,0,.773,.94*w,2.411)
}

function bay(f,w,rise){
 const pts=[[-w*.5,0],[-w*.29,.88*rise],[w*.29,.88*rise],[w*.5,0]]
 const crown=height-.172
 for(let j=0;j<3;j++){
  const [a,b]=pts[j],[A,B]=pts[j+1]
  const W=hypot(A-a,B-b)
  const g=f.move((A+a)*.5,0,(B+b)*.5,(b-B)/W,(A-a)/W)
  g.panel(0,-1.257,.009,W+.027,5.491,stone,3)
  g.panel(0,4.173,.012,W+.027,crown-4.172,j===1?brick:0x9f4b36,2)
  for(const [h,H,tone] of [[.434,.167,sand],[3.621,.276,sand],[3.906,.149,umber],[4.124,.167,stone],
   [13.482,.169,sand],[20.077,.142,umber],[20.26,.348,slate],[20.643,.112,stone],[20.792,.351,slate]])
   g.block(0,h,.076,W+.125,H,.193,tone)
  stack(g,j===1?1.278:.871,true)
  for(let level=0;level<5;level++){
   const h=4.559+level*3.187
   g.detail.panel(0,h-.248,.018,W+.081,.161,umber)
  }
  g.detail.block(0,20.428,.168,W+.261,.099,.134,0x8a9289)
 }
 f.poly([f.p(-w/2,crown,0),f.p(-w*.29,crown,.88*rise),f.p(w*.29,crown,.88*rise),f.p(w/2,crown,0)],slate)
}
function tower(k,x,z,h){
 const f=k.frame(x,z,h)
 const R=2.182
 f.lathe(0,0,[[R,-.981],[R,4.063,stone,3],[R,21.209,brick,2]],brick,16,2)
 for(const y of [.512,3.771,4.222,13.495,19.971,20.321,21.073]){
  f.lathe(0,0,[[R-.012,y],[R+.157,y+.039],[R+.159,y+.2],[R-.012,y+.231]],y>19?slate:sand,16)
 }
 const base=21.112
 f.lathe(0,0,[[2.502,base],[2.504,base+.296],[2.205,base+.446,0x8b9b9b],[.111,base+5.148,0xb6bcbb],
  [.112,base+5.532,p.rail],[.191,base+5.614,p.iron],[0,base+5.886,p.rail]],slate,16)
 for(let j=0;j<16;j++){
  const a=PI*j/8
  f.detail.beam([cos(a)*2.249,base+.398,sin(a)*2.249],[cos(a)*.111,base+5.173,sin(a)*.111],.034,0x718181,4)
 }
 for(let j=0;j<4;j++){
  const a=(j-.6)*PI/4
  const wall=k.facing(x-cos(a)*R,z+sin(a)*R,h,-cos(a),sin(a))
  stack(wall,1.127,true)
 }
}
function stoop(k,f,no){
 const d=f.detail
 f.block(0,.184,.087,2.679,3.562,.22,sand,3)
 f.block(0,.283,.233,1.971,2.952,.117,0x382d27)
 for(const t of sides){
  d.block(.456*t,.314,.311,.856,2.364,.065,0x583928)
  d.panel(.456*t,.586,.354,.711,1.913,0xb0b9af,11)
  d.block(.129*t,1.377,.397,.058,.528,.079,p.alum)
  d.block(1.148*t,.281,.263,.206,3.133,.339,stone)
  k.strip(f,1.139*t,2.576,.481,.209,.332,.236,.398,0xffcc8c)
  d.block(1.139*t,2.878,.483,.261,.083,.246,p.iron)
 }
 f.block(0,3.269,.332,2.771,.377,.427,stone,3)
 f.block(0,3.599,.436,2.891,.133,.593,sand)
 k.art.label(String(no),'','#29291f','#f5d89f',89)(f,0,2.787,.307,1.166,.308)
 for(let i=0;i<4;i++){
  const x=.446+i*.29
  f.block(0,-.622,x,2.29,.958-.117*i,.321,p.putty,4)
  for(const t of sides)d.block(t*1.007,.171-i*.117,x,.045,1.151,.042,p.iron)
 }
 for(const t of sides)d.beam([1.007*t,1.336,.391],[1.007*t,.965,1.451],.041,p.iron)
}
export function botolph(k){
 const datum=4.997,f=k.cross(-61.78,0,datum,-1)
 const W=64.552,cs=49.02
 f.block(cs,-2.394,-8.311,W,height+2.394,16.591,brick,2)
 f.panel(cs,-.973,0,W,5.376,stone,3)
 f.block(cs,21.227,-8.23,W+.422,.315,16.91,slate)
 f.block(cs,21.496,-8.277,W-.651,.052,15.96,0x77766f)
 for(const [h,H,tint] of [[.403,.206,sand],[3.658,.173,sand],[3.871,.218,umber],[4.202,.161,sand],
   [13.463,.159,stone],[20.002,.157,umber],[20.239,.32,slate],[20.616,.124,stone],[20.778,.414,slate]])
  f.block(cs,h,.031,W+.151,H,.297,tint)
 for(const c of [21.97,26.401,33.936,41.324,48.493,55.558,62.821,69.511])
  bay(f.move(c,0,0),4.141,1.967)
 for(const a of [18.373,30.029,37.635,44.96,52.1,59.229,66.232,73.89]){
  const entry=[18.373,37.635,52.1,66.232].includes(a)
  stack(f.move(a,0,0),1.086,!entry)
  if(entry)stoop(k,f.move(a,0,0),367-2*[18.373,37.635,52.1,66.232].indexOf(a))
 }
 const returnWall=k.frame(-53.422,16.712,datum,-1)
 returnWall.panel(0,7.384,.028,16.483,height-7.346,brick,2)
 for(let j=0;j<4;j++)for(let l=2;l<5;l++)sash(returnWall.move(j*3.92-5.767,0,.035),0,4.681+l*3.187,.923,2.054)
 const side=k.frame(-53.422,81.302,datum)
 side.panel(0,-1.837,.037,16.608,height+1.867,brick,2)
 side.panel(0,-1.52,.047,16.6,5.796,stone,3)
 for(const x of [-3.478,4.682])bay(side.move(x,0,.048),3.743,1.563)
 stack(side.move(.634,0,.042),1.132,true)
 for(let i=0;i<22;i++){
  const c=18.238+i*2.974
  const back=f.move(c,0,-16.622,0,-1)
  for(let j=0;j<6;j++)back.panel(0,.953+j*3.258,.018,1.262,2.019,0xbfbfae,8)
 }
 for(let j=0;j<5;j++){
  const x=20+j*13.227
  f.block(x,height,-7.571,1.779,1.234,1.19,umber,2)
  f.block(x,height+1.194,-7.571,1.903,.166,1.327,stone)
 }
 tower(k,-61.632,79.133,datum)
}

// A view through the sandwich-shop glass beside the Mass Ave entrance.
export function sandwiches(k){
 const y=k.ground(-61.873,13.871)
 const f=k.cross(-61.872,13.886,y,-1),d=f.detail
 f.block(0,-1.726,-10.43,5.822,1.734,20.878,p.granite,4)
 f.block(0,0,-13.327,5.811,7.411,13.982,brick,2)
 f.block(0,3.563,-9.776,5.815,3.883,19.468,brick,2)
 f.block(0,7.407,-10.048,6.126,.302,20.341,slate)
 f.block(0,3.211,-3.121,5.898,.43,6.248,0xe1dcba)
 for(const t of sides){
  f.block(2.712*t,-.067,-3.092,.492,5.477,6.367,brick,2)
  k.strip(f,t*1.374,3.143,-3.181,.232,.099,4.72,.648,0xf4fff7)
  sash(f,t*1.337,4.273,1.252,2.153)
 }
 curtain(f,4.83,3.156,{bottom:.179,rail:slate})
 d.block(-1.566,.053,.116,1.174,2.587,.064,p.iron)
 d.panel(-1.566,.289,.163,.948,2.004,0xa6c0bd,11)
 d.block(-1.144,.982,.191,.041,.671,.083,p.alum)
 f.block(0,3.088,.171,5.662,.923,.416,0x145f3c)
 const shop=k.art.plate('lunch',391,69,(c,w,h)=>{
  c.fillStyle='#086938';c.fillRect(0,0,w,h)
  c.font='900 59px Arial';c.textBaseline='middle';c.textAlign='right'
  c.fillStyle='#f7cd3b';c.fillText('SUB',w*.487,38)
  c.fillStyle='#f9f7ea';c.textAlign='left';c.fillText('WAY',w*.487,38)
 })
 shop(f,0,3.118,.394,5.517,.872)
 k.art.label('OPEN','','#201c28','#f75e4c',137)(f,1.521,1.727,-.097,1.103,.392)
 f.block(.07,.117,-3.814,4.613,.954,.931,0x718044,6)
 f.block(.07,1.062,-3.814,4.733,.114,.994,p.alum)
 f.glass.panel(.07,1.177,-3.465,4.57,.459,p.sky)
 for(let j=0;j<13;j++)d.block(-1.974+.341*j,1.133,-3.792,.309,.117,.647,[0xbacd71,0xbc5f49,0xcab073,0xe2ba76][j%4])
 for(let i=0;i<3;i++){
  const a=1.604*(i-1)
  f.block(a,1.931,-6.248,1.482,.98,.073,0x335240)
  for(let j=0;j<6;j++)d.block(a,2.12+.102*j,-6.197,1.097-(j%3)*.086,.044,.028,p.enamel,16)
 }
}
