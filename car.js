// Compact vehicle, one static mesh per finish or animated component.
import {highlanderLights} from './vehicleLights.js'
import {addPlates} from './plate.js'
import {roadShadow} from './ride/shadow.js'
import * as T from 'three'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const finishes={
  enamel:[.196,.39,1.07],chrome:[.205,.83,1],trim:[.43,.12,.68],floor:[.65,.28,.52],
  glass:[.11,.22,.82,.34],tint:[.14,.13,.54,.78],lenses:[.19,.14,.95,.53],
  brake:[.17,.12,.78,.81],stop:[.25,.38,.83],band:[.23,.21,.93],
  tread:[.78,.02,.36],wheel:[.28,.72,.96],
  silver:[.29,.63,.67],emblem:[.27,.78,.86],steering:[.43,.03,.54],
}
function contact(root){
  const w=128,h=256,data=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((i+.5)/w-.5)*3.4,z=Math.abs((j+.5)/h-.5)*6.2
    const body=Math.exp(-((x/.99)**4+(z/2.32)**6))
    const tire=Math.exp(-(((x-.79)/.176)**2+((z-1.36)/.29)**2))
    data[(j*w+i)*4+3]=Math.min(240,body*155+tire*175)
  }
  const tex=new T.DataTexture(data,w,h);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
  return roadShadow(root,tex)
}
// Rotate the real two-layer pointers in the inclined cluster plane. Keep
// pristine samples so repeated changes of speed never accumulate drift.
function gauges(models){
  const axis=V(0,.257,.966).normalize(),up=V(0,axis.z,-axis.y)
  const center=V(-.433,1.036,-.428),relative=V(),tmp=V(),q=new T.Quaternion()
  const hands=[[],[]],buffers=[]
  for(const name of ['lit','inside']){
    const {position,normal,color}=models[name].geometry.attributes
    let lo=Infinity,hi=-1
    for(let i=0;i<position.count;i++){
      if(color.getX(i)<.23||color.getY(i)>.06||color.getZ(i)>.03)continue
      relative.fromBufferAttribute(position,i).sub(center)
      const tach=relative.x<-.07?1:0
      const depth=relative.dot(axis)+(tach?.033:.020)
      if(depth<.0027||depth>.0047)continue
      const pivot=center.clone()
      if(tach){pivot.x-=.103;pivot.addScaledVector(up,-.018)}
      const p=V().fromBufferAttribute(position,i).sub(pivot)
      if(p.lengthSq()>.063**2)continue
      hands[tach].push({i,position,normal,p,pivot,n:V().fromBufferAttribute(normal,i)})
      lo=Math.min(lo,i);hi=Math.max(hi,i)
    }
    if(hi>=lo)for(const attr of [position,normal]){
      attr.setUsage(T.DynamicDrawUsage)
      buffers.push({attr,start:lo*3,count:(hi-lo+1)*3})
    }
  }
  let speed=0,revs=0
  return (mph,rpm)=>{
    mph=Math.min(120,Math.abs(mph));rpm=T.MathUtils.clamp(rpm,0,8000)
    if(speed===mph&&revs===rpm)return
    speed=mph;revs=rpm
    for(let k=0;k<2;k++){
      q.setFromAxisAngle(axis,-(k?rpm*.0193:mph*1.83)*Math.PI/180)
      for(const {i,position,normal,p,pivot,n} of hands[k]){
        tmp.copy(p).applyQuaternion(q).add(pivot)
        position.setXYZ(i,tmp.x,tmp.y,tmp.z)
        tmp.copy(n).applyQuaternion(q)
        normal.setXYZ(i,tmp.x,tmp.y,tmp.z)
      }
    }
    for(const {attr,start,count} of buffers){
      attr.clearUpdateRanges();attr.addUpdateRange(start,count);attr.needsUpdate=true
    }
  }
}
export async function loadCar(scene,read){
  const root=new T.Group(), seat=V(-.433,1.392,.146),hood=V(0,1.34,-.96)
  root.name='Highlander'
  const [buf]=await Promise.all([read('car.bin'),decoder.ready])
  const bytes=new Uint8Array(buf),n=new DataView(buf).getUint32(0,true)
  const parts=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
  let off=4+n
  const take=len=>bytes.subarray(off,(off+=len))
  const models={},wheels=[],rim=new T.Group(),ax=V(0,.385,.923).normalize()
  rim.position.set(-.433,1.02,-.229);root.add(rim)
  for(const [name,count,total,vlen,ilen,ulen,back,front] of parts){
    const g=new T.BufferGeometry(),v=new Uint8Array(count*12),indices=count<65536?new Uint16Array(total):new Uint32Array(total)
    decoder.decodeVertexBuffer(v,count,12,take(vlen))
    decoder.decodeIndexBuffer(new Uint8Array(indices.buffer),total,indices.BYTES_PER_ELEMENT,take(ilen))
    const p=new Int16Array(v.buffer),b=new Int8Array(v.buffer)
    const xyz=new Float32Array(count*3),normals=new Int8Array(count*3),colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      xyz[3*i+j]=p[6*i+j]/12500
      normals[3*i+j]=b[12*i+6+j]
      colors[3*i+j]=(v[12*i+9+j]/255)**2
    }
    g.setIndex(new T.BufferAttribute(indices,1))
    g.setAttribute('position',new T.BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    if(ulen)g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(take(ulen).slice().buffer),2,true))
    const [roughness,metalness,envMapIntensity,opacity=1]=finishes[name]||[.67,.02,.48]
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,envMapIntensity,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
    m.forceSinglePass=true
    const mesh=models[name]=new T.Mesh(g,m)
    mesh.name=name;g.userData={back,front,total}
    if(name==='emblem'||name==='steering'){
      mesh.position.copy(rim.position).negate();rim.add(mesh)
    }else if(name!=='wheel'&&name!=='tread')root.add(mesh)
  }
  const url=URL.createObjectURL(new Blob([bytes.subarray(off)],{type:'image/webp'}))
  try{
    const tex=await new T.TextureLoader().loadAsync(url)
    tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4
    models.dial.material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false})
    models.lit.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  }finally{URL.revokeObjectURL(url)}
  for(const z of [-1.3575,1.3575])for(const s of [-1,1]){
    const pivot=new T.Group(),spin=new T.Group()
    pivot.position.set(s*(z<0?.79:.7825),.36,z)
    spin.scale.x=-s;spin.add(models.tread.clone(),models.wheel.clone())
    pivot.add(spin);root.add(pivot);wheels.push({pivot,spin})
  }
  const shadow=contact(root)
  const plates=addPlates(T,root,'game')
  const detail=['details','dial','lit','silver','inside','emblem','steering']
  const inner=[...detail,'rear','seats']
  const lamps=[models.brake.material,models.stop.material]
  const lighting=highlanderLights(models,plates.rear)
  const instruments=gauges(models)
  const custom={active:false,lamps:{},group:null}
  let prev='',on,detailed=false,coach=false,tour=false
  function update(steer,wheelAngle,braking,view,mph=0,rpm=750,reverse=false){
    custom.view=view
    const outer=!!custom.coach&&(view==='chase'||view==='orbit')
    const walk=outer&&!!custom.tour&&custom.active
    if(prev!==view||detailed!==custom.active||outer!==coach||walk!==tour){
      coach=outer;tour=walk
      detailed=custom.active
      const inside=view==='driver', outside=!inside&&view!=='hood'
      for(const [name,obj] of Object.entries(models)){
        obj.visible=outside||(inside&&!['glass','tint','brake','stop','band','floor'].includes(name))||name==='enamel'||name==='trim'
        const g=obj.geometry, {back,front,total}=g.userData
        // The cabin camera can turn past the B pillar. Clipping a rear
        // triangle range here left sawtooth holes in the seats and roof.
        g.setDrawRange(0,view==='chase'?total-front:total)
        if(view==='chase'&&detail.includes(name)&&name!=='inside')obj.visible=false
        if(inner.includes(name)){
          obj.material.color.setScalar(outside?.36:1)
          if((inside&&detailed)||tour)obj.visible=false
        }else if(coach)obj.visible=false
      }
      for(const w of wheels)w.pivot.visible=outside&&!coach
      plates.rear.visible=plates.front.visible=outside
      rim.visible=inside&&!detailed||view==='orbit'&&!tour
      if(custom.group)custom.group.visible=inside&&detailed||tour
      if(custom.coach)custom.coach.visible=coach
      prev=view
    }
    lighting(braking,reverse,custom.lamps)
    if(braking!==on){on=braking;for(const m of lamps)m.emissiveIntensity=on?1.08:.039}
    if(rim.visible){
      rim.quaternion.setFromAxisAngle(ax,steer*13)
      instruments(mph,rpm)
    }
    for(const {pivot,spin} of wheels){
      if(pivot.position.z<0)pivot.rotation.y=pivot.tireAngle??steer
      spin.rotation.x=-wheelAngle-(pivot.extra||0)
    }
  }
  update(0,0,false,'chase')
  scene.add(root)
  function springs(ride,p,driveHeight){
    shadow(driveHeight)
    for(let i=0;i<wheels.length;i++){
      const pivot=wheels[i].pivot
      pivot.position.y=.36+ride.travel[i]
      const tire=p?.dynamics?.wheels?.[i]
      pivot.tireAngle=tire?.steer
      pivot.extra=tire?.extra??((i<2?p?.frontSpin:p?.rearSpin)||0)
    }
  }
  return {root,seat,hood,update,springs,custom,plates,wheels}
}
