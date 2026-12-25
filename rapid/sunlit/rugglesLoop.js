import {paint as p} from './kit.js'
import {stairs,lift,bridge} from './structures.js'
import {berth,busStand,layover,roadBands} from './transfers.js'

const sides=[-1,1],steel=0x405658

// Winter 2027 stops 17862–17871. The nearer row serves southbound
// through services, the outer row serves Longwood and the crosstown.
// The signs at A1 and B1 stand just outside the concourse piers.
const berths=[
 ['A1',9.698,-39.338,'22','Ashmont'],
 ['A2',-13.62,-36.236,'23 / 19','Ashmont|Fields Corner'],
 ['A3',-36.2,-37.62,'28','Mattapan',true],
 ['A4',-56.86,-37.15,'47 • 8 • CT3','Broadway • Harbor Pt|Andrew'],
 ['B1',8.611,-55.44,'15 / 45','Fields Corner|Franklin Park'],
 ['B2',-16.63,-55.58,'44','Jackson Sq',true],
 ['B3',-38.02,-55.78,'43 / 65','Park St|Brighton Ctr'],
 ['B4',-49.77,-55.82,'47 • 8 • 19','Central Square|Kenmore'],
 ['B5',-58.7,-55.84,'85 / CT3','Assembly|Longwood']
]

function paving(k){
 const {band,island,crossing}=roadBands(k)
 const chalk=0xdeddd2,asphalt=0x51524f
 // The two paved lanes pass under the concourse and merge on their
 // way to Ruggles Street. Follow the ground grade in both directions.
 function road(a,b,low,high,laneCount){
  const edge=i=>x=>low(x)+(high(x)-low(x))*i/laneCount
  for(let i=0;i<laneCount;i++)band(a,b,edge(i),edge(i+1),.046,asphalt,true)
 }
 road(-95.563,10.91,()=>-67.698,()=>-27.649,8)
 road(10.91,44.84,x=>-67.698+.595*(x-10.91),x=>-27.649-.251*(x-10.91),8)
 road(44.84,105.45,x=>-47.50965+.032*(x-44.84),x=>-36.16543+.032*(x-44.84),8)
 island(-63.811,10.896,()=>-40.98,13.274)
 island(-71.409,11.434,()=>-58.223,9.878)
 for(let j=0;j<10;j++){
  const a=j*9.13-86.092
  if(a<7.325&&a+4>2.359||a< -29&&a+4> -34.47)continue
  for(const b of [-45.123,-62.81])band(a,a+4.069,()=>b,()=>b+.136,.063,chalk)
 }
 // GTFS links the first and third pairs of berths by crosswalk.
 for(const a of [-31.812,4.918])crossing(a,-48.179,-41.256)
 for(let j=0;j<7;j++){
  const a=44.896+j*8.427,z=x=>-42.108+.032*(x-44.84)
  band(a,a+4.111,z,x=>z(x)+.134,.069,chalk)
 }
 // Upper busway on the campus side. Turnout around the mural at
 // Forsyth Street, leaving the existing public cul-de-sac untouched.
 const apron=[[-96.841,18.903,6.186],[-80.45,19.099,6.20],[-67.065,25.523,3.69],
  [-46.921,25.367,3.69],[-37.188,21.665,5.083],[20.113,21.665,6.011],[104.181,13.46,6.551]]
 for(let i=1;i<apron.length;i++){
  const [l,b,w]=apron[i-1],[r,B,W]=apron[i]
  const lane=x=>b+(B-b)*(x-l)/(r-l)
  road(l,r,lane,x=>lane(x)+w+(W-w)*(x-l)/(r-l),2)
 }
 band(-46.8,19.136,()=>17.215,()=>21.373,.123,p.putty,true)
 band(-46.8,19.136,()=>21.135,()=>21.313,.135,p.safety)
}

