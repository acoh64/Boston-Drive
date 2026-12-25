import {ink,rect} from '../../../panels.js'
import {sticker,soot} from './paint.js'
import {trucks,depth,width,cabinet,top,shelfDepth,finds} from './layout.js'
import {books as shelf} from '../shelf.js'
import {paintCover} from '../covers.js'
const {sin,cos,PI,hypot}=Math
const steel=0x99978d,nut=0x64635c,rubber=0x272522,tread=0x373636,rail=0xcccbc0

function prices(art,price){
 return art.plate('Bargain '+price,288,189,(c,w,h)=>{
  rect(c,0,0,w,h,sticker[price])
  c.lineWidth=2;c.strokeStyle=soot;c.strokeRect(5,5,w-10,h-10)
  ink(c,'$'+price+' Each',w*.5,44,0,252,soot,'bold 63px Georgia')
  const grade={1:'White',3:'Orange',5:'Yellow'}[price]
  ink(c,'Books with '+grade,144,92,0,246,soot,'bold 29px Georgia')
  ink(c,'Stickers',144,121,0,168,soot,'bold 28px Georgia')
  ink(c,'Please Pay Inside',144,157,0,243,soot,'bold 26px Georgia')
 })
}

// Prop both readable volumes against the divider, with the jackets the
// player can open. The paper edge, bookcloth and wire cradle have depth.
function featured(B,art,f,id,price){
 for(const [j,book] of shelf[id].entries()){
  const a=j?.122:-.122,y=.874,z=.245
  const h=j?.269:.29,w=h*.68,l=-w*.5,r=w*.5
  const tilt=j?.366:.314,dy=cos(tilt),dz=sin(tilt),p=(x,t,u)=>f.p(a+x,y+t*dy+u*dz,z-t*dz+u*dy)
  const color=parseInt(book.bg.slice(1),16)
  const points=(L,R,U,V,t)=>[p(L,U,t),p(R,U,t),p(R,V,t),p(L,V,t)]
  f.block(a,.875,.047,.114,.158,.082,0x6f6a60)
  f.beam([a,.879,.211],[a,1.036,.102],.006,rail)
  f.beam([a,1.036,.102],[a,.882,.047],.006,rail)
  const cover=art.plate(book.key,204,300,(c,W,H)=>paintCover(c,book,W,H))
  cover.face(points(l,r,0,h,.027))
  B.poly(points(l,r,0,h,-.005),color)
  for(const x of [l,r]){
   B.poly([p(x,0,-.005),p(x,h,-.005),p(x,h,.027),p(x,0,.027)],x===l?color:0xe8cea4)
  }
  B.poly([p(l,h,-.005),p(r,h,-.005),p(r,h,.027),p(l,h,.027)],0xe8d9b7)
  B.poly([p(l,h,.022),p(r,h,.022),p(r,h,.027),p(l,h,.027)],color)
  const label=art.plate('Price '+price,62,41,(c,W,H)=>{
   rect(c,0,0,W,H,sticker[price]);ink(c,'$'+price,W/2,H/2,32,W-6,soot)
  })
  label.face(points(r-.047,r-.007,.008,.034,.0285))
 }
}

