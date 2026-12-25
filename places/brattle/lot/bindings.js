import * as T from 'three'
import {dice} from '../../../architectural.js'
import {ink,rect} from '../../../panels.js'
import {lamplight,sticker,sheet} from './paint.js'

const {min,floor}=Math
const names=[
 'THE WEST END','ON THE CHARLES','WALDEN','LITTLE WOMEN','THE SCARLET LETTER',
 'A BOSTON ALMANAC','HARBOR ISLANDS','LIGHTHOUSES','THE MAYFLOWER','BUNKER HILL',
 'THE HOUSE OF THE SEVEN GABLES','ATLAS OF BOSTON','OBSERVING BIRDS','SEA CAPTAINS',
 'THE OLD STATE HOUSE','HENRY JAMES','MOBY-DICK','THE WAYSIDE INN','THE BAY STATE',
 'UP THE COAST','THE DAILY NEWS','FENWAY','FORT INDEPENDENCE','A NEW ENGLAND WINTER',
 'POETRY','HISTORY OF JAZZ','PHOTOGRAPHY','MARITIME ART','EMERSON','ROBERT FROST',
 'GARDENS','THE LYCEUM','BELLS AT DUSK','W.H. PRESCOTT','ANTIQUE MAPS','OLD NORTH',
 'DOCK SQUARE','THE JOURNAL','A POCKET GUIDE','COOKERY','THE BOSTONIANS',
 'NOTES FROM MAINE','THE MASSES','NATHANIEL HAWTHORNE','THE COUNTRY OF THE POINTED FIRS',
 'STUDIES IN LIGHT','NATURE','A BOOK OF VERSE','THE HARBOUR','THE MARBLE FAUN',
 'WOODCUTS','IN THE NORTH END','HIKING IN VERMONT','OCEAN LIFE','THE GREEN LINE',
 'A NEW HISTORY','THEATRE','THE SUMMER HOUSE','ON STAGE','THE WATERFRONT',
 'THE BOSTON TEA PARTY','THE COMMON','A READER','OUR CITY'
]
const cloth=['#133648','#d9ca94','#596442','#822d2a','#b58b4e','#2b4854','#e6d6b4',
 '#85382e','#3b4b4e','#4e3b37','#334d3f','#2c3a53','#974235','#3e7076','#5d3831',
 '#b43822','#505967','#253030','#f2e4ce','#ddd1ba','#2f4154','#7e553e','#e4cd9e',
 '#94755c','#2e4b61','#be9c46','#b58764','#83502f','#242636','#a94f2f','#804844',
 '#21243e','#434963','#8b383e','#134471','#d2b79b','#dc5048','#383531','#c4b597',
 '#3b6f56','#373834','#b06d47','#78352a','#24444e','#e4dccb','#f2d180','#75604b']
const pick=(r,a)=>a[floor(r()*a.length)]

// 224 distinct spines. Leave one strip for page edges. Unlike labels on
// a shelf-wide card, these keep their own perspective as the eye moves.
function jackets(c){
 const r=dice(194)
 rect(c,0,0,1024,1024,'#b49875')
 rect(c,0,0,1024,128,'#d9c89e')
 for(let i=0;i<720;i++)rect(c,1024*r(),0,r()*3,128,pick(r,['#3421131d','#eee6d85d']))
 for(let n=0;n<224;n++){
  const x=n%32*32,y=128+floor(n/32)*128
  c.save();c.translate(x,y)
  const price=[1,3,5][floor(n/74)%3]
  const cover=pick(r,cloth)
  const pale=parseInt(cover.slice(1,3),16)+parseInt(cover.slice(3,5),16)>313
  const tint=pale?'#342b25':pick(r,['#ffedbd','#ecddaa','#faf0dc','#eac484'])
  rect(c,0,0,32,128,cover)
  if(r()<.47){
   rect(c,0,5,32,1,tint);rect(c,0,8,32,1,tint)
   rect(c,0,106,32,1,tint)
   rect(c,0,123,32,1,tint)
  }
  if(n%3===0){
   rect(c,2,25,28,41,cover==='#134471'?'#e4833b':'#5a2619')
   rect(c,2,24,28,1,'#e0c585');rect(c,2,66,28,1,'#e0c585')
   ink(c,'VOL.',16,34,8,24,'#f9e4bb','bold')
   ink(c,String(n%7+1),16,52,13,21,'#ffeeb0','bold 16px Georgia')
   ink(c,'BOS',16,87,10,20,tint)
  }else{
   c.save();c.translate(16,56);c.rotate(Math.PI/2)
   ink(c,names[n%names.length],0,0,16,89,tint,n%4?'bold 15px Georgia':'bold 18px Arial')
   c.restore()
  }
  if(n%8===2||n%5===0)rect(c,2,89,28,12,pale?'#281f1c':'#f2dcc2')
  for(let k=0;k<25;k++)rect(c,r()*31,r()*127,1,r()*26,'#1d100b19')
  // Printed price band across the spine.
  rect(c,3,109,26,12,sticker[price],1)
  ink(c,'$'+price,16,115,10,19,'#21180e')
  const g=c.createLinearGradient(0,0,32,0)
  for(const [t,color] of [[0,'#19100faa'],[.06,'#2a1b1280'],[.24,'#ffffff41'],[.47,'#fff6ec04'],[.87,'#0000000b'],[1,'#1d100693']])g.addColorStop(t,color)
  rect(c,0,0,32,128,g)
  c.restore()
 }
}

