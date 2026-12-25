// The original jail's high windows open toward the brick gallery.
// Room walls and hanging lamps intersect a refracted ray behind each
// pane. A second, nearer layer catches the folds in the suite drapery.
export const atrium=`
  bool cupola=vOrigin.y>35.1&&!suite;
  float h=max(room.y,1.);
  float y=wall.y/h;
  float s=depth>6.34?wall.x:depth;
  float phase=dice(seed+36.);
  float lit=suite?smoothstep(.321,.358,phase):cupola?1.:.27+.73*phase;
  float strip=smoothstep(.031,.126,min(local.y,height-local.y));
  float lamp=0.;
  vec3 inner=vec3(.391,.197,.086);
  if(suite){
   float dado=step(.387,y);
   float stripe=.946+.054*sin(23.9*s);
   inner=mix(vec3(.074,.038,.026),vec3(.358,.245,.133)*stripe,dado);
   float inset=length((vec2(s,y)-vec2(room.x*.48,.62))*vec2(.336,.91));
   if(depth>6.3&&inset<.208)inner=inset<.185?vec3(.056,.077,.086):vec3(.219,.145,.078);
   if(depth>6.3&&y<.42&&s>.181&&s<room.x-.182)inner=vec3(.514,.438,.337);
   vec2 side=q+dir*1.986;
   float width=abs(side.x-room.x*(phase<.61?.204:.796));
   float t=side.y/h;
   if(depth>1.986&&t<.651){
    if(width<.033&&t<.516)inner=vec3(.044,.026,.016);
    if(width<.237+.16*(.65-t)&&t>.438)lamp=.871;
    if(t<.29&&width<.377)inner=vec3(.102,.057,.027);
   }
  }else{
   vec2 brick=vec2(s/.238+floor(wall.y/.091)*.5,wall.y/.091);
   float c=.881+.218*dice(dot(floor(brick),vec2(.737,3.21)));
   vec2 edgeBrick=min(fract(brick),1.-fract(brick));
   float joint=(1.-smoothstep(.023,.091,min(edgeBrick.x,edgeBrick.y)))*(1.-smoothstep(.067,.205,a));
   vec2 arch=vec2((fract(s/2.76)-.5)*2.76,max(.0,(y-.42)*h));
   float r=length(arch);
   inner=mix(vec3(.443,.149,.067)*c,vec3(.454,.268,.153),joint);
   if(r<1.022&&y<.902){
    float grating=.257+.631*smoothstep(.071,.117,abs(fract(arch.x*8.)-.5));
    inner=r>.886?inner*.692:vec3(.097,.039,.024)*grating;
    if(r<.819&&y>.24)inner+=vec3(.114,.038,.007)*sin(y*1.78);
   }
   if(y<.181)inner=vec3(.061,.031,.018);
   if(y>.915)inner*=.622;
   // Brass gallery lights hang in front of the wall. At the crown
   // the lantern itself shines continuously, even as the rooms go dark.
   vec2 p=q+dir*2.843-vec2(room.x*(.37+.269*dice(seed+21.)),h*(.62+.178*phase));
   float blade=abs(length(p*vec2(.634,1.))-.149);
   if(depth>2.843){
    if(p.y>0.&&abs(p.x)<.024)inner=vec3(.037,.022,.019);
    if(max(abs(p.x)*.61,abs(p.y))<.174)lamp=.298+.497*phase;
    if(blade<.012||abs(p.y-.193)<.021&&abs(p.x)<.34)inner*=.515;
    lamp+=.149/(1.+6.1*dot(p,p));
   }
   if(cupola)inner=mix(inner,vec3(.891,.614,.271),.673);
  }
  if(lampY>.5){
   inner=vec3(.298,.154,.082)*(.741+.259*step(.11,fract(s*.69)));
   float disc=length(fract(vec2(wall.x*.689,depth*.442))-.5);
   lamp+=1.-smoothstep(.049,.082,disc);
  }
  inner=mix(inner,vec3(1.072,.713,.266),min(1.,lamp));
  if(suite){
   vec2 silk=local+dir*.24;
   float gap=phase>.952?.037:.081+.894*dice(seed+22.);
   float closed=step(gap*extent.x*.5,abs(silk.x-extent.x*.5));
   float fold=.701+.245*sin(44.*silk.x)+.057*cos(16.576*silk.x);
   inner=mix(inner,fold*vec3(.541,.356,.197)*(.74+.2*speck.x),closed);
  }
  float ev=mix(.139,suite?.027+.677*lit:cupola?.98:.587*lit,uNight);
  ev*=strip*.72+.28;
  inner*=.864+.221*speck.y+.233*lamp;
  reflection*=mix(.85,.397,uNight);
`
