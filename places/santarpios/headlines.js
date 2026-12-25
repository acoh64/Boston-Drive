import {paper,ink,ice,red,pine,gold,green,steel} from './press.js'

// A program from Suffolk Downs, just up the road from the dining room.
export function downs({box,text,crowd,fill,line,wash,ellipse}){
 const chestnut='#883d20',dark='#381e18',tan='#edb574'
 wash(0,190,'#f5be5b','#ca742e')
 crowd(43,56,paper,dark)
 for(const x of [5,130,326]){
  box(ink,x,26,4,43)
  fill(red,x,25,x+34,30,x,38)
 }
 box('#498345',0,98,400,45)
 for(const y of [98,129]){
  box(ink,0,y,400,6);box(paper,0,y,400,3)
  for(let i=0;i<12;i++)box(paper,i*41,y,4,18)
 }
 // The field is a step behind.
 fill('#583424',0,69,27,75,46,52,72,57,103,89,99,100,78,97,60,80,29,140,0,140)
 fill(paper,49,57,47,49,59,56,61,44,66,56,88,84,80,85)
 box('#c18343',0,148,400,42)
 ellipse('#70342070',195,177,144,6)
 // Back legs tucked under, front legs at full reach.
 line(dark,11,127,108,112,146,160,149,172,173)
 line(dark,10,241,111,248,137,326,156,333,165)
 line(chestnut,12,103,102,75,143,15,159)
 line(dark,9,61,146,13,160,4,158)
 line(chestnut,13,244,95,284,123,325,141,356,139)
 line(dark,8,303,132,329,144,367,139)
 for(const [x,y] of [[9,157],[173,174],[334,164],[368,139]]){
  fill(ink,x-4,y-5,x+6,y-3,x+10,y+4,x-6,y+4)
 }
 // Mane, tail, head and bridle.
 fill(dark,119,96,[73,55,62,130,6,112],[56,153,73,89,115,118])
 fill(dark,197,79,[246,64,264,29,305,49],330,39,322,54,349,91,336,102,302,78,240,106)
 fill(chestnut,90,105,[99,68,140,77,170,82],[217,92,255,50,304,53],307,42,312,55,325,59,350,94,342,105,330,99,302,83,288,82,[246,143,221,147,164,127],110,132)
 fill('#ab532c',244,114,269,70,296,56,264,92)
 line(tan,3,108,90,[126,75,153,91])
 line(tan,3,322,62,346,93)
 ellipse(ink,318,68,3);ellipse(ink,343,94,3)
 line('#2a1d18',3,307,57,296,85,333,96,342,84)
 line(ink,2,333,96,[275,104,216,69])
 fill(ink,140,88,198,89,230,80,209,117,146,110)
 fill(paper,158,88,211,89,199,115,154,110)
 // Red-and-white racing silks.
 line(ink,9,187,83,167,109,180,109)
 line(paper,14,157,75,201,70,179,92)
 fill(red,150,70,173,39,222,22,239,40,228,54,184,66,173,84)
 line(paper,11,186,50,204,58,239,62)
 line(red,9,182,43,205,53,231,55)
 line(ink,5,235,58,252,62,260,68)
 ellipse(dark,239,35,14,13)
 fill(paper,225,34,[225,9,248,14,251,22],260,24,246,29)
 fill(red,231,17,239,14,249,18,245,23,236,23)
 box(ink,0,0,170,35);text(paper,'SUFFOLK DOWNS',85,19,20,156)
}

export function lastOut({box,fill,line,text,crowd,ellipse}){
 const gray='#cad1c9',blue='#10263b',skin='#c78752'
 crowd(0,87,red)
 box('#193d34',0,76,400,43)
 box(pine,0,119,400,32);box('#bf7746',0,151,400,43)
 fill('#e9a957',145,157,384,143,400,153,400,188,100,188)
 fill(paper,277,165,312,158,340,163,301,170)
 fill('#fff4d2aa',299,166,328,166,400,182,400,187)
 // First base and the outstretched mitt.
 line(gray,15,331,107,314,147,305,158)
 line(gray,16,334,106,351,129,397,148)
 line(blue,10,315,158,299,158)
 fill(gray,316,118,308,77,334,69,349,115)
 line(blue,5,321,103,342,99)
 line(skin,9,323,78,273,86)
 line(gray,14,326,77,306,79)
 line(skin,9,340,88,361,104)
 ellipse(skin,320,62,11,13)
 fill(blue,298,58,309,53,[316,39,331,54],332,62)
 ellipse('#542a1b',267,84,15,16,.6)
 line('#df984e',2,274,72,[252,74,258,89])
 ellipse(paper,230,81,5)
 // Foulke in road gray after the flip.
 fill(gray,28,192,35,144,103,138,115,159,141,193)
 line(blue,6,31,151,106,147)
 line(blue,18,53,86,23,113,17,157)
 ellipse('#7a3722',15,162,17,22)
 line(skin,16,125,97,170,84,193,75)
 line(blue,21,102,89,134,96)
 fill(skin,69,68,75,54,106,50,99,65,105,71,95,74,88,85)
 fill(gray,34,84,67,66,83,81,99,73,126,81,126,105,104,108,112,148,32,151,40,112,24,107)
 ellipse(skin,89,48,17,22,.2)
 fill(blue,71,57,66,37,[74,13,103,28,106,39],120,43,98,45,86,54)
 line(blue,2,51,82,42,119)
 text(red,'29',76,115,55,63)
 box(ink,147,9,143,48)
 text(paper,'BOSTON   3',219,22,17,124)
 text(paper,'ST. LOUIS  0',219,44,17,124)
}

