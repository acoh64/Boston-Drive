import {nightMix} from './nightState.js'
import {film} from './glazing/film.js'
import {staticTexture,staticGeometry,releaseCanvas} from './staticBuffers.js'
import {paintFor,paintShop} from './shopArt.js'
import {displayShader,roomData} from './shops/generic/glass.js'
import {displayType} from './shops/generic/display.js'
import {marks,applyMark} from './shops/generic/paper.js'
import {fittings} from './shops/generic/trim.js'

// Street-wall heights from the Cambridge 3D survey. A few blocks in the
// older extrusions had inherited the tallest roof on the parcel.
const cornice={1774:19,1778:9.8,16761:4.8,1777:4.1,16685:4.3,1254:21.2,1776:5.8,1819:18.1,1256:21.6,
 16715:4.3,1549:5.9,1563:7.7,1255:16.1,1557:5.3,1253:15.8,1556:21.6,
 5541:7,1555:12,1554:9.4,2029:8.5,1361:14,2027:10.3,2023:10.3,2030:17.3,2031:17.4,
 2028:14.8,857:11.7,3316:5.3,856:5.4,1459:17.7}

// Keep window color, opening pattern and light cast on the walk in sync
// as the close-up shop pages stream in and out. Categories 1–3 are
// tungsten, neutral and cooler retail. 4 means display lights only.
const colorTemperature=[0,0xffba72,0xffd5a3,0xe0f0ff,0xe7c8a6]
function lightsFor(kind,seed,central){
 if(/restaurant|bar|fast_food|cafe|pub|bakery|nightclub/.test(kind))return 1
 if(!central&&seed%4===1)return 4
 return /pharmacy|convenience|supermarket|bank/.test(kind)||seed%6===2?3:2
}
export function storefronts(T,scene,g,buildings,catalog,mobile){
 const cells=new Map(),live=new Map(),valid=new Set()
 g.shops=[];g.modelStores=new Map()
 const lights=[]
 if(scene)scene.userData.shopLights=lights
 function spill(x,z,w,u,v,light){
  if(!scene)return
  const count=Math.max(1,Math.min(4,Math.ceil(w/8.5)))
  for(let i=0;i<count;i++){
   const along=w*((i+.5)/count-.5)
   lights.push({x:x+along*u-.92*v,z:z+along*v+.92*u,color:colorTemperature[light],power:light===4?.26:1})
  }
 }
 for(const [id,[x,z,n]] of Object.entries(catalog.keys)){
  const b=buildings[id],p=b?.p
  if(!p||p.length!==n||p[0][0]!==x||p[0][1]!==z)continue
  valid.add(+id)
  b.store=true
  if(cornice[id])b.h=cornice[id]
 }
 if(valid.has(1554)){
  buildings[1554].corner=true
  spill(-2271.45,-1173.49,18,-.94647,-.32275,3)
  g.shops.push({name:'Target',width:18,number:'564',street:'Massachusetts Avenue',x:-2271.45,z:-1173.49,normalX:.32275,normalZ:-.94647})
 }
 for(const row of catalog.rows){
  const [name,kind,number,id,ax,az,bx,bz,flag,street]=row
  if(!valid.has(id))continue
  const w=Math.hypot(bx-ax,bz-az),x=(ax+bx)*.5,z=(az+bz)*.5,u=(bx-ax)/w,v=(bz-az)/w
  const b=buildings[id],local=!!b.survey&&flag!==1&&!b.handBuilt
  const central=flag===1||row[10]===true||local,close=flag===-1
  g.shops.push({name,number,street,kind,id,x,z,width:w,normalX:-v,normalZ:u,...(row[11]?{camera:row[11]}:{})})
  let seed=0
  for(const s of name)seed=(Math.imul(seed,31)+s.charCodeAt(0))>>>0
  const light=lightsFor(kind,seed,central||row[10]==='custom')
  spill(x,z,w,u,v,light)
  if(row[10]==='custom')continue
  const cellX=Math.floor(x/68),cellZ=Math.floor(z/68)
  const key=cellX+' '+cellZ+' '+central
  if(!cells.has(key))cells.set(key,{x:68*cellX+34,z:68*cellZ+34,list:[],central})
  const height=local?Math.max(2.7,Math.min(3.78,b.h-.09)):central?([1359,1797,2023].includes(id)?4.38:3.84):Math.min(3.7,b.h-.1,b.e||100)
  const store={light,datum:g.height(x,z),ax,az,u,v,w,kind,name,number,height,seed,central,close,id,paint:paintFor(name,central,seed)}
  if(b.store===true)b.store=[]
  b.store.push(store)
  if(b.model!=null)g.modelStores.set(id,b.store)
  if(row.prior===5014||row.prior===5149){
   const prior=buildings[row.prior]
   if(!Array.isArray(prior.store))prior.store=[]
   prior.store.push(store)
  }
  cells.get(key).list.push(store)
 }
 const blocks=[...cells.values()]
 // Batch up to eight neighboring fronts per texture. Keep a 32 m hysteresis
 // so reversing at a block boundary never rebuilds the same atlas every frame.
 return function update(x,z){
  const radius=mobile?98:139
  const distance=cell=>Math.hypot(Math.max(0,Math.abs(cell.x-x)-34),Math.max(0,Math.abs(cell.z-z)-34))
  // Dispose old shop pages first, even ones that never entered the frustum.
  for(const [cell,meshes] of live){
   if(distance(cell)<radius+32)continue
   for(const mesh of meshes){
    scene.remove(mesh)
    releaseCanvas(mesh.material.map.image)
    mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
   }
   live.delete(cell)
  }
  for(const cell of blocks){
   if(!live.has(cell)&&distance(cell)<radius){
    const meshes=[]
    for(let k=0;k<cell.list.length;k+=8){
     const mesh=batch(T,cell.list.slice(k,k+8),cell.central,mobile)
     meshes.push(mesh);scene.add(mesh)
    }
    live.set(cell,meshes)
   }
  }
 }
}

