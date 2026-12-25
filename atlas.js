// Map layers use local east and south metres, just like the road graph.
// The full atlas is a small overview. Only the visible neighborhood needs
// individual buildings and street casings at driving resolution.
import {releaseCanvas} from './staticBuffers.js'
const cell=500
function index(features) {
 const bins=new Map()
 for(const feature of features){
  if(feature.retired)continue
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
  for(const [x,z] of feature.p||feature){
   l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z)
  }
  for(let i=Math.floor(l/cell);i<=Math.floor(r/cell);i++)
   for(let j=Math.floor(t/cell);j<=Math.floor(b/cell);j++){
    const id=i*10000+j
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push(feature)
   }
 }
 return (l,t,r,b)=>{
  const seen=new Set()
  for(let i=Math.floor(l/cell);i<=Math.floor(r/cell);i++)
   for(let j=Math.floor(t/cell);j<=Math.floor(b/cell);j++){
    const bin=bins.get(i*10000+j)
    if(bin)for(const item of bin)seen.add(item)
   }
  return seen
 }
}

function paint(ctx,parks,beaches,water,roads,buildings){
 function trace(p){
  ctx.beginPath()
  for(const [x,z] of p)ctx.lineTo(x,z)
 }
 function area(shapes,color){
  ctx.fillStyle=color
  for(const f of shapes){trace(f.p||f);ctx.fill()}
 }
 area(parks,'#335f51')
 area(beaches,'#ab9365')
 if(buildings)area(buildings,'#374b5c')
 area(water,'#22618a')
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const outline of (buildings?[true,false]:[false])){
  for(const {p,w,t} of roads){
   const major=w>9 || t==='primary'||t==='trunk'||t==='motorway'
   if(!buildings && t==='service')continue
   ctx.strokeStyle=outline?'#152634':t==='service'?'#566777':major?'#c9d8df':buildings?'#96a8b7':'#698095'
   ctx.lineWidth=buildings?(outline?w*1.28+2:w+1):major?15:7
   trace(p);ctx.stroke()
  }
 }
}

function image(l,t,w,h,res){
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(w*res);canvas.height=Math.ceil(h*res)
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.fillStyle='#213444';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.scale(canvas.width/w,canvas.height/h);ctx.translate(-l,-t)
 return {canvas,ctx,l,t,w,h}
}
function blit(ctx,{canvas,l,t,w,h}){ctx.drawImage(canvas,l,t,w,h)}

export function atlasLayers(data){
 const [x0,z0,x1,z1]=data.bounds
 const left=x0-180,top=z0-180,W=x1-x0+360,H=z1-z0+360
 const roads=index(data.roads),buildings=index(data.buildings)
 const water=index(data.water),parks=index(data.parks),beaches=index(data.beaches)
 let overview,detail,radar
 function dimEdges({ctx,l,t,w,h}){
  if(!data.coverage?.length)return
  ctx.beginPath();ctx.rect(l,t,w,h)
  ctx.moveTo(...data.coverage[0])
  for(const [x,z] of data.coverage)ctx.lineTo(x,z)
  ctx.closePath();ctx.fillStyle='#0719278a';ctx.fill('evenodd')
 }
 function local(x,z,w,h,res){
  const img=image(x-w/2,z-h/2,w,h,res)
  const box=[img.l-16,img.t-16,img.l+w+16,img.t+h+16]
  img.visible=roads(...box)
  paint(img.ctx,parks(...box),beaches(...box),water(...box),img.visible,buildings(...box))
  dimEdges(img)
  return img
 }
 function atlas(ctx,x,z,w,h){
  if(w>4200){
   if(detail){releaseCanvas(detail.canvas);detail=null}
   if(!overview){
    overview=image(left,top,W,H,Math.min(2560/W,2000/H))
    paint(overview.ctx,data.parks,data.beaches,data.water,data.roads)
    dimEdges(overview)
   }
   blit(ctx,overview)
   return null
  }
  if(!detail || w!==detail.span || x-w/2<detail.l || z-h/2<detail.t ||
       x+w/2>detail.l+detail.w || z+h/2>detail.t+detail.h){
   if(overview){releaseCanvas(overview.canvas);overview=null}
   releaseCanvas(detail?.canvas)
   detail=local(x,z,w*1.3,h*1.3,Math.min(2,1740/w,1360/h))
   detail.span=w
  }
  blit(ctx,detail)
  return detail.visible
 }
 function mini(ctx,x,z){
  // This crop covers the 432 px rotating radar plus 100 m on every side.
  if(!radar || Math.abs(x-radar.l-350)>100 || Math.abs(z-radar.t-350)>100){
   releaseCanvas(radar?.canvas)
   radar=local(x,z,700,700,1.24)
  }
  blit(ctx,radar)
 }
 return {W,H,left,top,mini,atlas,release:()=>{
  releaseCanvas(detail?.canvas);releaseCanvas(overview?.canvas)
  detail=overview=null
 }}
}

