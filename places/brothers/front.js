import * as T from 'three'
import {batch,nightGlass} from '../../architectural.js'
import {panelAtlas} from '../../panels.js'
import {staticGeometry} from '../../staticBuffers.js'
import {plan,frontage,bend,door} from './plan.js'
import {marketSigns} from './lettering.js'
import {terrace} from './patio.js'

const paper=0xebecea,silver=0xb3bec0,alloy=0x747f80,louver=0x424e50,black=0x1b2322,
 bright=0xd4e859,ink=0x232d2d
const scale=Math.hypot(1,bend)
function canopy(f,l,r,count){
 const x=(l+r)/2,w=r-l
 f.block(x,3.696,-.097,w,.936,.391,louver)
 for(let i=0;i<14;i++){
  f.block(x,3.735+i*.061,.115,w,.026,.072,i%2?0x657172:0x768181)
 }
 f.block(x,4.569,.436,w,.113,1.74,0x6f7571)
 f.block(x,4.583,.765,w,.132,1.661,0xb1b6ae)
 f.block(x,4.687,.561,w,.408,1.876,paper)
 f.block(x,5.061,1.462,w,.058,.153,0xfafbf7)
 for(let i=0;i<count;i++){
  const a=l+w*(i+.5)/count
  f.block(a,4.566,.117,.024,.014,1.65,alloy)
  f.block(a,4.558,.996,.16,.027,.167,0xffebb3,16)
  f.block(a,4.709,1.505,.016,.341,.014,silver)
 }
}

// Screen-printed belt continues at the same height on the door leaves.
function storefront(f,g,l,r,n,entry=false){
 const delta=(r-l)/n
 for(let i=0;i<=n;i++){
  const x=l+delta*i
  if(!entry||i!==2)f.block(x,-.074,.036,.072,3.788,.167,i===0?paper:silver)
  if(i===n)continue
  const a=x+delta*.5
  if(!entry||i===0||i===3){
   f.block(a,-.28,.036,delta,.476,.157,alloy)
   f.block(a,.182,.056,delta,.044,.173,silver)
   g.panel(a,.214,.035,delta-.026,3.482,0x6f8784)
   f.panel(a,1.057,.05,delta-.03,.096,bright)
   f.panel(a,1.142,.052,delta-.03,.013,bright)
  }else g.panel(a,2.668,.035,delta,1.02,0x6f8784)
 }
 f.block((l+r)/2,3.638,.087,r-l,.106,.18,silver)
 if(entry){
  f.block(door,2.554,.08,r-l,.195,.295,silver)
  f.block(door,2.609,.229,.35,.089,.079,ink)
  f.block(door,2.637,.271,.055,.019,.013,0x9fe681,16)
  f.block(door,2.704,.029,.06,.958,.115,silver)
  f.block(door,-.035,.024,delta*2,.05,.359,alloy)
 }
}

function slidingDoor(group,mat,glass,side){
 const leaf=new T.Group(),B=batch(T,mat),f=B.frame(0,0),G=batch(T,glass)
 for(const dir of [-1,1])f.block(.664*dir,.022,.154,.048,2.531,.086,silver)
 f.block(0,.015,.155,1.331,.179,.086,silver)
 f.block(0,2.467,.155,1.331,.093,.086,silver)
 f.panel(0,1.051,.162,1.319,.098,bright)
 G.frame(0,0).panel(0,.178,.15,1.319,2.292,0x668483)
 const sheet=G.mesh('Sliding door · glass')
 sheet.castShadow=sheet.receiveShadow=false
 leaf.add(B.mesh('Sliding door · frame'),sheet)
 group.add(leaf)
 return gap=>{
  leaf.position.x=door+side*(.672+gap*1.317)
  leaf.updateMatrixWorld(true)
 }
}

