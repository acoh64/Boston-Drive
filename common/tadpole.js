import {ink,rect} from '../panels.js'
import {circle} from './plan.js'
import {playground} from './survey.js'
import {spray} from './seasons.js'
import {turn,pavement,oval,sweep,hip,granite,limestone,iron,brass} from './masonry.js'

const {sin,cos,PI,hypot}=Math
const green=0x175444,leaf=0x237359,blue=0x366b8d,beige=0xd6b789
const bronze=0x686148,patina=0x53614a,light=0x877452,black=0x302f25

// Freely sculpted seated frogs. The silhouettes and carried objects
// distinguish the anglers by the bank from the group at the spray pad.
function frog(B,frame,y,size,pose){
 const f={p:(a,b,c)=>frame.p(a*size,y+b*size,c*size)}
 const bead=(...p)=>oval(B,f,...p)
 const leg=(points,c=bronze)=>sweep(B,f,points,c,7)
 const limb=(p,q,r,c=bronze)=>frame.beam([p[0]*size,y+p[1]*size,p[2]*size],[q[0]*size,y+q[1]*size,q[2]*size],r*size,c,6)
 bead(0,.364,0,.301,.416,.241,bronze,9,6)
 bead(0,.369,.113,.273,.313,.167,light)
 bead(0,.803,.038,.424,.244,.337,patina,12,6)
 bead(0,.706,.151,.357,.169,.257,bronze,10,5)
 leg([[-.354,.757,.25,.012],[-.238,.683,.348,.021],[0,.646,.399,.021],[.238,.683,.348,.021],[.354,.757,.25,.012]],black)
 for(const s of [-1,1]){
  bead(s*.227,.985,.138,.157,.194,.166,bronze)
  bead(s*.228,1.001,.253,.124,.13,.087,light)
  bead(s*.228,1.004,.321,.093,.087,.053,black)
  bead(s*.21,1.033,.367,.021,.022,.011,brass,6,3)
  bead(s*.092,.843,.362,.018,.022,.019,black,5,3)
  const knee=[s*.478,.242,.305],foot=[s*.29,-.092,.491]
  leg([[s*.125,.079,0,.096],[s*.334,.116,.135,.169],[...knee,.097],[s*.321,.019,.366,.07],[...foot,.068]],patina)
  for(let i=-1;i<2;i++){
   const toe=[s*(.313+i*.102),-.109,.648-.021*i*i]
   limb(foot,toe,.036)
   bead(...toe,.048,.029,.058,light,6,3)
  }
  const hand=pose==='gate'&&s===1?[.613,1.159,.109]:
   pose==='fish'?[.206+s*.139,.613-s*.106,.424]:
   pose==='think'&&s===-1?[-.131,.614,.389]:
   pose==='ring'?[s*.353,.53,.428]:[s*.539,.303,.372]
  const elbow=pose==='gate'&&s===1?[.62,.65,.04]:[s*.48,.352,.186]
  leg([[s*.203,.544,.019,.095],[...elbow,.071],[...hand,.064]],bronze)
  for(const i of [-1,0,1]){
   const q=[hand[0]+i*.071,hand[1]+(pose==='gate'&&s===1?.128:-.096),hand[2]+.089]
   limb(hand,q,.028,light)
  }
 }
 if(pose==='gate')bead(.618,1.382,.122,.143,.141,.141,light)
 if(pose==='fish'){
  const pole=[[.061,.687,.423],[.424,.522,.474],[.488,1.293,.992],[.47,1.998,1.782],[.451,2.082,2.277]]
  for(let i=1;i<pole.length;i++)limb(pole[i-1],pole[i],i===1?.034:.017,black)
  limb(pole.at(-1),[.451,-.454,2.277],.006,light)
  bead(.349,.507,.472,.103,.099,.073,patina)
 }
 if(pose==='ring')ring(limb,0,.519,.387,.378,.064,light)
}

function ring(limb,x,y,z,r,w,c,n=13){
 const p=i=>[x+r*cos(2*PI*i/n),y+r*sin(2*PI*i/n),z]
 for(let j=1;j<=n;j++)limb(p(j-1),p(j),w,c)
}

