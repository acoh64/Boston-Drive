import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {batch,dice} from './architectural.js'
import {panelAtlas,ink,rect} from './panels.js'
import {nightMix} from './nightState.js'

const {PI,cos,sin,abs}=Math
const rubber=0x1d2126,chassis=0x383d41,alloy=0xa1a6a7,rim=0xd8d9d4,white=0xe6e5dc,amber=0xf69c1f,red=0xd42113
export const vanSize={halfWidth:1.287,halfLength:5.308,wheelbase:6.16,frontOffset:1.23,track:1.971,mass:5.78,lights:[.9,.874,5.27,1.186,1.166,5.203],clearance:3.658}
// One rotational assembly per corner. The rear axle has twin tires.
export function truckWheel(steel,duals){
 const B=batch(T,steel),f=B.frame(0,0),n=32
 const tire=[[.251,-.106],[.34,-.123],[.39,-.118],[.429,-.094],[.444,-.066],[.444,.066],[.429,.094],[.39,.118],[.34,.123],[.251,.106]]
 f.lathe(0,0,tire,rubber,n)
 if(duals)f.lathe(0,0,tire.map(([w,d])=>[w,d-.243]),rubber,n)
 f.lathe(0,0,[[0,-.102],[.231,-.101],[.263,-.087],[.266,.107],[.25,.128],[.228,.114],[.185,.042,alloy],[.139,.048],[.115,.117],[.086,.155],[0,.158]],rim,n)
 for(let j=0;j<10;j++){
  const a=2*PI*j/10
  f.lathe(.19*cos(a),.19*sin(a),[[.027,.055],[.025,.068],[0,.07]],chassis,7)
  f.lathe(.138*cos(a),.138*sin(a),[[.013,.061],[.014,.088],[0,.09]],alloy,6)
 }
 return B.mesh('F650 · polished wheel').geometry.rotateZ(-PI*.5)
}
function graphics(B,art,H,crushed){
 const navy='#122e50',indigo='#0e4883',red='#c82322',orange='#f65b1b',ivory='#fbf5e7'
 if(!crushed){
  const dash=B.frame(0,0)
  const visor=art.plate('visor',301,64,(c,w,h)=>{
   rect(c,0,0,w,h,'#ffd14f',6)
   ink(c,'CLEARANCE   12′ 0″',w/2,32,39,282,'#252222','900')
  })
  dash.block(-.455,2.147,-3.436,.627,.132,.032,rubber)
  visor(dash,-.455,2.158,-3.414,.56,.108)
  const face=art.plate('gauges',536,153,(c,w,h)=>{
   rect(c,0,0,w,h,'#101515')
   for(const [i,x]of [45,171,333,469].entries()){
    c.save();c.translate(x,76)
    const r=i===0||i===3?39:69
    c.lineWidth=4;c.strokeStyle='#849398'
    c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()
    c.rotate(-2.211)
    for(let j=0;j<=30;j++){
     rect(c,-1.5,-r+6,3,j%5?5:11,j>26&&i===1?'#f98661':'#eaeac8')
     c.rotate(.141)
    }
    c.rotate(-1.112-i*.859)
    rect(c,-2,-r*.8,4,r*.928,'#ff682b')
    c.restore()
   }
  })
  dash.block(-.49,1.45,-3.519,.611,.179,.254,chassis)
  face(dash,-.49,1.456,-3.387,.572,.16)
  for(let x of [-.876,-.073,.356,.843]){
   dash.block(x,1.398,-3.439,.145,.093,.056,rubber)
   for(let j=0;j<6;j++)dash.block(x,1.412+j*.012,-3.408,.129,.005,.012,alloy)
  }
  dash.block(.143,1.268,-3.432,.318,.235,.073,alloy)
  dash.block(.143,1.356,-3.39,.291,.134,.015,rubber)
  for(let i=0;i<3;i++)dash.beam([.054+.091*i,1.317,-3.392],[.054+.091*i,1.317,-3.372],.031,chassis,9)
 }
 const header=art.plate('header',384,72,c=>{
  if(crushed){
   rect(c,0,1,384,70,navy)
   ink(c,'ALLSTON   VAN   LINES',192,36,44,342,ivory,'italic 900')
  }else{
   rect(c,3,0,378,10,red)
   ink(c,'U-HAUL',192,45,67,368,'#171c1e','900')
  }
 })
 const rear=art.plate('rear',398,367,c=>{
  rect(c,2,1,394,365,crushed?navy:'#2b5142',14)
  rect(c,8,6,382,353,ivory,10);rect(c,13,11,372,343,crushed?indigo:'#39735b',6)
  if(crushed){
   ink(c,'LEAVE THE',199,66,46,322,ivory,'900')
   ink(c,'HEAVY',199,133,82,326,'#ffcd6c','900')
   ink(c,'LIFTING',199,214,83,326,'#ffcd6c','900')
   ink(c,'TO US.',199,301,76,323,ivory,'900')
  }else{
   ink(c,'NEED A',199,67,54,329,ivory,'900')
   ink(c,'TRUCK?',199,142,81,327,ivory,'900')
   rect(c,15,197,368,90,ivory)
   ink(c,'RENT THIS ONE',199,242,48,346,'#1e4c37','900')
   ink(c,'ONE-WAY  •  IN-TOWN',199,318,30,329,ivory)
  }
 })
 const side=art.plate('van',981,269,(c,w,h)=>{
  rect(c,0,0,w,h,ivory)
  rect(c,0,14,w,24,crushed?navy:orange)
  ink(c,crushed?'ALLSTON':'U-HAUL',202,101,96,378,'#111a21','900')
  ink(c,crushed?'V A N    L I N E S':'ONE-WAY   •   IN-TOWN',202,166,34,366,crushed?navy:'#1f6345','900')
  rect(c,0,h-56,w,51,crushed?navy:orange)
  ink(c,crushed?'Movin’ since 1978':'LOW DECKS • EASY LOADING',201,239,25,381,ivory,'800')
  // A hand-drawn regatta at Longfellow Bridge, screen printed on the van.
  c.save();c.translate(444,0);c.transform(1,0,-.18,1,0,0)
  const g=c.createLinearGradient(0,1,0,h);g.addColorStop(0,indigo);g.addColorStop(.58,'#79bfc8');g.addColorStop(1,'#fcd898')
  rect(c,0,0,467,h,g)
  c.fillStyle='#ffd372';c.beginPath();c.arc(277,137,77,0,2*PI);c.fill()
  rect(c,0,159,467,110,'#14768a')
  const r=dice(5318)
  for(let i=0;i<90;i++)rect(c,r()*417,165+r()*99,6+r()*42,r()*4,r()>.7?'#66aeba':'#275d77')
  rect(c,0,125,467,9,navy)
  for(let i=0;i<6;i++){
   const x=i*77
   c.fillStyle=navy;c.beginPath();c.moveTo(x,129);c.lineTo(x,164);c.bezierCurveTo(x+9,130,x+64,122,x+75,164);c.lineTo(x+78,164);c.lineTo(x+78,129);c.fill()
  }
  for(let x of [182,219]){
   rect(c,x-8,92,16,68,navy);rect(c,x-11,86,22,9,navy)
   c.beginPath();c.moveTo(x-10,86);c.lineTo(x,70);c.lineTo(x+11,86);c.fill()
  }
  function boat(x,y,d,color){
   c.save();c.translate(x,y);c.scale(d,d)
   c.fillStyle=color;c.beginPath();c.moveTo(-74,-9);c.quadraticCurveTo(-15,-75,0,-147);c.lineTo(-2,-17);c.fill()
   c.fillStyle=ivory;c.beginPath();c.moveTo(67,-14);c.quadraticCurveTo(14,-77,4,-135);c.lineTo(4,-17);c.fill()
   c.fillStyle=navy;c.beginPath();c.moveTo(-78,-5);c.lineTo(77,-9);c.lineTo(53,6);c.lineTo(-57,7);c.fill()
   c.restore()
  }
  boat(85,199,.68,'#f16444');boat(336,212,1.37,'#ed522e');boat(175,214,.36,ivory)
  ink(c,'M A S S A C H U S E T T S',217,244,26,403,ivory,'900')
  c.restore()
 })
 const front=B.frame(0,0,-1,0),f=B.frame(0,0)
 for(const s of [-1,1]){
  const q=B.frame(0,0,0,-s)
  side(q,s*(-1.267),1.172,1.266,7.373,2.027)
 }
 header(f,0,H-.52,5.089,2.12,.36)
 rear(f,0,1.296,5.083,1.62,H-1.928)
 header(front,0,2.631,3.766,2.189,.56)
 const badge=art.plate('badge',126,74,c=>{
  rect(c,0,1,126,73,ivory,5)
  ink(c,'CLEARANCE',63,16,18,118,'#201d1e','900')
  ink(c,crushed?'13′ 8″':'12′ 0″',63,48,39,116,'#b4251b','900')
 })
 badge(B.frame(0,0,0,1),-3.209,1.103,1.034,.38,.22)
 for(let s of [1]){
  const q=B.frame(0,0,0,-s)
  badge(q,3.172*s,1.069,1.033,.36,.205)
 }
 const plate=art.plate('plate',169,85,c=>{
  rect(c,0,1,169,83,'#f1ead8',8)
  ink(c,'Massachusetts',84,16,21,151,navy,'italic bold')
  ink(c,crushed?'AV 091':'MV 901',84,49,43,138,'#c12439','900')
  ink(c,'COMMERCIAL',84,74,11,129,navy)
 })
 plate(f,-.732,.422,5.319,.357,.178)
 plate(front,0,.438,5.282,.344,.166)
}
export function cab(B,G,paint){
 const f=B.frame(0,0),p=(...arg)=>f.block(...arg)
 const body=(a,b,c,d,tone=paint)=>B.poly([a,b,c,d],tone)
 const windshield=(a,b,c,d)=>G.poly([a,b,c,d],0xa3bfca)
 // The raised hood sits ahead of the windshield. Include a real gap for
 // both steer tires and a recessed radiator grille.
 p(0,.382,-3.804,1.671,.667,2.618,chassis)
 p(0,.431,-3.177,2.025,.806,1.23,paint)
 p(0,.748,-4.507,1.374,.478,1.488,paint)
 p(0,.375,-5.176,2.211,.284,.194,alloy)
 p(0,.739,-5.228,1.296,.48,.076,rim)
 p(0,.786,-5.25,1.129,.382,.066,rubber)
 for(let i=0;i<9;i++)p(0,.798+i*.042,-5.293,1.089,.013,.018,alloy)
 for(let i of [-1,1])p(i*.296,.766,-5.296,.036,.404,.028,rim)
 p(0,.915,-5.301,.274,.089,.027,0x233d68)
 p(0,1.208,-4.376,1.463,.092,1.705,paint)
 p(0,1.13,-3.21,2.047,.237,1.274,paint)
 p(0,1.364,-3.167,2.063,.027,1.231,rubber)
 p(0,1.366,-2.602,1.981,.968,.083,paint)
 p(0,2.267,-3.047,1.894,.073,1.006,paint)
 p(0,2.325,-3.058,1.741,.04,.917,paint)
 p(0,1.317,-3.62,1.93,.203,.334,chassis)
 p(0,1.499,-3.592,1.877,.056,.337,rubber)
 p(-.485,1.523,-3.504,.691,.108,.213,rubber)
 const top=(s,j)=>[.916*s,2.251,j?-2.667:-3.533],base=(s,j)=>[1.011*s,1.361,j?-2.667:-3.875]
 windshield(base(-1,0),base(1,0),top(1,0),top(-1,0))
 for(const s of [-1,1]){
  p(.987*s,.281,-3.148,.348,.083,1.131,alloy)
  p(1.026*s,.249,-3.11,.305,.041,1.166,chassis)
  p(1.017*s,.637,-3.192,.025,.536,1.098,paint)
  p(1.027*s,.992,-2.755,.027,.078,.234,rubber)
  for(const k of [-3.736,-2.626])p(1.027*s,.511,k,.017,.84,.016,chassis)
  p(1.024*s,1.243,-3.13,.035,.049,1.166,rubber)
  const arch=t=>[1.064*s,.447+.557*cos(t),-4.31+.572*sin(t)]
  for(let i=0;i<14;i++){
   const a=arch((i/14-.5)*PI),b=arch(((i+1)/14-.5)*PI)
   body(a,b,[s,1.148,b[2]],[s,1.148,a[2]])
   body(a,b,[.761*s,b[1],b[2]],[.761*s,a[1],a[2]],rubber)
   f.beam(a,b,.031,chassis,5)
  }
  p(s*.898,.636,-5.023,.381,.492,.336,paint)
  p(s*.907,.75,-5.198,.346,.26,.048,rubber)
  p(s*.911,.798,-5.23,.296,.168,.064,0xfdf0d4,16)
  p(s*1.046,.768,-5.234,.065,.205,.07,amber,16)
  body([1.088*s,1.128,-5.192],[1.021*s,1.16,-3.836],[.679*s,1.294,-3.827],[.684*s,1.299,-5.192])
  for(let j of [0,1])f.beam(base(s,j),top(s,j),j===0?.052:.071,paint,7)
  f.beam(base(s,0),base(s,1),.036,rubber,6);f.beam(top(s,0),top(s,1),.046,paint,6)
  windshield(base(s,0),base(s,1),top(s,1),top(s,0))
  f.beam([s*.864,1.477,-3.838],[s*.209,1.41,-3.899],.013,rubber)
  p(.53*s,1.381,-2.902,.48,.179,.519,chassis)
  p(.53*s,1.476,-2.725,.476,.434,.143,chassis)
  p(.53*s,1.892,-2.729,.304,.176,.141,rubber)
  for(const y of [1.493,1.936])f.beam([1.003*s,y,-3.523],[1.34*s,y,-3.715],.024,rubber,6)
  p(1.332*s,1.374,-3.709,.246,.664,.103,rubber)
  p(1.353*s,1.609,-3.648,.189,.394,.029,0xa2b6c0)
  p(1.337*s,1.401,-3.649,.19,.153,.026,0x6a7e88)
 }
 p(0,.753,-4.332,1.356,.12,1.484,chassis)
 f.beam([-.49,1.414,-3.561],[-.49,1.683,-3.419],.047,rubber,8)
}

