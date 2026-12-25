const body=0x29292a,black=0x222225,cap=0xf5b510,ochre=0xc1830a,brass=0x91672d,iron=0x67615b

// Side caps, chain and bolts on a short Boston-style hydrant. Floor and
// position are shared with the walking and car collision model.
export const curbY=-.157
export function hydrant({B}){
 const f=B.frame(5.15,2.81,1,0,curbY)
 f.lathe(0,0,[[.169,-.334],[.169,.041],[.188,.045],[.188,.073],[.164,.083],
  [.132,.126],[.124,.427],[.15,.486],[.15,.749],[.177,.756],[.177,.798],[.161,.809],
  [.166,.819,ochre],[.187,.832,cap],[.187,.851,cap],[.158,.857,cap],[.141,.914,cap],
  [.111,.952,cap],[.067,.966,cap],[.051,.966,cap],[.045,.988,cap],[0,.988,cap]],body,16)
 f.lathe(0,0,[[.028,.978],[.028,1.027],[0,1.027]],brass,5)
 for(let i=0;i<8;i++){
  const x=.158*Math.sin(i*Math.PI/4),z=.158*Math.cos(i*Math.PI/4)
  f.lathe(x,z,[[.012,.792],[.012,.814],[0,.814]],iron,5)
 }
 for(const s of [-1,1]){
  const p=(a,y=.618)=>[a*s,y,0]
  for(const [a,b,r,c,n] of [[.094,.184,.095,body,12],[.17,.206,.101,black,12],
    [.206,.227,.083,iron,12],[.227,.249,.083,body,12],[.249,.277,.034,black,5]]){
   f.beam(p(a),p(b),r,c,n)
  }
  f.block(.248*s,.56,0,.009,.117,.111,body)
  f.block(.274*s,.595,0,.007,.051,.047,black)
  const loop=(i)=>[s*(.091+.0121*i),.541-.226*Math.sin(i*Math.PI/10),.121-.011*i]
  for(let i=0;i<10;i++)f.beam(loop(i),loop(i+1),i%2?.007:.009,i%2?iron:black,4)
 }
 f.beam([0,.591,.061],[0,.591,.221],.121,body,12)
 f.beam([0,.591,.206],[0,.591,.241],.139,black,12)
 f.beam([0,.591,.239],[0,.591,.271],.111,iron,12)
 f.panel(0,.504,.265,.178,.171,black)
 f.beam([0,.591,.261],[0,.591,.296],.043,body,5)
 f.panel(0,.556,.288,.061,.071,iron)
}
