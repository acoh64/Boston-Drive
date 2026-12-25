import {PI,cos,sin,max,min,tau,v,group,material,oval,sweep,paint,cord,navy,bone,scarlet,leather,lathe,profile,link} from './model.js'
import {helmet} from './helmet.js'
import {basis,bones} from './flight.js'

function jersey(){
 return paint(2048,1024,(c,w,h)=>{
  c.fillStyle='#e9e4da';c.fillRect(0,0,w,h)
  c.font='900 363px Georgia';c.textAlign='center'
  c.lineWidth=24;c.strokeStyle='#102137';c.fillStyle='#bb2036'
  c.strokeText('04',1024,680,484)
  c.fillText('04',1024,680,484)
  c.font='900 84px Georgia'
  for(let i=0;i<6;i++){
   const a=(i-2.5)*.098
   c.save();c.translate(w/2,957);c.rotate(a)
   c.lineWidth=6;c.strokeText('BOSTON'[i],0,-686)
   c.fillText('BOSTON'[i],0,-686)
   c.restore()
  }
  for(const x of [0,w]){
   c.strokeStyle='#ac2230';c.lineWidth=9
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(x+s*14,h);c.lineTo(x+s*14,224);c.lineTo(x+s*144,0);c.stroke()
   }
   c.save();c.translate(x,1086);c.font='900 116px Georgia'
   c.lineWidth=7;c.strokeStyle='#152339';c.fillStyle='#ae2639'
   for(let j=0;j<6;j++){
    c.save();c.rotate(.119*(j-2.5))
    c.strokeText('BOSTON'[j],0,-709);c.fillText('BOSTON'[j],0,-709)
    c.restore()
   }
   c.restore()
   for(let i=0;i<5;i++){
    c.beginPath();c.arc(x,283+i*158,11,0,tau);c.fillStyle='#aca699';c.fill()
    c.beginPath();c.arc(x,280+i*158,10,0,tau);c.fillStyle='#faf7ef';c.fill()
   }
  }
  c.fillStyle='#586173';c.fillRect(997,60,54,31)
  c.fillStyle='#ba2631';c.fillRect(1024,60,27,31)
 })
}

function uniform(root){
 const cloth=material(0xffffff,{map:jersey()})
 const sew=sweep(root,'04 · home jersey',cloth,100,62)
 const collar=sweep(root,'Collar',scarlet,56,3)
 const waistband=group(root,'Waist')
 const sections=[
  [0,.151,.113],[.016,.154,.12],[.061,.162,.126],[.094,.166,.129],[.13,.161,.124],
  [.22,.158,.121],[.36,.163,.122],[.49,.173,.128],[.61,.19,.134],[.74,.203,.144],
  [.816,.217,.141],[.86,.22,.135],[.904,.212,.123],[.94,.18,.102],[1,.072,.079]
 ]
 const trousers=[
  [.044,.153,.111],[.065,.155,.115],[.091,.149,.112],[.106,.146,.111]
 ]
 sweep(waistband,'Seat',0xe0ded8,56,trousers.length-1)((u,h,j)=>{
  const [y,x,z]=trousers[j],a=u*tau
  return v(x*sin(a),y,z*cos(a)-.006)
 })
 const belt=lathe(waistband,'Leather belt',leather,[[.052,.157],[.056,.16],[.095,.16],[.1,.156]],64)
 belt.scale.z=.786
 oval(waistband,material(0xc4bbb0,{metalness:.69,roughness:.35}),[0,.075,.127],[.033,.021,.005])
 for(let i=0;i<7;i++){
  const a=(i+.5)*tau/7
  const loop=oval(waistband,bone,[.158*sin(a),.074,.123*cos(a)],[.008,.026,.0045])
  loop.rotation.y=a
 }
 return p=>{
  const {pelvis,belt,chest,torso}=p
  waistband.position.copy(pelvis);waistband.quaternion.copy(belt)
  const drape=(u,h)=>{
   const [x,z]=profile(sections,h)
   const a=u*tau
   const w=.0025*sin(a*13+.45*sin(17*h))+.0015*sin(a*17+1.64*h)+
     (.0041*sin(h*64+4.5*sin(a*2-.78))+.0022*cos(h*101+2*a))*max(0,1-2.25*h)
   const centre=pelvis.clone().lerp(chest,(.084+.529*h)/.548)
   const q=belt.clone().slerp(torso,min(1,h*1.45))
   const vNeck=max(cos(a),0)**20*h**8
   return centre.add(v((x+w)*sin(a),-.051*vNeck,(z+w)*cos(a)+.01*h**3).applyQuaternion(q))
  }
  sew(drape)
  collar((u,h)=>drape(u,.985+.015*h).add(v(.001*sin(tau*u),.0006,.001*cos(tau*u)).applyQuaternion(torso)))
 }
}

