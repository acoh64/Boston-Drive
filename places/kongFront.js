import * as T from 'three'
import {duplex} from './duplex.js'
import {batch,dice} from '../architectural.js'
import {site,areaDetail} from '../publicWorks.js'
import {rect,ink,panelAtlas} from '../panels.js'
import {cafeTable} from './garageBlock.js'
import {type} from './redSign.js'

const {PI,sin,cos,abs}=Math
export const kong=duplex({
 id:'kong',name:'Hong Kong',district:'Harvard Square',address:'1238 Massachusetts Ave',short:'Mass Ave',
 street:'Massachusetts Avenue',title:'Hong Kong · Dining room',upstairs:'Hong Kong · Upstairs bar',
 color:'#ffba47',x:-3370.97,z:-2044.145,yaw:2.3159265454,y:8.587,
 outside:[-3.071,-.995],start:[-3.103,1.408,-2.073,6.357],exit:[-3.067,.813],
 threshold(a,d){if(abs(a+3.067)<.911&&d>-.532&&d<=.226)return -.037}
},{
 limits:[-7.226,5.797,.588,12.212],
 fixtures:[[-7.747,-4.963,.339,1.092],[-5.512,-4.796,1.784,10.417],
  [-5.144,-2.577,4.375,11.756,1],[-1.496,1.799,3.911,10.437,1],
  [-1.572,.022,1.031,3.698],[.081,2.361,.061,1.917,1],
  [3.401,7.366,2.362,11.144,1],[5.425,6.883,.25,3.737],
  [-5.966,5.956,11.493,13.369]],
 stations:[
  ['order','Order food',-1.873,2.577,-.833,2.557,'bag'],
  ['fortune','Fortune cookie',-2.057,8.286,-3.871,8.167,'star'],
  ['window','Street view',2.819,1.127,2.216,-1.02,'look']
 ],via:[[-2.04,3.997],[2.744,3.967],[-6.55,2.887]]
},{
 limits:[-7.201,5.755,.584,12.286],
 fixtures:[[-5.812,-4.984,3.081,10.893],[-7.714,-2.844,-.878,1.918,1],
  [-3.915,-2.952,3.058,3.943],[-2.792,1.684,.15,2.547,1],[2.981,6.247,.124,4.921],
  [-4.432,-1.733,4.321,9.893,1],[-.429,2.312,5.636,8.942,1],
  [3.941,8.117,4.091,11.124,1],[-2.772,4.826,10.899,15]],
 stations:[
  ['bowl','Scorpion bowl',-1.149,7.163,.793,7.331,'soda'],
  ['bar','Mix punch',1.385,10.338,1.413,11.823,'star'],
  ['karaoke','Karaoke',2.711,3.426,4.821,1.94,'mic'],
  ['booth','Upstairs booth',-2.341,3.437,-.754,1.275,'seat']
 ],via:[[-6.583,11.551],[-4.754,11.722],[-1.182,10.428],[3.154,10.068]]
},{x:-6.566,d:3.248,span:.538,run:7.689,rise:4.692})

