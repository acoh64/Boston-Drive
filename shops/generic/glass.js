// A single streamed page carries the sign, the rear and side walls,
// a cutout layer of furniture and the street number. The desktop
// variant uses three unsigned shorts, leaving the mobile mesh alone.
export function roomData(T,geometry,panes){
 const data=new Uint16Array(geometry.attributes.position.count*3)
 for(const [i,w,h,code] of panes){
  const tag=[Math.round(w*512),Math.round(h*4096),code]
  for(let j=0;j<4;j++)data.set(tag,(i+j)*3)
 }
 geometry.setAttribute('shopRoom',new T.Uint16BufferAttribute(data,3))
}

export function displayShader(s,cols,rows,W,H){
 s.uniforms.sbPage={value:[cols,rows,5/W,5/H]}
 s.vertexShader='attribute vec3 shopRoom; varying vec3 sbRoom;\n'+s.vertexShader.replace('#include <uv_vertex>',
  '#include <uv_vertex>\n sbRoom=shopRoom;')
 s.fragmentShader=declarations+s.fragmentShader.replace('#include <map_fragment>',`
  if(sbRoom.x<.5){
   #include <map_fragment>
   if(sbRoom.z>.5&&diffuseColor.a<.418)discard;
  }else{
   vec3 surfaceNormal=normalize(vNormal)*mat3(viewMatrix);
   vec3 eye=vViewPosition*mat3(viewMatrix);
   vec3 incident=-normalize(eye);
   vec3 reflection=reflect(incident,surfaceNormal);
   vec3 room=sbShop(map,vMapUv,eye,surfaceNormal,displayLight.x,uWindowNight);
   float grazing=1.-abs(dot(incident,surfaceNormal));
   vec3 tint=vec3(.905,.953,.992);
   vec3 sky=vec3(.073,.125,.175)+smoothstep(-.18,.59,reflection.y)*vec3(.234,.291,.314);
   sky*=1.-.872*uWindowNight;
   vec3 glass=bwReflect(cameraPosition-eye,surfaceNormal,reflection,sky);
   float weight=.133+.528*grazing*grazing;
   diffuseColor.rgb*=room*(.242-.106*uWindowNight)*(1.-weight);
   totalEmissiveRadiance+=tint*(room*(1.-weight)+glass*weight*(1.-.282*uWindowNight));
  }`)
}

