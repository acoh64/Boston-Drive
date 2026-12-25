// Snow response for the existing street and paint shader. World-space
// noise sticks to the pavement. Stretch it along the measured lane heading
// and break up the two compacted wheel paths with displaced wet margins.
export const slush= `
 if(bdSnow>.001){
  vec2 p=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
  float road=BD_ROAD;
  float paint=BD_MARK;
  vec3 spread=texture2D(bdNoise,p*.00138).rgb-.5;
  vec3 crust=texture2D(bdNoise,p*.0226).rgb-.5;
  vec3 grains=texture2D(bdNoise,p*.139).rgb-.5;
  float level=.874+.18*spread.g+.095*crust.r+.125*grains.b;
  vec3 fresh=vec3(.766,.835,.921)*(1.+.067*spread.b+.112*crust.g+.089*grains.r);
  bdPack=clamp(level,.0,1.);
  float worn=max(road,paint)*(1.-smoothstep(86.,163.,length(vViewPosition)));
  if(worn>.001){
   vec2 uv=(p-bdStreetOrigin.xy)*bdStreetOrigin.z;
   uv.y=1.-uv.y;
   vec2 e=min(uv,1.-uv);
   ivec2 sz=textureSize(bdRoadRepair,0);
   vec2 line=texelFetch(bdRoadRepair,clamp(ivec2(floor(uv*vec2(sz))),ivec2(0),sz-1),0).gb;
   float mapped=smoothstep(.019,.21,min(e.x,e.y))*step(.063,line.y);
   vec2 lane=texture2D(bdWheelMask,uv).rg*mapped;
   float o=(line.x-.5)*6.283185;
   vec2 frame=bpTurn(p,o);
   // Quantized road headings can change at intersections. Keep their
   // contribution to isolated flecks rather than continuous painted lines.
   vec3 skid=texture2D(bdNoise,frame*vec2(.0036,.0533)).rgb-.5;
   vec3 ribs=texture2D(bdNoise,(frame+crust.bg*.057)*vec2(.0101,.134)).rgb-.5;
   float tire=clamp(lane.x+.207*skid.r+.146*crust.r,.0,1.);
   float sand=.143*grains.g+.163*crust.b+.27*skid.g+.111*ribs.b+.147*spread.r;
   float clear=.071+.431*spread.g+.298*spread.r;
   float berm=smoothstep(.28,.92,lane.y);
   float cut=clear+(.53+.405*spread.b)*tire-.47*berm;
   float slop=1.-smoothstep(.23,.57,cut+sand);
   float packed=.21+.77*slop-.18*tire+.034*ribs.r;
   // Dense gray slush at the edges of the ruts, looser snow in between,
   // and some pigment visible under even the heavier deposits.
   float cover=clamp(packed-.103+.16*berm+sand*.332,.072,.977);
   cover*=1.-paint*(.359+.196*max(0.,sand));
   bdPack=mix(bdPack,cover,worn);
   float salt=smoothstep(.12,.68,tire+.257*spread.g-.117*skid.g);
   vec3 slush=mix(vec3(.398,.423,.472),vec3(.304,.265,.224),.254+.294*spread.b+.224*crust.g);
   float dirty=clamp(.13+.42*salt+.42*(1.-slop)+.36*lane.y+.27*spread.r+.18*grains.r,.0,.937);
   fresh=mix(fresh,slush*(1.+.173*grains.r+.169*ribs.r),dirty*worn);
   float edge=clamp(1.-abs(slop-.5)*2.,0.,1.);
   bpRipple+=worn*((.106*edge+.046)*crust.xz+.078*grains.xy+
    bpTurn(vec2(ribs.g*.022,skid.r*.073+ribs.r*.089),-o)*tire);
   bpSheen+=worn*(1.-cover)*(.224+.381*tire);
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,fresh,bdSnow*bdPack);
 }
`
// Shoulders, sidewalks, parks and the non-raster fallback. Street edges
// collect more. Brick is sporadically exposed where the walk was shoveled.
export const powder= `
 if(bdSnow>.001){
  vec2 bdPoint=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
  vec3 ice=texture2D(bdNoise,bdPoint*.027).rgb-.5;
  vec3 freeze=texture2D(bdNoise,bdPoint*.0028).rgb-.5;
  vec3 chip=texture2D(bdNoise,bdPoint*.123).rgb-.5;
  vec2 path=bdPaths(bdPoint);
  float road=BD_ROAD;
  float paint=BD_MARK;
  float lay=mix(.887,.62+.59*freeze.r-.665*path.r+path.g*.57,road);
  lay=mix(lay,.318,paint);
  float edge=BD_WALK;
  float clear=smoothstep(.42,.72,freeze.g+.545+.221*ice.g+chip.r*.113-.674*path.g);
  lay-=edge*(.109+clear*.492);
  bdPack=clamp(lay+.219*ice.r+.122*chip.b+.176*freeze.g,.025,.998);
  vec3 snow=vec3(.748,.827,.926)*(1.+.137*ice.b+.136*chip.g-.224*path.g*edge);
  diffuseColor.rgb=mix(diffuseColor.rgb,snow,bdSnow*bdPack);
 }
`