function offices(f,l,r,n){
 const w=r-l,x=l+w/2
 for(const y of [5.069,9.566]){
  // Horizontal sun fins on slender aluminium brackets, in front
  // of the city's existing reflective office glazing.
  f.block(x,y,.184,w,.201,.632,silver)
  f.block(x,y+.17,.409,w,.047,.149,paper)
  for(let j=0;j<=n;j++){
   const a=l+w*j/n
   f.block(a,y+.19,.089,j%4?.058:.145,4.31,.273,j%4?silver:paper)
   if(j%2===0){
    f.block(a,y+3.05,.497,.047,1.118,.16,alloy)
    for(const i of [3.11,4.08])f.block(a,y+i,.33,.052,.055,.588,silver)
   }
  }
  for(let j=0;j<4;j++){
   f.block(x,y+3.167+j*.242,.654,w,.061,.328,0xb9c7c1)
   f.block(x,y+3.116+j*.242,.796,w,.083,.039,0x9aa9a5)
  }
 }
 f.block(x,13.841,.505,w,.406,1.793,paper)
 f.block(x,14.235,.79,w,.074,1.34,0xf7f6ec)
 f.block(x,14.323,.21,w,.071,.311,silver)
 for(let j=0;j<=n;j+=4){
  f.block(l+w*j/n,14.205,-.19,.248,4.083,.502,paper)
 }
 f.block(x,18.186,-.212,w,.436,1.521,0xe7e8e9)
}

function paving({f,B}){
 const path=[[0,5.14],[19.94,5.38],[19.94,-.069],[0,-.173],[-16,-frontage(-16)-.155],[-16,-2.14],[-7,2.69],[-3,4.99]]
 // The lawn continues along the angled west side. The plaza spreads
 // onto the sidewalk, stopping just short of the working bike dock.
 const p=(a,z,y=-.007)=>f.p(a,y,z)
 for(let i=1;i<path.length-1;i++){
  const coords=[path[0],path[i],path[i+1]]
  B.poly(coords.map(([x,z])=>p(x,z)),0xb9b6aa,4,coords.flat().map(x=>x/4.21))
 }
 for(let i=0;i<path.length;i++){
  const [a,z]=path[i],[b,t]=path[(i+1)%path.length]
  B.poly([p(a,z),p(b,t),p(b,t,-.158),p(a,z,-.158)],silver)
 }
 for(let i=-5;i<=11;i++){
  const x=.25+i*1.683,w=frontage(x)+5.05-Math.max(0,-x-3)*.39
  f.block(x,-.007,w/2-frontage(x),.015,.003,w,0x817f78)
 }
 for(let i=1;i<4;i++)f.block(8.5,-.005,i*1.308,22.56,.003,.014,0x8c8b86)
 for(const x of [-.64,6.02]){
  f.lathe(x,1.22,[[.128,0],[.112,.053],[.094,.065],[.094,.861],[.088,.883],[0,.883]],alloy,10)
  f.lathe(x,1.22,[[.096,.758],[.096,.779]],silver,10)
 }
}