function bank({B,S}){
 // The fishing line drops into open water west of the stone edging.
 const f=S.ground(818.803,-229.55,-.184,.983)
 f.block(0,.012,0,.873,.426,.628,bronze)
 f.block(0,.089,0,.894,.303,.642,patina)
 for(const x of [-.272,.272])f.block(x,.027,0,.067,.439,.661,bronze)
 frog(B,f,.471,.797,'fish')
 f.lathe(-.733,-.015,[[.152,.027],[.194,.34],[.209,.371],[.194,.403],[.162,.385],[.144,.085]],bronze,14)
 f.beam([-.868,.387,-.018],[-.754,.516,-.018],.014,light)
 f.beam([-.754,.516,-.018],[-.599,.387,-.018],.014,light)
 S.post(818.803,-229.55,.386)
 const q=S.ground(818.009,-224.397,-.81,-.586)
 q.lathe(0,0,[[.411,-.038],[.422,.119],[.344,.279],[.001,.317]],granite,9,4)
 frog(B,q,.334,.583,'think')
 S.post(818.009,-224.397,.291)
}

function entrance({B,S,art}){
 const f=S.ground(835.07,-227.08,0,1)
 const sign=art.plate('Tadpole Playground',638,71,(c,w,h)=>{
  rect(c,0,0,w,h,'#164c3b')
  ink(c,'TADPOLE  PLAYGROUND',w*.5,h*.515,45,w-92,'#f8e598','bold 54px Georgia')
 })
 const edge=(i,h,z)=>[3.347*(i/24-.5),h+2.153+.69*sin(i*PI/24),z]
 for(let j=1;j<=24;j++){
  const a=j-1
  sign.strip([edge(a,0,.101),edge(j,0,.101),edge(j,.406,.101),edge(a,.406,.101)].map(q=>f.p(...q)),a/24,j/24)
  B.poly([edge(j,0,-.087),edge(a,0,-.087),edge(a,.406,-.087),edge(j,.406,-.087)].map(q=>f.p(...q)),green)
  for(const h of [0,.406])f.beam(edge(a,h,.011),edge(j,h,.011),.099,leaf,7)
 }
 for(const s of [-1,1]){
  const x=s*1.654
  f.lathe(x,0,[[.168,-.124],[.176,.334],[.116,.408],[.099,2.241],[.146,2.293],[.149,2.531],[.047,2.719]],green,9)
  oval(B,f,x,2.744,0,.084,.169,.084,brass,7)
  S.post(835.07,-227.08+x,.143)
  // The gates stand open against the side returns.
  for(const h of [.161,1.04,1.261])f.beam([x,h,0],[x,h,-1.419],.029,green)
  for(let j=1;j<=8;j++)f.beam([x,.163,-j*.163],[x,1.268,-j*.163],.017,green)
 }
 frog(B,f,3.282,.737,'gate')
}

function perimeter({B,g,S}){
 const length=playground.length
 for(let j=0;j<length;j++){
  const [x,z]=playground[j],[a,b]=playground[(j+1)%length]
  if(x<835.29&&a<835.29)continue
  const l=hypot(a-x,b-z)
  if(l<.09)continue
  const f=S.ground((a+x)/2,(b+z)/2,(a-x)/l,(b-z)/l)
  const y0=g.height(x,z)-g.height((a+x)/2,(b+z)/2),y1=g.height(a,b)-g.height((a+x)/2,(b+z)/2)
  f.block(0,-.138,0,l+.052,.522,.369,granite,4)
  f.block(0,.384,0,l+.059,.107,.42,limestone,4)
  for(const y of [.569,1.274,1.426])f.beam([-l/2,y+y0,0],[l/2,y+y1,0],.025,green)
  const n=Math.ceil(l/.156)
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,u=(t-.5)*l,h=y0*(1-t)+y1*t
   f.block(u,.488,0,.03,.948+h,.03,green)
   if((j*3+k)%11===0){
    const c=[blue,0xcd753e,0xe8b544][(k+j)%3]
    ring(f.beam,u+.071,1.352+h,0,.063,.015,c,8)
   }
  }
  f.block(-l/2,.401,0,.081,1.113+y0,.081,green)
 }
}