const ivory=0xe6ddc8,white=0xf6f0e6,band=0x743934,frame=0x24483f,black=0x201f22,metal=0x93918c
const signGold='#ffe164',signRed='#a63c32'
function brush(c,word,x,y,w,h,color=signGold){
 const p=w/word.length
 for(const [i,letter] of [...word].entries()){
  if(letter===' ')continue
  c.save();c.translate(x+(i+.5)*p,y)
  c.scale(p/102,h/92);c.rotate([-.01,.022,-.044,.051,-.04,.051,.012,-.016][i%8])
  c.lineJoin='bevel';c.lineWidth=6.1;c.strokeStyle=color
  c.textAlign='center';c.textBaseline='middle';c.font='900 110px Arial'
  c.strokeText(letter,0,4,88);c.fillStyle=color;c.fillText(letter,0,4,88)
  if(letter==='K'||letter==='N'||letter==='H'){
   c.beginPath();c.moveTo(-43,-32);c.lineTo(-24,-55);c.lineTo(-20,-23);c.fill()
   c.beginPath();c.moveTo(-50,3);c.lineTo(-33,-6);c.lineTo(-31,9);c.fill()
  }
  c.restore()
 }
}
function signs(S,B,f,art){
 f.block(0,3.713,.112,15.549,1.292,.326,0xc8c8bd)
 const main=art.plate('Hong Kong',1920,154,(c,w,h)=>{
  rect(c,0,0,w,h,signRed)
  brush(c,'HONG KONG',87,79,1042,108)
  ink(c,'RESTAURANT',1321,49,54,337,signGold)
  ink(c,'& LOUNGE',1321,108,54,282,signGold)
  ink(c,'樓 港 香',1698,82,76,316,signGold,'700 76px serif')
 })
 main(f,0,3.749,.277,15.493,1.218)
 for(const y of [3.695,4.968])f.block(0,y,.186,15.612,.049,.247,0xcac5b6)
 const plaque=art.plate('1',341,121,(c,w,h)=>{
  rect(c,0,0,w,h,'#702313')
  c.strokeStyle=signGold;c.lineWidth=4;c.strokeRect(7,7,w-14,h-14)
  ink(c,'樓 港 香',w/2,64,78,w-42,'#fff1a5','600 78px serif')
 })
 plaque(f,-3.093,2.687,.216,1.411,.539)
 f.block(-3.093,2.653,.087,1.482,.621,.231,band)
 type(art,'1238','#fff9dd','bold',166,44)(f,-3.062,3.316,.348,.457,.136)
 const blade=art.plate('blade',291,521,(c,w,h)=>{
  rect(c,0,0,w,h,'#952c28')
  c.fillStyle='#ffdc68';c.beginPath();c.ellipse(146,159,145,139,-.26,0,PI*2);c.fill()
  brush(c,'HONG',22,107,245,72,'#822130')
  brush(c,'KONG',24,211,244,72,'#822130')
  for(const [s,y]of [['CHINESE',355],['FOOD',443]])ink(c,s,144,y,81,242,'#f6be54','600 79px Georgia')
  c.strokeStyle='#e99069';c.lineWidth=4;c.strokeRect(7,8,w-15,h-15)
 })
 const x=7.522
 for(const y of [5.257,7.246])f.beam([x,y,-.21],[x,y,1.754],.046,black)
 for(const y of [6.55,7.732])f.beam([5.061,y+.166,0],[x,y,1.487],.013,0x504540)
 f.block(x,5.055,1.018,.249,2.786,1.472,0x752927)
 for(const t of [1,-1])blade(S.F(x+.126*t,1.018,0,-t,kong.y),0,5.129,0,1.451,2.638,0xfff3db,1.219)
 for(const y of [5.092,7.772])f.block(x,y,1.018,.277,.059,1.478,0x5b2d25)
}