function batch(T,stores,central,mobile){
 const W=central?(mobile?512:832):(mobile?320:448),H=central?(mobile?288:400):(mobile?160:208)
 const page=document.createElement('canvas'),cols=Math.min(2,stores.length)
 page.width=W*cols;page.height=H*Math.ceil(stores.length/cols)
 const c=page.getContext('2d',{alpha:!mobile}),panes=[]
 const positions=[],uv=[],colors=[],illumination=[],indices=[],cache=new Map()
 const vertex=(p,color,x=1,y=1)=>{
  let rgb=cache.get(color)
  if(!rgb){
   rgb=new T.Color(color)
   if(!mobile)rgb.multiplyScalar(65535)
   cache.set(color,rgb)
  }
  colors.push(rgb.r,rgb.g,rgb.b)
  positions.push(...p);uv.push(x/page.width,1-y/page.height)
 }
 for(const [i,s] of stores.entries()){
  const {w,ax,az,u,v,kind,number,paint,seed,close,height:h,name,id}=s
  const {frame,bg,ink,cloth}=paint
  const x0=i%cols*W+5,y0=Math.floor(i/cols)*H+5,X=(W-10)/w,Y=(H-10)/5
  const sill=h*.094,lintel=h*.74,cap=h-.06,transom=h*.613
  const door=Math.min(w*.37,w>9?2.02:1.11)
  const offset=seed%3===0?.29:seed%3===1?.625:.5
  const entry=name==='CVS Pharmacy'?.32*w:name==="Christina's Homemade Ice Cream"?.5*w:name==='The Sevens'?.515*w:w<4?w*.5:w*offset
  const left=entry-door*.5,right=entry+door*.5
  const display=mobile?null:displayType(s,left,right,lintel)
  if(display)display.mark=marks(display)
  c.save();c.translate(x0,y0);c.scale(X,Y);c.beginPath();c.rect(0,0,w,5);c.clip()
  paintShop(c,w,kind,number,paint,seed,central,display);c.restore()
  const pt=(x,y,d)=>[ax+x*u-d*v,s.datum+y,az+x*v+d*u]
  const quad=(a,b,d,e,col,rect)=>{
   const k=positions.length/3
   // Only textured planes and tiny downlights are self-lit. Store one
   // byte for the lighting class and height across each of these quads.
   const light=rect?(rect[1]>=1&&rect[1]<4?s.light:5):col==='#fff1c0'?6:0
   illumination.push(light*2,light*2,light*2+1,light*2+1)
   if(rect){
    const [l,t,r,f]=rect,L=x0+l*X,R=x0+r*X,B=y0+f*Y,A=y0+t*Y
    vertex(a,col,L,B);vertex(b,col,R,B);vertex(d,col,R,A);vertex(e,col,L,A)
   }else{vertex(a,col);vertex(b,col);vertex(d,col);vertex(e,col)}
   indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const plane=(l,r,y,top,d,color,tex)=>quad(pt(l,y,d),pt(r,y,d),pt(r,top,d),pt(l,top,d),color,tex)
  // Open-backed sections fit against the surveyed wall.
  function box(l,r,y,top,b,d,color){
   const A=pt(l,y,d),B=pt(r,y,d),C=pt(r,top,d),D=pt(l,top,d)
   const E=pt(l,y,b),F=pt(r,y,b),G=pt(r,top,b),H=pt(l,top,b)
   quad(A,B,C,D,color);quad(E,A,D,H,color);quad(B,F,G,C,color)
   quad(D,C,G,H,color);quad(E,F,B,A,color)
  }
  const white='#ffffff',metal='#ccc3ac',dark='#171e20'
  const base=id===1359?'#763c2e':name==='Cheapo Records'?'#888782':frame
  function window(l,r,y,t,entrance=false){
   panes.push([positions.length/3,w,lintel,display.code+(entrance?16384:0)])
   plane(l,r,y,t,entrance?.104:.257,white,[l,Math.max(1,4-t*3/lintel),r,4-y*3/lintel])
  }
  if(mobile){
   box(0,w,-.39,h,.005,.19,frame)
   plane(.04,w-.04,sill,lintel,.202,white,[.035,1.025,w-.035,3.968])
  }else{
   box(0,w,-.39,h,.005,.063,frame)
   window(.04,left,sill,lintel)
   window(right,w-.04,sill,lintel)
   window(left,right,transom,lintel)
   applyMark(display,(x,y,b,t,offset=0)=>{
    panes.push([positions.length/3,0,0,1])
    plane(x-b/2,x+b/2,y-t/2,y+t/2,.264,white,[1.172+offset,4.072,2.21+offset,4.915])
   })
  }
  for(const [l,r] of [[.06,left],[right,w-.06]]){
   box(l,r,.06,sill,.184,.322,base)
   box(l,r,sill-.042,sill+.034,.2,.37,central?metal:frame)
   const bays=Math.max(1,Math.round((r-l)/1.42))
   for(let j=1;j<bays;j++){
    const a=l+j*(r-l)/bays
    box(a-.031,a+.031,sill,lintel,.197,.32,frame)
    if(central)plane(a-.028,a-.017,sill,lintel,.323,'#81868a')
   }
   if(central&&id===1359)for(let j=0;j<4;j++)plane(l,r,.09+j*.073,.1+j*.073,.324,'#a8715d')
  }
  box(.04,w-.04,transom-.043,transom+.043,.19,.331,frame)
  for(const a of [.09,w-.09,left,right]){
   box(a-.072,a+.072,.045,lintel,.17,.36,frame)
   plane(a-.068,a-.047,.08,lintel,.365,central?'#8d8f85':'#626b6b')
   if(central){
    box(a-.09,a+.09,lintel-.115,lintel,.21,.39,frame)
    box(a-.095,a+.095,.04,.31,.2,.385,frame)
   }
  }
  const doors=door>1.65?2:1
  if(mobile){
   box(left+.065,right-.065,.05,transom-.04,.19,.215,dark)
   for(let j=0;j<doors;j++){
    const l=left+.074+(door-.148)*j/doors,r=l+(door-.148)/doors
    plane(l+.035,r-.035,.205,transom-.13,.22,'#bac6c7',[w*.23,1.55,w*.23+.9,3.96])
    box(l-.022,l+.028,.05,transom-.039,.222,.274,frame)
    box(l,r,.06,.212,.22,.273,frame)
    const a=j===1?l+.127:r-.127
    box(a-.019,a+.019,.91,1.48,.262,.352,metal)
    plane(l+.095,r-.08,1.21,1.262,.225,'#adada2')
   }
  }else fittings(display,{pt,quad,plane,box,window},doors,sill,transom)
  box(left,right,.04,.118,mobile?.22:.061,.483,'#9c9385')
  if(number)plane(entry-.345,entry+.345,transom+.05,Math.min(lintel-.02,transom+.36),.283,white,[.035,4.04,1.112,4.96])
  box(.012,w-.012,lintel,cap,.16,.375,bg)
  plane(.025,w-.025,lintel+.012,cap-.014,.381,white,[.02,.024,w-.02,.977])
  box(0,w,cap,h+.014,.14,.45,frame)
  box(.014,w-.014,lintel-.064,lintel,.22,.412,frame)
  if(central){
   box(.025,w-.025,cap-.03,cap,.37,.46,id===1359?'#507269':'#b4a083')
   for(let a=.59;a<w-.2;a+=1.57)box(a-.087,a+.087,lintel-.078,lintel-.061,.324,.394,'#fff1c0')
  }
  if(!close&&(cloth||name==='Blick Art Materials')){
   const d=central?1.16:.87,y=lintel-.36
   const stripes=name==='Cheapo Records'?['#df9229','#b54024','#f9c443','#fdcb55']:
    name==='Blick Art Materials'?['#478685','#8186a5','#888d58','#9b7552','#668e92']:[cloth]
   const count=stripes.length===1?1:Math.ceil((w-.18)/.255)
   for(let j=0;j<count;j++){
    const l=.09+j*(w-.18)/count,r=.09+(j+1)*(w-.18)/count,col=stripes[j%stripes.length]
    quad(pt(l,y,d),pt(r,y,d),pt(r,lintel,.4),pt(l,lintel,.4),col)
    plane(l,r,y-.158,y,d,col);plane(l,r,y-.164,y-.14,d+.007,ink)
    if(central&&count===1)for(let x=l+.64;x<r;x+=.72)
     quad(pt(x,y,d+.003),pt(x+.018,y,d+.003),pt(x+.018,lintel,.4),pt(x,lintel,.4),frame)
   }
   for(const l of [.086,w-.086])quad(pt(l,y,d),pt(l,lintel,.38),pt(l,y,.38),pt(l,y-.14,d),frame)
  }
  if(!close&&w>3.45&&(central?/^(Cheapo Records|Pill Hardware|The Phoenix Landing|Little Donkey|Teddy Shoes|Chipotle|ZuZu|Seven Stars|Life Alive|The Middle East|The Dance Complex|The Sevens|Beacon Hill Books & Cafe|The Paramount)$/.test(name):seed%7===0)){
   const x=w-.29,y=cap-.98
   box(x-.029,x+.029,cap,cap+.074,.29,1.39,dark)
   box(x-.065,x+.065,y,cap-.085,.45,1.32,bg)
   for(const j of [-1,1]){
    const a=x+j*.07,l=j>0?1.313:.451,r=j>0?.451:1.313
    quad(pt(a,y,l),pt(a,y,r),pt(a,cap-.085,r),pt(a,cap-.085,l),white,[w-.99,4.04,w-.04,4.97])
   }
  }
  if(name==='The Sevens'){
   for(const u of [.24,.76]){
    const x=w*u
    plane(x-.904,x+.904,1.03,1.931,.383,white,[.02,.024,w-.02,.977])
   }
  }
  if(central&&name==='Boomerangs'){
   const x=w-.61,cream='#eeecdc'
   for(const y of [3.69,6.389])box(x-.049,x+.049,y,y+.081,.15,1.43,dark)
   box(x-.094,x+.094,2.89,8.74,.77,1.576,cream)
   const span=(w-2.5)/13
   for(const j of [-1,1]){
    const a=x+j*.102,l=j>0?1.565:.783,r=j>0?.783:1.565
    for(let k=0;k<13;k++){
     const y=8.224-k*.377-(k>6?.117:0)
     const b=1.25+k*span
     quad(pt(a,y,l),pt(a,y,r),pt(a,y+.382,r),pt(a,y+.382,l),white,[b,4.032,b+span,4.97])
    }
   }
   for(const [i,col] of ['#bb2525','#dc6932','#e0c443','#268063','#29618d','#7a3360'].entries())
    box(x-.105,x+.105,2.924+.098*i,3.022+.098*i,.759,1.589,col)
  }
  if(central&&kind==='florist'){
   for(let x=.44;x<w-.23;x+=.4){
    if(x>left-.38&&x<right+.38)continue
    const y=.49+.13*Math.sin(31*x)
    box(x-.142,x+.142,.09,y,.42,.78,'#202f2c')
    for(let i=0;i<6;i++){
     const a=x+.13*Math.cos(i*5+x),b=y+.25+.12*Math.sin(i*4+x),d=.54+i*.046
     box(a-.022,a+.022,y,b,d,d+.026,'#446339')
     box(a-.053,a+.054,b,b+.087,d,d+.088,['#f9c456','#de7383','#ece4c8','#b5586d'][i%4])
    }
   }
  }
 }
 c.fillStyle='white';c.fillRect(0,0,4,4)
 const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=mobile?2:6
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('color',mobile?new T.Float32BufferAttribute(colors,3):new T.Uint16BufferAttribute(colors,3,true))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(!mobile)roomData(T,geom,panes)
 geom.setAttribute('shopLight',new T.Uint8BufferAttribute(illumination,1))
 geom.setIndex(indices);geom.computeVertexNormals()
 const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 material.customProgramCacheKey=()=>mobile?'Boston shop lighting v1':'Boston room displays v2'
 const rows=Math.ceil(stores.length/cols)
 material.onBeforeCompile=s=>{
  s.uniforms.uWindowNight=nightMix
  const flat=mobile?'':'&&sbRoom.x<.5'
  const vary='varying vec2 displayLight;\n'
  s.vertexShader=vary+'attribute float shopLight;\n'+s.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\n displayLight=vec2(floor(shopLight*.5),mod(shopLight,2.));')
  s.fragmentShader=film(s)+vary+'uniform float uWindowNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(uWindowNight>0.&&displayLight.x>.5${flat}){
    float kind=floor(displayLight.x+.5), y=displayLight.y;
    vec3 ink=diffuseColor.rgb;
    vec3 glow;
    if(kind>5.5)glow=ink*1.7;
    else if(kind>4.5){
     // Painted and illuminated blades, fascias and number panels retain
     // their own colors, with a little more light on raised lettering.
     float peak=max(ink.r,max(ink.g,ink.b));
     glow=ink*(.41+.49*smoothstep(.03,.63,peak))*(.81+.72*y*(1.-y));
    }else{
     // Warm pendants in restaurants, cooler overhead tubes in pharmacies.
     // Preserve book spines, display shelves and shadows painted behind
     // the glass. The reflected street gets cooler as the view grazes it.
     vec3 hue=kind==1.?vec3(1.43,.838,.42):kind==3.?vec3(.86,.98,1.13):vec3(1.21,.97,.71);
     float fres=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
     float heightGain=.49+.64*smoothstep(.03,.78,y);
     float hot=smoothstep(.115,.49,ink.r)*smoothstep(.31,.75,y);
     float activeLight=kind==4.?.24:1.;
     glow=ink*hue*(1.74+hot*2.4)*heightGain*activeLight;
     glow+=vec3(.007,.016,.032)*fres*fres;
    }
    totalEmissiveRadiance+=glow*uWindowNight;
   }
   if(displayLight.x>.5&&displayLight.x<4.5${flat}){
    vec3 bn=normalize(vNormal)*mat3(viewMatrix),toEye=vViewPosition*mat3(viewMatrix);
    vec3 bi=-normalize(toEye);
    vec3 reflected=bwReflect(cameraPosition-toEye,bn,reflect(bi,bn),vec3(0.));
    float fres=1.-abs(dot(bn,bi));
    totalEmissiveRadiance+=reflected*(.172+.427*fres*fres)*(1.-.51*uWindowNight)*vec3(.82,.911,1.);
   }
  `)
  if(!mobile)displayShader(s,cols,rows,W,H)
 }
 staticTexture(map);staticGeometry(geom)
 const mesh=new T.Mesh(geom,material)
 mesh.name='Street shops';mesh.receiveShadow=true
 return mesh
}