function canopy(k,x,z,L,W,h,frames,bays){
 const f=k.frame(x,z,h)
 f.block(0,0,0,L,.203,W,p.smoke,6)
 const step=L/frames,w=W/bays
 for(let i=0;i<=frames;i++){
  const a=step*(i-frames*.5)
  f.block(a,-.304,0,.292,.342,W,p.iron)
  f.block(a,-1.172,0,.223,.212,W,steel)
  for(let j=0;j<bays;j++){
   const b=w*(j-bays*.5)
   for(let q=0;q<4;q++){
    const u=b+w*q*.25
    f.detail.beam([a,q%2?-.218:-1.068,u],[a,q%2?-1.074:-.217,u+w*.25],.079,p.rail,4)
   }
   if(i===frames)continue
   const m=a+step*.5
   f.detail.block(m,-.263,b+w*.5,step,.308,.156,p.steel)
   f.detail.block(m,-.411,b+w*.5,step*.575,.117,.243,p.glow,16)
   k.lamp(f,m,-.411,b+w*.5,.407,p.glow,k.ground(x+m,z+b+w*.5)-h)
  }
 }
 for(let j=0;j<=bays;j++){
  const b=w*(j-bays*.5)
  f.block(0,-.218,b,L,.244,.316,steel)
  for(let i=0;i<=frames;i+=2){
   const a=step*(i-frames*.5),y=k.ground(x+a,z+b)-h
   if(k.g.surfaceRoad(...k.at(x+a,z+b),.858))continue
   f.block(a,y-.23,b,.697,-.995-y,.723,p.concrete,4)
   f.block(a,y-.21,b,.889,.931,.859,p.granite,4)
   f.block(a,-1.673,b,.92,.517,.943,p.pewter,6)
   for(const t of sides)f.beam([a,-2.187,b],[a+t*1.852,-.239,b],.134,steel,5)
   k.g.addPost(...k.at(x+a,z+b),.452)
  }
 }
}

function gallery(k,x,b,a,level,name){
 const base=k.ground(x,b)+.13,width=3.058
 stairs(k.frame(x,b,base),width,level-base,a-x,{moving:true,trim:steel})
 const end=-6.214
 const f=k.frame((a+end)*.5,b,level)
 bridge(f,end-a,4.041,3.426,{metal:p.rail,frame:steel})
 // Paired flanking trusses meet the roof beams above the bus bays.
 for(const t of sides){
  const g=k.frame(x+.5*(a-x),b+t*1.767,level,t)
  g.beam([0,3.463,0],[t*(a-x)*.5,3.463,0],.137,p.rail,4)
  g.beam([0,2.801,0],[t*(a-x)*.5,2.801,0],.093,steel,4)
  g.beam([0,2.812,0],[t*(a-x)*.5,3.465,0],.061,p.steel,4)
  g.block(0,-6.464,0,.267,10.114,.268,p.concrete,4)
  g.block(t*(a-x)*.5,-6.464,0,.251,10.114,.268,p.concrete,4)
  k.g.addPost(...k.at((a+x)*.5,b+t*1.767),.174)
  k.g.addPost(...k.at(a,b+t*1.767),.174)
 }
 f.block((x-a)*.25-(end-a)*.5,3.421,0,(a-x)*.5,.271,4.558,p.rail,6)
 const g=k.cross(x+2.811,b,base,-1)
 g.block(0,3.55,0,3.483,.768,.158,p.coal)
 k.art.label('To trains',name,'#191b1c','#ffca42',206)(g,0,3.584,.09,3.39,.693)
 for(const t of sides)g.detail.beam([t*1.416,4.271,0],[t*1.416,level-base+3.392,-2.63],.051,p.rail)
}

function links(k,level){
 gallery(k,-43.075,-30.741,-33.872,level,'Berths A1–A4')
 gallery(k,-35.621,-51.116,-25.965,level,'Berths B1–B5')
 for(const [x,b] of [[-31.769,-32.778],[-9.176,-51.127]]){
  const y=k.ground(x,b)+.134
  lift(k,k.frame(x,b,y,-1),2.723,level-y,{metal:steel})
 }
}

export function busway(k,level){
 paving(k)
 // Leave two slots for the stairs, lifts and enclosed bridges.
 for(const [lo,hi] of [[-67.922,-54.193],[-47.942,-34.581],[-27.151,-13.607]]){
  canopy(k,-33.904,(lo+hi)*.5,54.104,hi-lo,10.679,6,1)
 }
 canopy(k,-79.446,13.823,19.364,8.723,10.883,2,1)
 canopy(k,-11.792,18.874,61.832,4.146,10.689,8,1)
 links(k,level)
 for(const stand of berths)berth(k,stand)
 // Low-floor buses always open on the curb. In the upper busway
 // the direction reverses and incoming passengers alight.
 layover(k,-62.178,-42.916,1,'8   HARBOR POINT')
 layover(k,-41.518,-42.916,1,'28   MATTAPAN')
 layover(k,-55.088,-60.139,1,'47   CENTRAL SQ')
 layover(k,-21.948,-60.139,1,'44   JACKSON SQ')
 layover(k,-13.579,23.179,-1,'65   RUGGLES')
 for(const x of [-11.715,7.391]){
  const f=k.frame(x,19.345,k.ground(x,19.345)+.131)
  busStand(k,f,'Upper busway','Drop-off only')
 }
}