export function parade({wash,box,fill,line,text,ellipse,rand,flurry}){
 wash(0,117,'#718d9c',ice)
 for(let i=0;i<30;i++){
  const x=14*i,h=12+rand()*38
  box('#618092',x,100-h,13,h)
 }
 // MIT dressed its Great Dome up as a baseball for the rolling rally.
 ellipse('#fffbe4',146,54,33,29)
 for(const s of [-1,1]){
  line(red,2,146+23*s,32,[146+9*s,40,146+12*s,50])
  for(let i=0;i<4;i++)line(red,2,146+(21-i*2)*s,33+5*i,146+(24-i*2)*s,36+5*i)
 }
 box('#745c43',103,48,86,17)
 for(let x=107;x<186;x+=11)box(paper,x,48,7,17)
 box('#dbc3a5',101,46,90,5)
 box('#1a7198',0,99,400,96)
 // The two pairs of towers of the Longfellow above the Charles.
 for(const x of [50,81,324,354]){
  box(steel,x-10,27,20,73);box(ink,x-5,42,9,17)
  fill(ink,x-14,31,x,11,x+14,31)
  box('#c0aca0',x-13,31,26,5);box('#c0aca0',x-15,87,30,3)
 }
 for(let i=0;i<4;i++){
  const x=-70+i*134
  line('#2b3f48',10,x,99,[x+67,52,x+134,99])
 }
 box('#475550',0,67,400,6);box('#9aacca',0,64,400,3)
 for(let i=0;i<38;i++)box('#7ecaef',rand()*400,104+rand()*85,rand()*35,2)
 ellipse('#062c49',201,171,144,11)
 const yellow='#f1b231'
 fill(yellow,43,128,70,133,81,147,316,146,326,153,303,168,94,168,49,151)
 for(let i=0;i<9;i++){
  const x=i*21+112,y=93+rand()*13
  const c=[red,paper,ink][i%3]
  line(i%2?ink:c,6,x-5,y+14,x-19,y-4)
  line(c,5,x+3,y+13,x+14,y-3)
  ellipse(i%3===0?'#915334':'#efa767',x,y,8,9)
  line(red,6,x-7,y-6,x+12,y-6)
  box(c,x-9,y+9,18,27)
 }
 for(const x of [94,180,291])box(ink,x,76,4,62)
 fill(yellow,76,130,89,81,106,81,101,127,338,127,359,147,315,165,292,143,63,143)
 fill('#027b71',81,84,113,75,277,76,309,85)
 box(ink,82,85,219,4)
 for(const x of [105,234,284]){
  ellipse(ink,x,155,16);ellipse(steel,x,155,9)
 }
 box(red,124,119,158,32);text(paper,'BOSTON',203,136,27,139)
 line(ink,3,280,87,280,18)
 fill(red,279,19,213,10,202,43,279,50)
 text(paper,'’04',246,33,28,66)
 for(let j=0;j<20;j++)line(ice,2,15+j*18,167+rand()*8,45+j*18,163+rand()*6)
 flurry(57,[red,paper])
}

export function bigThree({box,text,fill,line,ellipse,crowd,flurry}){
 crowd(0,190,pine)
 for(const [x,y,name,number] of [[69,42,'ALLEN','20'],[331,42,'PIERCE','34'],[199,30,'GARNETT','5']]){
  const skin='#773b26'
  line(skin,27,x-55,y+97,x-74,y+154)
  line(skin,27,x+55,y+97,x+73,y+154)
  ellipse(skin,x,y+34,23,29)
  ellipse('#3b201c',x,y+42,23,16)
  if(name==='PIERCE')ellipse(ink,x,y+23,25,19)
  box(skin,x-15,y+51,30,17)
  fill(paper,x-53,y+78,x-22,y+55,[x,y+64,x+22,y+55],x+53,y+78,x+58,y+170,x-59,y+170)
  line(pine,5,x-19,y+58,[x,y+68,x+19,y+58])
  for(const d of [-1,1])line(green,4,x+49*d,y+76,[x+43*d,y+93,x+55*d,y+114])
  text(pine,name,x,y+88,18,82)
  text(pine,number,x,y+131,54,79)
 }
 flurry(113,[green,paper,gold])
 box(ink,98,0,204,33);text(paper,'BOS 131   LA 92',200,17,22,188)
}

