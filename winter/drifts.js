import * as T from 'three'
import {air} from '../atmosphere.js'
import {staticGeometry} from '../staticBuffers.js'

// In rim coordinates s goes along the block and v is positive toward
// the sidewalk. Each cross section stores the two toes, crest and depth.
// The vehicle samples the same profile as the visible windrow.
const {min,max,abs,floor,ceil}=Math
const sat=x=>max(0,min(x,1))
const smooth=x=>sat(x)**2*(3-2*sat(x))
function hash(i){
 i=Math.imul(i^(i>>>16),0x7feb352d)
 i=Math.imul(i^(i>>>15),0x846ca68b)
 return ((i^(i>>>16))>>>0)/4294967296
}
function patch(t,key){
 const i=floor(t),u=smooth(t-i)
 return (1-u)*hash(i+key)+u*hash(i+1+key)
}

export function bankAt(q,s,v){
 const sheet=q.bank
 if(!sheet||v<-.94||v>.95)return 0
 const t=(sheet.length/4-1)*sat(s/q.L)
 const k=min(floor(t)*4,sheet.length-8),f=t-k*.25
 const h=sheet[k+3]+(sheet[k+7]-sheet[k+3])*f
 if(h<=.012)return 0
 const center=sheet[k+1]+(sheet[k+5]-sheet[k+1])*f
 const edge=k+(v<center?0:2)
 const toe=sheet[edge]+(sheet[edge+4]-sheet[edge])*f
 const distance=abs(v-center)/max(.012,abs(toe-center))
 return sat((1.-smooth((distance-.081)*1.03))*h/.458)
}

function profile(q,lowered,g){
 if(q.arc||q.L<1.78||q.type!==16&&q.w<.7)return
 const {x,z,dx,dz,L}=q
 const n=ceil(L/.364)
 const strip=q.bank=new Float32Array((n+1)*4)
 const key=Math.imul(Math.round(x*31),1798711)^Math.imul(Math.round(z*31),683243)
 const length=4.8+4*hash(key)
 const width=q.type===16?.655:min(.655,q.w*.377)
 const amount=.76+.35*hash(key+288)
 const suppressed=[]
 // Leave access to the pumps and the plowed paths into the buildings.
 // Normal corner cuts and the aprons over street crossings come from
 // the same local survey that actually lowers the curb.
 for(const b of g.forecourts?.stations||[]){
  const u=(b.x-x)*dx+(b.z-z)*dz,v=(b.z-z)*dx-(b.x-x)*dz
  if(u< -12||u>L+12||v< -1||v>21)continue
  suppressed.push(u)
 }
 const seed=(key>>>0)%2481
 for(let j=0;j<=n;j++){
  const s=j*L/n,k=4*j
  const idle=patch(seed+s/length,key+743)
  const waves=patch(s/1.36,key+39)
  const churn=patch(s/.324,key+1344)
  const bulk=.42*idle+.35*waves+.23*churn
  let open=smooth(min(s,L-s)/min(1.37,L*.33))*smooth((lowered(q,s)-.211)*1.269)
  for(const u of suppressed)open*=smooth((abs(s-u)-8)*.42)
  // A few shovelled gaps, with a rough ridge pushed up on either side.
  const cut=patch(s/3.66+6.7,key+249)
  open*=smooth((cut-.087)*5.43)
  const ridge=1.+.183*(1.-sat(abs(cut-.326)*12.))
  strip[k]=-(.189+(.18+.394*bulk+.134*churn)*(.46+.54*open))
  strip[k+1]=-.108+.261*waves-.092*churn
  strip[k+2]=min(.761,.162+width*(.238+.618*bulk+.281*waves))
  strip[k+3]=min(.556,open*ridge*amount*(.084+.444*bulk+.087*churn))
 }
 return strip
}