// Mobile steel carts have a deep double-sided trough, a centre divider
// and a rolled handle on each end. Tyres meet the asphalt at y=.026.
function caster(B,f,a,d){
 f.block(a,.145,d,.088,.039,.068,nut)
 f.block(a,.089,d,.058,.065,.039,steel)
 const x=a+.011,y=.086
 for(let i=0;i<8;i++){
  const q=i*PI*.25,w=q+PI*.25
  const v=(p,t,r=.06)=>f.p(x+r*cos(t),y+r*sin(t),d+p)
  B.poly([v(-.019,q),v(.019,q),v(.019,w),v(-.019,w)],tread)
  for(const s of [-.019,.019]){
   B.poly([v(s,q),v(s,w),v(s,w,.021),v(s,q,.021)],rubber)
   B.poly([v(s,q,.021),v(s,w,.021),v(s,q,0)],steel)
  }
 }
}
export function saleCarts(B,art,books){
 const l=width/2,z=depth/2
 for(const [i,[a,d,price,angle]] of trucks.entries()){
  const c=cos(angle),s=sin(angle),f=B.frame(a,-d,c,s),r=B.frame(a,-d,-c,-s)
  const pick=finds.find(k=>k.A===a&&k.D===d)
  const featuredFace=pick&&((pick.a-a)*-s+(d-pick.d)*c>0?f:r)
  const stock=[0x7a817b,0x918f81,0x818280,0x8b8677,0x777f7e][i%5]
  const veneer=[0xaaa692,0xb4b8a8,0x958776,0x888c86][i%4]
  for(const side of [-1,1]){
   for(const sign of [-1,1])caster(B,f,side*(l-.064),sign*(z-.055))
   const x=side*(l-.016)
   f.block(x,.174,0,.032,.817,depth,stock)
   f.block(x,.96,0,.034,.034,depth,veneer)
   for(const e of [1,-1]){
    f.block(x,.176,z*e,.034,.808,.016,veneer)
    f.block(x,.949,.167*e,.032,.119,.031,steel)
   }
   f.beam([x,1.063,-.182],[x,1.063,.182],.015,rail,7)
  }
  f.block(0,.185,0,width-.049,.815,.021,nut)
  for(let k=0;k<3;k++){
   const y=.183+k*.329
   f.block(0,y,0,width-.031,.031,depth,stock)
   for(const side of [f,r]){
    side.block(0,y,z-.013,width-.029,.044,.017,veneer)
    side.block(0,y+.04,z-.012,width-.028,.004,.018,rail)
    if(k===2&&side===featuredFace){
     books.row(side,-l+.03,-.24,y+.031,z-.012,price,1,true)
     books.row(side,.24,l-.03,y+.031,z-.012,price,1,true)
     featured(B,art,side,pick.id,price)
    }else books.row(side,-l+.03,l-.03,y+.031,z-.012,price,.69+k*.148,k===2)
   }
  }
  const sign=prices(art,price),cx=pick?0:.095*sin(i*48)
  const level=pick?1.203:1.167+.027*cos(i*5.38)
  f.block(cx,.971,0,.019,level-.984,.022,steel)
  f.block(cx,level,0,.367,.243,.013,0x443f37)
  f.block(cx,level-.016,0,.156,.016,.02,nut)
  sign(f,cx,level+.004,.008,.358,.235)
  sign(r,-cx,level+.004,.008,.358,.235)
 }
}

export function casework(B,art,books){
 for(const {side,wall,from,to} of cabinet){
  const length=hypot(wall(to)-wall(from),to-from),d=(from+to)*.5
  const f=B.frame(wall(d),-d,side*(wall(to)-wall(from))/length,-side*(to-from)/length)
  const eave=shelfDepth+.087,inner=0x453127,skin=side>0?0x754a34:0x655341,lid=0xaa9b85
  f.block(0,.039,.072,length,top-.168,.139,inner)
  f.block(0,.026,.187,length,.164,.371,skin)
  f.block(0,.117,shelfDepth-.018,length,.047,.023,0x524539)
  f.block(0,top-.144,eave/2,length+.04,.119,eave,0x715944)
  f.block(0,top-.032,eave/2,length+.063,.032,eave+.045,0xc7c2b6)
  f.block(0,top-.075,eave,length+.057,.05,.043,lid)
  const bays=16,span=length/bays
  for(let i=0;i<=bays;i++){
   const a=i*span-length*.5
   f.block(a,.16,.211,.046,top-.267,shelfDepth,skin)
   f.block(a,.176,shelfDepth,.046,top-.297,.019,0x86674b)
   if(i===bays)break
   const price=side===1?(i<10?5:3):(i<5?3:1)
   const centre=a+span*.5
   for(let k=0;k<6;k++){
    const y=.191+k*.33
    f.block(centre,y,.256,span-.022,.025,.281,skin)
    f.block(centre,y+.007,.397,span-.036,.019,.015,0xa08966)
    books.row(f,a+.023,a+span-.023,y+.025,.396,price,k===5?.51:.79)
   }
   if(i%4===1){
    const tag=prices(art,price)
    f.block(centre,1.73,.432,.276,.191,.024,0x493b29)
    tag(f,centre,1.734,.446,.266,.178)
   }
  }
  // Short steel props support the flashings over each display.
  for(let j=0;j<=8;j++){
   const x=j*span*2-length*.5
   f.block(x,top-.022,.205,.019,.034,eave,0x908771)
   f.beam([x,top-.255,.402],[x,top-.087,.494],.012,0x4c453d,5)
  }
 }
}