function shoe(root){
 const g=group(root,'Cleats')
 const red=material(scarlet,{roughness:.49}),trim=material(0xf3ebe2)
 // Toe and heel are asymmetric. Pivot at the ball of the foot.
 const outline=[
  [.005,.047,-.188,.073],[.011,.054,-.193,.079],[.024,.056,-.193,.08],
  [.036,.057,-.191,.078],[.055,.055,-.185,.065],[.069,.051,-.181,.021],
  [.085,.048,-.177,-.048],[.112,.047,-.169,-.072],[.116,.042,-.163,-.08],
  [.101,.033,-.15,-.088]
 ]
 const shell=(name,mat,k,m)=>sweep(g,name,mat,40,m)((u,h,j)=>{
  const [y,width,a,b]=outline[k+j],x=sin(tau*u),z=cos(tau*u)
  const power=(x,n)=>Math.sign(x)*Math.abs(x)**n
  return v(width*power(x,.78)*(1+z*.092),y+.014*max(0,z)**4,(a+b)*.5+power(z,.81)*(b-a)*.5)
 })
 const shoeParts=[shell('Sole',trim,0,2),shell('Baseball cleat',red,2,7)]
 // Roll the leather through the forefoot. The tip stays on the clay
 // when the player's heel rises, rather than rotating under the field.
 const flex=shoeParts.map(({geometry})=>{
  const buf=geometry.getAttribute('position'),toe=[]
  for(let i=0;i<buf.count;i++){
   const y=buf.getY(i),z=buf.getZ(i)
   if(z>-.02)toe.push([i,y,z,min(1,(z+.02)/.039)])
  }
  return angle=>{
   for(const [i,y,z,f] of toe){
    const c=cos(f*angle),s=sin(f*angle)
    buf.setY(i,c*y+s*z)
    buf.setZ(i,c*z-s*y)
   }
   buf.needsUpdate=true;geometry.computeVertexNormals()
  }
 })
 oval(g,navy,[0,.079,-.097],[.042,.031,.074])
 for(let i=0;i<6;i++){
  const j=i*.013,y=.07+j*.53,z=-.015-j
  cord(g,trim,[[-.034,y-.01,z],[0,y+.003,z-.01],[.034,y-.01,z]],.0028)
 }
 for(const s of [-1,1]){
  cord(g,trim,[[s*.049,.043,.016],[s*.054,.056,-.043],[s*.049,.045,-.126],[s*.038,.075,-.157]],.005)
  for(const z of [-.143,-.121,-.022,.012])oval(g,0x39333a,[s*.027,.006,z],[.005,.009,.008])
 }
 return s=>{
  g.quaternion.copy(s.shoe);g.position.copy(s.foot)
  for(const bend of flex)bend(s.roll*max(0,1-s.foot.y/.037))
 }
}

// Individual trouser legs share the orientation of their adjoining joint
// at the bend. Avoids both the rigid-tube knee and a gap during the stride.
function leg(root){
 const foot=shoe(root)
 const socks=group(root,'Red socks')
 lathe(socks,'Stocking',scarlet,[[-.06,.036],[.043,.042],[.119,.049],[.192,.055],[.231,.06]])
 for(const y of [.095,.127,.159])lathe(socks,'Hose trim',y===.127?bone:navy,[[y,.051],[y+.016,.052]])
 const sew=sweep(root,'Baseball pants',material(0xe2dfd8),48,82)
 const shape=[
  [0,.067],[.02,.068],[.037,.072],[.048,.069],[.12,.068],[.22,.072],
  [.303,.065],[.344,.071],[.373,.073],[.41,.071],[.455,.076],[.50,.08],
  [.56,.087],[.68,.096],[.79,.106],[.881,.108],[.94,.101],[1,.086]
 ]
 return (s,p)=>{
  const {ankle,knee,hip}=s
  foot(s)
  link(socks,ankle,knee)
  const low=knee.clone().sub(ankle).normalize(),high=hip.clone().sub(knee).normalize()
  const side=v(cos(s.theta),0,-sin(s.theta))
  sew((u,h)=>{
   const d=.165+h*.777
   const centre=d<bones.shin?ankle.clone().addScaledVector(low,d):knee.clone().addScaledVector(high,d-bones.shin)
   const y=low.clone().lerp(high,max(0,min(1,(h-.255)/.178))).normalize()
   const z=side.clone().cross(y).normalize(),x=y.clone().cross(z)
   const a=u*tau,fold=max(0,1-Math.abs(h-.34)*8)
   const r=profile(shape,h)[0]+.0018*sin(12*a+6*h)+.001*sin(9*a-4*h)+
       .004*fold*sin(128*h+3.6*sin(a*2))
   const limb=centre.addScaledVector(x,r*sin(a)).addScaledVector(z,r*(1.03+.08*h)*cos(a))
   if(h<.766)return limb
   // Join both outseams to the same sewn waist. The inner walls fold
   // into the centre seam before they disappear inside the belt.
   const w=min(1,(h-.766)/.221),weight=w*w*(3-2*w)
   const inner=s.s*sin(a)<0
   const width=.16+.021*sin(w*PI)
   const rise=(h-1)*.787+.069
   const radius=.118+.022*sin(w*PI)
   const hipShape=v((inner?.001:width)*sin(a),rise,radius*cos(a)-.004)
   hipShape.applyQuaternion(p.belt).add(p.pelvis)
   return limb.lerp(hipShape,weight)
  })
 }
}