function cargo(B,H,crushed,roof){
 const f=B.frame(0,0),p=(...a)=>f.block(...a)
 const y=crushed?3.446:H
 if(crushed||!roof)p(0,.907,1.327,2.523,y-.907,7.468,white)
 else{
  // Removable roof and rub rails on the vehicle used by Moving Day Pro.
  p(0,.893,1.327,2.523,.073,7.468,chassis)
  for(let side of [-1,1]){
   p(1.238*side,.908,1.327,.05,y-.939,7.468,white)
   for(let h of [1.23,1.86,2.433,3.04])p(1.19*side,h,1.327,.061,.094,7.317,0xa37141)
  }
  for(let z of [-2.361,5.029])p(0,.904,z,2.462,y-.94,.063,white)
  for(let i=-7;i<=7;i++)p(i*.16,.962,1.325,.156,.047,7.294,i%3===1?0x986637:i%2===0?0xa57952:0xb5824d)
 }
 p(0,2.456,-3.035,2.518,y-2.456,1.44,white)
 p(0,.845,1.328,2.55,.114,7.5,alloy)
 p(0,2.423,-3.051,2.554,.076,1.433,rim)
 p(0,.537,4.965,2.52,.416,.266,alloy)
 p(0,.261,5.13,2.556,.119,.38,chassis)
 p(0,.36,5.192,2.559,.045,.25,rim)
 p(0,.398,5.21,2.349,.256,.186,chassis)
 p(0,.226,5.229,1.243,.16,.161,rubber)
 p(0,.752,5.229,.071,.513,.076,alloy)
 p(0,.931,5.079,2.226,H-1.051,5.e-3,rim)
 for(let j=0;j<10;j++)p(0,1.135+(H-1.365)*j/10,5.087,2.18,.011,.018,alloy)
 for(let i=-7;i<=7;i++)p(i*.162,.329,5.325,.161,.062,.019,i%2===0?red:white,32)
 for(let i of [-2,-1,0,1,2]){
  const x=(abs(i)===2?.574:.193)*i
  p(x,H-.095,5.164,.112,.061,.071,red,16)
  p(x,y-.103,-3.779,.123,.068,.062,amber,16)
 }
 p(0,H-.132,5.105,2.579,.132,.113,rim)
 for(let s of [-1,1]){
  // Riveted corners, hinges, brake lamps and reflective tape.
  const x=1.186*s
  p(x,.757,5.109,.193,H-.827,.107,rim)
  p(x,.932,5.158,.134,.324,.041,chassis)
  for(let i of [0,1])p(x,.953+.151*i,5.18,.117,.122,.028,red,16)
  p(s*1.066,.464,5.306,.162,.11,.023,0xffead9)
  p(s*.189,.926,5.138,.059,.211,.065,alloy)
  if(s>0)p(0,1.062,5.194,.44,.045,.055,rubber)
  for(let j=0;j<8;j++)p(x,1.449+j*.256,5.174,.091,.023,.024,alloy)
  p(s*1.26,.877,-2.4,.048,y-.96,.081,rim)
  p(s*1.259,2.451,-3.722,.051,y-2.474,.091,rim)
  p(s*1.28,.97,1.307,.032,.099,7.441,rim)
  for(let j=0;j<22;j++)p(s*1.299,.989,-2.205+j*.335,.008,.061,.334,j%2===0?red:white,32)
  for(let j=0;j<7;j++)p(1.293*s,.868,-2.265+j*1.204,.031,.047,.167,amber,16)
  p(s*1.268,y-.113,-2.647,.093,.12,2.263,rim)
  p(s*1.268,H-.11,1.884,.081,.113,6.463,rim)
  p(s*.621,.45,.185,.134,.418,9.471,chassis)
  p(s*.927,.184,2.54,.625,.641,.048,rubber)
  p(s*1.101,.329,-1.644,.221,.483,1.121,alloy)
  p(.918*s,.315,.498,.358,.498,1.918,chassis)
  for(const z of [-1.973,-1.388])p(s*1.108,.304,z,.239,.501,.045,rubber)
  p(s*.962,.359,4.377,.468,.476,.802,alloy)
  for(let z of [-4.31,1.85])p(s*.604,.335,z,1.024,.213,.218,rubber)
 }
 if(!crushed){
  const top=roof?.frame(0,0).block||p
  top(0,H-.067,.639,2.54,.066,8.744,rim)
  for(let j=0;j<13;j++)top(0,H-.006,-3.509+j*.69,2.533,.013,.036,alloy)
  return
 }
 // Fold back the unsupported skin. One edge hangs away from the bridge.
 const r=dice(824231)
 for(let s of [-1,1]){
  let a=[1.256*s,H,5.034],b=[1.256*s,y-.011,5.034]
  for(let i=0;i<15;i++){
   const z=4.674-i*.429,h=Math.max(0,1.11-z)
   const A=[s*(1.254+r()*.073*h),H-.148*h*r(),z+.17*h*r()],C=[s*1.256,y-.012,z]
   B.poly([a,b,C,A],white)
   f.beam(a,A,.032,rim,5)
   if(i>8)f.beam(A,C,.027,rim)
   a=A;b=C
  }
 }
 p(0,H-.128,3.544,2.553,.126,3.011,alloy)
 const curls=[[2.052,H],[1.124,H],[.11,H+.05],[-.202,H+.337],[-.232,H+.616],[.105,H+.93],[.72,H+1.044],[1.223,H+.891],[1.686,H+.713],[2.339,H+.648],[2.824,H+.562],[3.722,H+.65]]
 let old
 for(let i=0;i<curls.length;i++){
  const row=[]
  for(let j=0;j<=10;j++){
   const x=(j-5)*.257,h=i>1?.134:.006,p=curls[i]
   const v=[x*(1+.6*r()*h),p[1]+h*(.97*sin(j*.95+i)+.8*r())+.16*(i>2?x:0),p[0]+h*(.87*r()+.52*x)];row.push(v)
   if(old&&j>0)B.poly([old[j-1],old[j],v,row[j-1]],i%3===0?rim:white)
   if(old&&(j===0||j===10))f.beam(old[j],v,.047,alloy)
   if(j>0&&(i===11||i%2===0))f.beam(row[j-1],v,.031,i===11?amber:alloy)
  }
  old=row
 }
 for(let s of [-1,1]){
  f.beam([s*1.239,y,-3.75],[s*1.31,y-.042,-1.59],.047,rim)
  f.beam([s*1.31,y-.042,-1.59],[s*(s<0?1.946:1.529),H+.782,1.12],.049,rim)
  f.beam([s*(s<0?1.946:1.529),H+.782,1.12],[s*1.699,H+.433,3.532],.049,rim)
 }
}
export function movingVan(crushed=false,cutaway=false){
 const root=new T.Group()
 root.name=crushed?'Allston Van Lines · Storrowed':'Twenty-six foot box truck'
 const shell=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.088})
 const clear=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.198,shininess:126,depthWrite:false,specular:0xffffff})
 const B=batch(T,shell),G=batch(T,clear),art=panelAtlas()
 const H=crushed?4.162:vanSize.clearance
 cab(B,G,crushed?0xedb347:white)
 const rb=cutaway?batch(T,shell):null
 cargo(B,H,crushed,rb)
 const roof=rb?.mesh('Removable roof')
 if(roof)root.add(roof)
 graphics(B,art,H,crushed)
 root.add(B.mesh('Van · chassis and cargo box'),G.mesh('Van · windshield and windows'))
 art.finish(root,'Moving van · livery')
 const wheels=[],single=truckWheel(shell,false),twin=truckWheel(shell,true)
 for(let s of [-1,1])for(let [z,geo,w] of [[-4.31,single,.944],[1.85,twin,1.087]]){
  const hub=new T.Group(),wheel=new T.Mesh(geo,shell)
  hub.position.set(w*s,.444,z)
  wheel.castShadow=wheel.receiveShadow=true
  if(s<0)wheel.rotation.y=PI
  hub.add(wheel);root.add(hub)
  wheels.push({hub,wheel,s,front:z<0})
 }
 const steering=new T.Group()
 steering.position.set(-.49,1.668,-3.417)
 steering.rotation.x=-.541
 const ring=new T.Mesh(new T.TorusGeometry(.203,.021,7,24),new T.MeshStandardMaterial({color:rubber}))
 const cross=new T.Mesh(new T.BoxGeometry(.387,.068,.056),ring.material)
 steering.add(cross,ring);root.add(steering)
 const rear=new T.MeshBasicMaterial({color:0xbd1407}),lamps=new T.MeshBasicMaterial({color:0xffeac1})
 const blink=new T.MeshBasicMaterial({color:0xc37514})
 for(const s of [-1,1]){
  for(const [x,y,z,w,h,m] of [[.9,.874,-5.27,.158,.109,lamps],[1.186,1.166,5.203,.107,.111,rear],[1.186,1.012,5.203,.111,.108,blink],[1.038,.837,-5.274,.066,.14,blink]]){
   const p=new T.Mesh(new T.BoxGeometry(w,h,.021),m);p.position.set(s*x,y,z);root.add(p)
  }
 }
 function update(turn,rotation,stop,hazard=false){
  for(const {hub,wheel,front} of wheels){
   hub.rotation.y=front?turn:0
   wheel.rotation.x=-rotation
  }
  steering.rotation.z=turn*7
  blink.color.set(hazard?0xffc45b:0x913904).multiplyScalar(hazard?2.97:1)
  rear.color.set(0xff1e06).multiplyScalar(stop?4.43:.48+1.554*nightMix.value)
  lamps.color.set(0xffdfb7).multiplyScalar(.661+4*nightMix.value)
 }
 function springs(ride){
  for(const {hub,s,front} of wheels)hub.position.y=.444+ride.travel[(front?0:2)+(s<0?0:1)]
 }
 moving(root)
 return {root,update,springs,roof,H,size:vanSize,seat:[-.492,1.991,-2.908],hood:[0,1.61,-4.191]}
}
