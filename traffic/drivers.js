import * as T from 'three'
import {press,lerp,tau} from './press.js'
import {styles} from './spec.js'
import {plates} from './pools.js'
const {min,max,cos,sin,abs,PI,atan2}=Math
const complexion=[0xe1a684,0xc78a65,0x935c43,0xe8b193,0xc98262,0x693d2c,0xca8a69,0xaa6948]
const shirts=[0x755e54,0xd6653d,0x51788e,0x216551,0x172c47,0x8d393c,0xb9beb4,0x483e68]
const cloth=[0xffffff,1],skin=[0xffffff,2],hair=[0xffffff,3],hat=[0xffffff,4],pupil=0x201a17

function person(wave){
 const B=press(),{pipe,oval,sheet,joint,panel}=B
 // Rest and gesture have identical topology. The hand leaves the wheel
 // only after the sash is down, and comes back before the sash rises.
 const arm=wave?[-.484,.498,-.143]:[-.251,.236,-.137]
 const palm=wave?[-.659,.569,-.352]:[-.131,.398,-.349]
 oval(0,.259,.02,.194,.251,.123,cloth,12,7)
 oval(0,.382,.004,.23,.117,.129,cloth,13,7)
 pipe([0,.416,0],[0,.583,-.012],.075,skin,9,.064)
 // Denim seams, collar, seatbelt and buckle.
 pipe([0,.469,0],[0,.498,-.004],.098,cloth,12,.09)
 const tape=[[-.242,.503,.062],[-.143,.438,-.118],[-.046,.349,-.137],[.064,.226,-.123],[.184,.08,-.084]]
 for(let i=0;i<tape.length-1;i++){
  const lower=([x,y,z])=>[x+.029,y+.031,z]
  panel(tape[i],tape[i+1],lower(tape[i+1]),lower(tape[i]),0x2f3032)
 }
 for(const s of [-1,1]){
  const l=s<0,a=[s*.179,.415,-.018]
  const b=l?arm:[.239,.205,-.083],c=l?palm:[.144,.365,-.346]
  const jointPos=l?1:0
  joint([0,0,0,jointPos])
  oval(...a,.079,.088,.079,cloth,8,5)
  pipe(a,b,.071,cloth,8,.046)
  oval(...b,.048,.048,.048,cloth,8,5)
  joint([0,0,0,2*jointPos])
  const cuff=lerp(b,c,.613)
  pipe(b,cuff,.05,cloth,9,.039)
  pipe(cuff,c,.038,skin,8,.025)
  joint([0,0,0,3*jointPos])
  oval(...c,.039,.045,.034,skin,9,5)
  const [x,y,z]=c
  if(l){
   for(let i=0;i<4;i++){
    const ox=(i-1.5)*.015,oy=.072-.016*abs(i-1)
    const a=[x+(wave?.004:ox),y+.012,z+(wave?ox:-.008)]
    const b=wave?[x-.048-.004*i,y+oy,z+ox*1.5]:[x+ox*.9,y+.015,z-.039]
    pipe(a,b,.01,skin,6,.008)
    oval(...b,.009,.01,.009,skin,6,4)
   }
   oval(x+.014,y+.032,z-.025,.021,.023,.016,skin,7,5)
  }
 }
 joint([0,0,0,4])
 // Eyes face -Z. The smooth cheek, jaw and ears share a rotating parent.
 const rings=[[.492,.04,.058,-.049],[.515,.068,.081,-.034],[.563,.088,.099,-.019],
  [.61,.099,.109,-.011],[.663,.096,.112,-.011],[.716,.094,.102,-.009],[.762,.067,.072,-.009],[.781,.008,.008,-.004]]
 for(let i=1;i<rings.length;i++){
  const ring=([y,w,r,z],t)=>[w*sin(t),y,z-r*cos(t)]
  sheet(17,1,(u,v)=>lerp(ring(rings[i-1],tau*u),ring(rings[i],tau*u),v),skin)
 }
 for(const s of [-1,1]){
  oval(s*.096,.608,.006,.018,.031,.016,skin,8,5)
  oval(s*.042,.633,-.108,.019,.009,.008,0xf3e2cf,9,5)
  oval(s*.039,.634,-.114,.007,.008,.0035,pupil,9,5)
  oval(s*.041,.637,-.117,.002,.002,.002,0xf5f3e5,5,3)
  pipe([s*.014,.649,-.121],[s*.061,.66,-.1],.006,hair,7,.005)
  oval(s*.012,.597,-.122,.011,.01,.013,skin,7,5)
 }
 pipe([0,.646,-.112],[0,.593,-.136],.009,skin,7,.015)
 oval(0,.607,-.129,.013,.02,.017,skin,8,5)
 oval(0,.56,-.119,.039,.005,.006,0x6f3730,9,5)
 joint([0,0,0,5])
 oval(0,.558,-.119,.035,.012,.009,0x301716,12,6)
 joint([0,0,0,6])
 oval(0,.554,-.117,.037,.005,.005,0xb25851,12,5)
 joint([0,0,0,4])
 oval(0,.717,.003,.106,.081,.124,hair,14,8)
 oval(0,.665,.059,.096,.102,.065,hair,12,6)
 for(const s of [-1,1])oval(s*.088,.674,.011,.017,.067,.064,hair,8,5)
 // Equipment and appearance can vary without another material or draw.
 joint([0,0,0,7])
 for(const s of [-1,1])oval(s*.087,.582,.058,.035,.152,.066,hair,9,6)
 oval(0,.53,.103,.088,.136,.05,hair,9,6)
 joint([0,0,0,8])
 oval(0,.726,-.007,.114,.083,.127,hat,16,8)
 oval(0,.689,-.103,.104,.011,.096,hat,16,4)
 // Contrasting eyelets and stitched cap panels.
 for(const s of [-1,1]){
  oval(s*.044,.771,-.103,.003,.004,.005,0xa19b88,5,4)
  pipe([s*.003,.759,-.123],[s*.014,.71,-.133],.005,0xeae1cc,5)
 }
 joint([0,0,0,9])
 for(const s of [-1,1]){
  oval(s*.045,.631,-.121,.042,.026,.009,0x14212a,11,5)
  pipe([s*.078,.639,-.116],[s*.107,.632,.008],.003,pupil,5)
 }
 pipe([-.01,.639,-.121],[.01,.639,-.121],.004,pupil)
 joint([0,0,0,10])
 oval(0,.529,-.081,.075,.043,.043,hair,11,7)
 for(const s of [-1,1]){
  oval(s*.078,.567,-.037,.013,.049,.044,hair,10,7)
  oval(s*.062,.531,-.061,.019,.029,.042,hair,9,6)
  oval(s*.021,.573,-.121,.029,.009,.007,hair,9,5)
 }
 return B.finish()
}

