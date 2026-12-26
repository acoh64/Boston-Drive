import {air} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {film} from './glazing/film.js'
import {interior,dimensions,packedBay} from './glazing/interior.js'

// A shared, original material atlas for the surveyed blocks. Coordinates are metres.
const {sin,cos,PI,hypot}=Math
export function dice(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export function finishes(T,detailed=false){
 const el=document.createElement('canvas'),S=512
 el.width=el.height=4*S
 const c=el.getContext('2d'),rand=dice(114)
 function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(x,y,X,Y,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function disc(x,y,s,col){c.beginPath();c.arc(x,y,s,0,PI*2);c.fillStyle=col;c.fill()}
 const pick=a=>a[Math.floor(a.length*rand())]
 for(let t=0;t<16;t++){
  c.save();c.translate((t%4)*S,(3-(t>>2))*S);c.beginPath();c.rect(0,0,S,S);c.clip()
  r(0,0,S,S,'#faf9f8')
  if(t===1)for(let j=0;j<16;j++){
   const y=j*32,g=c.createLinearGradient(0,y,0,y+32)
   for(const [v,h] of [[0,119],[.06,169],[.24,226],[.86,250],[1,255]])g.addColorStop(v,'rgb('+[h,h,h]+')')
   r(0,y,S,32,g)
   for(let q=0;q<50;q++)r(rand()*512,y+rand()*31,7+rand()*100,.6,'#44220016')
  }
  if([2,3,5,6].includes(t)){
   const [u,v]=t===2?[8,20]:t===3?[10,12]:t===5?[3,5]:[2,2]
   const w=S/u,h=S/v
   r(0,0,S,S,t===2?'#afa8a1':t===3?'#5b5b5b':'#bdbab4')
   for(let j=0;j<v;j++)for(let i=-1;i<u;i++){
    const x=(i+(j%2&&t!==6?.5:0))*w,y=j*h,b=t===2?2:t===3?.65:.79
    const z=Math.round(254-rand()*(t===2?57:t===3?55:13))
    r(x+b,y+b,w-2*b,h-2*b,'rgb('+[z,z,z]+')')
    r(x+b,y+b,w-2*b,1.5,'#ffffff77');r(x,y+h-b,w,1.4,'#17110a55')
    for(let q=0;q<(t===2?23:70);q++)r(x+rand()*w,y+rand()*h,rand()*9,rand()*3,'#38291412')
    if(t===6)for(let a of [.08,.92])for(let b of [.16,.84])disc(x+w*a,y+h*b,1.8,'#453f3985')
   }
  }
  if(t===4)for(let q=0;q<18000;q++)r(rand()*512,rand()*512,rand()*5,rand()*4,rand()>.25?'#60565226':'#3e372b55')
  if(t===7)for(let j=0;j<32;j++){r(0,j*16,512,4,'#373f47');r(0,j*16+4,512,4,'#999999')}
  if(t===8||t===11){
   const g=c.createLinearGradient(0,0,108,512)
   for(const [n,col] of [[0,'#657e93'],[.43,'#526574'],[.66,'#38444a'],[1,'#1b2933']])g.addColorStop(n,col)
   r(0,0,512,512,g)
   for(let j=0;j<13;j++){
    const x=j*55-65,y=rand()*184+127
    r(x,y,72,512,'#10202b27')
    for(let q=0;q<6;q++)r(x+14,y+9+q*43,25,27,'#9f9e901e')
   }
   if(t===8){
    r(0,0,512,126,'#aba69980')
    for(let j=0;j<126;j+=5)r(0,j,512,2,'#e7e1d730')
    for(let j=0;j<640;j++){const a=rand()*6.28,l=rand()**.6*149;disc(385+cos(a)*l*1.2,296+sin(a)*l,rand()*12,'#141f1b45')}
    r(0,247,512,17,'#1a2023');r(0,248,512,6,'#737577')
   }
   for(const x of [0,495])r(x,0,17,512,'#202324')
   for(const y of [0,498])r(0,y,512,14,'#202324')
   for(let j=0;j<24;j++)r(0,j*2,512,2,'rgba(9,9,6,'+(.47-j*.019)+')')
  }
  if(t===9||t===12||t===13){
   c.clearRect(0,0,512,512)
   if(t===9){
    disc(256,252,250,'#d9d5cd');r(6,252,500,260,'#d9d5cd')
    disc(256,252,218,'#232830');r(38,252,436,218,'#232830')
    for(let i=-10;i<=10;i++)for(let j=-10;j<11;j++){
     if(i*i+Math.min(0,j)**2>91)continue
     r(246+i*21,242+j*21,18,18,pick(['#455d78','#465062','#946446','#8998a4','#5a4252','#217297']))
    }
    for(const x of [180,319])r(x,65,13,410,'#b5b2ac')
    r(40,262,430,9,'#c2bca9')
   }else{
    disc(256,256,255,'#ded6c6');disc(256,256,238,'#6d645a');disc(256,256,223,t===12?'#282b36':'#edebe3')
    for(let i=0;i<12;i++){
     const u=cos(i*PI/6),v=sin(i*PI/6)
     if(t===12){
      disc(256+u*157,256+v*157,39,'#ddd2b6');disc(256+u*157,256+v*157,31,'#445475')
      disc(256+u*157,256+v*157,17,i%2?'#a5543d':'#7d9ea5')
      line(256,256,256+u*126,256+v*126,9,'#c9ad77')
     }else line(256+u*178,256+v*178,256+u*210,256+v*210,13,'#221b19')
    }
    if(t===12){disc(256,256,76,'#cec1b0');disc(256,256,64,'#35627d');disc(256,256,32,'#996049')}
    else {line(256,256,394,171,12,'#251c1a');line(256,256,161,204,20,'#251c1a')}
   }
  }
  if(t===10)for(const x of [36,272])for(const [y,h] of [[35,175],[248,228]]){
   r(x,y,204,h,'#777');r(x+7,y+4,191,h-11,'#eee');r(x+15,y+9,175,h-20,'#bbb');r(x+18,y+13,170,h-29,'#ddd')
  }
  if(t===14){
   c.font='bold 19px Times New Roman';c.textAlign='center'
   c.scale(.94,16);c.fillStyle='#4c4237';c.fillText('M A S S A C H U S E T T S   I N S T I T U T E   O F   T E C H N O L O G Y',272,22,504)
  }
  if(t===15){
   c.clearRect(0,0,512,512)
   for(let j=0;j<1700;j++){
    const a=rand()*6.284,l=rand()**.54*225
    const z=Math.round(82+rand()*92+l*.3-sin(a)*l*.27)
    disc(256+l*cos(a),260+l*sin(a),6+rand()*19,'rgb('+[z,z,z]+')')
   }
  }
  const im=c.getImageData((t%4)*S,(3-(t>>2))*S,S,S)
  for(let j=0;j<im.data.length;j+=4){
   const a=(rand()-.5)*([2,4,6].includes(t)?39:16)
   for(let k=0;k<3;k++)im.data[j+k]+=a
  }
  c.putImageData(im,(t%4)*S,(3-(t>>2))*S);c.restore()
 }
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.39})
 mat.userData.architectureAtlas=true
 mat.userData.furnished=detailed
 mat.customProgramCacheKey=()=> 'Boston surveyed windows v1'
 mat.onBeforeCompile=s=>{
  s.uniforms.uWindowNight=nightMix
  s.uniforms.uPlanterSeason=air.bdSeason
  s.uniforms.uRoofSun=air.bdSun
  s.uniforms.uRoofSnow=air.bdSnow
  s.vertexShader='attribute float finishId; varying float fId; varying vec3 bwSize; varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfId=finishId;site=(modelMatrix*vec4(position,1.)).xyz;')
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',dimensions)
  s.fragmentShader=film(s)+interior(s)+'uniform vec3 uRoofSun; uniform float uWindowNight,uPlanterSeason,uRoofSnow; varying float fId; varying vec3 bwSize; varying vec3 site;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   float code=floor(fId+.5);
   float fid=mod(code,16.),roomId=floor(code/16.);
   vec2 st=vec2(mod(fid,4.),floor(fid*.25));
   vec2 uv=fid<7.5?fract(vMapUv):clamp(vMapUv,.002,.998);
   vec2 dx=dFdx(vMapUv)*.244,dy=dFdy(vMapUv)*.244;
   float m=max(length(dx),length(dy));
   float bias=min(1.,.019/max(m,.00001));
   vec4 tile=textureGrad(map,(st+.011+.978*uv)*.25,dx*bias,dy*bias);
   // Bloom heads and trailing stems are separate from the evergreen
   // foliage. Winter leaves only the branches and greens in the boxes.
   if(code==79.){
    if(uPlanterSeason>2.5)discard;
    if(uPlanterSeason>1.5)tile.rgb*=vec3(1.,.66,.37);
   }
   if(fid==14.)tile=textureLod(map,(st+.011+.978*uv)*.25,.4);
   if(fid==2.)tile.rgb+=vec3(.11,.095,.089)*(1.-smoothstep(.40,.56,tile.r));
   if(code==96.){
    // Monocrystalline panel cells with an AA collector grid and a
    // skylight sheen. Weather and incidence affect the same rows.
    vec2 cells=vMapUv*vec2(6.,10.);
    vec2 grid=min(fract(cells),1.-fract(cells))/max(fwidth(cells),vec2(.0001));
    vec2 seam=min(fract(vMapUv),1.-fract(vMapUv))/max(fwidth(vMapUv),vec2(.0001));
    float lines=1.-smoothstep(.0,1.08,min(grid.x,grid.y));
    float edge=1.-smoothstep(.0,1.34,min(seam.x,seam.y));
    float detail=1.-smoothstep(.25,1.46,max(fwidth(cells.x),fwidth(cells.y)));
    vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
    vec3 ray=reflect(normalize(site-cameraPosition),n);
    float sun=pow(max(0.,dot(ray,uRoofSun)),117.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.154,.175,.234),lines*.534*detail);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.318,.347,.376),edge*.84);
    totalEmissiveRadiance+=(vec3(.041,.069,.123)*max(0.,ray.y)+
     vec3(.78,.691,.549)*sun)*(1.-uWindowNight)*(1.-uRoofSnow);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.691,.784),uRoofSnow*.77);
   }else if(fid==8.||fid==11.){
    vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
    vec3 ray=reflect(normalize(site-cameraPosition),n);
    vec2 margin=min(uv,1.-uv);
    float d=min(margin.x,margin.y);
    #ifdef BW_ROOMS
     if(bwSize.x>.01&&abs(n.y)<.07&&dot(site-cameraPosition,site-cameraPosition)<228.*228.){
      float px=length(fwidth(site))*.49;
      float blur=clamp(px/min(bwSize.x,bwSize.y),.006,.214);
      vec2 size=bwSize.xy;
      float id=(floor(bwSize.z*2048.+.5)+.5)/2048.;
      float office=fid==11.?1.:0.,shop=step(8.,roomId);
      float drapes=fract(id*5.371);
      float power=max(shop,step(3.5,mod(roomId,8.)))*(.69+.589*fract(id*14.216))*(.055+.92*uWindowNight);
      vec3 lit=mix(vec3(1.,.461,.197),vec3(1.,.849,.607),fract(id*7.536));
      if(office>.5&&id>.529)lit=vec3(.72,.833,.975);
      vec3 eye=normalize(site-cameraPosition);
      vec3 inward=vec3(eye.x*n.z-eye.z*n.x,eye.y,abs(dot(eye,n)));
      vec3 lighting=bwHome((uv*2.-1.)*size,size,inward,id,office,shop,power,drapes,lit,px,uWindowNight);
      vec3 sky=mix(vec3(.215,.194,.181),vec3(.462,.627,.811),smoothstep(.023,.36,ray.y));
      sky=mix(sky,vec3(.015,.026,.044),uWindowNight);
      float shine=.178+.129*office+.521*pow(max(0.,1.-inward.z),2.51);
      vec3 front=bwReflect(site,n,ray,sky)*vec3(.763,.881,.964);
      vec3 pane=mix(lighting,front,shine);
      float line=fid==8.?smoothstep(.016-blur,.022+blur,abs(uv.y-.5)):1.;
      float frame=line*smoothstep(.026-blur,.041+blur,d);
      float bevel=.571+.429*smoothstep(.019,.134,d);
      float darken=1.-.156*(1.-smoothstep(.02,.134,1.-uv.y));
      vec3 contour=tile.rgb*(.77-.47*frame);
      tile.rgb=mix(contour,vec3(.021,.023,.026),frame);
      totalEmissiveRadiance=mix(vec3(0.),pane*darken*bevel,frame);
     }else
    #endif
    {
     float clouds=sin(ray.x*21.+ray.z*28.+site.z*.08)*.014;
     // A street-wide reflection moves across panes together. Vary the
     // interior exposure by bay, rather than repeating a skyline per sash.
     vec3 bay=site-vec3((uv.x-.5)*n.z,uv.y*1.5,-(uv.x-.5)*n.x);
     float windowLight=.84+.21*sin(bay.x*1.91+bay.z*.67+bay.y*1.96);
     vec2 mirror=vec2((site.x+site.z)*.07+ray.x+ray.z,ray.y+site.y*.014);
     float block=floor(mirror.x*3.);
     float skyline=.04+sin(block*23.)*.082;
     float air=smoothstep(skyline-.021,skyline+.009,mirror.y);
     tile.rgb*=windowLight*vec3(1.,.97,.92);
     vec2 cell=fract(mirror*vec2(24.,31.));
     float sash=step(.25,cell.x)*step(.38,cell.y)*(1.-smoothstep(.07,.4,length(fwidth(mirror))*24.));
     float glow=smoothstep(.81,1.,sin(dot(bay,vec3(.66,1.94,.34))));
     tile.rgb+=vec3(.51,.75,1.)*(.016+clouds+.145*air+.117*smoothstep(-.26,.44,ray.y));
     tile.rgb+=vec3(.076,.076,.07)*(1.-air)*sash+vec3(.107,.061,.022)*glow*(1.-uv.y);
     if(uWindowNight>0.){
      // Keep the reflected skyline in motion, replacing the daytime
      // highlight with spots of light from the block across the street.
      float reflectLamp=(1.-air)*sash*step(.54,sin(block*71.+floor(mirror.y*31.)*4.));
      vec3 glassAtNight=tile.rgb*vec3(.061,.113,.165)+reflectLamp*vec3(.021,.015,.009);
      tile.rgb=mix(tile.rgb,glassAtNight,uWindowNight);
      // Stable per-panel lighting. The scene behind the glass slides a
      // little with view direction, while blinds and frame stay put.
      float shop=step(8.,roomId);
      float seed=mod(roomId,8.);
      float occupied=max(shop,step(3.5,seed));
      vec2 edge=min(uv,1.-uv);
      float clearPane=smoothstep(.023,.052,min(edge.x,edge.y));
      float sashPane=1.-smoothstep(.013,.021,abs(uv.y-.499));
      if(fid==8.)clearPane*=1.-sashPane;
      vec2 inner=uv+vec2(dot(ray.xz,n.zx*vec2(1.,-1.)),ray.y)*.15;
      float falloff=.43+.54*smoothstep(.03,.64,inner.y);
      float slats=fid==8.?1.-.47*smoothstep(.735,.76,uv.y):1.;
      float curtain=.59+.41*smoothstep(.03,.20,min(inner.x,1.-inner.x));
      float horizon=smoothstep(.05,.22,inner.y+.034*sin(inner.x*14.));
      vec2 towardLamp=(inner-vec2(.24+fract(seed*.315)*.52,.73))*vec2(3.3,5.);
      float pool=1./(1.+dot(towardLamp,towardLamp)*2.5);
      float bulb=smoothstep(.875,.998,pool)*shop;
      float cct=fract(seed*.323+.29);
      vec3 lightColor=mix(vec3(1.,.395,.129),vec3(1.,.82,.58),cct);
      if(seed==5.&&fid==11.)lightColor=vec3(.725,.87,1.);
      float brightness=(.183+.26*fract(seed*.613)+.112*shop);
      float interior=brightness*falloff*(.38+.62*horizon)*curtain;
      interior+=(.26+.33*shop)*pool+.85*bulb;
      vec3 room=occupied*interior*slats*lightColor*(.38+.62*vColor.rgb);
      totalEmissiveRadiance+=uWindowNight*clearPane*(room+glassAtNight*.36);
     }
     float visible=smoothstep(.033,.053,d)*(fid==8.?smoothstep(.019,.029,abs(uv.y-.5)):1.);
     vec3 street=bwReflect(site,n,ray,vec3(0.));
     float angle=1.-min(1.,abs(dot(normalize(site-cameraPosition),n)));
     totalEmissiveRadiance+=street*(.186+.351*angle*angle)*vec3(.84,.93,.98)*visible;
    }
   }else if(uWindowNight>0.){
    if(fid==0.&&roomId>0.)totalEmissiveRadiance+=uWindowNight*vColor.rgb*(roomId==1.?1.94:1.03);
    if(fid==13.||fid==12.||fid==9.)totalEmissiveRadiance+=uWindowNight*tile.rgb*vColor.rgb*(fid==13.?.67:.22);
   }
   diffuseColor*=tile;
  `)
 }
 return mat
}

// Transparent panes over actual shop interiors use their own painted
// reflection shaders. Keep the reflections moving, dim the daytime sky
// and let the display or bar behind the sheet of glass show through.
export function nightGlass(material){
 const apply=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.userData.nightProvided=true
 material.customProgramCacheKey=()=>key+'|night glass v1'
 material.onBeforeCompile=function(s,renderer){
  apply.call(this,s,renderer)
  s.uniforms.uWindowNight=nightMix
  s.uniforms.uPlanterSeason=air.bdSeason
  s.uniforms.uRoofSun=air.bdSun
  s.uniforms.uRoofSnow=air.bdSnow
  const defs='varying vec3 bwP,bwNormal;\n'
  s.vertexShader=defs+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bwNormal=mat3(modelMatrix)*normal;bwP=(modelMatrix*vec4(position,1.)).xyz;
  `)
  s.fragmentShader=film(s)+defs+'uniform vec3 uRoofSun; uniform float uWindowNight,uPlanterSeason,uRoofSnow;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight*=mix(vec3(1.),vec3(.078,.118,.219),uWindowNight);
   diffuseColor.a*=1.-.50*uWindowNight;
   #include <opaque_fragment>
  `).replace('#include <tonemapping_fragment>',`
   vec3 bn=normalize(bwNormal),bi=normalize(bwP-cameraPosition);
   vec3 reflectedGlass=bwReflect(bwP,bn,reflect(bi,bn),gl_FragColor.rgb);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,reflectedGlass*vec3(.86,.934,.986),.914);
   #include <tonemapping_fragment>
  `)
 }
}
export function batch(T,material,wrap=false){
 const pos=[],uv=[],tags=[],col=[],index=[],cache=new Map()
 function poly(points,color,t=0,u=null,light=1){
  const i=pos.length/3
  if(!cache.has(color))cache.set(color,new T.Color(color))
  const C=cache.get(color)
  // Only this atlas packs lighting into the spare half of the finish
  // byte. 8 and 11 are windows. Choose a stable room by its sill before
  // terrain draping so an uphill shop doesn't turn into an apartment.
  // Finish 16 is a lamp and 32 is a backlit sign, both on plain tile 0.
  if((t===8||t===11)&&material?.userData?.architectureAtlas){
   const [x,y,z]=points[0]
   const seed=Math.imul(Math.round(x*11),0x5bd1e995)^Math.imul(Math.round(z*13),0x27d4eb2d)^Math.imul(Math.round(y*8),0x45d9f3b)
   if(!u&&points.length===4&&material.userData.furnished)u=packedBay(points,seed)
   t+=16*((seed>>>29)+(t===11&&y<1.75?8:0))
  }
  for(let k=0;k<points.length;k++){
   const p=points[k],v=Array.isArray(light)?light[k]:light
   pos.push(p[0],p[1],p[2]);tags.push(t)
   col.push(Math.min(255,C.r*255*v),Math.min(255,C.g*255*v),Math.min(255,C.b*255*v))
   uv.push(u?u[k*2]:+(k===1||k===2),u?u[k*2+1]:+(k>1))
  }
  index.push(i,i+1,i+2)
  if(points.length===4)index.push(i,i+2,i+3)
 }
 const frame=(x,z,u=1,v=0,datum=0)=>{
  function p(a,y,d){return [x+a*u-d*v,datum+y,z+a*v+d*u]}
  function panel(a,y,d,w,h,c,t=0,l=1){
   const L=a-w*.5,R=a+w*.5
   poly([p(L,y,d),p(R,y,d),p(R,y+h,d),p(L,y+h,d)],c,t,t>0&&t<7?[0,0,w/2.4,0,w/2.4,h/2.4,0,h/2.4]:null,l)
  }
  function block(a,y,d,w,h,b,c,t=0,l=1){
   const L=a-w*.5,R=a+w*.5,F=d+b*.5,B=d-b*.5,Y=y+h
   const A=p(L,y,F),D=p(R,y,F),E=p(R,Y,F),G=p(L,Y,F),J=p(L,y,B),K=p(R,y,B),M=p(R,Y,B),O=p(L,Y,B)
   const U=t?[0,0,w/2.4,0,w/2.4,h/2.4,0,h/2.4]:null
   poly([A,D,E,G],c,t,U,[l*.86,l*.86,l,l]);poly([K,J,O,M],c,t,U,l)
   // Interior materials use room-space projection, including floors and ceilings.
   const aux=wrap?t:0
   poly([J,A,G,O],c,aux,null,l*.86);poly([D,K,M,E],c,aux,null,l*.86)
   poly([G,E,M,O],c,aux,null,l);poly([J,K,D,A],c,aux,null,l*.66)
  }
  function beam(a,b,r,c,steps=5){
   const A=new T.Vector3(...p(...a)),B=new T.Vector3(...p(...b))
   const dir=B.clone().sub(A).normalize(),n=new T.Vector3(Math.abs(dir.y)>.98?1:0,Math.abs(dir.y)>.98?0:1,0).cross(dir).normalize().multiplyScalar(r),m=n.clone().cross(dir)
   let q,w
   for(let j=0;j<=steps;j++){
    const t=j*2*PI/steps,k=n.clone().multiplyScalar(cos(t)).addScaledVector(m,sin(t))
    const e=A.clone().add(k).toArray(),f=B.clone().add(k).toArray()
    if(q)poly([q,w,f,e],c)
    q=e;w=f
   }
  }
  function lathe(a,d,rings,c,N=28,t=0){
   for(let k=1;k<rings.length;k++){
    const [r,y]=rings[k-1],[R,Y,tone,finish=t]=rings[k]
    for(let j=0;j<N;j++){
     const q=j*PI*2/N,s=(j+1)*PI*2/N
     const pt=(h,l,b)=>p(a+h*sin(b),l,d+h*cos(b))
     poly([pt(r,y,q),pt(r,y,s),pt(R,Y,s),pt(R,Y,q)],tone??c,finish,t?[j/4,y/3,(j+1)/4,y/3,(j+1)/4,Y/3,j/4,Y/3]:null)
    }
   }
  }
  return {p,panel,block,beam,lathe}
 }
 function mesh(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  g.setAttribute('finishId',new T.Uint8BufferAttribute(tags,1))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.receiveShadow=m.castShadow=true;m.name=name
  return m
 }
 // Mesh construction copies these staging arrays into typed attributes.
 // A room that retains its builder for reflections can release them early.
 function clear(){
  pos.length=uv.length=tags.length=col.length=index.length=0
  cache.clear()
 }
 return {poly,frame,mesh,clear}
}