export function buildDrifts(raw,g,lowered){
 const lines=[]
 let count=0
 for(const q of raw.edges){
  const strip=profile(q,lowered,g)
  if(strip){lines.push(q);count+=strip.length/4}
 }
 if(!count)return
 const across=8
 const position=new Float32Array(count*across*3),color=new Uint8Array(position.length)
 const size=(count-lines.length)*(across-1)*6
 const index=count*across>65535?new Uint32Array(size):new Uint16Array(size)
 let at=0,into=0
 for(const q of lines){
  const {x,z,dx,dz,L,bank}=q
  const n=bank.length/4-1,seed=Math.round(x*1023+z*29)
  for(let j=0;j<=n;j++){
   const k=j*4,s=j*L/n
   const left=bank[k],peak=bank[k+1],right=bank[k+2],h=bank[k+3]
   // Two subdued longitudinal scallops, a ragged ice crust and a dark,
   // recessed seam where chips meet the wet gutter at street level.
   function vertex(v,a,shade,stain){
    const x1=x+s*dx-v*dz,z1=z+s*dz+v*dx
    const id=at*3,r=hash(seed+13*j+at%8)
    const y=a*h*(.894+.193*r)+.032*smooth(h*12)-.041*(1.-smooth(h*6.5))-.04*Number(a===0)
    position[id]=x1;position[id+1]=g.height(x1,z1)+y;position[id+2]=z1
    const p=shade*(.83+.17*hash(seed+87*j+at%8))
    color[id]=Math.round(p*(206-56*stain));color[id+1]=Math.round(p*(221-89*stain));color[id+2]=Math.round(p*(239-122*stain))
    at++
   }
   const rough=hash(seed+j)-.5,dirt=.28+.715*hash(seed*13+j)
   vertex(left,0,.39,.84)
   vertex(left+(peak-left)*.158,.167+rough*.173,.625,dirt)
   vertex(left+(peak-left)*.417,.536-rough*.23,.839,dirt*.87)
   vertex(left+(peak-left)*.73,.794+rough*.248,.916,dirt*.65)
   vertex(peak,1,1.054,dirt*.31)
   vertex(peak+(right-peak)*.371,.933-rough*.132,1.022,dirt*.16)
   vertex(peak+(right-peak)*.787,.392+rough*.245,.87,dirt*.28)
   vertex(right,0,.558,dirt*.53)
   if(!j)continue
   for(let i=at-2*across;i<at-across-1;i++){
    index[into++]=i;index[into++]=i+1;index[into++]=i+across
    index[into++]=i+1;index[into++]=i+across+1;index[into++]=i+across
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(position,3))
 geo.setAttribute('color',new T.BufferAttribute(color,3,true))
 geo.setIndex(new T.BufferAttribute(index,1))
 geo.computeVertexNormals()
 return geo
}

function salt(){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.name='Packed snow and grit'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.plowNoise=air.bdNoise
  shader.fragmentShader='uniform sampler2D plowNoise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 world=cameraPosition-vViewPosition*mat3(viewMatrix);
   vec2 p=world.xz+world.y*vec2(.389,.771);
   vec3 g=texture2D(plowNoise,p*.061).rgb-.5;
   vec3 b=texture2D(plowNoise,p*.188).rgb-.5;
   vec3 a=texture2D(plowNoise,p*.014).rgb-.5;
   float speck=smoothstep(.176,.43,abs(g.r)+.57*g.g-.43*b.g);
   float crisp=smoothstep(.06,.38,a.r+.41*g.b+.37*b.r);
   float coat=clamp(diffuseColor.b*1.43-.092,.0,1.);
   diffuseColor.rgb*=.953+.238*a.r+.325*g.g+.181*b.r+.073*crisp;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.223,.172,.119),speck*.426*(1.-coat));
  `)
    .replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*(g*.203+b*.088));
  `)
 }
 return mat
}

// One opaque batch for each streamed curb tile. No snow mesh is kept
// for a dry street. Reuse shared rim bins for contact queries.
export function windrows(scene,g,active,lowered){
 const set=new Map(),mat=salt()
 const forget=t=>{
  const mesh=set.get(t)
  if(mesh){scene.remove(mesh);mesh.geometry.dispose()}
  set.delete(t)
  if(t.raw)for(const q of t.raw.edges)q.bank=null
 }
 let on=false
 return (dirty=false)=>{
  const visible=!!g.weather?.snow&&!g.under
  if(!dirty&&on===visible)return
  on=visible
  for(const t of set.keys())if(!visible||!active.has(t))forget(t)
  if(!visible)return
  for(const t of active){
   if(set.has(t))continue
   const geo=buildDrifts(t.raw,g,lowered)
   let mesh=null
   if(geo){
    mesh=new T.Mesh(staticGeometry(geo),mat)
    mesh.name='Plow berms';mesh.receiveShadow=true
    scene.add(mesh)
   }
   set.set(t,mesh)
  }
 }
}
