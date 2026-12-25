// Small-leaved deciduous street tree. Metres, Y up, the street is on +Z.
// Both batches use deterministic local randomness, independent of the rest of the world.
let prototype
export function makeLocust(T) {
 if(prototype)return prototype.clone()
 const g=new T.Group()
 g.name='Honeylocust'
 let seed=342311
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const between=(a,b)=>a+(b-a)*rand(), {sin,cos,PI}=Math
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const bark=batch(),leaves=batch()
 function batch(){return {position:[],normal:[],uv:[],color:[],index:[]}}
 function finish(b,mat,name){
  const geo=new T.BufferGeometry()
  for(const k of ['position','normal','uv','color'])
   geo.setAttribute(k,new T.Float32BufferAttribute(b[k],k==='uv'?2:3))
  geo.setIndex(b.index)
  const m=new T.Mesh(geo,mat)
  m.name=name;m.castShadow=m.receiveShadow=true
  g.add(m)
 }
 function texture(w,h,draw,repeat){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=2
  return map
 }
 function barkTexture(c,w,h) {
  c.fillStyle='#524839';c.fillRect(0,0,w,h)
  c.lineJoin='round'
  for(let i=0;i<1520;i++){
   const x=rand()*w,y=rand()*h,wide=between(.8,7),L=between(8,115),a=between(-.05,.05)
   const dx=Array.from({length:7},(_,j)=>a*L*j/6+2.65*sin(.31*j+x)+between(-1,1))
   const color=['#584f4077','#86816c66','#5a493caa','#88776277','#241d17a2','#382e2290'][i%6]
   for(const xx of (x<10?[x,x+w]:x>w-10?[x,x-w]:[x])){
    for(const yy of (y+L>=h?[y,y-h]:[y])){
     c.beginPath()
     for(let j=0;j<dx.length;j++)c.lineTo(xx+dx[j],yy+L*j/6)
     c.strokeStyle=color;c.lineWidth=wide;c.stroke()
     if(i%6===4){
      c.lineWidth=.76;c.strokeStyle='#a4967e88'
      c.translate(wide*.58,0);c.stroke();c.translate(-wide*.58,0)
     }
    }
   }
  }
  const img=c.getImageData(0,0,w,h)
  for(let i=0;i<w*h;i++){
   const grain=between(-10,10)
   for(let j=0;j<3;j++)img.data[4*i+j]+=grain
  }
  c.putImageData(img,0,0)
 }
 // Each patch carries a spray of fine twigs with paired elliptical leaflets.
 function sprays(c,w,h){
  c.lineCap='round'
  const palettes=[
   ['#d18014','#f8a21b','#f9b831','#ffd95c','#bf7110','#ffd046'],
   ['#d69314','#ffbf27','#ecc838','#ffe46b','#bfb436','#f2b423'],
   ['#e39215','#ffc233','#f9ad19','#ffc444','#ffe156','#eb8d20'],
   ['#e2931a','#ffc131','#ffd042','#eab122','#feae15','#ffe888']
  ]
  function stroke(x,y,u,v,b,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=b;c.stroke()
  }
  for(let t=0;t<4;t++){
   c.save()
   c.translate((t%2)*w*.5+w*.25,Math.floor(t/2)*h*.5+h*.496)
   c.scale(w/200,-h/200)
   function leaf(x,y,a,L){
    const col=palettes[t]
    const dx=sin(a),dy=cos(a)
    stroke(x,y,x+dx*L,y+dy*L,.27,'#956120')
    for(let j=0;j<6;j++){
     for(const s of [-1,1]){
      if(rand()<.11)continue
      const pos=(.13+j*.148+rand()*.037)*L,b=a+s*between(.69,1.33)
      const r=between(2.05,3.7)*(1.12-.051*j)
      c.fillStyle=col[Math.floor(rand()*col.length)]
      c.beginPath();c.ellipse(x+dx*pos+sin(b)*r,y+dy*pos+cos(b)*r,r,between(.32,.59)*r,PI/2-b,0,2*PI);c.fill()
     }
    }
   }
   function twig(x,y,X,Y,d){
    let a=Math.atan2(X-x,Y-y),px=x,py=y
    const sign=rand()>.5?1:-1
    for(let i=1;i<=7;i++){
     const f=i/7,u=x+(X-x)*f+sin(f*PI)*sign*3+between(-.8,.8),v=y+(Y-y)*f+between(-.8,.8)
     stroke(px,py,u,v,d*(1-.12*i),'#59361c')
     if(i>=2&&i<=6){
      for(const s of [-1,1]){
       const b=a+s*between(.48,1.39),L=between(10,18)
       if(Math.abs(u+sin(b)*L)<44&&v+cos(b)*L<94&&v+cos(b)*L>7)leaf(u,v,b,L)
      }
     }
     px=u;py=v
    }
    leaf(X,Y,a*.65,13)
   }
   twig(0,0,between(-10,10),81,.85)
   for(const s of [-1,1]){
    twig(0,10,s*between(28,36),between(23,42),.56)
    twig(0,23,s*between(20,31),between(45,62),.51)
    twig(0,42,s*between(14,26),between(66,75),.5)
   }
   c.restore()
  }
 }
 // Transport an orthogonal frame through each bend to avoid twisting the bark.
 function wood(path,sides){
  let tangent=V(1,0,0),v=rand(),u=rand()
  for(let i=0;i<path.length;i++){
   const [center,r]=path[i]
   const axis=path[Math.min(path.length-1,i+1)][0].clone().sub(path[Math.max(i-1,0)][0]).normalize()
   if(Math.abs(axis.dot(tangent))>.96)tangent=V(0,0,1)
   const bit=axis.clone().cross(tangent).normalize()
   tangent=bit.clone().cross(axis)
   if(i)v+=.72*center.distanceTo(path[i-1][0])
   const first=bark.position.length/3
   for(let j=0;j<=sides;j++){
    const angle=2*PI*j/sides
    const n=tangent.clone().multiplyScalar(cos(angle)).addScaledVector(bit,sin(angle))
    const pos=center.clone().addScaledVector(n,r*(1+.03*sin(angle*5+u)+.028*cos(angle*3)))
    const k=first+j,l=(.83+.16*Math.sin(angle*8+u))*(r<.032?.55:1)
    bark.position.push(pos.x,pos.y,pos.z);bark.normal.push(n.x,n.y,n.z)
    bark.uv.push(u+j/sides,v);bark.color.push(l,l,l)
    if(i>0&&j<sides)bark.index.push(k-sides-1,k-sides,k,k-sides,k+1,k)
   }
  }
 }
 function stem(points,sides=9){
  const p=points.map(([x,y,z,r])=>[V(x,y,z),r])
  wood(p,sides)
  return p
 }
 // The narrow frontages here favor spreading parallel to the street.
 const base=stem([[0,-.06,0,.29],[-.01,.14,0,.22],[-.024,.32,.01,.181],[-.035,.61,.02,.17],[-.082,1.38,.021,.166],[-.176,2.24,.092,.157],[-.27,3.36,.159,.148],[-.436,4.21,.225,.155],[-.55,4.53,.284,.166],[-.572,4.75,.28,.16]],20)
 const left=stem([[-.478,4.37,.23,.117],[-.63,4.73,.293,.129],[-.846,5.11,.38,.091],[-1.156,5.42,.39,.088],[-1.34,5.76,.352,.074],[-1.466,6.443,.27,.069],[-1.81,7.03,.205,.059],[-1.88,7.54,.092,.05],[-2.24,8.35,-.14,.042],[-2.545,8.78,-.12,.029]],13)
 const right=stem([[-.53,4.47,.262,.115],[-.523,4.78,.29,.116],[-.45,5.52,.213,.102],[-.393,6.14,.28,.1],[-.135,6.67,.11,.092],[-.089,6.95,.06,.082],[.071,7.38,-.157,.07],[.307,8.145,-.134,.055],[.236,8.73,-.227,.041],[.34,9.427,-.354,.028]],13)
 function bound(p){
  p.x=Math.min(5.4,Math.max(-5.6,p.x));p.y=Math.max(4.6,Math.min(12.6,p.y));p.z=Math.max(-2.75,Math.min(4.04,p.z))
  return p
 }
 function spray(p,d,scale){
  const axis=d.clone().normalize()
  if(!axis.lengthSq())axis.set(0,1,0)
  const normal=V(between(-.84,.84),between(-.46,.46),between(.35,1))
  if(rand()<.45)normal.set(between(-1,1),between(-1,1),between(-1,1))
  const right=axis.clone().cross(normal).normalize()
  const id=Math.floor(rand()*4),first=leaves.position.length/3
  const l=between(.62,1.12)*Math.min(1.12,.82+.085*(p.y-6.5)+p.x*.017)
  const hue=between(.78,1.08)
  for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
   const q=bound(p.clone().addScaledVector(axis,v*scale).addScaledVector(right,.5*scale*u))
   const n=V(q.x*.25+u*right.x,.55+v*.82,q.z*.31+u*right.z).normalize()
   leaves.position.push(q.x,q.y,q.z);leaves.normal.push(n.x,n.y,n.z)
   const bright=l*(v?1.22:.63)
   leaves.color.push(bright,bright*hue,bright*.8)
   leaves.uv.push((id%2+(u+1)*.499+.001)*.5,1-(Math.floor(id/2)+.999-v*.998)*.5)
  }
  leaves.index.push(first,first+1,first+2,first,first+2,first+3)
 }
 function branchlet(origin,dir,scale,level){
  const radius=level===1?.018:.009
  const dx=dir.clone().normalize().multiplyScalar(scale)
  const mid=bound(origin.clone().addScaledVector(dx,.53).add(V(between(-.095,.095),between(-.068,.125),between(-.1,.1))))
  const end=bound(origin.clone().add(dx))
  wood([[origin,radius],[mid,radius*.77],[end,radius*.33]],level===1?5:4)
  const phase=rand()*PI*2
  for(let i=0;i<3;i++){
   const a=phase+2.399*i
   const away=V(cos(a),between(-.49,.77),sin(a)*.73).addScaledVector(dir,.58)
   const p=i===0?origin.clone().lerp(mid,.64):i===1?mid:end
   if(level===1)branchlet(p,away.normalize(),between(.39,.65),2)
   else spray(p,away,between(.65,1.083))
  }
  if(level===2)spray(end,dir,between(.71,1.08))
 }
 function limb(from,i,points,n=3){
  const a=from[i][0]
  const path=[[a,points[0][3]*1.16],...points.map(([x,y,z,r])=>[V(x,y,z),r])]
  wood(path,8)
  const len=path.length
  for(let j=0;j<n;j++){
   const k=Math.max(1,len-1-j),p=path[k][0]
   const d=p.clone().sub(path[k-1][0]).normalize()
   const a=(j+rand()*.6)*2.4
   const dir=d.add(V(cos(a)*.87,between(-.28,.68),sin(a)*.85)).normalize()
   branchlet(p,dir,between(.67,1.06),1)
  }
  return path
 }
 const low=limb(left,3,[[-1.56,5.47,.74,.046],[-2.18,5.67,.82,.04],[-2.53,5.71,.84,.034],[-3.18,5.87,1.12,.023],[-3.93,5.93,1.1,.015]],2)
 limb(low,2,[[-2.57,5.85,1.49,.02],[-2.91,5.99,1.99,.013]],2)
 limb(low,3,[[-3.1,5.93,.45,.024],[-3.7,6.02,-.22,.016]],2)
 const outer=limb(left,6,[[-2.38,7.21,.53,.046],[-2.97,7.58,.68,.036],[-3.58,7.67,.88,.03],[-4.43,8.06,.91,.019]])
 limb(outer,2,[[-3.21,7.93,1.25,.026],[-3.65,8.49,1.71,.021],[-3.68,8.9,1.83,.013]])
 limb(outer,3,[[-3.97,7.89,.47,.022],[-4.47,7.8,-.17,.015]],2)
 limb(left,5,[[-1.98,6.84,-.47,.043],[-2.54,6.97,-.92,.029],[-3.2,7.32,-1.37,.026],[-3.8,7.62,-1.79,.013]])
 limb(left,6,[[-1.79,7.54,1.02,.031],[-2.01,7.94,1.91,.026],[-2.61,8.48,2.56,.015]])
 limb(left,7,[[-1.61,7.91,-.51,.034],[-1.19,8.49,-1.12,.031],[-1.25,9.06,-1.38,.023],[-1.5,9.68,-1.58,.011]])
 limb(left,8,[[-2.83,8.86,-.9,.029],[-3.34,8.97,-1.3,.023],[-3.69,9.44,-1.36,.013]])
 limb(left,9,[[-2.79,9.28,.26,.027],[-2.98,9.95,.47,.021],[-3.33,10.32,.65,.012]])
 limb(left,9,[[-2.46,9.3,-.14,.024],[-2.09,9.82,.18,.018],[-1.78,10.6,.24,.014]])
 const east=limb(right,3,[[.14,6.38,.53,.062],[.55,6.67,.58,.058],[1.17,6.71,.82,.046],[1.77,6.91,.92,.04],[2.75,7.48,.96,.032],[3.39,7.69,.88,.025],[4.04,8.2,.8,.016]])
 limb(east,3,[[1.63,6.7,1.66,.033],[2.43,6.65,2.04,.022],[3.06,6.81,2.62,.013]])
 limb(east,4,[[2.22,7.61,.73,.023],[2.54,8.24,.42,.018],[2.82,8.95,.4,.013]])
 limb(east,5,[[3.41,7.27,1.57,.019],[4.04,7.5,1.91,.013]],2)
 limb(east,6,[[3.73,7.59,.13,.023],[4.08,7.78,-.49,.019],[4.59,7.8,-.94,.013]])
 limb(right,4,[[.39,6.77,-.43,.048],[1.19,6.9,-.95,.037],[1.93,7.18,-1.29,.027],[2.57,7.35,-1.89,.017]])
 limb(right,5,[[-.06,7.34,.71,.045],[.57,7.82,1.53,.039],[.88,8.2,2.08,.028],[1.06,8.83,2.64,.016]])
 const upper=limb(right,7,[[.86,8.57,.131,.041],[1.51,8.86,.18,.036],[2.15,9.45,.28,.027],[2.87,9.57,.8,.018]])
 limb(upper,3,[[2.82,9.62,-.19,.024],[3.36,9.91,-.73,.017],[3.82,10.43,-.77,.012]])
 limb(upper,2,[[1.79,9.26,-.67,.025],[2.34,9.88,-1.33,.015]])
 limb(right,8,[[-.28,9.03,.4,.031],[-.73,9.41,1.16,.023],[-1.26,9.8,1.79,.017]])
 limb(right,9,[[.12,10.02,-.98,.022],[-.03,10.89,-1.02,.016],[-.28,11.37,-.96,.01]])
 limb(right,9,[[.91,10.18,.18,.026],[1.12,10.52,.9,.022],[1.76,10.78,1.28,.016]])
 const woodMat=new T.MeshLambertMaterial({map:texture(256,448,barkTexture,true),vertexColors:true})
 const leafMat=new T.MeshLambertMaterial({map:texture(768,768,sprays,false),vertexColors:true,side:T.DoubleSide,alphaTest:.26})
 leafMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;', '')}
 finish(bark,woodMat,'Trunk and branches')
 finish(leaves,leafMat,'Autumn leaves')
 prototype=g
 return g.clone()
}
