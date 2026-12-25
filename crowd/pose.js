import * as T from 'three'
import {footfall,leg} from './detail/step.js'
import {extras} from './body.js'
import {clamp} from '../roads.js'
const {cos,sin,max,min,sqrt,atan2,PI}=Math
const ink=0x222436,paper=0xf5eee1
const hues=new Map()
const step=(a,b,t)=>a+(b-a)*t
// One row per visible person. 14 affine transforms, then the outfit
// palette. This also allows a coat change without creating new materials.
export const width=64
export function animator(data,kit){
 let base=0
 const Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),M=new T.Matrix4(),S=new T.Vector3(),shoulder=new T.Matrix4()
 function bone(i,x,y,z,X=0,Y=0,Z=0,w=1,h=1,d=1){
  Q.setFromEuler(E.set(X,Y,Z,'YXZ'))
  M.compose(V.set(x,y,z),Q,S.set(w,h,d))
  write(i,M)
 }
 function write(i,m){
  const r=base+i*12,e=m.elements
  for(let k=0;k<3;k++){
   const j=r+4*k
   data[j]=e[k];data[j+1]=e[k+4];data[j+2]=e[k+8];data[j+3]=e[k+12]
  }
 }
 function pigment(i,r){
  let c=hues.get(r)
  if(!c){c=new T.Color(r);hues.set(r,c)}
  c.toArray(data,base+176+4*i)
 }
 const origin=new T.Vector3(),end=new T.Vector3(),n=new T.Vector3(),axis=new T.Vector3()
 const down=new T.Vector3(0,-1,0),wrist=new T.Vector3(),stretchArm=new T.Vector3(1,1,1)
 function lineUp(j,a,b,amount){
  // Local -Y is the long axis of every limb.
  axis.subVectors(b,a).normalize()
  Q.setFromUnitVectors(down,axis)
  if(amount<1)Q.copy(ordinary.slerp(Q,amount))
  M.compose(a,Q,stretchArm);write(j,M)
 }
 const ordinary=new T.Quaternion()
 function liftCamera(j,s,X,Y,Z,amount){
  origin.copy(V)
  wrist.set(X+.089*s,Y-.064,Z+.033)
  const length=origin.distanceTo(wrist)
  axis.subVectors(wrist,origin).normalize()
  const along=(.297**2-.246**2+length**2)/(2*length)
  n.set(s*.276,-1,-.76)
  n.addScaledVector(axis,-axis.dot(n)).normalize()
  end.copy(origin).addScaledVector(axis,along).addScaledVector(n,sqrt(max(.001,.297**2-along**2)))
  ordinary.setFromEuler(E.set(-.066,0,s*.065,'YXZ'))
  lineUp(j,origin,end,amount)
  if(amount<1)end.set(0,-.297,0).applyMatrix4(M)
  ordinary.setFromEuler(E.set(.156,0,0,'YXZ'))
  lineUp(j+1,end,wrist,amount)
  if(amount<1)wrist.set(0,-.246,0).applyMatrix4(M)
  bone(j+2,wrist.x,wrist.y,wrist.z,.164+2.65*amount,-s*.137,s*.358*amount)
 }
 // A flying disc uses a palm target in torso space. Solve both links
 // to keep the wrist on the rim throughout the backswing and catch.
 function reach(j,p){
  origin.copy(V)
  wrist.copy(p)
  axis.subVectors(wrist,origin)
  const length=clamp(axis.length(),.058,.5428)
  axis.normalize()
  wrist.copy(origin).addScaledVector(axis,length)
  const along=(.297**2-.246**2+length**2)/(2*length)
  n.set(-.43,-.92,-.14)
  n.addScaledVector(axis,-axis.dot(n)).normalize()
  end.copy(origin).addScaledVector(axis,along).addScaledVector(n,sqrt(max(.0001,.297**2-along**2)))
  lineUp(j,origin,end,1)
  lineUp(j+1,end,wrist,1)
  bone(j+2,wrist.x,wrist.y,wrist.z,1.571,.08,-.04)
 }
 const ankle={x:0,y:0,z:0,pitch:0}
 function draw(p,g,clock,id,grade=0,bank=0){
  base=id*width*4
  if(kit?.rig){
   data[base+252]=kit.flags?kit.flags(p):p.uniform;data[base+253]=p.alpha;data[base+254]=clock
   kit.rig(p,bone,pigment,clock,write)
   return
  }
  const {style,hat,scale,build,phase,shirt}=p
  const air=g.weather,summer=air?.season===1,winter=air?.season===3||air?.condition==='snow',work=p.role==='work',run=p.role==='runner',sox=p.role==='sox'
  const wave=p.wave??clamp(min(p.react*4,(1.52-p.react-.25*hat)*5),0,1)
  const canopy=!!(kit?.camera&&p.rainGear&&air?.wet>.42)
  const shooting=kit?.camera&&p.role==='tourist'&&!canopy
  const photo=shooting?p.photo||0:0
  const hold=!canopy&&(!!p.cup||p.cone)
  const phone=p.phone&&p.pause>0&&!wave&&!hold&&!p.leash&&!shooting
  const reading=phone||p.read
  const clothes=(hat<.244||sox?extras.cap:0)|(p.bag&&!run?extras.pack:0)|
   (p.beard?extras.beard:0)|(p.shades?extras.shades:0)|(style<.261?extras.long:style<.408?extras.bun:0)|
   (phone?extras.phone:0)|(hold?p.cup?extras.cup:extras.cone:0)|(work?extras.hardhat|extras.vest:0)|
   (!canopy&&p.role==='tourist'?extras.camera:0)|(sox?extras.jersey:0)|
   (canopy?extras.umbrella:p.carton?extras.bag:0)|(p.leash?extras.leash:0)
  const shorts=!winter&&!work&&(run||summer&&style>.62)
  const tee=!winter&&(shirt?p.team!=='Bruins':run||sox||summer&&hat<.88||style>.574)
  let outfit=clothes|(work||tee?0:hat>.64?extras.hood:0)|(winter||p.scarf&&!summer&&!tee?extras.scarf:0)|
   (shorts?extras.shorts:0)|(tee?extras.tee:0)
  if(work)outfit&=~(extras.cap|extras.long|extras.bun)
  if(run||sox)outfit&=~extras.scarf
  if(shirt){
   // Hockey sweaters and winter layers have sleeves down to the wrist.
   // The unzipped jacket and hanging scarf would clip the lettering.
   outfit=(outfit|extras.jersey)&~(extras.hood|extras.scarf|extras.pack)
   pigment(13,shirt[1]);pigment(14,shirt[2]);pigment(15,shirt[3])
  }else if(p.print&&p.role==='student'&&!summer&&hat>.38)outfit|=extras.hood
  if(canopy)outfit&=~extras.shades
  pigment(1,p.skin);pigment(2,p.hair);pigment(3,shirt?shirt[0]:work?0x464846:sox?0xf0eee9:p.jacket)
  pigment(4,p.pants);pigment(5,shirt?shirt[2]:sox?0xbf1835:p.accent);pigment(6,p.shoes)
  pigment(7,style<.637?0x4f3424:0x34444d);pigment(8,style<.38?0x993f41:0x783932)
  pigment(9,shirt?shirt[0]:sox?0x153463:hat>.55?ink:style>.62?0x38465a:0x786353)
  pigment(10,p.drink??(style<.61?0xffcdfa:0xffefce));pigment(11,shirt?shirt[4]:sox?0x172f59:hat<.134?ink:p.accent)
  pigment(12,shorts?p.skin:p.pants)
  data[base+252]=p.uniform??outfit;data[base+253]=p.alpha;data[base+254]=clock;data[base+255]=p.print??0
  if(kit?.pose){if(!p.helmet)pigment(12,p.skin);kit.pose(p,write,clock);return}
  // Spare texel 61 controls the face. Use the person's fixed traits as
  // a clock offset so travellers on the same platform blink separately.
  const beat=(clock+style*39.15+hat*17.39)%(3.134+2.978*hat)
  const crown=(p.uniform??outfit)&(extras.cap|extras.hardhat)?0:1
  data[base+244]=max(0,1-Math.abs(beat-.076)*(beat<.076?13.16:8.83))
  data[base+245]=(style-.5)*.258
  data[base+246]=crown*(hat-.575)*.384
  data[base+247]=crown*(style-.5)*.461
  const t=clock*(.84+hat*.43)+style*21
  const q=phase%(2*PI),cycle=q/(2*PI)+(q<0?1:0)
  const motion=p.seated?0:clamp(p.motion,0,1),rest=1-motion
  const jog=run?motion:0,fwd=cos(q)*motion,pass=sin(q)*motion
  // Shift weight to the supporting leg. Shoulders counter the pelvis,
  // while the neck absorbs most of the vertical motion and yaw.
  const weight=p.seated?.006*sin(t*.68):(.011*sin(t*.686)+.019*(style<.5?-1:1))*rest
  const rock=weight-.024*pass,roll=-.61*weight+.027*pass
  const lean=(p.lean||0)+motion*.064+jog*.157+rest*(.029+.017*sin(t*.911))
  const twist=.112*fwd+.041*pass+rest*(.063*sin(t*.753)+.057*(hat-.5))
  const hip=p.seated?.547:rest*(.923+.003*sin(t*.948))+
   motion*(run?.892-.052*cos(q*2-1.831):.903-.023*cos(q*2-.906))
  const high=hip+.003*sin(t*2.3)
  bone(0,rock,high,-lean*.046,-lean,twist,roll,build,1,1)
  shoulder.copy(M)
  const angle=p.look??(p.react>0?atan2(g.player.x-p.x,g.player.z-p.z)-p.yaw:.24*sin(t*1.307)+.19*cos(t*.63))
  const turn=clamp(atan2(sin(angle),cos(angle)),-1.18,1.18)
  V.set(0,.509,-.013).applyMatrix4(shoulder)
  const nod=.016*motion*cos(2*q-.45)-.023*cos(t*2.11)
  bone(1,V.x,V.y,V.z,reading?-.487:photo>.001?.162*photo:-.017+nod-.046*jog-.38*lean,
   turn*(1-photo)+.107*twist,p.tilt??(.022*cos(t)-roll*.524),.91+.115*style,.977+.049*hat,.99)
  const cameraHeight=high+.236+photo*.377,cameraDepth=-.191+photo*.011
  if(shooting)bone(14,rock,cameraHeight,cameraDepth,.078-.188*photo,twist*.37)
  const yaw=p.yaw,u=sin(yaw),v=cos(yaw),h=g.height,H=p.base??h(p.x,p.z)
  for(const s of [-1,1]){
   const L=s<0?2:5,A=s<0?8:11
   const c=s<0?cycle:cycle<.5?cycle+.5:cycle-.5
   footfall(ankle,c,run,motion,p.seated,s,style,hat,build)
   const {x,z}=ankle
   if(p.base==null){
    const floor=h(p.x-scale*(x*v+z*u),p.z+scale*(x*u-z*v))
    ankle.y+=clamp((floor-H)/scale,-.146,.146)
   }
   leg(bone,L,rock+s*.093*build,hip+s*(.153*weight-.006*pass),s*(.017*fwd+.009*pass),ankle,.53+.47*build)
   const outToe=-s*(.097+.093*rest)
   bone(L+2,x,ankle.y,z,ankle.pitch+grade+bank*outToe,outToe,-bank+grade*outToe)
   const signal=p.leash?1:canopy||p.carton||hold?-1:style<.5?1:-1
   const salute=s===signal?wave:0,read=s<0&&phone,cup=s>0&&hold,carry=s<0&&p.leash
   // The advancing hand accompanies the opposite leg. A little lag
   // through the elbow and wrist keeps the return stroke relaxed.
   const swing=s*(fwd+.134*pass)
   const idle=rest*(.087*sin(t*.79+s)+.086*(hat-.5))
   let upper=-.146-.165*jog+swing*(run?.691:.378)+idle
   let fore=upper+.318+.138*motion+.927*jog+s*pass*.082+.052*rest
   let out=s*(.082+.055*motion+.036*style),inward=-s*(.113+.071*motion)
   const raised=canopy&&s>0,bags=p.carton&&!canopy&&s>0
   if(raised){upper=.112;fore=1.908;out=.066;inward=.17}
   else if(bags){upper=.106-.184*fwd;fore=.128-.135*fwd;out=.156;inward=-.21}
   else if(p.direct){
    if(s===p.direct){
     upper=.838+.354*cos(p.beat*3.08);fore=1.715+.617*cos(p.beat*3.08)
     out=s*.906;inward=.566*s
    }else{upper=.204;fore=1.526}
   }else if(p.machine){
    upper=.143;fore=.876
    out=-s*.131;inward=.058*s
   }else if(p.lifting){
    upper=.028;fore=1.713
    out=.017*s;inward=-.031*s
   }else if(read||cup){
    upper=read?.318:.153;fore=read?1.986:1.784+.043*sin(t*1.92)
    out=-s*(read?.056:.018);inward=-s*(read?.408:.16)
   }else if(p.seated){upper=.569;fore=1.296;out=-.031*s;inward=-s*.34
   }else if(salute){
    upper=step(upper,1.43,salute);fore=step(fore,2.91+.29*sin(t*12),salute)
    out+=s*salute*.32;inward+=s*salute*.149*sin(t*18)
   }else if(carry){upper=.212;fore=.74;out=-.19;inward=-.11}
   V.set(s*.206,.399,0).applyMatrix4(shoulder)
   if(s<0&&p.palm){reach(A,p.palm);continue}
   if(photo>0){
    liftCamera(A,s,rock,cameraHeight,cameraDepth,min(1,photo*3.17))
    continue
   }
   bone(A,V.x,V.y,V.z,upper,twist,out)
   V.set(0,-.297,0).applyMatrix4(M)
   bone(A+1,V.x,V.y,V.z,fore,-inward,out*.452)
   V.set(0,-.246,0).applyMatrix4(M)
   const hand=raised?-.095:bags?upper*.544:cup?.017+.024*fwd:read?2.41:fore
   bone(A+2,V.x,V.y,V.z,hand,read?.14:-inward,raised?.21:bags?.017:cup?.017*pass:out*.52)
  }
 }
 return draw
}
