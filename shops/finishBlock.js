import {ink,rect} from '../panels.js'
import {upper} from './elevations.js'
import {doorTree,patio,patioLayout} from './sidewalk.js'
import {bistro,bistroSeat,fitout} from './showcases.js'
import {atTable} from './guests.js'
import {numberPlate} from './signs.js'
import {landwerBay as wall} from './backBay.js'

const dark=0x202326,brick=0xeee8d9,cream=0xfff4dd,metal=0xb99752,red=0xae3932
const cafeEntry=3.57,cafeDoor=1.316
const sushiTables=[[-1.999,2.827],[-.047,2.827]]

// Install ground-level footprints once. Shop meshes are discarded and
// rebuilt as the player moves, but the sidewalk must stay consistent.
export function finishPatios(g){
 for(const q of g.outlets||[]){
  if(q.id!==58777||q.number!=='653'&&q.number!=='665')continue
  const {x,z,u,v}=q,cafe=q.number==='653'
  const post=(a,d,r)=>g.addPost(x+a*u-d*v,z+a*v+d*u,r)
  const tables=cafe?patioLayout(q,cafeEntry,cafeDoor).tables:sushiTables
  for(const [a,d] of tables){
   post(a,d,cafe?.404:.429)
   for(const side of [-1,1])post(...bistroSeat(a,d,side),.224)
  }
 }
}

// Café Landwer, 653 Boylston. A projecting black-framed window joins
// the slim right-hand entry rather than a continuous fabric awning.
export function landwer(ctx,q,glassEntry){
 const {f,r,glass,panes,detail,signs,B,outside,micro}=ctx
 const w=q.width,L=-w/2,R=w/2,x=cafeEntry,door=cafeDoor
 fitout(ctx,q,x,door)
 upper(ctx,q,{top:22.434,n:4,body:brick,shade:0xf3ecdf,grain:2,levels:5,size:.68,sashes:1,band:0xe3dbcd})
 f.block(0,2.866,.101,w,1.042,.441,brick,2)
 for(const a of [L+.233,R-.233,2.634]){
  f.block(a,-.167,.119,.449,3.189,.411,brick,2)
  f.block(a,-.048,.123,.511,.258,.522,0x8f8a7d)
 }
 f.block(0,3.791,.257,w,.129,.539,0xd2cdc0)
 f.block(0,2.833,.298,w,.089,.356,dark)
 glassEntry(ctx,x,.066,.135,1,door,2.267,dark)
 glass.panel(x,2.394,.168,door,.439,cream)
 numberPlate(signs,f,q.number,x,2.476,.212,.522,.213)
 const marquee=signs.plate('landwer-gilt',896,96,(c,w,h)=>{
  c.shadowColor='#431506bb';c.shadowOffsetX=2;c.shadowOffsetY=3;c.shadowBlur=3
  ink(c,'EST.',69,48,33,113,'#b08a36','bold 31px Georgia')
  ink(c,'1919',w-69,48,32,113,'#b08a36','bold 31px Georgia')
  ink(c,'CAFE LANDWER',w/2,47,76,w-257,'#e5af23','bold 77px Georgia')
 })
 marquee(f,-.349,2.941,.366,8.204,.806)
 // Glazed facets and the standing seams on the shallow roof.
 for(let j=1;j<wall.length;j++){
  const [a,b]=wall[j-1],[c,d]=wall[j],n=j===3?4:1
  const point=(t,y)=>f.p(a+(c-a)*t,y,b+(d-b)*t)
  const span=(mesh,y,h,tone)=>{
   mesh.poly([point(0,y),point(1,y),point(1,y+h),point(0,y+h)],tone)
  }
  span(panes,.421,2.213,cream)
  span(B,-.079,.509,dark)
  span(B,2.641,.147,dark)
  span(B,2.319,.055,dark)
  for(let i=0;i<n;i++){
   const t=i/n
   f.block(a+(c-a)*t,.041,b+(d-b)*t,.072,2.707,.091,dark)
  }
  f.beam([a,.41,b],[c,.41,d],.043,dark,5)
  f.beam([a,2.786,b],[c,2.786,d],.047,dark,5)
  if(j>1&&j<5)B.poly([point(0,2.788),point(1,2.788),f.p(c,2.895,.152),f.p(a,2.895,.152)],dark)
 }
 for(let i=0;i<3;i++){
  const a=-2.509+i*1.529
  r.block(a,.16,.494,1.526,.359,.622,0x653931)
  r.block(a,.469,.489,1.501,.126,.603,red)
  r.block(a,.492,.815,1.512,.637,.119,red)
  for(let j=-2;j<=2;j++)detail.block(a+j*.294,.567,.88,.276,.528,.044,j%2?0xb63d36:0xba463d)
  r.block(a,2.374,-.197,.031,.994,.031,metal)
  r.lathe(a,-.197,[[.019,2.402],[.103,2.329],[.145,2.215,0xffe8b2,16],[.096,2.097,0xffe9b6,16],[.019,2.064]],metal,9)
 }
 // Keep the actual sidewalk and shop threshold open between the two
 // clipped shrubs. The outdoor tables stop short of the angled glass.
 for(const a of [-4.261,2.249,4.571])doorTree(outside,a,1.155)
 const tables=patio(micro,outside,q,x,door)
 for(const [i,side]of [[0,-1],[0,1],[2,1]]){
  if(tables[i])atTable(outside,...tables[i],.049,434+i,118+i+side,side)
 }
}