export function gameSeven({box,text,fill,line,ellipse,crowd,flurry}){
 crowd(0,110,gold)
 box(ice,0,110,400,80)
 box(gold,0,168,400,6)
 // Bergeron with both arms out, in front of the goal lamp.
 box(steel,342,56,7,106)
 box(ink,320,41,51,20)
 ellipse('#ff522a59',344,32,38)
 ellipse(red,344,32,20);ellipse('#ffb365',344,32,10)
 line(ink,5,257,-16,325,194)
 line(gold,4,267,16,281,58)
 fill(ink,106,195,106,121,66,120,28,62,55,44,99,74,129,69,181,68,207,77,276,48,297,81,233,119,208,123,208,195)
 fill(gold,52,45,70,55,45,87,35,72)
 fill(gold,243,61,258,54,280,93,266,102)
 line(paper,7,60,104,83,67);line(paper,7,233,70,256,106)
 fill(gold,91,71,137,64,178,66,219,72,188,85,132,84)
 ellipse(ink,156,46,35,33)
 line(steel,4,135,31,[155,16,182,35]);text(paper,'37',158,37,16,34)
 box('#843f26',138,64,40,14)
 text(paper,'BERGERON',158,95,15,107)
 text(gold,'37',160,148,70,105)
 text(paper,'37',157,145,70,105)
 for(const [x,y] of [[33,46],[281,49]]){
  ellipse(ink,x,y,22,19);line(gold,4,x-12,y-5,x+6,y+3)
 }
 flurry(72,[ice,paper])
 box(ink,282,115,112,48)
 text(paper,'BOS 5   TOR 4',338,129,16,102)
 text(gold,'6:05   OT',338,151,19,91)
}

export function lakePlacid({wash,box,fill,line,text,crowd,ellipse}){
 wash(0,190,'#507a94',ice)
 crowd(54,94,red)
 box('#9dbcc4',0,147,400,47);box(red,0,151,400,4)
 const blue='#193e61'
 box(ink,205,11,181,103)
 text(paper,'LAKE PLACID',295,29,19,159)
 box(blue,212,44,83,61);box(red,297,44,82,61)
 text(paper,'USA',252,59,21,70);text(paper,'USSR',339,59,21,71)
 text(paper,'4',252,88,32,60);text(paper,'3',339,88,32,60)
 // The captain’s sweater and a stark black blade.
 line(ink,8,34,0,104,197)
 line(ink,8,27,0,22,16,41,29)
 fill(paper,39,193,48,108,94,88,136,86,181,108,206,191)
 fill(blue,52,107,98,84,119,103,141,86,183,109,197,154,165,157,151,115,80,115,65,148,38,149)
 line(red,5,76,116,158,116)
 text(blue,'USA',117,151,38,103)
 text(paper,'C',154,105,17,17)
 fill(red,81,182,165,182,166,191,78,191)
 fill('#b67650',93,58,144,55,136,91,115,105,97,85)
 ellipse(paper,117,55,31,32)
 fill(blue,88,40,120,26,145,45,141,49,119,37,92,47)
 fill('#eaae76',102,54,138,54,139,65,130,80,114,81,101,65)
 line('#6b3921',4,106,62,113,63);line('#6b3921',4,126,63,135,62)
 line(ink,4,115,73,126,73)
 line(blue,4,91,50,110,87,135,85,146,55)
 line(red,5,47,165,69,170);line(red,6,164,166,192,162)
 fill(blue,30,166,11,139,20,114,57,111,74,130,71,155)
 line(red,6,18,136,53,127)
}

export function uprights({wash,box,text,crowd,ellipse,line,flurry}){
 wash(0,190,ink,steel)
 crowd(47,125,red)
 box('#216742',0,172,400,20)
 line(paper,2,0,180,400,180)
 flurry(53,[paper,gold])
 box(ink,7,6,111,70)
 text(paper,'XXXVI',62,24,22,90)
 text(gold,'20–17',62,56,31,98)
 line(gold,8,231,108,231,190)
 line(gold,6,131,0,131,108,330,108,330,0)
 line(paper,1,134,0,134,106,328,106,328,0)
 ellipse('#9d4522',249,28,18,10,.94)
 line(paper,3,242,22,250,33)
 for(let i=0;i<4;i++)line(ice,1.5,239+3*i,26+3*i,245+3*i,21+3*i)
 for(const x of [183,278]){
  ellipse('#ce874b',x,145,8)
  box(ink,x-8,135,16,6)
  for(const side of [-1,1]){
   const a=x+side*13
   line(ink,9,a,159,a,123)
   line(paper,4,a,159,a,123)
   ellipse('#ce874b',a,118,4,6)
  }
  box(ink,x-13,152,26,38)
  for(let j=0;j<4;j++)box(paper,x-11+6*j,153,3,36)
 }
}
