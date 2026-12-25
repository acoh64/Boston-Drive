import * as T from 'three'
import {batch} from '../../architectural.js'
import {signs,light,cream,tin,steel,seal,black,dark,chrome,coach,glow,grille,rod,rubber} from '../cars/layout.js'

const deck=1.136,wall=0xe5e8e4,frame=0x939da3
const slate=0x515d62
function banks(L,s){
 if(L.blue||s>0)return L.banks
 const [rear,...main]=L.banks
 return [[rear[0]-rear[2]*.5,rear[1]-1,rear[2]],...main]
}

function floor(B,L){
 const {nose,blue,doorWidth,doorCenters}=L
 const f=B.frame(0,0)
 f.block(0,deck-.042,0,2*nose+.167,.042,2.54,blue?0x797e87:0x9298a0,rubber)
 for(const s of signs){
  f.block(0,deck,.718*s,2*nose,.003,.008,seal)
  for(const x of doorCenters){
   f.block(x,deck-.003,s*1.289,doorWidth,.009,.196,steel,chrome)
   f.block(x,deck+.001,s*1.177,doorWidth,.006,.069,0xffca27,coach)
   for(let i=0;i<4;i++)f.block(x,deck+.006,s*(1.231+i*.038),doorWidth,.003,.008,slate)
   f.block(x,3.056,s*1.276,doorWidth+.082,.084,.117,seal,coach)
   for(const q of signs){
    const xj=x+q*(doorWidth*.5+.014)
    f.block(xj,deck+.02,s*1.256,.04,1.936,.056,steel,chrome)
    f.block(xj,deck+.022,s*1.226,.027,.166,.014,slate)
    f.block(xj,deck+1.697,s*1.224,.02,.13,.012,tin,chrome)
   }
  }
 }
}

function lighting(B,cards,art,L){
 const {cab,nose,blue}=L
 const f=B.frame(0,0),left=-nose+.031,right=cab-.018
 const n=blue?8:11,span=(right-left)/n,ctr=(left+right)/2,w=right-left
 f.block(ctr,3.321,0,w,.039,1.941,cream,coach)
 for(const s of signs){
  f.block(ctr,3.285,s*.797,w,.05,.322,frame,coach)
  f.block(ctr,3.269,s*.979,w,.072,.054,steel,chrome)
  f.block(ctr,3.289,s*.555,w,.048,.13,black,coach)
  for(let i=0;i<4;i++)f.block(ctr,3.283,s*(.504+.033*i),w,.012,.017,tin,chrome)
  for(let j=0;j<n;j++){
   const x=left+span*(j+.5)
   f.block(x,3.265,s*.792,span-.026,.041,.292,blue?0xfff8da:0xf7fcff,glow)
   f.block(x,3.257,s*.792,span-.075,.011,.119,light,glow)
   f.block(x+span*.5,3.31,.23*s,.01,.024,.456,frame)
  }
  // Pitch the printed surfaces towards a seated reader. Each card is
  // part of the static atlas already in memory for the exterior.
  const slope={p:(u,y,d)=>[-s*u,3.069+.667*y-.724*d,s*(1.234-.724*y-.667*d)]}
  const plate=(x,w,h,d)=>[slope.p(x-w*.5,0,d),slope.p(x+w*.5,0,d),slope.p(x+w*.5,h,d),slope.p(x-w*.5,h,d)]
  B.poly(plate(-s*ctr,w,.371,-.024),cream,coach)
  f.block(ctr,3.033,s*1.236,w,.046,.037,steel,chrome)
  function card(x,w,h,image){
   const a=-x*s
   B.poly(plate(a,w+.026,h+.019,0),slate,coach)
   image(cards,slope,a,.012,.005,w,h)
  }
  const face=B.frame(0,0,-s)
  for(const x of L.doorCenters){
   card(x,1.808,.318,art.map)
   art.warning(cards,face,-s*x,3.064,-1.215,.762,.064)
  }
  for(const [x,n,pitch] of L.banks){
   if(n<=5)continue
   const dx=blue?1.74:1.266,first=x*s<0
   card(x-dx,.894,.316,first?art.burger:art.sail)
   card(x+dx,.894,.316,first?art.sail:art.burger)
   card(x,.491,.311,art.exit)
  }
 }
 for(let j=0;j<n;j++){
  const x=left+span*(j+.5)
  f.block(x,3.306,0,span-.11,.027,.356,wall,coach)
  B.poly([[x-.543,3.305,-.137],[x+.543,3.305,-.137],[x+.543,3.305,.137],[x-.543,3.305,.137]],0xbfc6c8,grille)
  if(j%3===1)f.lathe(x,0,[[.133,3.306],[.114,3.282],[.099,3.278],[.004,3.278]],0x737d82,14,grille)
 }
}

