// Beacon Hill. Coordinates are local to the center of each surveyed frontage.
// The stepped party walls follow the City of Boston outlines, including the
// corner return onto Phillips Street. All ornament here is constructed in 3D.
export function beacon(T,B,row){
 const black=0x24242a,iron=0x383638,brass=0xd3aa67,granite=0xbdb5a8
 const {abs,hypot,sin,cos,PI}=Math
 const palette={
  27:[0xba6850,0xeadaca,0x23332e],29:[0xc39b7d,0xdfd2c4,0x51382c],
  31:[0xccaf8b,0xc7beac,0x852e25],33:[0xedd1a3,0xeadcc6,0x191820],
  35:[0xb34d41,0xf4e6ce,0x7b3027],37:[0x9b493b,0xd5c0a2,0x34443d],
  39:[0xc89675,0xeddfc1,0x58312e],41:[0xae533e,0xe4c8ab,0x223032],
  43:[0x975140,0xdacbbb,0x53372a]
 }
 for(const [n,x,z,u,v,W,H,floors,outline] of row){
  const b=B.frame(x,z,u,v),{block,panel,p,beam,lathe}=b
  const [brick,trim,door]=palette[n],half=W/2
  const main=n===33,red=n===35,end=n===27
  const crown=n===33?0xb09c7f:n===31?0x9d8a71:n===41?0x725c49:trim
  const cols=main?[-2.1,.13,2.06]:[-.322*W,.02*W,.325*W]
  const doorBay=[31,37,41].includes(n)?2:0
  const entry=cols[doorBay]
  // Use individual courses across each plane, with softer light at the
  // foot of the walls and directly under the deep, projecting cornices.
  for(let i=0;i<outline.length;i++){
   const [a,d]=outline[i],[A,D]=outline[(i+1)%outline.length]
   const L=hypot(A-a,D-d)
   const wall=(y,h,lo,hi)=>{
    const r=L/1.68,m=y/1.39,q=(y+h)/1.39
    B.poly([p(a,y,d),p(A,y,D),p(A,y+h,D),p(a,y+h,d)],brick,2,[0,m,r,m,r,q,0,q],[lo,lo,hi,hi])
   }
   wall(-.1,1.07,.45,.86)
   wall(.97,H-2.01,.86,1)
   wall(H-1.04,1.04,1,.44)
   // The end elevation is exposed to Phillips. Repeat a quieter sash
   // rhythm on the rear returns while leaving party walls unpierced.
   const corner=end&&i===1
   if(!i||(!corner&&(abs(D-d)>1.7||d>-7||L<3.1)))continue
   const [wx,,wz]=p(a,0,d)
   const local=B.frame(wx,wz,(u*(A-a)-v*(D-d))/L,(v*(A-a)+u*(D-d))/L)
   const count=corner?7:Math.max(1,Math.floor(L/2.15))
   for(let j=0;j<count;j++){
    const m=(j+.5)*L/count
    for(let f=0;f<floors;f++){
     const y=1.55+f*(H-1.83)/floors
     if(corner&&!f&&j===4){
      local.panel(m,.1,.03,1.64,3,trim)
      local.panel(m,.21,.047,1.36,2.8,door,10)
     }else{
      local.panel(m,y,.026,.96,1.78,0xe9e7e2,8)
      local.block(m,y-.075,.045,1.1,.085,.14,trim)
      if(corner)local.block(m,y+1.77,.055,1.16,.17,.16,trim,4)
     }
    }
   }
   if(corner)for(const [h,a] of [[.16,.26],[H-.44,.29],[H-.12,.13]])local.block(L*.5,h,.05,L,a,.34,trim)
  }
  const top=T.ShapeUtils.triangulateShape(outline.map(q=>new T.Vector2(...q)),[])
  for(const [i,j,k] of top)B.poly([k,j,i].map(r=>p(outline[r][0],H,outline[r][1])),0x615e5d,4,[0,0,3,2,0,4])
  // Brick chimney breasts and pale projecting copings.
  const stack=(n%4===1?1:-1)*(half-.53)
  block(stack,H,-5.87,.76,1.23,1.17,brick,2)
  block(stack,H+1.19,-5.87,.9,.115,1.33,granite)
  for(const d of [-6.15,-5.59])block(stack,H+1.295,d,.32,.25,.32,0x97533b)
  // Cornice with a recessed bed mould, modillions and cap flashing.
  const strip=(y,h,depth,c,w=W)=>block(0,y,depth*.43,w,h,depth,c)
  strip(H-.91,.085,.089,crown)
  strip(H-.825,.078,.148,trim)
  strip(H-.747,.409,.141,crown)
  strip(H-.34,.055,.352,trim)
  strip(H-.285,.146,.394,crown)
  strip(H-.139,.095,.445,trim)
  strip(H-.044,.09,.502,0x685950)
  const teeth=Math.round(W/(n===29?.56:.425))
  for(let i=0;i<teeth;i++){
   const a=((i+.5)/teeth-.5)*W
   block(a,H-.672,.174,.13,.335,.21,crown)
   block(a,H-.503,.276,.16,.168,.132,trim)
   if(main||n===31)block(a,H-.731,.15,.158,.075,.117,trim)
  }
  if(main||n===31||n===41)strip(H-3.69,.103,.083,trim)
  if(red||n===37)strip(H-1.03,.056,.101,trim)
  // A traditional splayed head cut in sandstone, with a central keystone.
  function wedge(a,y,w,W,h,d,col){
   const q=[[a-w/2,y],[a+w/2,y],[a+W/2,y+h],[a-W/2,y+h]]
   B.poly(q.map(([x,Y])=>p(x,Y,d)),col,4,null,[.69,.69,1,1])
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    B.poly([p(...q[i],.014),p(...q[j],.014),p(...q[j],d),p(...q[i],d)],col,0,null,i===0?.52:.78)
   }
  }
  function header(a,y,w,key){
   if(key){
    wedge(a,y,w+.037,w+.368,.296,.147,trim)
    wedge(a,y-.035,.186,.29,.432,.199,crown)
    block(a,y+.384,.122,.374,.067,.229,trim)
    for(const t of [-1,1])block(a+t*.093,y+.076,.207,.018,.264,.021,trim)
   }else{
    block(a,y,.051,w+.105,.081,.134,trim)
    block(a,y+.081,.066,w+.19,.185,.164,crown,4)
    block(a,y+.263,.082,w+.252,.049,.192,trim)
    for(const t of [-1,1])block(a+t*(w/2+.046),y-.174,.064,.093,.243,.095,trim)
   }
  }
  function window(a,y,w,h,f,j){
   const sash=(n+f*3+j*5)%4
   panel(a,y-.03,.014,w+.115,h+.09,0x443a34,0,[.66,.66,.85,.85])
   panel(a,y,.031,w,h,[0xe2dcce,0xf4f5fe,0xe5e6ed,0xc9c4be][sash],sash===0?8:11)
   for(const t of [-1,1])block(a+t*(w*.5-.014),y,.052,.047,h,.059,black)
   block(a,y+h*.496,.065,w,.052,.056,iron)
   // Black six-over-one sash.
   panel(a,y+h*.748,.069,w,.023,black)
   for(const t of [-1,1])panel(a+t*w/6,y+h*.51,.071,.022,h*.474,black)
   if(sash===2)panel(a,y+.011,.043,w-.072,h*.451,0x666769,7)
   block(a,y-.098,.062,w+.202,.103,.218,trim,4)
   panel(a,y-.145,.012,w+.178,.047,0x655344,0,[1,1,.47,.47])
   header(a,y+h,w,f===1)
   if(n===31&&f===2&&j===1){
    block(a,y+.046,.219,.664,.327,.447,0xdad8ce)
    panel(a,y+.082,.449,.523,.24,0x85888a,7)
    block(a,y+.03,.226,.726,.048,.46,iron)
   }
  }
  const levels=main?[[2,1.72],[4.93,1.71],[7.68,1.8],[10.51,1.94]]:
    Array.from({length:floors},(_,f)=>[1.83+f*(H-2.73)/floors,Math.min(2.05,(H-2.6)/floors*.632)])
  const ww=main?.91:Math.min(.987,W*.163)
  for(let f=0;f<floors;f++)for(let j=0;j<3;j++){
   if(!f&&j===doorBay)continue
   window(cols[j],levels[f][0],ww,levels[f][1],f,j)
  }
  // Low windows with a common lintel and a deep reveal below the front parlor.
  const base=(cols[1]+cols[2-doorBay])/2
  const span=abs(cols[1]-cols[2-doorBay])+ww+.41
  panel(base,.052,.031,span,1.36,0x3e3733)
  for(const j of [1,2-doorBay]){
   panel(cols[j],.14,.057,ww+.136,1.071,0xaab2b7,11)
   for(const t of [-1,0,1])panel(cols[j]+t*ww/3,.151,.072,.026,1.07,black)
  }
  block(base,1.329,.074,span+.217,.355,.186,red?0x452d29:trim,4)
  block(base,1.679,.097,span+.284,.071,.198,red?black:granite)
  block(base,.032,.08,span+.132,.166,.19,granite)
  // Raised threshold and paired wood doors below a divided glazed transom.
  const head=levels[0][0]+levels[0][1],dw=main?1.33:Math.min(1.28,W*.219)
  const transom=2.714
  panel(entry,.074,.023,dw+.167,head-.047,0x232326)
  for(let j=0;j<3;j++){
   block(entry,.035,.165+j*.206,dw+.249,.438-j*.144,.215,granite,4)
   block(entry,.432-j*.144,.184+j*.206,dw+.286,.048,.26,trim,4)
  }
  for(const t of [-1,1]){
   const a=entry+t*dw*.25
   panel(a,.476,.061,dw*.5-.019,transom-.479,door,10)
   block(a,.468,.065,.045,transom-.468,.042,door)
   block(entry+t*(dw*.5+.022),.425,.071,.102,head-.421,.108,door)
   block(entry+t*dw*.5,.42,.11,.029,head-.422,.044,iron)
   block(entry+t*.076,1.37,.106,.055,.216,.036,brass)
   block(entry+t*.076,1.435,.135,.057,.076,.059,brass)
  }
  const gh=head-transom
  panel(entry,transom,.051,dw-.052,gh,0x9e9b97,11)
  block(entry,transom-.068,.102,dw+.062,.114,.103,door)
  for(let j=-1;j<=1;j+=2)block(entry+j*dw*.312,transom,.085,.037,gh,.04,door)
  panel(entry,transom+gh*.261,.101,dw,.032,iron)
  panel(entry,transom+gh*.766,.101,dw,.032,iron)
  header(entry,head,dw+.068,false)
  if(main){
   // Small brass 33 in the center transom pane.
   const y=transom+gh*.51
   panel(entry,y-.124,.107,.39,.248,0x1c1917)
   for(const x of [entry-.071,entry+.071]){
    let prev
    for(const [a,h] of [[-.046,.067],[-.027,.086],[.019,.086],[.045,.063],[.044,.032],[.021,.011],[-.013,.003],[.02,.005],[.052,-.021],[.05,-.059],[.025,-.086],[-.024,-.086],[-.046,-.066]]){
     const q=[x+a,y+h,.119]
     if(prev)beam(prev,q,.0095,0xeac68b,5)
     prev=q
    }
   }
   // Fire connection caps, doorbell, conduit.
   block(entry+.815,1.477,.071,.109,.23,.08,0x97794c)
   block(entry+.815,1.535,.129,.053,.068,.043,black)
   for(const h of [.487,.862]){
    block(half-.19,h,.088,.127,.12,.17,0x993427)
    block(half-.19,h+.018,.192,.089,.083,.09,0xd45639)
   }
   beam([-.746,3.3,.074],[-.746,3.078,.19],.038,0xb07751)
  }
  if(n===35||n===41){
   // Painted iron Beacon Hill lantern with tapered panes, cap and finial.
   const a=n===35?1.365:-.89,d=1.49,c=0x35403d
   lathe(a,d,[[.206,.045],[.204,.181],[.152,.243],[.118,.69],[.09,.755],[.059,.819],[.047,3.19],[.1,3.246],[.079,3.328],[.131,3.38]],c,10)
   block(a,3.366,d,.289,.056,.289,c)
   for(let j=0;j<4;j++){
    const side=(i,r,y)=>p(a+cos(i*PI*.5+PI/4)*r,y,d+sin(i*PI*.5+PI/4)*r)
    B.poly([side(j+1,.18,3.42),side(j,.18,3.42),side(j,.27,3.858),side(j+1,.27,3.858)],0xffe7ab,16,null,[.71,.71,1,1])
    B.poly([side(j+1,.313,3.9),side(j,.313,3.9),side(j,.087,4.15),side(j+1,.087,4.15)],0x41514f)
    const t=j*PI*.5+PI/4
    beam([a+cos(t)*.18,3.418,d+sin(t)*.18],[a+cos(t)*.27,3.87,d+sin(t)*.27],.019,c,4)
   }
   block(a,3.84,d,.44,.071,.44,c)
   lathe(a,d,[[.084,4.11],[.063,4.187],[.039,4.201],[.056,4.245],[.02,4.29]],c,8)
   block(a,2.094,d+.066,.244,.442,.029,0xf2f0e7)
   for(const h of [2.127,2.457])panel(a,h,d+.084,.227,.045,0x993128)
  }
 }
}
