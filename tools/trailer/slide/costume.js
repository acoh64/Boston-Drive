// Slide close-up costume. The normal avatar holds a coffee and a keyring.
// Keep his face, colors and jersey. Refit only the arms that need to catch him.
import {Bone,BufferGeometry,Color,Float32BufferAttribute,MathUtils,Matrix4,Quaternion,
 Skeleton,Uint16BufferAttribute,Vector3} from 'three'

const {sin,cos,PI}=Math
const smooth=MathUtils.smoothstep
const down=new Vector3(0,-1,0),up=new Vector3(0,1,0),basis=new Matrix4()
const costumes=new WeakMap()
const skin=0xe39969,light=0xf0aa77,warm=0xcf8359,gray=0xb9c1cc,navy=0x152541

export function costume(mesh){
 if(costumes.has(mesh))return costumes.get(mesh)
 const old=mesh.geometry,attr=old.attributes
 const skeleton=mesh.skeleton,bones=[...skeleton.bones],inverses=[...skeleton.boneInverses]
 const position=[...attr.position.array],color=[...attr.color.array],uv=[...attr.uv.array]
 const skinIndex=[...attr.skinIndex.array],skinWeight=[...attr.skinWeight.array]
 const index=[],chains=[],rgb=new Color()
 const tri=old.index.array
 for(let i=0;i<tri.length;i+=3){
  const bone=bones[attr.skinIndex.getX(tri[i])]
  if(!/^(Palm|Shoulder|Elbow) /.test(bone.name))index.push(tri[i],tri[i+1],tri[i+2])
 }
 function segment(name,parent,hand,x,y,z){
  const b=new Bone()
  b.name=name;b.slot=bones.length;b.position.set(x,y,z)
  b.rest=parent.rest.clone().add(b.position)
  b.userData.brace=hand.slot
  parent.add(b);bones.push(b)
  inverses.push(new Matrix4().makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z))
  return b
 }
 // Closed, smoothly normalled ring surfaces. Each ring gives height, two
 // radii, dye and optional offsets. The atlas at this UV is opaque white.
 function rings(b,rows,n=20){
  const start=position.length/3
  for(const [y,w,d,c,x=0,z=0] of rows){
   rgb.setHex(c)
   for(let k=0;k<n;k++){
    const a=2*PI*k/n
    position.push(b.rest.x+x+w*sin(a),b.rest.y+y,b.rest.z+z-d*cos(a))
    color.push(rgb.r,rgb.g,rgb.b);uv.push(.9375,.0625)
    skinIndex.push(b.slot,0,0,0);skinWeight.push(1,0,0,0)
   }
  }
  const last=start+n*(rows.length-1)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   for(let f=start;f<last;f+=n)index.push(f+i,f+n+i,f+n+j,f+i,f+n+j,f+j)
   if(i&&i<n-1)index.push(start,start+i,start+j,last,last+j,last+i)
  }
 }
 function finger(b,length,r,k){
  const c=k===2?light:skin
  const profile=[[-length-.63*r,.26,c],[-length-.51*r,.65,c],[-length-.25*r,.9,c],
   [-length+.12*r,.94,c],[-length*.42,1,skin],[-.11*r,1,warm],[.36*r,.84,skin],[.62*r,.35,skin]]
  rings(b,profile.map(([y,m,d])=>[y,m*r*1.08,m*r,d]),12)
 }
 function arm(s){
  const bone=name=>skeleton.getBoneByName(name+' '+s)
  const upper=bone('Shoulder'),fore=bone('Elbow'),hand=bone('Palm')
  // Stripes are part of the sleeve instead of intersecting bands.
  rings(upper,[[-.347,.039,.046,gray],[-.3,.09,.091,gray],[-.259,.09,.09,0x939fae],
   [-.245,.095,.095,gray],[-.234,.09,.091,0xacb8c3],[-.154,.101,.107,gray],
   [-.153,.103,.108,0x077251],[-.144,.103,.108,0x077251],
   [-.143,.103,.108,0xeeb959],[-.131,.104,.109,0xeeb959],[-.13,.104,.109,0x077251],
   [-.114,.105,.111,0x077251],[-.113,.105,.111,gray],[-.103,.106,.112,gray],
   [-.102,.106,.112,0x064836],[-.086,.107,.112,0x064836],[-.085,.107,.112,gray],
   [-.063,.108,.115,gray],[-.062,.109,.116,0xfff3d8],[-.05,.109,.116,0xfff3d8],
   [-.049,.109,.116,gray],[-.026,.11,.117,gray],[.011,.103,.108,0xa9b5c4],
   [.045,.086,.097,0x969fad],[.072,.055,.071,0x818da1],[.084,.013,.019,0x818da1]],28)
  rings(fore,[[-.318,.032,.035,warm],[-.299,.036,.037,skin],[-.269,.043,.044,warm],
   [-.268,.049,.051,0x748399],[-.262,.053,.054,0x8995a6],
   [-.229,.062,.065,0x949eb0],[-.226,.067,.071,0x8d9aab],[-.219,.072,.072,gray],
   [-.208,.07,.071,0xb1bdcd],[-.198,.074,.078,gray],[-.174,.074,.079,gray],
   [-.16,.073,.078,0xa2afc1],[-.147,.079,.082,gray],[-.071,.085,.086,gray],
   [-.056,.085,.085,0xa1afbf],[-.036,.09,.091,gray],[.002,.087,.089,gray],
   [.05,.066,.069,gray],[.077,.035,.033,0xabb5c2],[.082,.017,.02,0x969faf]],24)
  if(s<0)rings(fore,[[-.256,.056,.058,navy],[-.252,.059,.061,0x243757],[-.232,.065,.066,navy],[-.229,.062,.064,navy]])
  // The wrist hinge sits just beyond the ribbed cuff. Pose the thumb and four
  // tapered digits on independent joints, including the distal phalanges.
  hand.position.y=-.313
  rings(hand,[[-.094,.009,.039,warm],[-.084,.022,.053,skin],[-.067,.027,.055,light],
   [-.041,.032,.052,skin],[-.017,.035,.047,warm],[.011,.037,.047,warm],
   [.034,.03,.035,warm],[.046,.012,.016,warm]])
  rings(hand,[[-.074,.008,.017,skin,-s*.018,-.029],[-.05,.021,.024,light,-s*.017,-.028],
   [-.024,.019,.021,skin,-s*.021,-.024],[-.009,.008,.014,warm,-s*.015,-.018]],14)
  for(let digit=0;digit<5;digit++){
   const thumb=digit===4
   const lengths=[[.038,.024,.018],[.043,.026,.019],[.039,.025,.018],[.031,.019,.016],[.031,.027,.023]][digit]
   const radius=[.0131,.0134,.0128,.0116,.016][digit]
   const chain=[]
   for(let k=0;k<3;k++){
    const p=k?[0,-lengths[k-1],0]:thumb?[-s*.017,-.032,-.031]:
      [0,digit===3?-.073:-.079,(digit-1.5)*.025]
    const part=segment('Brace '+s+' '+digit+' '+k,chain[k-1]||hand,hand,...p)
    finger(part,lengths[k],radius*(1-.081*k),k)
    chain.push(part)
   }
   chains.push({digit,chain})
  }
 }
 for(const s of [-1,1])arm(s)
 const geometry=new BufferGeometry()
 geometry.setAttribute('position',new Float32BufferAttribute(position,3))
 geometry.setAttribute('color',new Float32BufferAttribute(color,3))
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
 geometry.setAttribute('skinIndex',new Uint16BufferAttribute(skinIndex,4))
 geometry.setAttribute('skinWeight',new Float32BufferAttribute(skinWeight,4))
 geometry.setIndex(index);geometry.computeVertexNormals()
 mesh.geometry=geometry
 mesh.bind(new Skeleton(bones,inverses),mesh.bindMatrix)
 old.dispose();skeleton.dispose()

 function catchArm(t,i,hand,far){
  const s=i?1:-1
  const plant=i?smooth(t,.13,.286)*(1-smooth(t,.41,.62))+smooth(t,1.09,1.32):
    smooth(t,.64,.82)*(1-smooth(t,1.06,1.38))
  // Roll the palms down just before each contact. Keep the fist soft
  // in the chute, spread the fingers under load and relax the tips.
  const startled=smooth(t,-.19,.085)*(1-smooth(t,.54,1.07))
  const curl=(1-plant)*(.46-.37*startled-.12*smooth(t,1.36,1.98))
  for(const {digit,chain} of chains.slice(i*5,(i+1)*5)){
   const [a,b,c]=chain
   if(digit===4){
    a.rotation.set(.87+.18*startled,.18*s,-s*(.27-.155*plant+.79*curl))
    b.rotation.set(-.21,0,-s*(.07+curl-.055*plant))
    c.rotation.set(-.13,0,-s*(.09+.8*curl))
   }else{
    const spread=(1.4-digit)*(.06+.129*startled+.09*plant)
    const f=curl*(.85+digit*.14)
    a.rotation.set(spread,0,-s*(plant*[.455,.413,.45,.556][digit]+f*.82))
    b.rotation.z=-s*(.066+f*1.28-.17*plant)
    c.rotation.z=-s*(.038+f*.86-.205*plant)
   }
  }
  const dir=down.clone().applyQuaternion(far)
  dir.y=0
  // Blend to an outward brace as the arm draws level with the ground.
  dir.x+=s*(.14+.36*smooth(t,1.47,1.88))
  dir.z-=.17
  dir.normalize()
  const x=up.clone().multiplyScalar(s),y=dir.negate(),z=x.clone().cross(y)
  const target=new Quaternion().setFromRotationMatrix(basis.makeBasis(x,y,z))
  hand.rotation.set(-.08*startled,s*(.34+.42*startled),s*(.06+.22*startled),'YXZ')
  hand.quaternion.slerp(far.clone().invert().multiply(target),plant)
 }
 costumes.set(mesh,catchArm)
 return catchArm
}