function slide(B,f,y){
 const curve=[[.611,y],[.969,y],[1.298,y-.096],[1.769,y-.387],[2.489,y-.968],
  [2.874,y-1.181],[3.224,y-1.288],[3.508,y-1.301],[3.799,y-1.293]]
 for(let i=1;i<curve.length;i++){
  const [a,b]=curve[i-1],[u,v]=curve[i]
  B.poly([f.p(-.413,b,a),f.p(.413,b,a),f.p(.413,v,u),f.p(-.413,v,u)],blue)
  for(const x of [-.413,.413]){
   B.poly([f.p(x,b,a),f.p(x,b+.17,a),f.p(x,v+.17,u),f.p(x,v,u)],blue)
   f.beam([x,b+.166,a],[x,v+.166,u],.044,0x5482a0)
  }
 }
 for(const x of [-.313,.313])f.beam([x,-.075,3.138],[x,.416,3.138],.053,iron)
}

function playStructure({B,S}){
 const f=S.ground(850.65,-235.664,.752,.659)
 for(const s of [-1,1]){
  const q=turn(B,f,s*2.104,0)
  q.block(0,1.461,0,1.914,.171,1.918,beige)
  for(const x of [-.837,.837])for(const z of [-.837,.837]){
   q.beam([x,-.124,z],[x,3.349,z],.064,green,8)
   oval(B,q,x,3.336,z,.093,.111,.093,beige,6)
  }
  for(const x of [-.874,.874]){
   if(s*x<0)continue
   q.block(x,1.769,0,.082,.757,1.647,beige)
   for(const z of [-.487,0,.487])oval(B,q,x,2.186,z,.079,.153,.153,blue)
  }
  hip(B,q,2.227,2.287,3.345,.749,green,leaf,.043,0)
  slide(B,q,1.63)
  for(const x of [-.407,.407])q.beam([x,-.08,-1.81],[x,2.481,-.716],.039,green)
  for(let j=0;j<6;j++)q.beam([-.402,.121+.26*j,-1.741+.112*j],[.402,.121+.26*j,-1.741+.112*j],.052,beige)
  for(const z of [0,1.229,2.332,3.276]){
   const [x,,v]=q.p(0,0,z)
   S.post(x,v,z?.417:.936)
  }
 }
 for(let i=0;i<11;i++){
  const x=(i-5)*.246,y=1.132+.376*(x/1.21)**2
  f.block(x,y,0,.219,.118,1.126,beige)
  for(const s of [-1,1])f.beam([x,y,s*.52],[x,2.373,s*.533],.021,green)
 }
 for(const s of [-1,1])f.beam([-1.27,2.373,s*.531],[1.27,2.373,s*.531],.047,green)
 const q=S.ground(842.423,-238.415,.076,.997)
 q.beam([-3.236,2.598,0],[3.236,2.598,0],.091,green)
 for(const x of [-3.067,0,3.067])for(const s of [-1,1]){
  q.beam([x,-.129,s*1.329],[x,2.621,0],.069,green)
  const [a,,b]=q.p(x,0,s*1.329)
  S.post(a,b,.118)
 }
 for(const x of [-2.248,-.852,.852,2.248]){
  for(const s of [-1,1])q.beam([x+s*.252,.47,0],[x+s*.303,2.631,0],.014,granite)
  q.block(x,.424,0,.558,.066,.273,iron)
 }
}

function pool({B,S,g,group,animate}){
 const x=845.186,z=-227.667
 S.surface(playground,0x8a8070,4,.014,1.881)
 pavement(g,playground)
 const path=[[820.28,-226.86],[828,-226.919],[835.11,-227.086],
  [837.691,-227.091],[839.497,-228.209],[842.023,-228.432],[x,z]]
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i]
  S.path(a,b,u,v,i<=2?2.221:1.52,i<=2?0xb7ad99:0x658877,5,.029+(i%2)*.003)
 }
 S.surface(circle(x,z,3.314),0xc1a37c,4,.037)
 S.surface(circle(x,z,3.084),0x5b8291,4,.041)
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+.298,u=x+2.91*cos(a),v=z+2.91*sin(a)
  const q=S.ground(u,v,-sin(a),cos(a))
  q.lathe(0,0,[[.478,-.033],[.484,.267],[.425,.327],[.026,.327]],limestone,12)
  frog(B,q,.393,.579,i===1?'ring':'plain')
  S.post(u,v,.399)
 }
 const mist=spray(group,'Tadpole · spray pad',x,g.height(x,z)+.042,z,[[863,.723,.837,.613,.057,.41,7]])
 animate((u,v,t,season)=>{mist.visible=season===1&&(u-x)**2+(v-z)**2<146**2})
}

export function tadpole(ctx){
 pool(ctx)
 entrance(ctx)
 perimeter(ctx)
 bank(ctx)
 playStructure(ctx)
}