export function sakabayashi(ctx,q){
 const {f,r,detail,outside,print}=ctx
 const w=q.width
 // Backlit wood fascia over a deep indigo canvas valance.
 f.block(0,3.081,.111,w-.138,.608,.319,0x895732)
 for(let j=0;j<8;j++)f.block((j-3.5)*(w-.192)/8,3.111,.283,(w-.286)/8,.553,.042,j%2?0xd4a667:0xdab47c)
 const title=print.plate('sake-fascia',762,66,(c,w,h)=>{
  ink(c,'SAKABAYASHI',w*.386,h/2,56,469,'#221813','bold 54px Georgia')
  ink(c,'SUSHI',w*.816,22,26,141,'#291b17')
  ink(c,'TAVERN',w*.816,46,24,141,'#291b17')
 })
 title(f,0,3.102,.316,w-.371,.552)
 // Replace the generic neighborhood print behind the booths with a
 // hand-drawn mountain-and-waves scene, set clear of the sake shelving.
 const mural=print.plate('sake-mural',358,212,(c,w,h)=>{
  rect(c,0,0,w,h,'#efe3c7')
  c.fillStyle='#d76148';c.beginPath();c.arc(257,60,38,0,Math.PI*2);c.fill()
  c.fillStyle='#496783';c.beginPath();c.moveTo(0,121)
  c.lineTo(123,52);c.lineTo(141,52);c.lineTo(256,131);c.lineTo(0,131);c.fill()
  c.fillStyle='#fff3d9';c.beginPath();c.moveTo(81,76);c.lineTo(123,52);c.lineTo(141,52)
  c.lineTo(176,78);c.lineTo(143,68);c.lineTo(119,78);c.lineTo(113,67);c.fill()
  for(let j=0;j<9;j++){
   c.fillStyle=['#28425f','#7394a3','#e5eadb'][j%3]
   c.beginPath();c.moveTo(-4,h)
   for(let x=-4;x<w+8;x+=4)c.lineTo(x,115+11*j+13*Math.sin(x*.056+j*.31)+6*Math.sin(x*.116))
   c.lineTo(w+8,h);c.fill()
  }
 })
 mural(r,-(w-.38)/4,1.539,-q.depth+.364,2.151,1.419)
 // A ribbed paper lantern behind the shop glass.
 const x=-2.223,d=-.277
 r.block(x,2.287,d,.031,.908,.031,dark)
 r.lathe(x,d,[[.204,1.313],[.226,1.414],[.356,1.535,0xffdfa6,16],
  [.369,2.155,0xffe8bb,16],[.221,2.321,0xffdfa6,16],[.219,2.398]],dark,18)
 for(let j=0;j<13;j++)detail.lathe(x,d,[[.358+j*.001,1.55+j*.049],[.359+j*.001,1.558+j*.049]],0x996339,14)
 const glyph=print.plate('sushi-paper',68,164,(c,w,h)=>{
  for(const [j,v] of ['寿','司'].entries())ink(c,v,34,42+j*77,56,63,'#251b15','bold')
 })
 glyph(r,x,1.491,.098,.302,.746)
 // Square teak tables and a stainless patio heater. Keep a clear route
 // along the right edge where the recessed entrance opens.
 for(const [i,[a,depth]] of sushiTables.entries()){
  bistro(outside,a,depth,0xb47943,0xb88c5c,.073,i)
  outside.block(a,.823,depth,.786,.036,.736,0xac7646)
  for(let j=-2;j<=2;j++)outside.block(a+j*.151,.855,depth,.145,.023,.724,0xc99863)
  if(i===0)atTable(outside,a,depth,.073,329,8,1)
 }
 outside.lathe(-3.036,1.19,[[.331,.061],[.258,.528],[.056,.619],[.04,1.813],[.133,1.838],
  [.142,2.114,0xeeb279,16],[.463,2.158],[.227,2.229],[.022,2.262]],0x838a88,13)
}
