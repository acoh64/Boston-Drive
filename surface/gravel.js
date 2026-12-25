import * as T from 'three'

// Derive tangent-space normals once. The millimetre height field is the
// only part transferred besides diffuse reflectance and the larger cracks.
function memory(a,n,name){
 const m=new T.DataTexture(a,n,n,T.RGBAFormat)
 m.name=name
 m.wrapS=m.wrapT=T.RepeatWrapping
 m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
 m.generateMipmaps=true;m.anisotropy=6;m.needsUpdate=true
 m.onUpdate=()=>{m.image.data=null;m.onUpdate=null}
 return m
}
export function aggregate(data){
 const bytes=new Uint8Array(data)
 const n=768,k=n*n,N=1024,L=N*N
 if(bytes.length!==2*k+3*L)throw Error('Incomplete road material')
 const a=new Uint8ClampedArray(k*4),b=new Uint8Array(L*4)
 for(let y=0;y<n;y++){
  const i=y*n,Y=y===n-1?0:i+n,v=y?i-n:k-n
  for(let x=0;x<n;x++){
   const j=i+x,p=j*4
   const h=k+i+(x?x-1:n-1),r=k+i+(x===n-1?0:x+1)
   const dx=bytes[h]-bytes[r],dz=bytes[k+v+x]-bytes[k+Y+x]
   a[p]=bytes[j]
   a[p+1]=127.5+.735*dx
   a[p+2]=127.5+.735*dz
   a[p+3]=bytes[k+j]
  }
 }
 for(let i=0;i<L;i++){
  const p=4*i,u=k*2+i
  b[p]=bytes[u];b[p+1]=bytes[u+L];b[p+2]=bytes[u+2*L]
  // The last plane is displaced sealant. Keep it independent of the
  // open fissures even where all three channels use the same footprint.
  b[p+3]=bytes[2*k+2*L+((i+397*1024+252)%L)]
 }
 return [memory(new Uint8Array(a.buffer),n,'Crushed stone and binder'),memory(b,N,'Fissures and tar seams')]
}