// Rolled seat fronts, a shallow bucket and a curved back in one shell.
// Each car draws one detailed seat mesh, repeated at the bay pitches.
function seat(root,material,L){
 const {blue}=L
 const B=batch(T,material,true)
 const pitch=blue?.448:.486
 const section=[
  [.812,1.476,0],[.777,1.483,.17],[.751,1.514,.32],[.752,1.55,.49],
  [.774,1.572,.72],[.832,1.586,.81],[.942,1.561,1],[1.029,1.552,1],[1.069,1.568,.93],
  [1.089,1.605,.87],[1.104,1.707,.96],[1.137,1.821,.79],[1.151,1.929,.59],
  [1.159,1.961,.33],[1.189,1.972,.22],[1.217,1.963,.14],[1.235,1.927,.05],[1.242,1.495,0],[.812,1.476,0]]
 const shadow=blue?0x0d4077:0xc75315
 const bright=blue?0x3484cb:0xff9334
 let last
 for(let j=0;j<section.length;j++){
  const [z,y,bend]=section[j],back=j>8
  const row=[]
  for(const r of [-1,-.92,-.78,-.48,0,.48,.78,.92,1]){
   const edge=Math.abs(r),k=blue?.039:.027
   const curve=bend*k*(Math.pow(edge,2.5)-(edge>.95?.34:0))
   const rolled=edge>.9?.023*(edge-.9)*10:0
   const x=r*(pitch*.5-.003)
   row.push([x,y+(back?0:curve)-(j>11?rolled:.05*rolled),z-(back?curve:0)+(j<5?rolled:0)])
  }
  if(last)for(let i=1;i<row.length;i++){
   const tint=j===4||j===13?bright:j>15||j<3?shadow:L.seats
   B.poly([last[i-1],last[i],row[i],row[i-1]],tint,coach,null,
    i===1||i===row.length-1?[.62,.89,.89,.62]:[.998,.97,.97,1])
  }
  last=row
 }
 const count=L.blue?34:44
 const mesh=new T.InstancedMesh(B.mesh('').geometry,material,count)
 mesh.name=L.name+' · molded seats'
 const m=new T.Matrix4()
 let index=0
 for(const s of signs){
  m.makeRotationY(s<0?Math.PI:0)
  for(const [x,n,step] of banks(L,s))for(let j=0;j<n;j++){
   m.setPosition(x+(j-(n-1)*.5)*step,0,0)
   mesh.setMatrixAt(index++,m)
  }
 }
 const normal=index
 if(!blue)for(let j=-1;j<=1;j++){
  m.makeTranslation(8.687+j*.472,0,0)
  mesh.setMatrixAt(index++,m)
 }
 mesh.instanceMatrix.needsUpdate=true
 mesh.computeBoundingSphere()
 root.add(mesh)
 return cab=>{mesh.count=cab?normal:index}
}

