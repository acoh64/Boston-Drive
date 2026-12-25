// The garden is laid out in metres along the street elevation. A small
// procedural atlas lets the foliage retain its irregular silhouette up close.
export function makePlanting(T) {
 const group=new T.Group()
 group.name='Front garden'
 let seed=38501
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const {sin,cos,sqrt,PI,abs}=Math, tau=2*PI, ground=.17
 const vary=(a,b)=>a+(b-a)*rand()
 const pick=a=>a[Math.floor(rand()*a.length)]
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 const plus=(p,x,y,z)=>vec(p.x+x,p.y+y,p.z+z)
 const atlas=document.createElement('canvas')
 atlas.width=1024;atlas.height=512
 const ctx=atlas.getContext('2d')
 const gray=v=>{v=Math.min(255,Math.round(v));return 'rgb('+v+','+v+','+v+')'}
 function line(x,y,a,b,w,g){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b)
  ctx.strokeStyle=gray(g);ctx.lineWidth=w;ctx.stroke()
 }
 function ellipse(x,y,w,h,a,g){
  ctx.fillStyle=gray(g);ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,tau);ctx.fill()
 }
 function broad(x,y,a,w,h,g){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(w,h)
  for(const side of [1,-1]){
   ctx.fillStyle=gray(g*(side>0?.84:1))
   ctx.beginPath();ctx.moveTo(0,0)
   for(let j=1;j<30;j++){
    const t=j/30
    ctx.lineTo(side*(1-.26*t)*sin(PI*Math.pow(t,.77))*(j%2?.46:.51),-t)
   }
   ctx.lineTo(0,-1);ctx.closePath();ctx.fill()
  }
  ctx.restore()
  line(x,y,x+h*sin(a),y-h*cos(a),.025*h,g*1.18)
  for(const s of [1,-1])for(let j=1;j<5;j++){
   const l=j*.16*h,k=s*w*(.34-j*.023)
   line(x+l*sin(a),y-l*cos(a),x+(l+h*.14)*sin(a)+k*cos(a),y-(l+h*.14)*cos(a)+k*sin(a),.013*h,g*1.075)
  }
 }
 function frond(x,y,a,h,n,g){
  const ux=sin(a),uy=-cos(a)
  line(x,y,x+ux*h,y+uy*h,h*.036,g*.74)
  for(let i=1;i<=n;i++)for(const sign of [1,-1]){
   const t=(i-rand()*.45)/n,phi=a+sign*vary(.24,.76),len=h*(1.3-t)*vary(.14,.45)
   const X=x+t*h*ux,Y=y+t*h*uy,c=g*vary(.83,1.08)
   line(X,Y,X+len*sin(phi),Y-len*cos(phi),h*.033,c)
   for(let j=0;j<5;j++){
    const f=(j+.2)/5,angle=phi+(j%2?1:-1)*.4
    ellipse(X+len*f*sin(phi),Y-len*f*cos(phi),h*.032,h*vary(.061,.107),angle,c*vary(.9,1.22))
   }
  }
 }
 for(let id=0;id<8;id++){
  ctx.save();ctx.translate(256*(id%4),id>=4?256:0)
  ctx.beginPath();ctx.rect(6,6,244,244);ctx.clip();ctx.lineCap='round'
  if(id<2){
   line(128,247,132,50,8,131)
   for(let j=0;j<11;j++){
    const k=1-j/12,phi=(j%2?1:-1)*vary(.26,1.12)*k
    frond(128+vary(-9,9),222-12*j,phi,vary(77,122),8,157+(1-k)*61)
   }
   frond(128,181,vary(-.12,.12),145,11,211)
  }else if(id===2){
   // Dried, four-sepal hydrangea florets on a gently irregular dome.
   for(let i=0;i<136;i++){
    const r=94*(1-i/136)**.54,a=i*2.3999,d=vary(8,14)
    const x=127+cos(a)*r+vary(-7,7),y=127+sin(a)*r+vary(-7,7)
    const g=122+.49*(194-y)+i*.35+vary(-32,24)
    ellipse(x,y,d,d,0,g*.57)
    for(let j=0;j<4;j++){
     const p=a+j*PI*.5
     ellipse(x+sin(p)*d*.77,y-cos(p)*d*.77,d*.68,d*.91,p,g*vary(.87,1.14))
    }
    ellipse(x,y,2,2,0,g*.54)
   }
  }else if(id===3){
   broad(126,243,-.013,215,230,220)
  }else if(id===4){
   // Rosettes at the edge of the flower beds.
   for(let i=0;i<17;i++)broad(126+vary(-19,19),238-rand()*30,vary(-1.33,1.33),vary(33,60),vary(68,122),vary(110,188))
   for(let i=0;i<8;i++)broad(124+vary(-15,15),210-i*14,vary(-.84,.84),vary(30,56),vary(61,104),vary(154,240))
  }else if(id===5){
   for(let j=0;j<41;j++){
    const x=127+vary(-15,15),s=vary(-1,1),h=vary(110,207)
    ctx.beginPath();ctx.moveTo(x,243)
    ctx.quadraticCurveTo(x+34*s,246-h,x+107*s,232-h+103*s*s)
    ctx.quadraticCurveTo(x+29*s,255-h,x-6,243)
    ctx.closePath();ctx.fillStyle=gray(vary(123,255));ctx.fill()
   }
  }else if(id===6){
   line(119,246,138,70,5,158)
   for(const a of [-1.46,1.46,-.76,.76,0])broad(128,159,a,abs(a)>1?86:108,abs(a)>1?103:147,vary(175,235))
  }else {
   // Greyscale undergrowth broken up by clusters of scale-like needles.
   ctx.fillStyle=gray(124);ctx.fillRect(0,0,256,256)
   for(let i=0;i<1300;i++)ellipse(rand()*256,rand()*256,vary(1.5,5),vary(3,13),vary(-.8,.8),vary(92,216))
  }
  ctx.restore()
 }
 const map=new T.CanvasTexture(atlas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const make=()=>({p:[],n:[],uv:[],c:[],idx:[]})
 const bed=make(), flora=make(), shade=make(),ink=new T.Color()
 function put(buf,p,n,col,light,id,u,v){
  buf.p.push(p.x,p.y,p.z);buf.n.push(n.x,n.y,n.z)
  ink.set(col).multiplyScalar(light).toArray(buf.c,buf.c.length)
  if(id===-1)buf.uv.push(u,v)
  else buf.uv.push(((id%4)+.018+.964*u)/4,1-(Math.floor(id/4)+.982-.964*v)/2)
 }
 function quad(buf,p,u,v,n,c,f,id,bottom=.67,top=1){
  const first=buf.p.length/3
  for(let j=0;j<4;j++){
   const a=j===1||j===2?1:-1,b=j>=2?1:0
   const q=p.clone().addScaledVector(u,a).addScaledVector(v,b)
   put(buf,q,n,c,f*(b?top:bottom),id,(a+1)/2,b)
  }
  buf.idx.push(first,first+1,first+2,first,first+2,first+3)
 }
 function stem(a,b,w,W,color,sides=4){
  const d=b.clone().sub(a).normalize()
  const u=vec(d.y,-d.x,0).normalize()
  const v=vec(0,0,0).crossVectors(d,u)
  const first=bed.p.length/3
  for(let i=0;i<sides;i++){
   const normal=u.clone().multiplyScalar(cos(i*tau/sides)).addScaledVector(v,sin(i*tau/sides))
   for(let j=0;j<2;j++){
    const p=(j?b:a).clone().addScaledVector(normal,j?W:w)
    put(bed,p,normal,color,j?1:.53,-1,0,0)
   }
   const l=first+2*i,r=first+2*((i+1)%sides)
   bed.idx.push(l,r,l+1,l+1,r,r+1)
  }
 }
 const up=vec(0,1,0)
 function foot(x,z,w,d){
  quad(shade,vec(x,ground+.005,z+d),vec(w,0,0),vec(0,0,-d*2),up,0x190f08,1,-1,1,1)
 }
 const cedar=[0x285137,0x315638,0x37623c,0x426439,0x3f6042,0x526e40,0x314f32]
 function cypress(x,h,z){
  const taper=t=>Math.pow(1-t,.65)*(.77+.23*Math.min(1,t*6))
  const w=vary(.32,.42),bend=vary(-.095,.095),base=ground+.26
  const at=(t,a,r)=>vec(x+bend*t+r*cos(a),base+(h-.26)*t,z+r*sin(a)*.85)
  stem(vec(x,ground,z),at(.92,0,0),.05,.009,0x664837,6)
  foot(x,z,.64,.56)
  // A shaded core stops thin sprigs disappearing at distant mip levels.
  const start=flora.p.length/3
  for(let i=0;i<=11;i++){
   const t=i/11
   for(let j=0;j<=10;j++){
    const a=(j%10)*tau/10,tint=.54+.69*t
    const p=at(t,a,taper(t)*w*(i===0?.35:vary(.58,.9)))
    put(flora,p,vec(cos(a),.15+t*.24,sin(a)).normalize(),0x3b634a,tint,7,(j%2),i%2)
    if(i<11&&j<10){
     const k=start+i*11+j
     flora.idx.push(k,k+11,k+1,k+1,k+11,k+12)
    }
   }
  }
  for(let i=0;i<244;i++){
   const t=(i+rand())/244*.987,a=i*2.39996+rand()*.41,s=taper(t)
   const root=at(t,a,w*s*vary(.26,.58)*Math.min(1,.45+t*9))
   const f=a+vary(-.56,.56)
   const reach=s*w*vary(.41,.85),length=Math.min((1-t)*(h-.26)*vary(.54,.9),h*vary(.075,.171))
   const hor=vec(sin(f),vary(-.37,.37),-cos(f)).multiplyScalar(w*(.10+.97*s)*vary(.27,.56))
   const normal=vec(cos(f),vary(.11,.96),sin(f)).normalize()
   quad(flora,root,hor,vec(reach*cos(a),length,reach*sin(a)),normal,pick(cedar),vary(.81,1.3)*(.73+t*.61),i%2,.52,1.43)
  }
 }
 for(const [x,h] of [[-11.2,2.9],[-6.48,2.42],[-2,2.33],[2.53,2.51],[7.26,2.36],[11.8,2.71]])cypress(x,h,1.8)

 const foliage=[0x93a04f,0x97973e,0x729149,0x6d7831,0xaa8833,0x8c6136,0x849348,0xaf743e]
 const flowers=[0xf3d8ae,0xf1cf98,0xe6b99b,0xf1d6b0,0xe1c5ad,0xc38f74]
 function hydrangea(x,z,h){
  foot(x,z,.57,.39)
  const origin=vec(x,ground,z)
  for(let i=0;i<17;i++){
   const a=i*2.4,r=.23*rand(),u=vec(sin(a),0,-cos(a)).multiplyScalar(vary(.106,.17))
   const v=vec(cos(a)*.19,h*vary(.32,.73),sin(a)*.19)
   const n=vec(cos(a),.6,sin(a)).normalize()
   quad(flora,plus(origin,r*cos(a),0,r*sin(a)),u,v,n,pick(foliage),.98,4,.5,1.08)
  }
  for(let j=0;j<12;j++){
   const angle=j*2.39996,r=vary(.25,.42)*Math.sqrt(j/12)
   const elbow=plus(origin,r*cos(angle)*.38,h*.31,r*sin(angle)*.29)
   const tip=plus(origin,r*cos(angle),h*vary(.79,1.07)-.35*r,r*sin(angle)*.8)
   stem(origin,elbow,.011,.007,0x6e5635,3)
   stem(elbow,tip,.007,.003,0x947041,3)
   for(let k=0;k<6;k++){
    const a=angle+1.55*k,len=vary(.118,.217)
    const root=elbow.clone().lerp(tip,k*.136+.036)
    const delta=vec(cos(a),vary(-.71,.82),sin(a)).multiplyScalar(len)
    const normal=vec(.67*cos(a),1,.67*sin(a)).normalize()
    quad(flora,root,vec(sin(a),vary(-.38,.38),-cos(a)).multiplyScalar(.41*len),delta,normal,pick(foliage),vary(.71,1.24),3)
   }
   if(j%3===1)continue
   const d=vary(.112,.169),color=pick(flowers)
   for(let k=0;k<3;k++){
    const a=angle+tau*k/3,n=vec(cos(a),.53,sin(a)).normalize()
    const u=vec(sin(a),0,-cos(a)).multiplyScalar(d*.57)
    const v=vec(-cos(a)*.39,.924,-sin(a)*.39).multiplyScalar(d)
    const base=tip.clone().addScaledVector(v,-.37).addScaledVector(n,.108*d)
    quad(flora,base,u,v,n,color,vary(.92,1.28),2,.7,1.25)
   }
  }
 }
 for(const center of [-9,.15,9.3]){
  for(let i=-1;i<=1;i++)hydrangea(center+i*.87,2.12+rand()*.17,vary(.55,.79)-.09*abs(i))
 }
 for(const [lo,hi] of [[-11.85,-5.68],[-2.89,3.59],[6.25,12.46]]){
  for(let j=0;j<24;j++){
   const x=lo+.24+(hi-lo-.48)*(j+rand()*.82)/24,z=vary(2.48,2.7)
   const grass=j%4===0,h=grass?vary(.21,.43):vary(.128,.242)
   const c=grass?pick([0xaf975a,0xc6af67,0xaaa45b]):pick([0x658246,0x7f964a,0x405d37,0x67823f])
   foot(x,z,.28,.185)
   for(let i=0;i<7;i++){
    const a=i*2.4+rand()*.42,u=vec(sin(a),0,-cos(a)).multiplyScalar(h*vary(.45,.79))
    const v=vec(cos(a)*.49,vary(.64,1.2),sin(a)*.49).multiplyScalar(h)
    const n=vec(cos(a),.8,sin(a)).normalize()
    quad(flora,vec(x,ground,z),u,v,n,c,vary(.92,1.35),grass?5:4,.61,1.16)
   }
  }
  // Loose autumn leaves follow the front curb and tuck under the shrubs.
  for(let i=0;i<150;i++){
   const x=vary(lo+.114,hi-.114),z=i%3?vary(1.73,2.85):vary(2.68,2.865)
   const p=vec(x,ground+vary(.009,.031),z),a=rand()*tau,len=vary(.047,.122)
   const u=vec(sin(a),vary(-.057,.057),-cos(a)).multiplyScalar(.44*len)
   const v=vec(cos(a),vary(.02,.13),sin(a)).multiplyScalar(len)
   const c=pick([0xa04719,0xedaf32,0xcb6a19,0x957039,0x904019,0xa97627,0xe1a12d])
   quad(flora,p,u,v,up,c,vary(.65,1.16),rand()<.6?6:3)
  }
 }
 const leaves=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.34,side:T.DoubleSide})
 // Sprays use outward crown normals on both sides for soft backlighting.
 leaves.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('normal *= faceDirection;','')}
 const soft=document.createElement('canvas')
 soft.width=soft.height=64
 const sc=soft.getContext('2d'),shadow=sc.createRadialGradient(32,32,1,32,32,31)
 shadow.addColorStop(0,'rgba(255,255,255,.62)');shadow.addColorStop(.55,'rgba(255,255,255,.32)');shadow.addColorStop(1,'rgba(255,255,255,0)')
 sc.fillStyle=shadow;sc.fillRect(0,0,64,64)
 function mesh(name,b,material){
  const g=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(b.idx);g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name=name;m.receiveShadow=m.castShadow=b!==shade;group.add(m)
 }
 mesh('Woody stems',bed,new T.MeshLambertMaterial({vertexColors:true}))
 mesh('Cypress and hydrangea',flora,leaves)
 mesh('Garden contact shade',shade,new T.MeshBasicMaterial({vertexColors:true,map:new T.CanvasTexture(soft),transparent:true,depthWrite:false}))
 return group
}