// Fingers curl around the fourteen-millimetre handle. X is along the bat,
// Y points to the heel of the glove, Z wraps from palm toward fingertips.
function glove(root,front){
 const g=group(root,'Batting glove')
 const d=front?1:-1
 const hide=material(0xeee6d7),trim=material(scarlet),grip=material(navy)
 oval(g,hide,[0,.031,0],[.046,.029,.039])
 oval(g,trim,[0,.045,-.022*d],[.038,.013,.019])
 oval(g,grip,[-.002,.048,-.025*d],[.024,.012,.012])
 for(let i=0;i<4;i++){
  const x=-.033+i*.022
  const finger=Array.from({length:7},(_,j)=>{
   const a=.2+j*.638
   return [x+.0016*j,.026*cos(a),d*.026*sin(a)]
  })
  cord(g,i===0?trim:hide,finger,.0118)
  cord(g,trim,finger.slice(1,3),.012)
 }
 cord(g,hide,[[.001,.034,-.024*d],[.024,.022,-.029*d],[.034,.002,-.029*d],[.039,-.018,-.014*d]],.014)
 const hand=lathe(root,'Glove cuff',hide,[[.01,.036],[.033,.043],[.063,.041],[.077,.04]])
 return (arm,bat)=>{
  g.position.copy(arm.fist)
  g.quaternion.copy(basis(bat,arm.heel,bat.clone().cross(arm.heel)))
  link(hand,arm.fist,arm.wrist)
 }
}

function arm(root,front){
 const sleeve=group(root,'Sleeve')
 const main=material(bone),red=material(scarlet)
 lathe(sleeve,'Set-in sleeve',main,[[-.064,0],[-.058,.031],[-.047,.058],[-.014,.083],[.018,.089],[.09,.087],[.141,.082],[.169,.083],[.193,.083],[.195,.068],[.185,.058]])
 lathe(sleeve,'Piping',red,[[.159,.083],[.171,.084]])
 lathe(sleeve,'Compression shirt',red,[[.11,.07],[.194,.071],[.247,.067],[.274,.058],[.304,.049],[.332,.047]])
 lathe(sleeve,'Arm trim',navy,[[.255,.067],[.266,.064]])
 const elbow=oval(root,red,[0,0,0],[.055,.055,.055])
 const forearm=group(root,'Forearm')
 lathe(forearm,'Compression cuff',red,[[-.022,.049],[.004,.054],[.061,.062],[.077,.061]])
 lathe(forearm,'Forearm',0xb97855,[[.06,.057],[.086,.059],[.113,.057],[.166,.048],[.23,.038],[.278,.034]])
 lathe(forearm,'Wrist band',navy,[[.189,.049],[.198,.048],[.251,.041],[.269,.043],[.278,.039]])
 lathe(forearm,'Trim',main,[[.21,.047],[.214,.046]])
 lathe(forearm,'Wrist strap',red,[[.246,.044],[.26,.044]])
 const batting=glove(root,front)
 return (s,bat)=>{
  link(sleeve,s.shoulder,s.elbow);link(forearm,s.elbow,s.wrist)
  elbow.position.copy(s.elbow)
  batting(s,bat)
 }
}

export function player(root){
 const shirt=uniform(root),head=helmet(root)
 const legs=[leg(root),leg(root)],arms=[arm(root,true),arm(root,false)]
 return p=>{
  shirt(p)
  head(p)
  p.sides.forEach((s,j)=>{
   legs[j](s,p)
   arms[j](s,p.bat)
  })
 }
}
