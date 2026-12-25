import * as T from 'three'
import {disposeObject} from '../../raceMarks.js'
import {releaseCanvas} from '../../staticBuffers.js'
import {press,pine,red,ink,paper,gold} from './press.js'
import {flight,lift,steal} from './garden.js'
import {wave,second,bullpen} from './fenway.js'
import {snow,interception,overtime} from './foxboro.js'
import {welterweight,boylston,eighteen} from './champions.js'
import {downs,lastOut,parade,bigThree,gameSeven,lakePlacid,uprights} from './headlines.js'
import {pride,brockton,bout,retired,switzer,shield,redSeat} from './keepsakes.js'
import {framed,snapshots} from '../saloon.js'
import {actionBar} from '../actions.js'
import {lens} from '../space.js'

const tint=0xfff6e7
// Use identical geometry and grain in both resolutions without keeping
// a copy of the sign atlas, its staging canvas or its geometry buffers.
function design(draw,title,date,tone,w,h,seed){
 return (c,W,H)=>{
  c.save();c.scale(W/w,H/h)
  const p=press(c,w,h,seed)
  draw(p);p.finish(title,date,tone)
  c.restore()
 }
}

// Draw and pack in height order into the existing restaurant sign atlas.
function prints(art){
 let seed=0
 function edition(w,h){
  return (draw,title,date,tone)=>{
   const paint=design(draw,title,date,tone,w,h,seed++)
   return {paint,caption:title+', '+date,face:art.plate('Chelsea St · '+title,w,h,paint)}
  }
 }
 const tall=edition(244,292),wide=edition(400,224)
 return {
  russell:tall(retired('RUSSELL','6',pine,paper,paper),'BILL RUSSELL','1972',pine),
  ree:tall(retired('O’REE','22',ink,gold,paper),'WILLIE O’REE','2022',ink),
  pedro:tall(retired('MARTÍNEZ','45',paper,ink,red),'PEDRO MARTÍNEZ','2015',red),
  brady:tall(retired('BRADY','12','#133251',red,paper),'TOM BRADY','2024',ink),
  seat:tall(redSeat,'TED WILLIAMS','1946',red),
  bib:tall(switzer,'K. SWITZER','1967',ink),
  revs:tall(shield,'THE REVS','2021',ink),
  poster:tall(bout,'FIGHT NIGHT','1955',red),
  gloves:tall(brockton,'R. MARCIANO','1956',red),
  pride:tall(pride,'BOSTON PRIDE','2016',ink),
  flight:wide(flight,'ORR IN FLIGHT','1970',ink),
  cup:wide(lift,'THE CUP COMES HOME','2011',ink),
  steal:wide(steal,'BIRD STEALS IT','1987',pine),
  title:wide(eighteen,'BANNER NO. 18','2024',pine),
  fisk:wide(wave,'FISK WAVES IT FAIR','1975',red),
  second:wide(second,'ROBERTS STEALS SECOND','2004',red),
  papi:wide(bullpen,'PAPI’S GRAND SLAM','2013',red),
  kick:wide(snow,'THE SNOW BOWL','2002',ink),
  pick:wide(interception,'BUTLER AT THE GOAL LINE','2015',ink),
  white:wide(overtime,'DOWN 28–3','2017',ink),
  champ:wide(welterweight,'DeMARCO TAKES THE TITLE','1955',red),
  meb:wide(boylston,'MEB ON BOYLSTON','2014',ink),
  race:wide(downs,'SEABISCUIT WINS','1937',red),
  out:wide(lastOut,'THE LAST OUT • 86 YEARS','2004',red),
  rally:wide(parade,'ROLLING RALLY','2004',red),
  trio:wide(bigThree,'THE BIG THREE','2008',pine),
  comeback:wide(gameSeven,'GAME SEVEN COMEBACK','2013',ink),
  usa:wide(lakePlacid,'ERUZIONE’S WINNER','1980',ink),
  uprights:wide(uprights,'VINATIERI • 48 YARDS','2002',ink)
 }
}

function souvenir(art,label,tone){
 return art.plate('Stub · '+label,180,66,(c,w,h)=>{
  const {box,ellipse,text}=press(c,w,h,1)
  box('#e7cd9d',0,0,w,h)
  for(let y=2;y<h;y+=6)ellipse('#926841',29,y,1.7)
  box(tone,4,4,21,58)
  text(paper,'1',14,35,25,19)
  box(tone,35,6,139,17)
  text(paper,'A D M I T   O N E',105,15,12,132)
  text(ink,label,105,43,22,134)
  box(tone,35,57,139,2)
 })
}