// A drive-by sees the shop lit and stocked several metres behind the
// glass. These inexpensive shelves are entirely hidden during a visit.
function display(P,art,start,w,n,west){
 const length=w/n
 P.block(start+w/2,-.23,-3.76,w,.213,7.61,0x938878)
 P.block(start+w/2,-.047,-7.48,w,4.3,.16,0x584c36)
 P.block(start+w/2,3.83,-3.84,w,.469,7.59,0x212322)
 P.block(west?start:start+w,.03,-3.87,.102,4.36,7.52,alloy)
 const products=art.plate('market aisle',660,308,(c,W,H)=>{
  c.fillStyle='#47382b';c.fillRect(0,0,W,H)
  const colors=['#f3c987','#eee3b6','#d88159','#79925d','#c46c3e','#9faabe','#eed198','#adc762']
  for(let i=0;i<6;i++){
   const y=i*51
   for(let j=0;j<36;j++){
    const x=j*18+4,b=j%4+i*3,h=30+7*Math.cos(i+j*.53)
    c.fillStyle=colors[(Math.floor(j/3)+i*5)%8]
    c.fillRect(x,y+44-h,16,h)
    c.fillStyle=b%3?'#e9c990':'#913426';c.fillRect(x,y+27,15,7)
    c.fillStyle='#191710';c.fillRect(x+3,y+23,10,2)
   }
   c.fillStyle='#d1ac70';c.fillRect(0,y+44,W,2)
   c.fillStyle='#191a16';c.fillRect(0,y+46,W,5)
   for(let k=0;k<13;k++){c.fillStyle='#ffe7cb';c.fillRect(50*k+12,y+45,16,5)}
  }
 })
 for(let j=0;j<n;j++){
  const a=start+(j+.5)*length
  if((west&&j!==9)||j<3){
   products(P,a,.061,-6.91,length-.09,2.038,j%3?0x736657:0x839783)
   P.block(a,2.065,-6.82,length-.053,.052,.18,0xe9ccab,16)
   if(j%3===1){
    P.block(a,1.57,-5.424,length*.917,.548,.076,ink)
    for(let k=0;k<3;k++)P.block(a,1.744+.108*k,-5.38,length*(.58-k*.08),.036,.044,0xe3e7d7,32)
   }
  }else{
   P.block(a,.07,-6.88,length-.01,3.02,.21,0xb7754a)
   P.block(a,2.78,-5.53,length-.021,.281,3.28,0xce915f)
   P.block(a,1.42,-6.5,length-.4,1.23,.181,ink)
   for(let k=0;k<5;k++){
    P.block(a-.164,1.65+.143*k,-6.399,length*(.348+.064*Math.cos(k*3+j)),.029,.044,0x98937a,32)
    P.block(a+.659,1.65+.143*k,-6.398,.148,.031,.044,0xcfc2af,32)
   }
  }
  if(west||j>=3){
   P.block(a,.03,-3.22,length-.126,.91,.96,west?0x35291e:0x78462e)
   P.block(a,.907,-3.186,length-.08,.071,1.136,0xe3aa70)
   if(west){
    for(let i=-4;i<=4;i++){
     P.lathe(a+i*.249,-2.842,[[.059,.979],[.139,1.138],[.04,1.221]],
      [0xdc9751,0xc75d3a,0x90a665,0xeca75a][(i+4+j)%4],5,32)
    }
   }else for(const side of [-1,1]){
    const x=a+.527*side
    P.block(x,.441,-1.58,.474,.05,.416,ink)
    P.block(x,.013,-1.374,.442,.837,.039,ink)
    P.block(x,.04,-1.742,.409,.427,.038,ink)
   }
  }
  if(j%2)P.block(a,2.578,-5.86,length*.768,.443,.046,0x866948)
  P.block(a,3.279,-5.224,length*.82,.043,.149,0xfde8bf,16)
  P.block(a,2.891,-1.92,.021,.86,.026,black)
  P.lathe(a,-1.92,[[0,2.788],[.248,2.81,0xffe5a4,16],[.259,2.92,paper],[.122,3.039,silver]],paper,8)
  if(j%4===0)P.block(a,.055,-2.166,.446,3.81,.464,0xded9cc)
 }
}
export function buildFront(group,mat){
 const glass=new T.MeshBasicMaterial({color:0x91b3b8,transparent:true,opacity:.285,depthWrite:false,side:T.DoubleSide})
 nightGlass(glass)
 const B=batch(T,mat),G=batch(T,glass),P=batch(T,mat)
 const art=panelAtlas(1024,{pack:true}),signs=marketSigns(art)
 const f=B.frame(0,0),g=G.frame(0,0)
 const wing=b=>b.frame(0,0,1/scale,bend/scale)
 const left=wing(B),pane=wing(G)
 storefront(f,g,0,.33,1)
 storefront(f,g,.33,5.71,4,true)
 storefront(f,g,5.71,19.846,9)
 storefront(left,pane,-27.41,.008,17)
 // Solid return before the west office entrance.
 left.block(-32.39,-.36,.012,9.996,5.01,.239,0xacb5b6,4)
 for(let j=0;j<6;j++)left.block(-37.23+j*1.641,0,.147,.031,4.6,.034,alloy)
 for(const [s,l,r,n] of [[left,-37.398,.02,24],[f,-.03,19.86,12]]){
  canopy(s,l,r,n)
  offices(s,l,r,n)
 }
 // Miter the projecting slab ends at the turn.
 for(const [y,h,z] of [[4.608,.448,1.51],[13.847,.374,1.4],[18.19,.38,.58]]){
  const X=-bend*z/scale,Z=z/scale
  B.poly([[0,y,z],[X,y,Z],[X,y+h,Z],[0,y+h,z]],paper)
  B.poly([[0,y+h,z],[X,y+h,Z],[0,y+h,0]],paper)
  B.poly([[0,y,z],[X,y,Z],[0,y,0]],silver)
 }
 left.block(-3.694,3.015,.224,4.689,1.689,.346,black)
 signs.sign(left,-3.694,3.054,.401,4.615,1.609)
 signs.department('BAKERY  •  FLORAL',f,3.24,4.93)
 signs.department('PRODUCE  •  KITCHEN',f,12.52,5.865)
 signs.window(['BUTCHER','BAKER','FARMER','ROASTER'],f,.996)
 signs.window(['EAT','DRINK','BE','LOCAL'],left,-2.426)
 signs.caution(f,5.047,1.34,.108,.177)
 f.block(door,2.823,.147,.722,.324,.069,ink)
 art.plate('address',154,59,(c,w,h)=>{
  c.fillStyle='#faf5dc';c.font='bold 26px Arial';c.textAlign='center'
  c.fillText('1 BROADWAY',w/2,h*.654,w-12)
 })(f,door,2.833,.185,.683,.287)
 paving({f,B})
 terrace({f,B,sign:signs.sign})
 const shelves=panelAtlas(704)
 display(P.frame(0,0),shelves,-.05,19.91,8,false)
 display(wing(P),shelves,-27.53,27.6,11,true)
 const facade=B.mesh('One Broadway · fins, canopies and café')
 const backdrop=new T.Group(),aisles=P.mesh('Brothers · displays from the street')
 backdrop.add(aisles)
 shelves.finish(backdrop,'Brothers · stock from the street')
 const panes=G.mesh('Brothers · curtain wall')
 aisles.castShadow=panes.castShadow=panes.receiveShadow=false
 group.add(facade,panes,backdrop)
 art.finish(group,'Brothers · raised lettering')
 const slide=[-1,1].map(s=>slidingDoor(group,mat,glass,s))
 group.traverse(p=>{if(p.geometry)staticGeometry(p.geometry)})
 const open=t=>slide.forEach(update=>update(t))
 open(0)
 return {backdrop,open}
}

