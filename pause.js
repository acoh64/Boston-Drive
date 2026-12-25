import {viewpoints} from './common/walks.js'
const $=id=>document.getElementById(id)

// Keep all movement modes in the same menu. Only art or actions that would
// replace a live challenge are withheld until it is deliberately ended.
export function pauseMenu(g,actions){
 const panel=$('paused'),body=panel.querySelector('.pauseBody')
 const tabs=[...panel.querySelectorAll('[role=tab]')]
 function choose(tab,focus=false){
  for(const t of tabs){
   const active=t===tab
   t.tabIndex=active?0:-1
   t.setAttribute('aria-selected',active)
   $(t.getAttribute('aria-controls')).hidden=!active
  }
  body.scrollTop=0
  if(focus)tab.focus({preventScroll:true})
 }
 for(const tab of tabs){
  tab.onclick=()=>choose(tab)
  tab.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.code))return
   e.preventDefault()
   const list=tabs.filter(t=>!t.hidden),n=list.length
   const next=e.code==='Home'?0:e.code==='End'?n-1:(list.indexOf(tab)+(e.code==='ArrowLeft'?-1:1)+n)%n
   choose(list[next],true)
  }
 }
 for(const v of viewpoints){
  const b=document.createElement('button')
  b.innerHTML='<svg aria-hidden="true"><use href="#pin"/></svg><span></span>'
  b.lastChild.textContent=v.name
  b.onclick=()=>actions.visit(v)
  $('commonWalks').append(b)
 }
 $('soundCity').onclick=actions.sound
 $('visitPhotos').onclick=actions.pictures
 $('restartTrip').onclick=actions.restart
 $('quitTrip').onclick=actions.quit
 $('standUp').onclick=actions.stand
 $('leaveRoom').onclick=actions.street
 function sound(on){
  for(const id of ['soundSetup','soundCity']){
   const b=$(id)
   b.setAttribute('aria-pressed',on)
   b.querySelector('use').setAttribute('href',on?'#volume':'#muted')
  }
  $('soundSetup').querySelector('span').textContent=on?'Sound on':'Sound off'
  $('soundCity').querySelector('b').textContent=on?'On':'Off'
 }
 function open({walk,view,games,rooms,photo,tag,place,link,on,screen}){
  const playing=!!games.mode,slide=games.mode==='slide',venue=!!rooms.focus
  const rail=view?.rail||view?.rapid
  const shift=!!rail?.game
  const activity=playing||shift||venue
  const transport=!!rail||!!view?.greenShot
  const headed=!!view&&!transport&&!view.free
  const busy=activity||transport||headed||!!view?.free
  const free=!busy&&!walk.active
  panel.toggleAttribute('data-activity',activity)
  $('activeTrip').hidden=!busy
  const what=playing?'City challenge':venue?'Activity':shift?'Operator shift':transport?'Ride the T':view?.free?'Photo mode':'Tour'
  $('tripType').textContent=what
  $('activityTitle').textContent=playing?games.title:venue?rooms.activityName:transport?tag:place
  const tip=playing?games.description:shift?'Stop at each platform and keep to the schedule.':venue?rooms.room?.name:''
  $('tripNote').textContent=tip
  $('tripNote').hidden=!tip
  $('restartTrip').hidden=!playing&&!shift
  $('quitTrip').querySelector('span').textContent=playing?'Quit challenge':venue?'Leave activity':shift?'End shift':transport?'Return to car':view?.free?'Exit photo mode':'End tour'
  $('pauseWhere').textContent=[tag,place].filter((v,i,list)=>v&&list.indexOf(v)===i).join('  ·  ')
  $('pauseWeather').hidden=!!g.weather?.locked||slide||venue
  $('openRecord').hidden=slide||venue
  $('visitGames').hidden=activity||!g.desktop
  $('visitBike').hidden=activity||!g.bikeStations||walk.riding
  $('visitRapid').hidden=activity||!g.rapid
  $('visitBus').hidden=activity||!g.transit||!!g.transit.riding
  $('standUp').hidden=!free||!!g.under||!!g.over?.trench
  $('openSky').hidden=!photo||activity||busy
  $('openmap').hidden=$('pauseGarage').hidden=activity
  $('findRooms').hidden=activity
  $('moveOptions').hidden=activity
  $('localsTab').hidden=activity
  $('pauseGames').hidden=venue
  $('pauseGames').classList.toggle('onlyChallenge',activity)
  $('pauseGames').querySelector('span').firstChild.textContent=activity?'Other challenges ':'Challenges '
  $('visitPhotos').hidden=!rooms.list.some(q=>q.id==='santarpios')
  $('commonWalks').hidden=$('commonWalks').previousElementSibling.hidden=!g.common
  $('leaveRoom').hidden=!walk.inside||activity
  $('parkedCar').hidden=!walk.active||activity
  $('slideKeys').hidden=!slide
  $('radioNotice').hidden=!walk.active
  $('compare').href=link
  $('compareSpot').href=link
  $('compare').hidden=busy||photo
  $('sharelink').hidden=venue
  sound(on)
  choose(screen==='audio'?$('tuningTab'):screen==='controls'?$('tipsTab'):screen==='locals'&&!activity?$('localsTab'):$('journeyTab'))
 }
 return {open,sound}
}
