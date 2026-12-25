// Cambridge GIS pavement and fixtures, plus street ranges from Cambridge
// and MassGIS. Each ground tile stores centimetre offsets and material IDs.
import * as T from 'three'
import {connectShops} from './streets/thresholds.js'
import {redrawMain} from './surface/main.js'
import {roofOpenings} from './storrowTunnel.js'
import {texture} from './landscape.js'
import {weather} from './streetscape.js'
import {staticTexture,staticGeometry,drapedGeometry} from './staticBuffers.js'
import {random} from './roads.js'
export async function binary(file,read){
 const buf=await read(file)
 return new Uint8Array(buf)[0]===31?new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():buf
}
export function layers(read){
 const decode=buf=>JSON.parse(new TextDecoder().decode(buf))
 return Promise.all([binary('details.bin',read).then(decode),binary('asphalt.bin',read),binary('relief.bin',read),binary('facades.bin',read).then(decode)])
}
export function civic(scene,g,detail,buf){
 g.parking=detail.parking;g.ranges=detail.ranges
 g.addressRanges={Cambridge:detail.ranges,...detail.addressRanges}
 // Avoid very large per-tile allocations. One material covers the entire city.
 const rand=random(292232)
 const map=texture(256,256,(ctx,w,h)=>{
  const image=ctx.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const b=i*4
   image.data[b]=image.data[b+1]=image.data[b+2]=207+48*(rand()+rand()-1)
   image.data[b+3]=255
  }
  ctx.putImageData(image,0,0)
  for(let j=0;j<11;j++){
   let x=rand()*235,y=rand()*224
   ctx.beginPath();ctx.moveTo(x,y)
   for(let i=0;i<9;i++)ctx.lineTo(x+=rand()*8-2,y+=rand()*8-3)
   ctx.strokeStyle='#39343566';ctx.lineWidth=.62;ctx.stroke()
  }
 })
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:staticTexture(map),side:T.DoubleSide})
 mat.userData.pavement=true;mat.userData.ground='city'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float surface; varying float zone;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nzone=surface>7.5?surface-6.:surface;')
  shader.fragmentShader='varying float zone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 world=vMapUv*4.;
    vec3 paper=texture2D(map,vMapUv).rgb;
    float z=floor(zone+0.5);
    if(z==3.0 || z==2.0){
      bool brick=z==3.0;
      vec2 tiles=world*(brick?vec2(4.7,9.4):vec2(.67));
      if(brick) tiles.x+=.5*mod(floor(tiles.y),2.);
      vec2 edge=min(fract(tiles),1.-fract(tiles));
      vec2 line=smoothstep(vec2(0.),(brick?vec2(.035,.06):vec2(.007))+fwidth(tiles)*.38,edge);
      float contrast=1.-smoothstep(.06,.32,max(fwidth(tiles).x,fwidth(tiles).y));
      float grain=fract(sin(dot(floor(tiles),vec2(17.35,52.73)))*2381.66);
      paper*=1.+contrast*(grain*.25-.13-.32*(1.-min(line.x,line.y)));
    }
    if(z>=6.0) paper=mix(vec3(.91),paper,.26);
    diffuseColor.rgb*=paper;
  `)
  weather(shader,'zone==1. || zone>=6. ? 1.4 : .58')
 }
 // Materials 8 and 9 fill the gap behind surveyed concrete and brick.
 const heights=[0,.001,.045,.044,-.018,.05,.014,.014,.033,.032]
 const colors=[0xffffff,0x747985,0xe1d6c7,0xc6795e,0x84858c,0x6a5943,0xfff7dd,0xffc146,0xe1d6c7,0xc6795e].map(hex=>new T.Color(hex))
 const dv=new DataView(buf);let off=4
 const count=dv.getUint32(0,true)
 const tiles=[]
 for(let i=0;i<count;i++){
  const x=dv.getInt16(off,true),z=dv.getInt16(off+2,true),N=dv.getUint32(off+4,true)*3;off+=8
  const v=new Int16Array(buf,off,3*N);off+=6*N
  tiles.push({x,z,N,v})
 }
 if(g.desktop)connectShops(tiles)
 function build(tile){
  const {x,z,N,v}=tile
  // Clip the local pavement as well as the terrain under Central Station.
  // Only tiles close enough to touch an opening need a clipping pass.
  const pits=g.portals?.filter(p=>x+328>=p.l&&x-328<=p.r&&z+328>=p.t&&z-328<=p.b)
  const cut=pits?.length?roofOpenings(pits):null
  const geo=drapedGeometry(split=>{
   for(let i=0;i<3*N;i+=9){
    const k=v[i+2]
    const X=v[i]/100+x,Z=v[i+1]/100+z,U=v[i+3]/100+x,V=v[i+4]/100+z,P=v[i+6]/100+x,Q=v[i+7]/100+z
    if(g.bridges){
     const a=(X+U+P)/3,b=(Z+V+Q)/3
     const paint=k===6||k===7
     if(g.north?.clip(a,b)||paint&&g.desktop&&redrawMain(a,b))continue
     if(g.north&&paint&&b<-1451&&b>-1650&&a>228&&a<444){
      const d=g.north.dam.dist(a,b)
      if(d>-276&&d<-66&&Math.abs(g.north.dam.side(a,b))<22)continue
     }
     if(b<63&&b>-920&&a> -3000&&a<200&&g.water.contains(a,b)&&g.bridges.some(h=>h.contains(a,b,5.9)))continue
    }
    if(cut&&pits.some(p=>Math.max(X,U,P)>=p.l&&Math.min(X,U,P)<=p.r&&Math.max(Z,V,Q)>=p.t&&Math.min(Z,V,Q)<=p.b)){
     const arr=[X,0,Z,U,0,V,P,0,Q]
     const idx=cut({arr,idx:(U-X)*(Q-Z)>(V-Z)*(P-X)?[0,2,1]:[0,1,2]})
     for(let j=0;j<idx.length;j+=3){
      const a=3*idx[j],b=3*idx[j+1],c=3*idx[j+2]
      split(arr[a],arr[a+2],arr[b],arr[b+2],arr[c],arr[c+2],k)
     }
    }else if((U-X)*(Q-Z)>(V-Z)*(P-X))split(X,Z,P,Q,U,V,k)
    else split(X,Z,U,V,P,Q,k)
   }
  },g.height,{x,z,lift:heights,tile:4,colors})
  geo.computeVertexNormals()
  staticGeometry(geo)
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.position.set(x,0,z);scene.add(mesh);tile.mesh=mesh
 }
 return (x,z)=>{
  for(const t of tiles){
   t.dist=(x-t.x)**2+(z-t.z)**2
   if(t.mesh&&t.dist>790**2){scene.remove(t.mesh);t.mesh.geometry.dispose();t.mesh=null}
  }
  for(const t of tiles)if(!t.mesh&&t.dist<500**2)build(t)
 }
}