// One reusable bound volume. The top face and fore-edge show the
// striped, yellowing paper block when viewed from above.
function volume(){
 const P=[],U=[],C=[],I=[]
 function face(pts,light){
  const n=P.length/3
  for(let i=0;i<4;i++){
   P.push(...pts[i])
   U.push(+(i===1||i===2),+(i>=2))
   const l=Array.isArray(light)?light[i]:light
   C.push(l,l,l)
  }
  I.push(n,n+1,n+2,n,n+2,n+3)
 }
 const [L,R,F,B]=[-.5,.5,.5,-.5],a=[L,0,F],b=[R,0,F],c=[R,1,F],d=[L,1,F]
 const q=[L,0,B],w=[R,0,B],e=[R,1,B],s=[L,1,B]
 face([a,b,c,d],[.61,.61,1,1]);face([q,a,d,s],[.52,.65,.87,.83])
 face([b,w,e,c],[.65,.52,.83,.87]);face([d,c,e,s],[1,1,.675,.675]);face([w,q,s,e],.82)
 face([q,w,b,a],.57)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setIndex(I);geo.computeVertexNormals()
 return geo
}

export function bindery(){
 const r=dice(1825)
 const transforms=[],paper=[]
 function row(f,left,right,y,z,price,shade=1,tall=false){
  const u=f.p(1,0,0),v=f.p(0,0,0),c=u[0]-v[0],s=u[2]-v[2]
  const offset=price===5?148:price===3?74:0
  let a=left+.006
  const end=right-.006
  const tilt=r()>.72?-.022:r()>.83?.018:0
  const gap=tilt?(.027+r()*.019):0
  a+=tilt<0?gap:0
  let i=0
  while(end-a>.021){
   const free=end-a
   const thick=min(free,.019+r()*.033+(tall?.005:0))
   const h=.164+r()*.103+(tall?.019:0)
   const l=h*(.633+.111*r())
   const slope=(i===0&&tilt<0)?tilt:tilt>0&&free<.081?tilt:r()*.005-.0025
   if(tilt>0&&free<thick+gap)break
   const k=f.p(a+thick*.5,y,z-l*.5-.007-r()*.026)
   transforms.push(c*thick,0,s*thick,0, c*slope,h,s*slope,0, -s*l,0,c*l,0, ...k,1)
   const index=offset+floor(74*r())
   paper.push((index%32*32+1)/1024,1-(floor(index/32)+2)*.125+.001,shade*(.795+r()*.229))
   a+=thick+.0007
   i++
  }
 }
 function finish(group){
  const g=volume(),count=paper.length/3
  g.setAttribute('jacket',new T.InstancedBufferAttribute(new Float32Array(paper),3))
  const mat=new T.MeshLambertMaterial({map:sheet(1024,1024,jackets),vertexColors:true})
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 jacket;\n'+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec2 binding=uv;
    if(abs(normal.x)>.5)binding=vec2(.14,uv.y);
    vMapUv=jacket.xy+binding*vec2(.02929,.1228);
    if(abs(normal.y)>.5||normal.z<-.5)vMapUv=vec2(jacket.x*.884+uv.x*.108,.89+uv.y*.097);
   `).replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz*=jacket.z;')
  }
  const mesh=new T.InstancedMesh(g,lamplight(mat,'ink'),count)
  mesh.name='West Street · individually bound volumes'
  mesh.instanceMatrix.array.set(transforms)
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  group.add(mesh)
  return count
 }
 return {row,finish}
}
