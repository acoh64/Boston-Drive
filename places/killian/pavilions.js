// Roster from the Institute Archives exhibit on the pavilions. Sort
// by the large inscription, then expand each scholar's name into the
// lettering of the 1916 building. The raised particles use half height.
export const roll={
 ARCHIMEDES:['Gutenberg|Watt|Arkwright','Whitney|Perkins|Fulton|Fairbairn','Froude|Otto|De Laval|Wright'],
 ARISTOTLE:['Thales|Pythagoras|Euclid','Apollonius|Hipparchus|Ptolemy','Fourier|Helmholtz|Kelvin|Gibbs'],
 COPERNICVS:['Black|Rumford|Joule|Clausius','Carnot|Telford|Stephenson','De Lesseps|Rankine|Eads'],
 DARWIN:['Guericke|Torricelli|Chladni','Huygens|Young|Arago|Fresnel','Daguerre|Kirchhoff|Rowland'],
 FARADAY:['Gilbert|Coulomb|Volta|Oersted','Ampere|Ohm|Henry|Maxwell','Morse|Siemens|Gramme|Hertz'],
 FRANKLIN:['Democritus|Plato|Averroes','Bacon|Descartes|Pascal','Napier|Davy|Regnault|Foucault'],
 LAVOISIER:['Boyle|Cavendish|Priestley|Dalton','Gay Lussac|Berzelius|Wohler|Liebig','Bunsen|Mendelejeff|Perkin|vant~Hoff'],
 'LEONARDO DA VINCI':['Ictinus|Phidias|Vitruvius','Anthemius|De Coucy|Giotto','Brunelleschi|Wren|Bulfinch'],
 NEWTON:['Tycho Brahe|Galileo|Kepler','Euler|d~Alembert|La~Grange|La~Place','Herschel|Adams|Hill|Poincare'],
 PASTEVR:['Harvey|Linnaeus|Jenner','Agricola|Hutton|Lyell|Dana','De Beaumont|Suess|Bessemer']
}

export function names(art,name){
 return art.plate('attic · '+name,1104,144,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle'
  for(const [j,row] of roll[name].entries()){
   const letters=['|',...(row+'|').toUpperCase().replaceAll('U','V')]
   const y=H*(j+.52)/3,margin=17+26*j
   let raised=false
   const glyphs=letters.map((ch,i)=>{
    if(ch==='|')raised=letters.indexOf('~',i)>i&&letters.indexOf('~',i)<letters.indexOf('|',i+1)
    if(ch==='~')raised=false
    const w=ch==='|'?1.889:ch==='~'?.081:' I'.includes(ch)?.49:'MW'.includes(ch)?1.216:.989
    return {ch,w:w*(ch!=='|'&&raised?.62:1),high:raised}
   })
   const unit=(W-2*margin)/glyphs.reduce((n,g)=>n+g.w,0)
   let a=margin
   for(const {ch,w,high}of glyphs){
    const x=a+unit*w*.5
    a+=unit*w
    if(ch==='~'||ch===' ')continue
    if(ch==='|'){
     c.fillStyle='#867861'
     c.beginPath();c.moveTo(x-7.3,y-6);c.lineTo(x+7.3,y-6);c.lineTo(x,y+6.4);c.fill()
     continue
    }
    c.font=(high?'20':'33')+'px Georgia,serif'
    const top=high?y-6:y
    c.fillStyle='#fdf6e3';c.fillText(ch,x+1,top+1.7,w*unit)
    c.fillStyle='#8d806d';c.fillText(ch,x,top,w*unit)
   }
  }
 })
}