function rails(root,B,L){
 const {blue,poles,cab,nose}=L,finish=blue?chrome:coach
 const glass=new T.MeshBasicMaterial({color:0xc1e4ee,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})
 glass.forceSinglePass=true
 const G=batch(T,glass)
 const f=B.frame(0,0)
 for(const s of signs){
  const pt=(x,y,z)=>[x,y,z*s]
  const ceiling=blue?3.123:3.096
  const radius=blue?.019:.021
  rod(B,[pt(-nose+.037,ceiling,.639),pt(cab-.055,ceiling,.639)],radius,poles,finish,10)
  for(const [x,n,step] of banks(L,s)){
   const width=n*step
   f.block(x,1.239,s*1.185,width,.257,.157,slate,coach)
   f.block(x,1.454,s*.998,width,.066,.476,tin,chrome)
   f.block(x,1.482,s*1.226,width,.41,.055,blue?0x163962:0x9f4c1b,coach)
   for(const q of signs){
    const a=x+q*(width*.5+.027)
    const arc=[[1.515,1.198],[1.516,.816],[1.552,.764],[1.628,.738],[2.371,.738],
     [2.422,.767],[2.454,.814],[2.454,1.216]]
    const points=arc.map(([y,z])=>pt(a,y,z))
    rod(B,points,.016,steel,chrome,8)
    // Translucent windscreens at the end of each bench.
    const center=pt(a,1.998,.984)
    for(let k=0;k<points.length;k++)G.poly([points[k],points[(k+1)%points.length],center],0xffffff)
    const post=[[deck,.703],[2.631,.703],[2.732,.695],[2.951,.649],[3.001,.639],[ceiling,.639]]
    rod(B,post.map(([y,z])=>pt(a,y,z)),radius,poles,finish,10)
    f.lathe(a,s*.703,[[.068,deck],[.068,deck+.019],[.03,deck+.038],[.025,deck+.142]],steel,9,chrome)
    for(const y of [1.544,2.381])rod(B,[pt(a,y,.703),pt(a,y,.781)],.023,tin,chrome,8)
    rod(B,[pt(a,ceiling-.04,.639),pt(a,3.305,.639)],.026,steel,chrome,8)
   }
   if(n>=6)for(const q of signs){
    const a=x+q*width/6
    const arc=[[1.82,1.221],[1.817,.896],[1.785,.818],[1.712,.767],[1.512,.766]]
    rod(B,arc.map(([y,z])=>pt(a,y,z)),.017,blue?steel:0xfebc20,finish,8)
    rod(B,[pt(a,ceiling-.022,.639),pt(a,3.3,.639)],.022,steel,chrome,7)
   }
  }
  // A clear mobility bay in front of the first set of doors.
  const x=L.doorCenters.at(-1)+L.leaf+.167
  rod(B,[pt(x,deck,.719),pt(x,2.769,.719),pt(x,3.032,.639),pt(x,ceiling,.639)],radius,poles,finish,10)
  f.lathe(x,.719*s,[[.057,deck],[.057,deck+.018],[.031,deck+.04],[.031,deck+.109]],steel,9,chrome)
 }
 root.add(G.mesh(L.name+' · windscreens'))
}

