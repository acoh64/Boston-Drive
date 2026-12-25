import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,ink,rect} from '../../panels.js'

const {PI,cos,sin,max,ceil}=Math
const red='#cf252d',black='#161e22',white='#fffdf4',green='#008653'
// The north and south flights point towards different street exits.
const exits={
 alfcl:['Parking • Buses','Russell Field'],davis:['Holland Street','College Avenue'],
 portr:['Massachusetts Ave','Porter Square'],harsq:['Church Street','Brattle Square'],
 cntsq:['Massachusetts Ave','Pearl • Essex St'],knncl:['Main Street','Second Street'],
 pktrm:['Boston Common','Tremont • Winter'],dwnxg:['Washington St','Chauncy Street'],
 sstat:['Dewey Square','Atlantic Avenue'],brdwy:['Traveler Street','West Broadway'],
 andrw:['Busway','Dorchester Ave']
}
const connections={
 alfcl:['Busway • Parking','#e0a31b'],davis:['Buses • Elm St','#d69b20'],
 portr:['Commuter Rail','#84296c'],harsq:['Bus Tunnel','#d59a15'],cntsq:['Buses','#d59a15'],
 knncl:['MIT • Kendall Sq','#465962'],pktrm:['Green Line',green],
 dwnxg:['Orange Line','#df6a21'],sstat:['Silver Line • Airport','#869094'],
 brdwy:['Buses','#d59a15'],andrw:['Busway','#d59a15']
}
function line(c,x,y,X,Y,r,col){
 c.strokeStyle=col;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function disk(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
function shape(c,col,...points){
 c.fillStyle=col;c.beginPath();c.moveTo(...points[0])
 for(const p of points.slice(1))c.lineTo(...p)
 c.closePath();c.fill()
}
function arrow(c,x,y,r,col){
 rect(c,x-r*.183,y-r*.6,r*.366,r*1.57,col)
 shape(c,col,[x-r,y-r*.08],[x,y-r],[x+r,y-r*.08],[x+r*.665,y+r*.228],
  [x,y-r*.372],[x-r*.665,y+r*.228])
}
function diagram(c,w,h,path,stop){
 rect(c,0,0,w,h,white)
 rect(c,0,0,w,32,red)
 disk(c,16,16,12,white);ink(c,'T',16,17,22,23,black,'900')
 ink(c,'RED LINE',34,18,21,160,white,'900','left')
 ink(c,'You are here',12,46,12,83,black,'bold','left')
 disk(c,101,45,6,black);disk(c,101,45,4,'#edb32d')
 const y=i=>63+i*16.5,x=68
 line(c,x,y(0),x,y(path.stops.length-1),6,red)
 for(const s of path.stops){
  const n=y(s.index)
  const [name,color]=connections[s.id]||[]
  if(['portr','pktrm','dwnxg','sstat'].includes(s.id)){
   line(c,9,n,x,n,4,color)
   ink(c,name.split(' ')[0],10,n-6,9,51,color,'bold','left')
  }
  const here=s===stop
  if(here)rect(c,x+8,n-7,w-x-15,14,'#ffda74')
  disk(c,x,n,here?7:4.6,black);disk(c,x,n,here?4.7:2.76,here?'#efac23':white)
  ink(c,s.name,x+12,n+.7,here?13:12,w-x-19,black,here?'900':'normal','left')
 }
 const b=y(path.stops.length-1)
 for(const [i,name] of ['Ashmont','Braintree'].entries()){
  const X=i?134:34
  line(c,x,b,X,b+24,4,red);disk(c,X,b+24,4,black);disk(c,X,b+24,2.4,white)
  ink(c,name,X,b+37,12,71,black)
 }
}

const editions=[
 ['THE CHARLES','CAMBRIDGE  •  BOSTON','#9bd8d8','#155866','#fff2c4'],
 ['DAVIS SQUARE','MIDNIGHT MATINÉE','#321a3e','#e44e55','#ffca63'],
 ['THE HARBOR','ISLANDS BY FERRY','#f6bb76','#123f54','#ed5a38'],
 ['HARVARD YARD','A WALK IN CAMBRIDGE','#eff2e7','#284948','#bf4130']
]
function poster(c,w,h,i){
 const [title,sub,sky,dark,sun]=editions[i]
 rect(c,0,0,w,h,sky);disk(c,107,75,36,sun)
 if(i===0){
  for(let j=0;j<8;j++)rect(c,0,133+j*8,w,7,j%2?dark:'#328388')
  for(let j=2;j>=0;j--){
   const x=29+j*46,y=161-j*12
   shape(c,white,[x,y-87+j*8],[x-21,y-4],[x,y-4])
   shape(c,j===1?sun:'#e96848',[x+3,y-63+j*8],[x+17,y-4],[x+3,y-4])
   shape(c,dark,[x-26,y-1],[x+23,y-1],[x+15,y+7],[x-17,y+7])
  }
 }else if(i===1){
  for(let j=0;j<18;j++){
   const x=80+61*cos(j*PI/9),y=112+61*sin(j*PI/9)
   disk(c,x,y,5,j%2?dark:sun)
  }
  disk(c,80,112,48,sky);disk(c,80,112,42,dark)
  for(let j=0;j<5;j++)disk(c,80+24*cos(j*2*PI/5),112+24*sin(j*2*PI/5),12,sky)
  disk(c,80,112,6,sun)
 }else if(i===2){
  for(let j=0;j<7;j++)rect(c,0,134+9*j,w,8,j%2?dark:'#49868d')
  shape(c,dark,[26,148],[36,73],[54,73],[65,141],[113,132],[w,144],[w,173],[0,173],[0,154])
  rect(c,34,55,22,19,dark);rect(c,38,58,14,10,white)
  shape(c,dark,[29,55],[45,43],[61,55]);line(c,45,92,45,131,8,sun)
  for(const [x,y] of [[107,52],[120,70],[89,82]]){
   line(c,x-6,y-3,x,y,2,dark);line(c,x,y,x+6,y-4,2,dark)
  }
 }else{
  rect(c,3,114,155,70,sun)
  for(let j=0;j<7;j++)for(let k=0;k<3;k++)rect(c,12+21*j,118+17*k,8,11,white)
  shape(c,dark,[0,114],[18,94],[143,94],[w,114])
  rect(c,65,65,32,41,white);rect(c,69,54,24,16,dark)
  shape(c,dark,[68,55],[81,32],[94,55]);disk(c,81,80,11,dark);disk(c,81,80,8,white)
  for(const x of [0,151])for(let j=0;j<6;j++)disk(c,x+(j%2)*8,87+j*16,28-j,dark)
 }
 ink(c,title,w*.5,21,21,w-12,i===1?white:dark,'900')
 const band=i===1?sun:dark
 rect(c,0,181,w,h-181,band);ink(c,sub,w*.5,198,14,w-9,i===1?sky:white)
 for(let j=0;j<3;j++)disk(c,71+10*j,216,2,j===1?sky:'#f47841')
}

// Each waiting area gets a different tile field. These are original
// compositions with a subway-tile grid and a period name tablet.
function mosaic(c,w,h,stop,tablet){
 const palette=['#115059','#43767b','#d5b874','#933831','#EEE0B8','#408f9c']
 rect(c,0,0,w,h,'#eadbc0')
 if(tablet){
  const hue={brdwy:'#1d7142',sstat:'#203764',cntsq:'#a24c34',pktrm:'#75333d'}[stop.id]||'#284a4b'
  for(const [a,b] of [[0,hue],[5,'#c29a5c'],[9,'#fff1be'],[12,'#BD8956'],[16,hue]]){
   rect(c,a,a,w-2*a,h-2*a,b)
  }
  const title=stop.id==='sstat'?'SOUTH STATION UNDER':stop.name.toUpperCase()
  ink(c,title,w*.5,h*.5+2,52,w-117,'#fff3cc','bold 52px Georgia, serif')
  for(const x of [33,w-33])shape(c,'#e4b367',[x-11,h*.5],[x,h*.5-15],[x+11,h*.5],[x,h*.5+15])
 }else{
  for(let i=0;i<w;i+=7)for(let j=0;j<h;j+=7){
   const q=sin(i*.039+j*.055)+cos(i*.022-j*.049)+1.6*sin(i*.011)
   const band=Math.floor(3+q*1.79)
   rect(c,i,j,7,7,palette[(band+12)%palette.length])
  }
 }
 for(let i=0;i<w;i+=7)rect(c,i,0,1,h,'#c8c1a744')
 for(let j=0;j<h;j+=7)rect(c,0,j,w,1,'#b9b49b4a')
}

export function signs(path,stop){
 const {plate,finish}=panelAtlas(1024,{pack:true}),{id,name}=stop
 const map=plate('map',212,312,(c,w,h)=>diagram(c,w,h,path,stop))
 const ads=editions.map((_,i)=>plate('poster'+i,161,228,(c,w,h)=>poster(c,w,h,i)))
 const tablet=plate('heritage',458,106,(c,w,h)=>mosaic(c,w,h,stop,true))
 const glass=plate('ceramic',502,106,(c,w,h)=>mosaic(c,w,h,stop,false))
 const stripe=plate('station',567,96,(c,w,h)=>{
  rect(c,0,0,w,69,red);rect(c,0,69,w,h-69,white)
  const title=id==='knncl'?'KENDALL / MIT':name.toUpperCase()
  ink(c,title,w/2,38,55,w-46,white,'900')
  ink(c,'RED LINE',w/2,84,19,w-18,black,'900')
 })
 const way=s=>plate('exit'+s,400,94,(c,w,h)=>{
  rect(c,0,0,w,h,black);rect(c,0,0,93,h,red)
  ink(c,'EXIT',46,50,38,81,white,'900')
  ink(c,exits[id][s>0?1:0],216,49,29,218,white)
  arrow(c,363,47,24,white)
 })
 const direction={}
 for(const s of [-1,1]){
  direction[s]=plate('direction'+s,490,108,(c,w,h)=>{
   const term=id==='alfcl'&&s===-1
   const title=term?'LAST STOP':s>0?'TO ASHMONT & BRAINTREE':'TO ALEWIFE'
   const via=term?'EXIT TRAIN':path.stops[stop.index+s]?.name
   rect(c,0,0,w,57,red);rect(c,0,57,w,51,white)
   ink(c,'RED LINE',15,31,40,197,white,'900','left')
   ink(c,via&&!term?'Next • '+via:term?via:'Southbound',w-15,33,24,244,white,'bold','right')
   ink(c,title,w/2,85,36,w-16,black,'900')
  })
 }
 const change=plate('link',348,84,(c,w,h)=>{
  const [title,tint]=connections[id]
  rect(c,0,0,w,h,black);rect(c,0,0,75,h,tint)
  arrow(c,37,42,22,white)
  ink(c,title,211,45,35,248,white,'bold')
 })
 const danger=plate('danger',198,94,(c,w,h)=>{
  rect(c,0,0,w,h,white);rect(c,3,3,w-6,36,'#b90f16')
  ink(c,'DANGER',w/2,22,31,w-13,white,'900')
  ink(c,'NO TRESPASSING',w/2,56,18,w-9,black,'900')
  ink(c,'THIRD RAIL',w/2,78,20,w-9,black,'900')
 })
 const gap=plate('gap',241,32,(c,w,h)=>{
  rect(c,0,0,w,h,'#242525');ink(c,'WATCH THE GAP',w/2,18,26,w-10,white,'900')
 })
 const track=n=>plate('track'+n,74,92,(c,w,h)=>{
  rect(c,0,0,w,h,white)
  ink(c,'TRACK',37,13,16,69,black)
  ink(c,n,37,57,70,61,black,'900')
 })
 return {map,ads,tablet,glass,stripe,way,direction,change,danger,gap,track,plate,
  finish:group=>finish(group,'Red Line · '+name+' signs')}
}

// The only mutable texture in the hall. All faces of all countdown
// clocks sample two stacked rows on one small canvas, in one draw call.
export function boards(group,path,stop){
 const canvas=document.createElement('canvas'),terminal=stop.id==='alfcl'
 canvas.width=448;canvas.height=terminal?224:160
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const B=batch(T,new T.MeshBasicMaterial({map}))
 const shown=[]
 function row(dir,arrival){
  const i=dir===1?0:1,y=80*i
  const {eta,t,dwell}=arrival
  const arriving=eta>0&&eta<11
  const last=i===1&&terminal
  const label=last?'LAST STOP':path.destination(dir).toUpperCase()
  const msg=eta===0?last?'EXIT TRAIN':t>dwell-1.92?'DEPARTING':'BOARDING':
   arriving?'ARRIVING':eta<32?'APPROACHING':max(1,ceil(eta/60))+' MIN'
  if(shown[i]===msg)return
  shown[i]=msg
  rect(c,0,y,448,80,'#0b1419')
  const next=path.stops[stop.index+dir]
  ink(c,label,11,y+26,34,209,'#ffb336','bold 34px monospace','left')
  ink(c,msg,436,y+26,32,212,'#ffbd43','bold 32px monospace','right')
  ink(c,next?'NEXT  •  '+next.name.toUpperCase():'END OF LINE',11,y+61,22,410,'#e8a242','bold 22px monospace','left')
  for(let j=2;j<80;j+=3)rect(c,0,y+j,448,1,'#160e0447')
  map.needsUpdate=true
 }
 function add(f,h,z,w,dir){
  const v=1-(dir===1?79.3:159.3)/canvas.height,V=v+78.6/canvas.height
  B.poly([f.p(-w/2,h,z),f.p(w/2,h,z),f.p(w/2,h+.451,z),f.p(-w/2,h+.451,z)],0xffffff,
   0,[.003,v,.997,v,.997,V,.003,V])
 }
 // A strip along the bottom of the terminal's clock atlas lights the
 // suspended fins. The moving highlight follows the dispatch clock.
 function fin(f,x,h,z,w,height,n){
  const u=(n+.29)/32,U=(n+.71)/32
  B.poly([f.p(x-w/2,h,z),f.p(x+w/2,h,z),f.p(x+w/2,h+height,z),f.p(x-w/2,h+height,z)],
   0xffffff,0,[u,.013,U,.013,U,.267,u,.267])
 }
 function glow(a,b){
  const near=x=>x.eta===0?Math.min(x.t,9):x.eta<11?-x.eta:9
  const phase=Math.round(Math.min(near(a),near(b))*8)
  if(phase===shown[2])return
  shown[2]=phase
  for(let i=0;i<32;i++){
   const t=i/32
   const crest=.5+.5*cos(2*PI*t-phase*.093)
   const sparkle=.5+.5*cos(4*PI*t+phase*.123)
   const hue=352+37*crest
   rect(c,14*i,160,14,64,'hsl('+hue+' 89% '+(42+39*sparkle)+'%)')
   rect(c,14*i,181,14,15,'hsl('+hue+' 92% '+(54+35*sparkle)+'%)')
  }
  map.needsUpdate=true
 }
 function finish(){
  const mesh=B.mesh('Next trains · '+stop.id)
  mesh.castShadow=mesh.receiveShadow=false
  group.add(mesh)
 }
 function update(south,north){
  row(1,south);row(-1,north)
  if(terminal)glow(south,north)
 }
 return {add,fin,finish,update}
}
