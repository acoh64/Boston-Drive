import * as T from 'three'
import {batch} from '../architectural.js'
import {rect,ink,panelAtlas} from '../panels.js'
import {staticGeometry} from '../staticBuffers.js'
import {doorTree,lamps,sandwichBoard,patio,awning} from './sidewalk.js'
import {lettering,numberPlate,blade,marquee} from './signs.js'
import {roomFinish,glazing,fitout} from './showcases.js'
import {flagship} from './flagships.js'
import {storeDesign} from './storeDesign.js'
const {max,min,abs,round}=Math
const black=0x202022,bronze=0xad9676

export function compose(list,mat,g){
 return shopBlock(list,mat,g).finish()
}

// The same builder handles immediate visits and gradual approaches. Keep the
// batches and atlas packing in survey order, including across frame breaks.
export function shopBlock(list,mat,g){
 const group=new T.Group(),work=assemble(group,list,mat,g)
 let done=false
 function advance(){
  if(!done)done=work.next().done
  return done
 }
 return {group,advance,finish(){while(!done)advance();return group},cancel(){work.return()}}
}
function* assemble(group,list,mat,g){
 const detail=new T.Group()
 const B=batch(T,mat),micro=batch(T,mat),glass=batch(T,glazing())
 const inside=roomFinish(),rooms=batch(T,inside),display=batch(T,inside)
 const signs=panelAtlas(1024,{brightness:.992}),print=panelAtlas(1024,{brightness:.697})
 try{
  for(const q of list){
   const args=[q.x,q.z,q.u,q.v,q.datum]
   const frame=b=>b.frame(...args)
   const shop={B,group,rooms,panes:glass,micro,signs,print,g,f:frame(B),r:frame(rooms),detail:frame(display),outside:frame(micro),glass:frame(glass)}
   if(!flagship(shop,q))opening(shop,q.opt.builtRoom?{...q,cut:q.height-.372}:q)
   yield
  }
  group.add(B.mesh('Storefronts | Trim and entrances'))
  yield
  group.add(rooms.mesh('Window displays | Rooms'))
  yield
  const panes=glass.mesh('Window displays | Glass')
  panes.receiveShadow=panes.castShadow=false
  if(panes.geometry.index.count)group.add(panes)
  group.userData.detail=detail
  group.add(detail)
  yield
  detail.add(micro.mesh('Sidewalk details'))
  yield
  detail.add(display.mesh('Window displays | Merchandise'))
 }finally{
  // On cancellation expose even partially filled sheets to clearCell so it
  // can release each canvas immediately, including on WebKit.
  signs.finish(group,'Storefronts | Lettering')
  print.finish(group,'Shops | Menus and shelving')
 }
 yield
 group.traverse(m=>{
  if(!m.geometry)return
  if(!m.geometry.index.count){m.visible=false;return}
  staticGeometry(m.geometry)
  if(m.material===inside)m.castShadow=m.receiveShadow=false
 })
 group.name='Shopping street | '+list[0].street
}
function opening(ctx,q){
 const {B,micro,signs,print,g,f,r,detail,outside,glass}=ctx
 const {width:w,name,number,kind,frame,bg,ink:letter,opt:o,cut}=q
 const {panel,block,beam}=f
 const h=q.height,L=-w/2,R=w/2
 const trim=o.trim||frame
 const low=o.sill??(kind==='sports'?.389:kind==='bank'?.216:.277)
 const door=min(o.door??(w>10.64?1.882:1.069),w*.57)
 const entry=max(L+.353+door*.5,min(R-.353-door*.5,((o.entry??.5)-.5)*w))
 const signY=o.signY??h-min(1.04,max(.521,h*.22)),transom=min(signY-.057,o.transom??2.406)
 const marathon=o.display==='marathon'
 const depth=cut?0:o.panelDepth??.278
 fitout(ctx,q,entry,door)
 if(!cut){
  block(0,-.169,.02,w,h+.159,.44,frame)
  panel(0,.129,depth,w-.194,h-.266,0x919da7,11)
 }
 block(0,-.163,.038,w,.243,.803,0xb2a38e,4)
 for(const x of [L+.102,R-.102]){
  block(x,-.28,.028,.23,h+.29,.714,trim)
  block(x,.018,.189,.254,.456,.459,trim)
  block(x,signY-.136,.216,.284,.147,.425,trim)
 }
 const entries=[[entry-door*.5,entry+door*.5]]
 if(o.sideDoor)entries.unshift([L+.28,L+.28+door])
 block(0,transom-.045,depth+.148,w-.241,.092,.154,frame)
 const metal=o.metal??(kind==='pub'||kind==='books'?bronze:0xa6aaa4)
 for(const [l,h]of entries){
  const leafs=door>1.6?2:1,W=door/leafs
  for(let i=0;i<leafs;i++){
   const x=l+(i+.5)*W,D=depth+.071
   for(const s of [-1,1])block(x+W*.5*s,.086,D,.08,transom-.088,.153,frame)
   block(x,.079,D,W,.216,.14,frame)
   block(x,transom-.123,D,W,.111,.142,frame)
   block(x,.082,D+.077,W-.072,.099,.019,metal)
   glass.panel(x,.26,D+.026,W-.069,transom-.328,0xffffff)
   const a=x+(i===0?1:-1)*(W*.5-.111)
   for(const y of [.97,1.318])block(a,y,D+.135,.034,.038,.099,metal)
   block(a,.925,D+.178,.029,.484,.044,metal)
   block(x,.903,D+.053,W-.076,.031,.04,metal)
   if(!i&&!marathon&&!o.noNumber)numberPlate(signs,f,number,(l+h)/2,min(transom+.11,signY-.262),depth+.267,min(.516,W*.73),.196)
   if(!i&&!marathon&&name&&kind!=='lobby'){
    const sticker=print.plate('hours',95,146,(c,w,h)=>{
     rect(c,0,0,w,h,'#f2ebd4')
     ink(c,'HOURS',47,22,18,83,'#604939')
     for(let j=0;j<7;j++){
      rect(c,6,41+12*j,17,4,'#72675a')
      rect(c,41,41+12*j,43,4,'#766a59')
     }
    })
    sticker(f,x-.173,1.285,D+.058,.166,.241)
   }
  }
  for(const x of [l-.071,h+.071]){
   block(x,.057,depth+.157,.093,transom+.008,.292,frame)
   block(x,.201,depth+.299,.084,transom-.311,.017,frame)
  }
 }
 const bays=[]
 let cursor=L+.194
 for(const [l,h]of entries){
  if(cursor<l-.073)bays.push([cursor,l-.068])
  cursor=h+.073
 }
 if(cursor<R-.201)bays.push([cursor,R-.191])
 for(const [a,b] of bays){
  const width=b-a,mid=(a+b)*.5
  block(mid,-.166,.077,width,.143+low,.461,frame)
  block(mid,low-.042,depth+.177,width,.072,.292,metal)
  const count=o.single?1:max(1,round(width/(o.pitch||1.786)))
  for(let i=1;i<count;i++){
   const X=a+width*i/count
   block(X,low,depth+.149,.057,transom-low,.129,frame)
   block(X-.018,low,depth+.219,.019,transom-low,.018,metal)
  }
  glass.panel(mid,low,depth+.106,width,transom-low,0xffffff)
  if(low>.27){
   const count=max(1,round(width/1.139))
   for(let i=0;i<count;i++){
    const x=a+width*(i+.5)/count
    block(x,.071,depth+.31,width/count-.061,low-.117,.051,frame)
    panel(x,.091,depth+.337,width/count-.111,low-.177,frame,0,.77)
   }
  }
 }
 if(transom+.09<signY){
  const n=round((w-.4)/(o.pitch||1.418))
  glass.panel(0,transom,depth+.121,w-.293,signY-transom,0xffffff)
  for(let i=1;i<n;i++)block((w-.293)*(i/n-.5),transom,depth+.158,.059,signY-transom,.141,frame)
 }
 if(!o.hiddenSign){
  const projection=o.market?.394:0
  block(0,signY,.093+projection*.5,w,h-signY,.433+projection,bg)
  block(0,signY-.044,depth+.212+projection,w-.066,.069,.295,frame)
  block(0,h-.087,.159+projection*.5,w+.041,.094,.586+projection,trim)
  block(0,h-.142,depth+.274+projection,w,.059,.196,frame)
  const y=signY+.025,H=h-y-.153,W=w-.37
  const label=lettering(signs,q,W,H)
  label(f,0,y,depth+.331+projection,W,H)
 }
 for(let a=L+.694;a<R-.18;a+=1.387)block(a,signY-.05,depth+.281,.199,.035,.145,0xffdfac,16)
 if(o.canopy)awning(B,f,q,signY,signs)
 if(o.blade)blade(B,signs,q,f,o.side||1)
 if(o.lamp)lamps(f,w,h,black)
 if(o.tall)marquee(signs,q,f,o.tall,R-.338,h-.353,o.tallH??min(8.27,1.144*o.tall.length))
 if(o.patio)patio(micro,outside,q,entry,door)
 else if(o.plants)for(const x of [L+.47,R-.47])doorTree(outside,x,.776)
 if((o.board||o.plants||o.patio)&&!o.noBoard){
  const sign=entry>=0?1:-1
  sandwichBoard(micro,outside,sign*(R-.657),1.342,q,print)
 }
 storeDesign(ctx,q,entry,door,signY)
}
