import * as T from 'three'

export function repair(r,record){
 const use=new Map()
 for(let i=1;i<record.length;i+=2){
  const a=record[i],b=record[i+1]
  use.set(a+1,b+1)
  r.walls[8*b+7]|=r.walls[8*a+7]&3
  r.walls[8*a+7]=0
 }
 for(let i=0;i<r.panels.length;i++){
  const k=use.get(r.panels[i])
  if(k)r.panels[i]=k
 }
}

const {floor,abs,min,max,hypot}=Math
const key=(x,z)=>floor(x/22)*10000+floor(z/22)
function grid(){
 const cells=new Map(),columns=new Map()
 function add(s){
  // A three-metre landing and the projecting lower flights must remain
  // solid when viewed from outside the high-detail rendering radius.
  const {x,z,outer,u,v,porchX,porchW,stairX,stairW}=s
  let group=cells.get(key(x,z))
  if(!group){
   group={x:(floor(x/22)+.5)*22,z:(floor(z/22)+.5)*22,entries:[],detail:null}
   cells.set(key(x,z),group)
  }
  group.entries.push(s)
  if(outer<.146)return
  const reach=max(abs(porchX)+porchW*.5,abs(stairX)+stairW*.5)+1.93
  const rx=reach*abs(u)+abs(v)*(outer+1.93),rz=reach*abs(v)+abs(u)*(outer+1.93)
  for(let a=floor((x-rx)/22);a<=floor((x+rx)/22);a++)for(let b=floor((z-rz)/22);b<=floor((z+rz)/22);b++){
   const id=a*10000+b
   let bucket=columns.get(id)
   if(!bucket){bucket=[];columns.set(id,bucket)}
   bucket.push(s)
  }
 }
 function blocks(x,z,r){
  const set=columns.get(key(x,z))
  if(set)for(const p of set){
   const dx=x-p.x,dz=z-p.z,d=dz*p.u-dx*p.v
   if(d< -r||d>p.outer+r)continue
   const a=dx*p.u+dz*p.v
   if(abs(a-p.stairX)<r+p.stairW*.5||
    p.porchW&&d<p.landing+r&&abs(a-p.porchX)<r+p.porchW*.5)return true
  }
  return false
 }
 return {cells,add,blocks}
}

// One byte per bay. Bit zero suppresses the ground-floor window and
// the other bits select a finish on attached houses. This accommodates
// walls wider than 32 bays. Keep the original indexed mesh in the distance.
export function register(g,blocks,{doors:records,repairs}){
 const index=grid(),lookup=new Map()
 for(const b of blocks)for(const r of b.rows)lookup.set(r.id,r)
 for(const patch of repairs){
  const r=lookup.get(patch[0])
  if(!r||r.outlets||r.trimmed||r.rebuilt)continue
  repair(r,patch)
 }
 const mask=new Uint8Array(1024*256)
 let slot=0,count=0,groups=0
 for(const [id,k,n,style,d,source,kind,width,recess,steps,cap,front,tread,pad=0,stepsX=0,deckX=0,deck=0,stack=0] of records){
  const r=lookup.get(id)
  if(!r||r.outlets||r.trimmed||r.rebuilt||g.modelStores?.get(id)?.length)continue
  if(k>=r.nw||n>128||n<1||steps>8||slot>=32767)throw Error('Mismatched street entrance survey')
  const i=k*8,w=r.walls,u0=w[i+2]-w[i],v0=w[i+3]-w[i+1],L=hypot(u0,v0)
  const u=u0/L,v=v0/L,along=d*.01
  const x=r.X+w[i]*.02+u*along,z=r.Z+w[i+1]*.02+v*along
  const datum=g.height(x-.067*v,z+.067*u)+.048
  if(!r.entries){
   r.entries={};r.doors=[]
   // Warm stone siding and off-white trim on the Brookline/Valentine block.
   if(r.id===79964||r.id===79966||r.id===80236){
    const target=r.id===79964?.595:r.id===79966?.961:.562
    for(let i=0;i<179;i++)if(abs(((r.seed+i)*.137886)%1-target)<.01){r.seed+=i;break}
   }
  }
  if(!r.entries[k]){
   r.entries[k]={slot,n,skip:new Uint8Array(n),doors:[]}
   slot+=Math.ceil(n/8)
   groups++
  }
  const group=r.entries[k]
  const tile=L*.02/n
  const radius=r.type<9&&r.type!==4?min(.65,tile*.322)+.141:tile*.418
  for(let j=0;j<n;j++){
   if(abs(tile*(j+.5)-along)>width*.005+radius+.063)continue
   group.skip[j]=1
   mask[group.slot*8+j]|=1
  }
  const y=steps?steps*.162:.041,outer=front*.01
  const s={id,k,source,x,z,u,v,along,datum,style,t:r.type,kind,width:width*.01,depth:recess*.01,steps,y,h:cap*.01,
   cut:y+cap*.01+.064,outer,landing:deck?pad*.01:outer-max(0,steps-1)*.286,stairX:stepsX*.01,stairW:tread*.01,
   porchW:deck*.01,porchX:deckX*.01,stack,seed:(r.seed*237+97*k+13*d)>>>0,
   rise:r.step,opt:{joint:0,clearance:.217,panel:k+1}}
  r.doors.push(s)
  group.doors.push(s)
  index.add(s)
  count++
 }
 for(const r of lookup.values())if(r.entries&&r.type<=5){
  for(const e of Object.values(r.entries)){
   const first=e.doors[0],side=first.style===2||first.t<2
   if(!side||e.n<2)continue
   const a=8*first.k,w=r.walls,tile=hypot(w[a+2]-w[a],w[a+3]-w[a+1])*.02/e.n
   for(let j=0;j<e.n;j++){
    const u=tile*(j+.5)
    let q=first
    if(first.id===60753&&first.k===31&&e.doors.length===3)q=e.doors[floor(j/3)]
    else for(const door of e.doors){
     if(abs(door.along-u)<abs(q.along-u))q=door
    }
    const variant=(q.id===60753&&q.k===31?[44,96,67][floor(j/3)]:1+((q.seed>>>2)*47)%125)
    mask[e.slot*8+j]|=variant*2
   }
  }
 }
 const windows=new T.DataTexture(mask,1024,256,T.RedFormat)
 windows.needsUpdate=true
 g.houses={...index,windows,count,slots:groups}
 return g.houses
}