function facade(S,B,f,art){
 for(const [x,w]of [[-5.886,3.912],[-1.064,2.368],[5.681,4.318]]){
  f.block(x,-.548,-.13,w,4.511,.194,0xdcb36c)
  f.block(x,-.546,-.039,w,1.769,.083,frame,1)
 }
 f.block(.948,-.488,-.111,4.62,1.716,.223,frame,1)
 f.block(1.152,2.747,-.134,4.821,1.035,.242,0xdcb36c)
 f.block(-3.079,2.615,-.128,1.816,1.008,.181,0xc8a053)
 for(const x of [-7.484,-.612,7.544]){
  f.block(x,-.538,.076,x< -7||x>7?.597:.423,4.228,.377,frame)
  f.block(x,2.986,.094,x< -7||x>7?.633:.452,.16,.431,0x183529)
 }
 for(const [a,b]of [[-3.978,-2.202],[.117,3.544]]){
  const win=a>0,w=b-a,h=win?1.52:2.565,y=win?1.226:.067,n=win?2:1
  if(win)f.block(a+w/2,1.137,-.092,w,.119,.342,frame)
  for(let i=0;i<=n;i++)f.block(a+w*i/n,y,-.068,.087,h,.196,0x322620)
  for(const m of [y,y+h])f.block(a+w/2,m,-.078,w,.082,.214,0x362623)
 }
 f.block(-3.073,-.416,-.106,1.941,.432,1.161,0xa8a295,4)
 for(const x of [-4.995,-1.522]){
  f.block(x,1.376,.024,1.263,.939,.079,0xb9b8b2)
  const menu=art.plate('front menus',211,185,(c,w,h)=>{
   rect(c,0,0,w,h,'#f4e9e0')
   const rand=dice(65)
   for(let j=0;j<3;j++){
    ink(c,['LUNCHEON','DINNER','NOODLES'][j],35+70*j,14,11,58,'#a3483a')
    for(let i=0;i<19;i++)rect(c,j*70+8,23+i*8,20+rand()*34,1.6,'#857776')
   }
  })
  menu(f,x,1.409,.08,1.194,.868)
 }
 for(const x of [5.831,6.927]){
  f.block(x,0,.007,1.062,2.629,.142,0x69322a)
  for(let i=0;i<7;i++)f.block(x+(i-3)*.122,.151,.098,.081,2.392,.052,0x51241a)
  f.block(x+.368,1.026,.133,.093,.192,.043,metal)
 }
 f.block(0,3.508,-.171,15.644,10.799,.258,ivory,5)
 for(const [y,h]of [[4.914,.146],[8.483,.086],[8.636,.046],[12.385,.12],[13.414,.244]]){
  f.block(0,y,-.008,15.631,h,.092,0xe7e0cd)
 }
 for(const k of [-1,1]){
  for(let i=0;i<15;i++){
   if(k>0&&i<6)continue
   f.block(k*6.974,4.973+i*.476,.024,1.607,.434,.187,0xe4ddc7,5)
  }
 }
 for(const y of [4.782,8.884]){
  for(const [i,x]of [-4.762,-1.286,1.922,4.782,6.854].entries()){
   const closed=i>2
   f.block(x,y,.012,1.392,2.769,.184,white)
   f.block(x,y+.187,.113,1.039,2.405,.06,0xd0c7b4)
   f.block(x,y-.066,.068,1.471,.172,.244,0xf6f0da)
   f.block(x,y+2.738,.092,1.46,.067,.283,ivory)
   f.panel(x,y+.244,.153,.94,2.054,closed?0xe7e1cc:0x574f46)
   if(!closed){
    for(let n=0;n<2;n++){
     f.panel(x,y+.292+n*.984,.162,.858,.904,0xdee8ed,i===0&&n===0?11:8)
    }
    for(const y1 of [.196,1.212,2.241])f.block(x,y+y1,.161,.984,.077,.069,white)
    for(const k of [-1,1])f.block(x+k*.458,y+.23,.155,.057,2.071,.072,white)
    if(!i&&y>7)f.block(x,y+.255,.235,.728,.362,.253,0x928d86,5)
   }
  }
 }
 for(const [y,h,w,z,c]of [[13.55,.313,15.723,.311,0xf1e8d7],[13.864,.204,15.829,.481,band],[14.064,.091,15.998,.543,0x603029],[14.154,.137,16.013,.564,0x753533]]){
  f.block(0,y,z*.5-.061,w,h,z+.264,c)
 }
 for(let i=0;i<44;i++)f.block((i-21.5)*.352,13.681,.257,.181,.259,.207,0xe9e4d4)
 // Rolled green awning with a lifted eyebrow above the entrance.
 for(let j=0;j<32;j++){
  const a=-7.776+j*.486,b=a+.487
  const raise=k=>Math.sqrt(Math.max(0,1-((k+3.079)/1.13)**2))*.439
  const h=x=>3.131+raise(x)
  B.poly([f.p(a,h(a),.953),f.p(b,h(b),.953),f.p(b,3.731,.168),f.p(a,3.731,.168)],0x235448)
  f.beam([a,h(a),.942],[b,h(b),.942],.023,0x1d423c)
 }
 signs(S,B,f,art)
}

