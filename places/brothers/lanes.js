import {finish as M} from '../fitout.js'
import {ink,rect} from '../../panels.js'
import {charcoal,lime,condensed,logo} from './lettering.js'
import {white,ash,iron,black,chrome,steel,oak,walnut,apple,lettering} from './room.js'
import {lanes} from './plan.js'
import {cambridge} from './mural.js'

function screen(c,w,h){
 rect(c,0,0,w,h,'#172b2b')
 rect(c,0,0,w,27,'#b7cc4b')
 ink(c,'FastLane',47,13,16,81,charcoal)
 ink(c,'KENDALL SQ',w-45,13,11,78,charcoal)
 condensed(c,'WELCOME',w*.5,65,137,29,'#f6f4e9')
 rect(c,28,91,w-56,30,lime,14)
 ink(c,'SCAN TO START',w/2,107,14,w*.6,charcoal)
}
function till(f,art,id){
 // Slim tower and numbered beacon stand above a brushed-metal scale,
 // sloped scanner window and two rails for paper bags.
 f.block(0,0,-.26,1.165,.129,1.188,ash,M.steel)
 f.block(0,.129,-.28,1.207,.59,1.165,white,M.enamel)
 f.block(.019,.665,-.036,1.227,.173,.775,black,M.enamel)
 f.block(0,.813,.014,1.273,.054,.801,chrome,M.steel)
 f.block(0,.852,.136,.437,.023,.337,iron)
 f.block(0,.874,.135,.285,.009,.209,0x233e43,M.enamel)
 f.block(0,.883,.135,.247,.003,.011,0xe84330,M.lit)
 f.block(-.06,.83,-.209,.432,.405,.233,black,M.enamel)
 f.panel(-.06,.929,-.088,.273,.198,0x111718,M.chrome)
 f.block(-.016,1.177,-.206,.056,.345,.078,steel)
 f.block(-.016,1.335,-.111,.55,.381,.133,black,M.enamel)
 art.plate('scanner',220,148,screen)(f,-.016,1.36,-.041,.505,.337)
 f.block(.321,1.167,-.048,.147,.221,.127,iron,M.enamel)
 f.panel(.321,1.276,.019,.112,.089,0x82b9cd,M.lit)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)f.panel(.278+.044*i,1.176+.026*j,.022,.03,.021,j===0?apple:chrome)
 for(const side of [-1,1]){
  const x=.483*side
  f.beam([x,.862,-.175],[x,1.079,-.175],.013,steel)
  f.beam([x,1.079,-.175],[x,1.079,.161],.014,chrome)
  f.block(x,.167,.31,.163,.292,.034,steel,M.steel)
 }
 f.block(0,.186,.312,.523,.406,.028,white,M.enamel)
 f.panel(0,.457,.329,.29,.068,ash)
 lettering(art,'FastLane',161,38,'#274438')(f,0,.265,.33,.381,.103)
 f.block(-.461,.705,-.625,.057,1.611,.057,steel,M.steel)
 f.block(-.46,1.949,-.625,.265,.293,.099,black,M.enamel)
 lettering(art,String(id),57,70,'#f4f5df')(f,-.46,1.981,-.571,.127,.202)
 f.block(-.461,2.261,-.623,.111,.175,.112,0x6de67c,M.bulb)
 f.block(-.461,2.436,-.623,.123,.032,.129,ash)
}
function register(K,d){
 const f=K.B.frame(13.97,-d,0,1)
 f.block(0,.034,0,1.94,.79,1.793,walnut,M.oak)
 f.block(0,.821,0,2.01,.121,1.946,iron)
 f.block(0,.934,0,2.03,.049,1.978,chrome,M.steel)
 f.block(-.367,.976,0,1.089,.02,1.665,ash,M.felt)
 f.block(.65,.969,.16,.398,.074,.523,steel,M.steel)
 f.block(.879,.965,-.474,.047,1.041,.064,ash,M.steel)
 f.block(.63,1.93,-.477,.562,.122,.077,iron)
 f.block(.441,1.354,-.477,.052,.643,.057,steel,M.steel)
 f.block(.441,1.299,-.35,.429,.364,.081,black,M.enamel)
 f.panel(.441,1.321,-.305,.388,.32,0x373d39)
 f.block(-.866,1.021,-.616,.237,.221,.336,black,M.enamel)
}
// A tote rail and bagging bench lead out of the bank of self checkouts.
function totes(K){
 const f=K.B.frame(22.032,-5.898,0,1)
 f.block(0,.012,0,4.108,3.67,.199,oak,M.oak)
 f.block(0,0,.396,3.97,.826,.651,walnut,M.oak)
 f.block(0,.826,.4,4.028,.072,.71,white,M.marble)
 for(const y of [1.823,2.762]){
  f.block(0,y,.205,3.861,.049,.152,iron)
  for(let i=0;i<6;i++){
   const X=(i-2.5)*.607
   f.block(X,y-.756,.27,.417,.532,.121,i%3?0xe9dcbb:white,M.felt)
   for(const s of [-1,1])f.beam([X+.126*s,y-.235,.33],[X+.097*s,y+.022,.279],.018,white)
   f.beam([X-.097,y+.022,.279],[X+.097,y+.022,.279],.018,white)
   if(i%2)K.art.plate('tote',245,83,logo)(f,X,y-.531,.336,.33,.113)
   else for(const [i,text] of ['BUTCHER','BAKER','FARMER','ROASTER'].entries()){
    lettering(K.art,text,131,34,charcoal)(f,X,y-.361-i*.077,.337,.321,.069)
   }
  }
 }
 lettering(K.art,'B E   L O C A L',366,64,'#fff8e5')(f,0,3.019,.105,2.686,.401)
}
export function checkout(K){
 const {B,art,shadow}=K
 const wall=B.frame(22.177,-14.59,0,1)
 art.plate('Cambridge',1784,526,cambridge)(wall,0,1.016,0,13.88,2.883)
 const base=art.plate('hexagons',348,128,(c,w,h)=>{
  rect(c,0,0,w,h,'#d4d8d4')
  for(let i=0;i<23;i++)for(let j=0;j<8;j++){
   c.fillStyle=['#efede1','#f5f4e9','#474940','#a4a19a','#f2f1ee','#f0ebe0','#191c16'][(i*i+j*4+i*j)%7]
   c.beginPath()
   for(let k=0;k<6;k++)c.lineTo(i*16+10*Math.cos(k*Math.PI/3),j*18.5+i%2*9.25+10*Math.sin(k*Math.PI/3))
   c.closePath();c.fill()
  }
 })
 for(let i=0;i<4;i++)base(wall,(i-1.5)*3.426,.12,.156,3.423,.994)
 for(const [i,d] of lanes.entries()){
  const q=B.frame(20.405,-d,0,1)
  till(q,art,i+1)
  shadow(20.616,d,1.46,1.367,.63,.246)
 }
 for(const d of [12.985,15.183,17.38]){
  register(K,d)
  shadow(13.97,d,2.13,2.34,.67,.254)
 }
 totes(K)
}