// Driver and vehicle share a seat transform, even when the other car spins
// away after a glancing collision. The Highlander uses its own cabin.
export function motorists(scene,capacity){
 const g=person(false),raised=person(true)
 const target=raised.attributes
 g.setAttribute('wavePose',target.position)
 g.setAttribute('waveNormal',target.normal)
 const attributes=[]
 function channel(name){
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  attributes.push(a)
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
  return a
 }
 const action=channel('reaction'),dress=channel('dress'),face=channel('face')
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.731,metalness:0,alphaHash:true})
 mat.customProgramCacheKey=()=>'motorist'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=`
   attribute vec4 reaction,dress,face,joint;
   attribute vec3 wavePose,waveNormal;
   mat2 lookAtRoad(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,-s,s,c);
   }
  `+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vec3 c=color.rgb;
   if(color.a==1.)c=dress.rgb;
   if(color.a==2.)c=face.rgb;
   if(color.a==3.)c=face.a<4.?vec3(.076,.041,.023):face.a<6.?vec3(.017,.012,.011):vec3(.24,.197,.121);
   if(color.a==4.)c=dress.a==3.?vec3(.27,.018,.024):vec3(.023,.047,.096);
   float j=joint.w;
   float lift=reaction.y;
   float open=reaction.z;
   bool hides=(j==7.&&dress.a!=1.&&dress.a!=4.)||(j==8.&&dress.a!=0.&&dress.a!=3.)||
              (j==9.&&dress.a!=3.&&dress.a!=4.&&dress.a!=5.)||(j==10.&&dress.a!=0.&&dress.a!=5.);
   vColor=vec4(c*mix(.371,1.,smoothstep(.208,.707,position.y)),hides?0.:reaction.w);
  `).replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   vec3 body=mix(position,wavePose,lift);
   objectNormal=mix(objectNormal,waveNormal,lift);
   if(j==5.)body.y=.561+(body.y-.561)*(.152+open);
   if(j==6.)body.y-=.015*open;
   if(j>=4.){
    mat2 turn=lookAtRoad(reaction.x);
    body.xz=turn*body.xz;
    objectNormal.xz=turn*objectNormal.xz;
    body.y+=.009*open;
   }
   if(j==2.||j==3.)body.y+=lift*(.031*sin(3.*reaction.x+open*3.1))*smoothstep(.4,.641,body.y);
   float lean=lift*smoothstep(.153,.609,position.y);
   body.x-=.106*lean;
   body.z-=.034*lean;
  `).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=body;')
 }
 const mesh=new T.InstancedMesh(g,mat,capacity),pos=new T.Matrix4(),color=new T.Color()
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.name='Boston drivers'
 mesh.count=0;mesh.visible=false;mesh.receiveShadow=true;mesh.frustumCulled=false
 scene.add(mesh)
 const sat=t=>max(0,min(1,t))
 let n=0
 function draw(c,matrix,time,driverEye){
  if(n===capacity||c.parked&&!c.pickup)return
  const [X,Y,Z]=styles[c.kind].seat
  pos.makeTranslation(X,Y,Z).premultiply(matrix)
  const k=c.tag??plates(c)
  const t=time+k*.271,elapsed=time-(c.spokeAt??-1e6),dur=c.shoutFor||3.1
  const mouth=elapsed<dur-.39&&elapsed>.21&&c.shoutFor?
   (.524+.323*sin(elapsed*31.72)+.144*cos(elapsed*14.72))*(.753+.247*cos(elapsed*16)):0
  const turn=sat((elapsed-.421)*4.35)*sat((dur-.454-elapsed)*4.17)
  const raise=c.bus?0:sat((elapsed-.554)*4.35)*sat((dur-.573-elapsed)*4.17)
  const left=driverEye&&(-c.fz*(driverEye.x-c.x)+c.fx*(driverEye.z-c.z)<0)
  let look=c.steering?c.steering*.663:.063*sin(t*.857)
  if(turn>0){
   const lift=turn
   look=look+(1.083+.176*sin(t*5.36)+.083*sin(t*16.94)-look)*lift
   if(driverEye&&!left&&driverEye!==true)look-=.393*lift
  }
  const idx=(k*7+1)%8
  color.set(c.kind>=6?0x212e43:c.bus?0x324370:shirts[(k+4)%shirts.length])
  dress.setXYZW(n,color.r,color.g,color.b,c.bus||c.kind>=6?2:(k*11)%7)
  color.set(complexion[idx])
  face.setXYZW(n,color.r,color.g,color.b,idx)
  action.setXYZW(n,look,raise,mouth,c.alpha)
  mesh.setMatrixAt(n++,pos)
 }
 function flush(){
  mesh.count=n;mesh.visible=n>0
  if(n)for(const a of [mesh.instanceMatrix,...attributes]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
  }
  n=0
 }
 return {draw,flush,mesh}
}
