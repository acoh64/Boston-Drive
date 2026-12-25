// Minimal DOM fixture for the same combobox and boarding handlers used
// by the desktop menu. No browser or extra dependencies for node tests.
import assert from 'node:assert/strict'
import {tripPlanner} from './index.js'
import {search} from './stations.js'

export function menu(complete=false){
 const element=(tag,ns)=>{
  let value=''
  const classes=new Set()
  return {tag,namespaceURI:ns,children:[],attr:{},dataset:{},className:'',
   offsetTop:0,offsetHeight:33,clientHeight:220,style:{setProperty(k,v){this[k]=v}},
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
   focus(){document.activeElement=this},
   click(){if(!this.disabled)this.onclick?.()},
   setAttribute(k,v){this.attr[k]=String(v)},removeAttribute(k){delete this.attr[k]},
   addEventListener(k,callback){this['on'+k]=callback},
   set textContent(v){this.children=[];value=String(v)},
   get textContent(){return value+this.children.map(c=>c.textContent).join('')},
   append(...nodes){for(const p of nodes){p.parentElement=this;this.children.push(p)}},
   replaceChildren(...nodes){this.textContent='';this.append(...nodes)},
   *tree(){for(const child of this.children){yield child;yield*child.tree()}},
   querySelector(q){
    return [...this.tree()].find(el=>q[0]==='#'?el.id===q.slice(1):q[0]==='.'?
     el.className===q.slice(1):q==='[aria-pressed="true"]'?el.attr['aria-pressed']==='true':el.tag===q)
   }}
 }
 const root=element('main')
 const el=(parent,id)=>{
  const node=element('div');node.id=id;parent.append(node);return node
 }
 const dialog=el(root,'rapidMap')
 el(dialog,'body').className='rBody'
 el(el(dialog,'rLines'),'rRed').setAttribute('aria-pressed','true')
 el(el(root,'heavy'),'rStop')
 el(el(root,'light'),'railName')
 globalThis.document={createElement:element,createElementNS:(ns,t)=>element(t,ns),
  getElementById:id=>root.querySelector('#'+id)}
 if(complete){
  document.querySelectorAll=()=>[]
  for(const id of ['rOrange','rBlue','rGreen'])el(document.getElementById('rLines'),id)
  const $=document.getElementById
  document.getElementById=id=>$(id)||el(root,id)
 }
 return q=>root.querySelector(q)
}
export function controlsTest(net,rail){
 const $=menu(),calls=[]
 let current
 const app=tripPlanner(net,rail,{getView:()=>current,launch:(...a)=>calls.push(a),visitRail:(...a)=>calls.push(a)})
 const stops=app.book.stations
 for(const [query,id]of [
  ['logAN','aport'],['Park St station','pktrm'],['D.T.X.','dwnxg'],['Central Sq','cntsq'],
  ['MIT','knncl'],['st mary','smary'],['MFA','mfa'],['Harvard Sq','harsq'],['Harvard Ave','harvd'],
  ['north station','north'],['Longwood','longw'],['Longwood Medical','lngmd'],['JFK / UMass','jfk']
 ])assert.equal(search(stops,query)[0]?.id,id,query)
 assert.equal(search(stops,'blue line').length,6)
 assert.ok(search(stops,'green e').every(s=>s.branches.includes('E')))
 $('#rPlan').click()
 assert.equal($('.rBody').hidden,true)
 assert.equal($('#rPlan').attr['aria-pressed'],'true')
 assert.equal($('#rRed').attr['aria-pressed'],'false')
 const input=$('input')
 const type=s=>{input.value=s;input.oninput()}
 const key=key=>input.onkeydown({key,preventDefault(){},stopPropagation(){}})
 type('No such stop');key('Enter')
 assert.ok($('.tpNoStops'))
 key('Escape')
 assert.equal(input.value,'')
 type('Harvard')
 key('ArrowDown')
 assert.equal(input.attr['aria-activedescendant'],'tpStop-harvd')
 key('ArrowUp');key('Enter')
 assert.equal(app.preview.to.id,'harsq')
 assert.equal(document.activeElement,$('.tpRide'))
 $('.tpSwap').click()
 assert.equal(app.preview.from.id,'harsq')
 type('Airport');key('Enter')
 assert.equal(app.preview.changes,2)
 $('.tpMap').click()
 const map=$('.tpDiagram').children[0]
 assert.equal(map.tag,'svg')
 assert.match(map.attr['aria-label'],/Harvard to Airport/)
 assert.ok(!JSON.stringify([...map.tree()].map(n=>n.attr)).match(/NaN|Infinity|undefined/))
 assert.equal(map.children.filter(n=>n.tag==='rect').length,4)
 $('.tpMap').click()
 assert.equal($('.tpPath').children.length,4)
 assert.match($('.tpPath').textContent,/JFK\/UMass · Ashmont train/)
 assert.match($('.tpPath').textContent,/Assembly · Oak Grove train/)
 assert.match($('.tpPath').textContent,/Airport · Wonderland train/)
 $('.tpPlatform').click()
 assert.deepEqual(calls.at(-1),['red','harsq',1,'platform'])
 app.step({rapid:{path:{key:'red'},dir:1,cam:'platform',stop:{id:'harsq'}}})
 const note=$('#heavy').querySelector('.tpGuide')
 assert.match(note.textContent,/Change at Downtown Crossing/)
 app.step({rapid:{path:{key:'red'},dir:1,cam:'cab',stop:{id:'dwnxg'},train:{at:{id:'dwnxg'}}}})
 note.querySelector('.tpNow').click()
 assert.deepEqual(calls.at(-1),['orange','dwnxg',-1,'cab'])
 assert.equal(app.target('state','orange').headsign,'Wonderland')
 app.change('state','orange')
 assert.deepEqual(calls.at(-1),['blue','state',-1,'platform'])
 app.step()
 assert.ok(!app.active&&note.hidden)
 app.reset('mdftf')
 assert.ok(!$('.rBody').hidden&&$('#rPlanner').hidden)
 assert.equal($('#rRed').attr['aria-pressed'],'true')
 $('#rPlan').click()
 type('MFA');key('Enter')
 $('.tpRide').click()
 assert.deepEqual(calls.at(-1),['mdftf',-1,true,'E'])
 app.clear()
 app.open('armnl')
 type('Back Bay');key('Enter')
 assert.equal(app.preview.changes,1)
 assert.ok(!$('.tpAlternate').hidden)
 $('.tpAlternate').click()
 assert.equal(app.preview.changes,2)
 $('.tpAlternate').click()
 assert.equal(app.preview.changes,1)
 $('#rapidMap').onclose()
 assert.ok($('#rPlanner').hidden)
 current={rail:{id:'mdftf',lastStop:'gilmn'}}
 app.reset('knncl')
 $('#rapidMap').open=true
 $('#rPlan').click()
 assert.equal(app.preview.from.id,'gilmn')
 app.reset('sull')
 $('#rPlan').click()
 assert.equal(app.preview.from.id,'sull','explicit station choice wins')
 delete globalThis.document
}