function endWall(B,cards,L,art,d){
 const rear=B.frame(d*(L.half-.126),0,0,d)
 art.exit(cards,rear,0,3.107,.019,.288,.152)
 art.warning(cards,rear,0,1.85,.178,.565,.059)
 for(const s of signs){
  rear.block(.839*s,deck,.018,.803,2.176,.044,wall,coach)
  rear.block(.353*s,deck,.026,.088,1.964,.067,steel,chrome)
  rear.block(.491*s,1.266,.063,.039,1.561,.143,steel,chrome)
  rear.block(.849*s,1.346,.049,.663,.582,.043,slate,coach)
  for(let j=0;j<7;j++)rear.panel(.849*s,1.405+j*.068,.075,.521,.028,dark,grille)
  art.access(cards,rear,.863*s,2.206,.046,.19)
 }
}
export function vestibule(B,cards,L,art){
 endWall(B,cards,L,art,1)
 const f=B.frame(0,0)
 const w=L.nose-L.cab,center=(L.nose+L.cab)*.5
 f.block(center,3.321,0,w+.043,.039,1.966,cream,coach)
 for(const s of signs){
  rod(B,[[L.cab-.055,3.096,.639*s],[L.nose-.066,3.096,.639*s]],.021,L.poles,coach,10)
  f.block(center,3.262,s*.791,w-.039,.055,.286,0xf7fcff,glow)
  f.block(center,3.117,s*1.139,w,.186,.196,wall,coach)
 }
 f.block(8.687,1.239,1.185,1.416,.257,.157,slate,coach)
 f.block(8.687,1.454,.998,1.416,.066,.476,tin,chrome)
 f.block(8.687,1.482,1.226,1.416,.41,.055,0x9f4c1b,coach)
 for(const x of [7.949,9.425]){
  rod(B,[[x,deck,.71],[x,2.637,.71],[x,3.062,.639],[x,3.306,.639]],.023,L.poles,coach,9)
  rod(B,[[x,1.549,.713],[x,1.549,1.206]],.021,steel,chrome,8)
 }
}
export function partition(B,cards,L,art){
 const {half,cab,blue}=L
 const f=B.frame(cab,0,0,1)
 const mid=B.frame(0,0)
 f.block(0,deck,0,2.529,2.213,.077,wall,coach)
 f.block(.023,deck,.048,.747,1.975,.047,slate,chrome)
 f.panel(.023,deck+.061,.073,.678,1.851,0xb0b7b9,coach)
 f.block(.023,1.992,.076,.552,.853,.018,black,coach)
 f.panel(.023,2.037,.086,.484,.768,0x28343c,coach)
 f.block(-.189,1.903,.104,.179,.031,.068,steel,chrome)
 f.block(0,3.067,.048,1.096,.223,.031,slate)
 art.exit(cards,f,0,3.089,.069,.304,.171)
 for(const s of signs){
  f.block(.828*s,1.194,.049,.749,1.795,.028,cream,coach)
  f.block(.828*s,2.118,.069,.702,.468,.021,frame)
  const card=s>0?art.sail:art.burger
  card(cards,f,.828*s,2.139,.085,.668,.421)
  rod(B,[f.p(.452*s,1.41,.061),f.p(.452*s,1.463,.147),f.p(.452*s,2.767,.147),f.p(.452*s,2.82,.061)],.019,L.poles,blue?chrome:coach,9)
  art.access(cards,f,.841*s,1.633,.072,.185)
  mid.block(half-.583,3.145,s*.796,.926,.175,.224,0x525d60,coach)
  mid.block(half-.274,2.991,s*.845,.039,.196,.741,0x232b30,coach)
 }
 // Folded perch in the short 0700 access bay. Remaining 34 places
 // are arranged longitudinally.
 if(blue){
  mid.block(cab-.568,1.442,-1.228,.526,.598,.078,frame,chrome)
  mid.block(cab-.568,1.501,-1.151,.464,.471,.097,L.seats,coach)
  for(const q of signs)mid.block(cab-.568+q*.222,1.376,-1.153,.036,.169,.174,steel,chrome)
 }
}

function emergency(B,cards,L,art){
 for(const s of signs){
  const face=B.frame(0,0,-s),x=-s*(L.doorCenters.at(-1)+L.leaf+.358)
  face.block(x,1.73,-1.227,.236,.581,.066,tin,chrome)
  face.panel(x,1.772,-1.188,.199,.498,slate,coach)
  face.panel(x,1.914,-1.184,.171,.133,0x777c78,grille)
  face.block(x,1.809,-1.179,.093,.065,.034,0xd63626,coach)
  face.block(x+.069,1.827,-1.174,.016,.017,.022,0x92f3a9,glow)
  art.help(cards,face,x,2.059,-1.179,.179,.185)
 }
}
export function furniture(root,B,cards,material,L,art){
 floor(B,L)
 lighting(B,cards,art,L)
 rails(root,B,L)
 endWall(B,cards,L,art,-1)
 emergency(B,cards,L,art)
 return seat(root,material,L)
}