export function brothersFront(scene,g,mat){
 const site=g.brothers
 if(!site)return
 const lights=scene.userData.shopLights??=[]
 for(const a of [-15,-6,9,16])lights.push({...plan.world(a,frontage(a)-1),color:0xffdea7,power:.79})
 const origin=new T.LOD(),root=new T.LOD()
 origin.autoUpdate=false
 root.name='Kendall Square · Brothers Marketplace'
 origin.position.set(plan.x,plan.y,plan.z)
 origin.rotation.y=plan.yaw
 root.add(origin)
 scene.add(root)
 let amount=0
 function show(){
  if(!site.front){
   site.front=buildFront(origin,mat)
   site.front.backdrop.visible=!site.inside
   origin.updateMatrixWorld(true)
  }
 }
 root.update=cam=>{
  const m=cam.matrixWorld.elements
  origin.visible=(m[12]-plan.x)**2+(m[14]-plan.z)**2<550**2
  if(origin.visible)show()
 }
 site.tick=(dt,distance)=>{
  show()
  const target=distance<2.55?1:0
  amount=distance<1.4?1:target+(amount-target)*Math.exp(-dt*7)
  if(Math.abs(target-amount)<.002)amount=target
  site.front.open(amount)
  site.front.backdrop.visible=!site.inside
 }
 return root
}