// Labels are measured in CSS pixels. Hide collisions instead of squeezing
// lettering as the viewport gets smaller.
const districts=[
 ['CAMBRIDGE',-3290,-2110],['SOMERVILLE',-2185,-3960],
 ['BOSTON',1030,-400],['SOUTH BOSTON',2980,2000]
]
const quarters=[
 ['HARVARD SQ',-3750,-2440],['ASSEMBLY ROW',-445,-4620],['DAVIS SQ',-3960,-4990],
 ['FRESH POND',-6120,-3560],['ALEWIFE',-5510,-4910],['UNION SQ',-1760,-3040],
 ['CHARLESTOWN',1005,-2350],['SEAPORT',2960,330],['CASTLE ISLAND',4870,1380],
 ['SOUTH END',-25,1570],['BACK BAY',-772,514],['FENWAY',-2010,1240],
 ['INMAN SQ',-2120,-2430],['BEACON HILL',740,-540],['NORTH END',1670,-1280],
 ['KENDALL SQ',-836,-1190],['CENTRAL SQ',-2390,-1455],['PORTER SQ',-3560,-4040],
 ['WEST CAMBRIDGE',-5180,-2600],['MIT',-1440,-452],['DOWNTOWN',1431,255],
 ['CAMBRIDGEPORT',-3120,-722],['EAST SOMERVILLE',-665,-3400],
 ['POWDER HOUSE',-3500,-5660],['CARSON BEACH',2260,3330],
 ['SOUTHIE',3000,1810],['PLEASURE BAY',3950,2130],['NORTH CAMBRIDGE',-4600,-4480],
 ['CHARLES RIVER',-805,-190],['BOSTON COMMON',820,-20]
]
export function mapLabels(ctx,local,scale,zoom,x,z,w,h,points){
 const occupied=[]
 function reserve(cx,cz,rx,rz,required=false){
  const box={l:cx-rx,r:cx+rx,t:cz-rz,b:cz+rz}
  if(!required){
   if(box.l<x-w/2||box.r>x+w/2||box.t<z-h/2||box.b>z+h/2)return false
   if(occupied.some(b=>box.r>b.l&&box.l<b.r&&box.b>b.t&&box.t<b.b))return false
  }
  occupied.push(box)
  return true
 }
 for(const p of points.slice(0,2))reserve(p.x,p.z,p.r/scale,p.r/scale,true)
 reserve(x+w/2,z+h/2,62/scale,141/scale,true)
 reserve(x-w/2,z+h/2,102/scale,50/scale,true)
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 function label(name,cx,cz,angle,size,color){
  const tx=ctx.measureText(name).width/2+4/scale,ty=size*.72/scale
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
  if(!reserve(cx,cz,tx*c+ty*s,ty*c+tx*s))return false
  ctx.save();ctx.translate(cx,cz);ctx.rotate(angle)
  ctx.lineWidth=3/scale;ctx.strokeStyle='#112337'
  ctx.strokeText(name,0,0);ctx.fillStyle=color;ctx.fillText(name,0,0)
  ctx.restore()
  return true
 }
 if(zoom<1.8){
  ctx.font='700 '+14/scale+'px Barlow'
  for(const [name,a,b] of districts){
   const short=name==='SOUTH BOSTON'&&w*scale<540
   for(const shift of [0,-17,17,-28,28]){
    if(label(short?'SOUTHIE':name,a-(short?28/scale:0),b+shift/scale,0,14,'#fff'))break
   }
  }
 }
 const visible=[]
 for(const p of points.slice(2)){
  if(reserve(p.x,p.z,p.r/scale,p.r/scale))visible.push(p)
 }
 // Name park viewpoints before streets. Try both sides of the dot and
 // reserve each successful label so local roads can still fit around it.
 if(scale>.36){
  ctx.font='700 '+12/scale+'px Barlow'
  for(const p of [points[0],...visible]){
   if(!p?.label)continue
   const dx=(ctx.measureText(p.label).width/2+(p.r+6)/scale)
   const dy=(p.r+12)/scale
   for(const [a,b] of [[dx,0],[-dx,0],[0,dy],[0,-dy],[dx,-dy],[-dx,dy]]){
    if(label(p.label,p.x+a,p.z+b,0,12,'#bcffdc'))break
   }
  }
 }
 if(zoom>1.3||w*scale>600){
  ctx.font='700 '+12/scale+'px Barlow'
  for(const [name,a,b] of quarters){
   if(zoom<1.8 && name==='SOUTHIE')continue
   label(name,a,b,0,12,'#ebf5ff')
  }
 }
 if(local){
  ctx.font='500 '+12/scale+'px Barlow'
  const seen=new Set()
  for(const {n,p} of local){
   if(!n||seen.has(n))continue
   for(let i=1;i<p.length;i++){
    const [ax,az]=p[i-1],[bx,bz]=p[i]
    const cx=(ax+bx)/2,cz=(az+bz)/2
    if(Math.abs(cx-x)>w/2||Math.abs(cz-z)>h/2)continue
    if(Math.hypot(bx-ax,bz-az)*scale<Math.max(42,n.length*5))continue
    const angle=Math.atan2(bz-az,bx-ax)+(bx<ax?Math.PI:0)
    if(label(n,cx,cz,angle,12,'#f7fbff')){seen.add(n);break}
   }
  }
 }
 ctx.restore()
 return visible
}
