import * as T from 'three'

// Walk the full visual triangle soup rather than the (independent) road
// collision data. Include the top of the follow camera in the envelope.
export function clearance(root,t,{start=0,end=t.length,step=1,width=2.52,low=.263,high=2.88}={}){
 const bins=new Map(),key=(x,z)=>Math.floor(x/9)*10000+Math.floor(z/9)
 const r=Math.hypot(width,step*.54)+.092
 for(let d=start;d<end;d+=step){
  const {x,z,dx,dz}=t.sample(d,0,2),y=t.y(d)
  const box=new T.Box3(new T.Vector3(-width,low,-step*.543),new T.Vector3(width,high,step*.543))
  for(const i of [-1,0,1])for(const j of [-1,0,1]){
   const k=key(x,z)+i*10000+j
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push({x,z,y,dx,dz,box,d})
  }
 }
 const hits=[]
 const local=new T.Triangle(),tri=new T.Triangle(),b=new T.Box3()
 const convert=(q,v,p)=>p.set((v.z-q.z)*q.dx-(v.x-q.x)*q.dz,v.y-q.y,(v.x-q.x)*q.dx+(v.z-q.z)*q.dz)
 root.updateMatrixWorld()
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const a=o.geometry.attributes.position,e=o.geometry.index
  const v=(i,q)=>q.fromBufferAttribute(a,e?e.getX(i):i).applyMatrix4(o.matrixWorld)
  for(let j=0;j<(e?e.count:a.count);j+=3){
   v(j,tri.a);v(j+1,tri.b);v(j+2,tri.c)
   b.setFromPoints([tri.a,tri.b,tri.c])
   let found=false
   for(let x=b.min.x;x<b.max.x+8.99&&!found;x+=8.99)for(let z=b.min.z;z<b.max.z+8.99&&!found;z+=8.99){
    const list=bins.get(key(x,z))
    if(!list)continue
    for(const p of list){
     if(b.min.y>p.y+high||b.max.y<p.y+low||p.x<b.min.x-r||p.x>b.max.x+r||p.z<b.min.z-r||p.z>b.max.z+r)continue
     convert(p,tri.a,local.a);convert(p,tri.b,local.b);convert(p,tri.c,local.c)
     if(p.box.intersectsTriangle(local)){
      hits.push({name:o.name,d:p.d,x:tri.a.x,z:tri.a.z,h:local.a.y})
      found=true;break
     }
    }
   }
  }
 })
 return hits
}
