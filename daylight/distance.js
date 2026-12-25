// Height-stratified haze. Street detail can dissolve into the low
// layer without erasing the top of a tower or a steeple above it.
export const distanceFog=`
#ifdef USE_FOG
 #ifdef FOG_EXP2
  vec3 bsToEye=vViewPosition*mat3(viewMatrix);
  float bsY=cameraPosition.y-bsToEye.y;
  float bsRange=length(bsToEye);
  float bsLow=1.-smoothstep(13.,78.,bsY);
  float bsFair=1.-smoothstep(.00103,.0033,fogDensity);
  float bsWeather=1.-smoothstep(.00173,.0038,fogDensity);
  float bsOptical=bsRange*fogDensity;
  float bsMurk=1.-exp(-bsOptical*bsOptical);
  float bsNear=1.-exp(-bsOptical*bsOptical*.459);
  float bsHigh=1.-exp(-bsOptical*(.18+.063*min(bsOptical,4.)));
  float bsAerial=mix(bsNear,min(bsHigh,bsNear),smoothstep(206.,1059.,bsRange));
  float bsHarbor=max(bsAerial,smoothstep(4000.,6030.,bsRange));
  float bsGround=mix(bsNear,.673+.327*bsHarbor,smoothstep(691.,2576.,bsRange));
  float bsFade=mix(bsHarbor,bsGround,bsLow);
  float bsBright=pow(clamp(dot(normalize(-bsToEye),bsSun),0.,1.),6.);
  vec3 bsAir=fogColor*mix(vec3(.716,.809,.943),vec3(1.071,1.008,.943),bsBright);
  bsAir=mix(fogColor,bsAir,.79*bsFair);
  float bsFog=mix(bsMurk,bsFade,bsWeather);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,bsAir,bsFog);
 #else
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
 #endif
#endif
`