function patio(S,B,art){
 const chalk=art.plate('Nightly specials',198,268,(c,w,h)=>{
  rect(c,0,0,w,h,'#293043')
  for(const [i,s] of ['☾','Late Night','HONG KONG','KARAOKE','UPSTAIRS ↑'].entries())ink(c,s,99,37+i*47,40,w-18,i%2?'#fff5d2':'#ef9e92','italic 40px Georgia')
 })
 const a=S.ground(-2.052,.823,.88,-.475)
 for(const k of [-1,1])a.beam([k*.32,.037,.244],[k*.32,1.108,-.014],.033,0x483527)
 a.block(0,.188,.109,.696,.977,.06,0x5d3c25)
 chalk(a,0,.231,.155,.647,.884)
 S.post(-2.052,.823,.229)
 // Seasonal beer garden. Leave a through aisle along the building.
 const brand=art.plate('Patio umbrellas',253,52,(c,w,h)=>{
  rect(c,0,0,w,h,'#164736')
  ink(c,'F I D D L E H E A D',126,18,26,228,'#fff8e1','bold 26px Georgia')
  ink(c,'BREWING   •   NEW ENGLAND',126,41,11,184,'#fbefcf')
 })
 for(const x of [-6.011,-2.871,.211,3.493,6.681]){
  const f=S.ground(x,2.738)
  cafeTable(f,0x236146)
  for(let i=0;i<8;i++){
   const a=(i+.5)*PI/4
   brand.face([[-.341,2.043],[.341,2.043],[.341,2.174],[-.341,2.174]].map(([u,y])=>f.p(1.002*sin(a)+u*cos(a),y,1.002*cos(a)-u*sin(a))))
  }
  for(const k of [-1,0,1])S.post(x+.604*k,2.738,.213)
 }
 for(let i=0;i<7;i++){
  const f=S.ground(-6.723+i*2.26,3.687),c=i===2?0xc64839:0xd1d0c9
  f.block(0,.062,0,2.241,.384,.373,c,4)
  f.block(0,.291,0,2.203,.447,.276,c,4)
  for(const s of [-1,1]){
   f.block(s*.821,-.041,0,.537,.129,.425,c,4)
   f.block(s*.628,.279,.189,.119,.097,.026,0x33332b)
   f.block(s*1.058,.619,-.122,.068,.391,.098,metal)
  }
  for(let j=0;j<2;j++)f.block(0,.747+j*.14,-.143,2.219,.134,.098,0xb4855d,1)
  S.post(-6.723+i*2.26,3.687,.284)
 }
 for(let i=0;i<4;i++){
  const a=-7.589+i*3.754,f=S.ground(a,3.417)
  f.block(0,.279,0,.04,2.924,.04,0x75726b)
  for(let j=0;j<11;j++){
   const x=j*.341
   const h=k=>2.977-.244*sin(PI*k/11)
   f.beam([x,h(j),0],[x+.341,h(j+1),0],.009,black,4)
   if(j%2===0){
    const y=h(j)
    f.block(x,y-.058,0,.037,.058,.037,black)
    f.lathe(x,0,[[.007,y-.137],[.038,y-.106],[.033,y-.07],[.017,y-.054]],0xffedb1,6,16)
   }
  }
  if(i===3)f.block(3.755,.267,0,.042,2.906,.041,0x75726b)
 }
}
export function kongFront(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,kong.x,kong.z,-kong.yaw),art=panelAtlas(2048)
 S.clear((x,z)=>abs(x)<7.846&&z>-.246&&z<4.241)
 const group=new T.Group()
 facade(S,B,S.F(0,0,1,0,kong.y),art)
 scene.add(B.mesh('1238 Mass Ave · Hong Kong Restaurant & Lounge'))
 const near=batch(T,mat)
 patio(site(near,g,kong.x,kong.z,-kong.yaw),near,art)
 group.add(near.mesh('Hong Kong · curb tables'))
 art.finish(group,'Hong Kong · signage')
 areaDetail(scene,'Hong Kong · Mass Ave patio',kong.x,kong.z,168,group)
 S.light(scene,-3.101,.497,3.274,0xffad60,.671)
 S.light(scene,2.369,.361,3.207,0xffd27d,.396)
}