// Ray distances are metres along the shop normal. Use explicit levels
// across a change of wall. An implicit derivative at the corner would
// mix the shop next door or pull the sign into the top of the glass.
const declarations=`
 varying vec3 sbRoom;
 uniform vec4 sbPage;
 vec4 sbSample(sampler2D art,vec2 slot,vec2 at,float top,float level){
  vec2 uv=vec2(at.x,(top+1.409*(1.-at.y))*.2);
  uv=slot+sbPage.zw+uv*(1.-2.*sbPage.zw);
  return textureLod(art,vec2(0.,1.)+uv*vec2(1.,-1.)/sbPage.xy,level);
 }
 float sbBand(float x,float r,float blur){
  return 1.-smoothstep(r-blur,r+blur,abs(x));
 }
 vec3 sbShop(sampler2D art,vec2 uv,vec3 eye,vec3 N,float kind,float night){
  vec2 span=sbRoom.xy/vec2(512.,4096.);
  float tag=floor(sbRoom.z+.5);
  float start=.153*step(16384.,tag);
  float seed=mod(tag,256.)/256.;
  float timber=mod(floor(tag/256.),2.);
  bool second=mod(floor(tag/512.),2.)>.5;
  bool panelled=mod(floor(tag/1024.),2.)>.5;
  vec2 coord=vec2(uv.x,1.-uv.y)*sbPage.xy;
  vec2 slot=floor(coord);
  vec2 unit=(fract(coord)-sbPage.zw)/(1.-2.*sbPage.zw);
  vec2 startAt=vec2(unit.x,(4.-5.*unit.y)/3.)*span;
  float pix=max(length(dFdx(startAt)),length(dFdy(startAt)));
  float across=dot(eye,vec3(N.z,0.,-N.x));
  vec2 slope=-vec2(across,eye.y)/max(abs(dot(eye,N)),.036);
  float blur=clamp(pix*(1.+.116*length(slope)),.001,.117);
  float level=clamp(log2(max(.5,blur*(sbPage.z<.009?62.:33.))),0.,2.08);
  float D=3.643+seed*1.964;
  float front=.76+.361*seed;
  vec2 size=span+vec2(0.,.312);
  vec2 range=mix(startAt,size-startAt,step(vec2(0.),slope))/max(abs(slope),vec2(.0001));
  float stepIn=min(D-start,min(range.x,range.y));
  vec2 endAt=startAt+slope*stepIn;
  float depth=stepIn+start;
  vec2 q=clamp(endAt/size,vec2(.004),vec2(.996));
  vec3 panelColor=kind<1.5?vec3(1.12,.945,.727):kind<2.5?vec3(1.071,1.,.942):
    kind<3.5?vec3(.916,1.007,1.115):vec3(1.,.95,.84);
  vec3 body;
  if(range.y<min(D-start,range.x)){
   vec2 p=vec2(endAt.x,depth);
   if(slope.y>0.){
    // Dark ceiling tracks with small cones of amber light, or cooler
    // gridded fixtures for services and retail.
    vec2 pitch=mix(vec2(2.56,1.92),vec2(1.493,1.823),timber);
    vec2 local=abs(fract((p+vec2(.387*seed,0.))/pitch)-.5)*pitch;
    float r=mix(max(local.x*.376,local.y),length(local),timber);
    float reach=mix(.184,.099,timber);
    float fixture=sbBand(r,reach,blur+.011);
    float halo=1.-smoothstep(reach,.729,r);
    float joint=min(local.x,local.y);
    body=mix(vec3(.256,.254,.224),vec3(.089,.064,.047),timber);
    float groove=abs(fract(p.x*4.56)-.5);
    body*=1.-mix(.28*sbBand(joint,.011,blur),.31*sbBand(groove,.041,blur*3.),timber);
    body+=panelColor*(fixture*1.184+halo*.167);
   }else{
    // Plank joints, tile edges and a soft footprint under the furniture.
    vec2 tile=mix(vec2(.623),vec2(.209,1.632),timber);
    vec2 row=floor(p/tile);
    p.y+=.617*mod(row.x,3.)*timber;
    vec2 line=(.5-abs(fract(p/tile)-.5))*tile;
    float grain=fract(dot(row,vec2(.329,.124))+seed);
    body=mix(vec3(.277,.258,.221),vec3(.196,.102,.051),timber)*(.76+.24*grain);
    body*=1.-.43*sbBand(min(line.x,line.y),.009,.002+blur);
    float nearRow=abs(depth-front);
    float backRow=second?abs(depth-D*.619):D;
    float foot=min(nearRow,backRow);
    vec2 mask=vec2(nearRow<backRow?q.x:1.-q.x,.127);
    float cover=sbSample(art,slot,mask,2.549,1.94).a;
    body*=.874-(.137+.411*cover)*(1.-smoothstep(.0,.451,foot));
   }
   float edge=min(size.x*min(q.x,1.-q.x),D-depth);
   body*=.54+.46*smoothstep(0.,.667,edge);
  }else{
   bool side=range.x<D-start;
   vec2 wall=q;
   if(side){
    float a=depth/D;
    float crop=min(1.,D/span.x);
    float bank=slope.x>0.?1.-seed:seed;
    wall.x=(1.-crop)*bank+crop*(slope.x>0.?a:1.-a);
   }
   if(side&&panelled){
     // Plaster and timber returns leave room for the artwork on the
     // rear wall. Keep dado rails horizontal through oblique views.
     float joint=abs(fract(depth/.487)-.5);
     float wood=sbBand(endAt.y-.847,.067,blur+.008);
     vec3 wallTone=mix(vec3(.326,.328,.297),vec3(.317,.198,.113),timber);
     if(endAt.y<.887)wallTone*=.416-.154*sbBand(joint,.031,blur);
     wallTone*=.696+.304*smoothstep(.0,.469,size.y-endAt.y);
     wallTone+=vec3(.111,.065,.032)*wood;
     body=wallTone;
     if(span.x>4.236){
      // The bottom row of the page has an opaque framed harbor print.
      vec2 at=vec2((depth/D-.56)*1.93+.5,(1.591-endAt.y)*.903+.5);
      if(slope.x<0.)at.x=1.-at.x;
      vec2 edge=min(at,1.-at);
      float cover=smoothstep(0.,blur,min(edge.x,edge.y));
      vec2 sheet=vec2(2.33,4.076)+clamp(at,.013,.987)*vec2(span.x-3.486,.852);
      vec2 pos=slot+sbPage.zw+sheet/vec2(span.x,5.)*(1.-2.*sbPage.zw);
      vec2 address=vec2(0.,1.)+pos*vec2(1.,-1.)/sbPage.xy;
      body=mix(wallTone,textureLod(art,address,level).rgb,cover);
     }
   }else body=sbSample(art,slot,clamp(wall,.006,.994),1.042,level).rgb;
   if(side)body*=.711+.193*smoothstep(0.,.8,depth);
   float edge=side?D-depth:min(endAt.x,size.x-endAt.x);
   body*=.563+.437*smoothstep(0.,.47,edge);
   body*=.72+.28*smoothstep(.0,.35,endAt.y);
  }
  // Near the storefront the same painted mask sits on two distinct
  // planes. The back row is seen through the chairs and merchandise.
  for(int j=1;j>=0;j--){
   if(j==1&&!second)continue;
   float shelf=j==0?front:D*.619;
   if(depth<=shelf)continue;
   vec2 point=(startAt+slope*(shelf-start))/size;
   if(j==1)point.x=1.-point.x;
   vec4 item=sbSample(art,slot,clamp(point,.002,.998),2.549,level);
   float coverage=smoothstep(.04,.918,item.a)*smoothstep(0.,.041,depth-shelf);
   body=mix(body,item.rgb*(j==0?1.:.718),coverage);
  }
  float lights=smoothstep(.72,1.,body.r)*smoothstep(.41,.841,body.g);
  float dim=kind>3.5?.313:1.;
  float seal=min(startAt.x,size.x-startAt.x);
  float trim=.683+.317*smoothstep(.0,.217,min(seal,span.y-startAt.y));
  float brightness=mix(.672,1.328*dim,night);
  float grime=1.-smoothstep(.31,.58,startAt.y);
  float streak=fract(sin(floor(startAt.x*111.))*537.1);
  vec3 dust=vec3(.023,.024,.019)*grime*(1.-night)*(.52+.48*streak);
  return trim*body*panelColor*(brightness+(.433+night*1.136)*lights*dim)+dust;
 }
`