export function hangPhotos({art,f},r,l,a){
 const p=prints(art),views=[]
 const subtle=snapshots(art,7)
 const street=i=>subtle('street',i),ring=i=>subtle('ring',i)
 const walnut=0x472718,ebony=0x201814
 function wall(q,z){
  function mount(x,y,w,h,photo,wood){
   // Shadow, stepped gilded lip and a warm linen mat.
   q.panel(x+.009,y-.014,z+.002,w+.008,h+.011,0xa98b64)
   let sheet
   function hang(f,a,b,d,width,height){
    photo.face(f,a,b,d,width,height,tint)
    const origin=f.p(a,b,d),normal=f.p(a,b,d+1)
    const yaw=Math.atan2(normal[0]-origin[0],normal[2]-origin[2])
    sheet={centre:f.p(a,b+height/2,d+.001),width,height,yaw,paint:photo.paint}
   }
   framed(q,x,y,z,w,h,photo.paint?hang:photo,wood,wood===ebony?0xe1cdab:0xe3c692)
   q.panel(x,y+h-.022,z+.044,w-.027,.004,0xa97c41)
   if(!sheet)return
   function point(a,b,d){
    const [u,v,t]=q.p(a,b,d)
    return [u,v,-t]
   }
   const centre=y+h*.46
   views.push({eye:point(x+.014,centre-.016,z+.845),aim:point(x,centre,z+.045),w,h,sheet,caption:photo.caption})
  }
  function pair(x,width,top,bottom,base=1.367){
   const h=.081+(width-.079)*.56
   mount(x,base+h+.057,width,h,top,ebony)
   mount(x,base,width,h,bottom,walnut)
  }
  function tall(x,photo,label,tone=red,y=1.367){
   mount(x,y,.777,.915,photo,ebony)
   mount(x,y+.965,.549,.253,souvenir(art,label,tone),walnut)
  }
  return {mount,pair,tall}
 }
 // The long wall opposite the booths forms a Boston Garden sequence.
 const garden=wall(r,-6.991)
 garden.pair(-17.035,.933,p.flight,p.cup)
 garden.tall(-15.963,p.ree,'BRUINS',ink)
 garden.pair(-14.891,.933,p.steal,p.title)
 garden.tall(-13.819,p.russell,'CELTICS',pine)
 garden.pair(-19.179,.933,p.champ,street(1))
 garden.tall(-18.107,p.poster,'RINGSIDE')

 // The rear beam hangs lower here. Keep the prints below its bottom edge.
 const divider=wall(a,12.748)
 divider.pair(-3.853,.785,p.kick,p.pick)
 divider.mount(-2.843,1.367,.841,.997,p.brady,ebony)
 divider.pair(-1.833,.785,p.white,ring(1))
 divider.mount(-.823,1.367,.841,.997,p.revs,ebony)

 const end=wall(l,.233)
 end.pair(17.711,.745,p.fisk,p.second,1.436)
 end.tall(18.533,p.pedro,'RED SOX')
 end.pair(19.355,.745,p.papi,street(3),1.436)
 const runners=wall(l,.21)
 runners.tall(13.568,p.bib,'26.2 MILES',ink)
 runners.pair(14.715,.939,p.meb,ring(3))

 // Keep period neighborhood photographs and the original boxing collection
 // among the new pieces. Split the runs around doors, glazing and partitions.
 const front=wall(f,-12.532)
 front.tall(1.896,p.seat,'FENWAY PARK')
 front.pair(.833,.913,ring(2),street(6))
 front.pair(2.958,.913,p.out,ring(4))
 front.pair(3.996,.763,street(2),p.rally,1.427)
 const side=wall(l,.21)
 side.pair(9.759,.878,p.usa,ring(0))
 side.tall(10.798,p.pride,'HOCKEY',ink)
 side.pair(11.837,.878,p.comeback,street(5))
 const window=wall(l,.339)
 const transom=[p.race,street(0),p.uprights,ring(5),p.trio]
 transom.forEach((img,i)=>{
  window.mount(4.991+.915*i,2.106,.841,.508,img,i%2?ebony:walnut)
 })
 wall(l,.214).pair(3.002,1.033,ring(6),street(4),1.279)
 wall(r,-13.464).tall(-1.796,p.gloves,'BROCKTON')
 return views
}

// While browsing, redraw only the selected print on the wall at reading
// resolution. Use one fixed backing store for both portrait and landscape.
function closeup(group){
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=896
 const c=canvas.getContext('2d')
 if(!c){releaseCanvas(canvas);return}
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const print=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:tint,map}))
 print.name='Chelsea Street · wall photo'
 group.add(print)
 function show({centre,width,height,yaw,paint}){
  print.position.fromArray(centre)
  print.scale.set(width,height,1)
  print.rotation.y=yaw
  c.clearRect(0,0,canvas.width,canvas.height)
  paint(c,canvas.width,canvas.height)
  map.needsUpdate=true
 }
 return {show,close(){disposeObject(print);releaseCanvas(canvas)}}
}

export function boothPhotos(v,items,seat,views,direct=false){
 let i=-1,detail
 function close(){
  detail?.close();detail=null;i=-1
  ui.row.setAttribute('aria-label','Back room')
 }
 function show(index){
  if(i<0){
   if(v.g.dialogue?.active==='joey_booth')v.g.dialogue.stop()
   detail=closeup(v.group)
  }
  i=(index+views.length)%views.length
  detail?.show(views[i].sheet)
  ui.row.setAttribute('aria-label',views[i].caption+'. Picture '+(i+1)+' of '+views.length)
  ui.setButtons([
   ['Next · '+(i+1)+'/'+views.length,()=>show(i+1)],
   ['Previous',()=>show(i-1)],
   ['Stand up',v.done],
   direct?['To booth',()=>v.walk('booth')]:['Back to booth',()=>{close();ui.setButtons(menu)}]
  ])
  const [next,previous]=ui.row.children
  next.setAttribute('aria-keyshortcuts','1 ArrowRight')
  previous.setAttribute('aria-keyshortcuts','2 ArrowLeft')
  next.title='Next picture (→)'
  previous.title='Previous picture (←)'
 }
 const menu=[...items,['Wall photos',()=>show(0)]]
 const ui=actionBar(v,menu,{
  close,
  pose(cam){
   if(i<0)return seat(cam)
   const {eye,aim,w,h}=views[i]
   const height=Math.max(w/(cam.aspect*.8),h/.68)
   lens(cam,v.plan,eye,aim,2*Math.atan(height/1.6)*180/Math.PI)
  },
  hotkey(code,repeat){
   if(i<0||!['ArrowRight','ArrowLeft'].includes(code))return
   if(!repeat)show(i+(code==='ArrowRight'?1:-1))
   return true
  }
 })
 ui.row.setAttribute('role','group')
 ui.row.setAttribute('aria-label','Back room')
 if(direct)show(0)
 return ui
}
