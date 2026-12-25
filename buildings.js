import {film} from './glazing/film.js'
import {nightMix} from './nightState.js'
import {staticTexture,staticGeometry,releaseCanvas} from './staticBuffers.js'
import {fineFronts,clearance} from './neighborhoods.js'
import {avenueDetails} from './centralBlocks.js'
import {batch} from './architectural.js'
import {streetArchitecture} from './cambridgeport.js'
import {fourDecker,isFourDecker} from './bayhouse.js'
// Boston streetscape. One indexed mesh per district, one material for the city.
// All lengths are in metres. The drawings in this atlas use no external assets.
function rng(seed){
  let s = seed|0;
  return () => ((s = Math.imul(1664525,s) + 1013904223 | 0) >>> 0) / 4294967296;
}
function atlas(THREE){
  const rand = rng(2717), choose = a => a[Math.floor(rand()*a.length)];
  const canvas = (w,h) => Object.assign(document.createElement('canvas'),{width:w,height:h});
  const sheet = canvas(1536,3072), dest=sheet.getContext('2d');
  dest.scale(.75,.75);
  const tile = canvas(480,480), c=tile.getContext('2d');
  // A temporary window stencil is folded into the unused alpha of the
  // opaque facade sheet. Mip generation filters sub-pixel panes along with
  // the original artwork, with no extra atlas or texture lookup on mobile.
  const stencil=canvas(480,480),glass=stencil.getContext('2d');
  function lightPane(x,y,w,h){
    const exposure=glass.createLinearGradient(0,y,0,y+h);
    exposure.addColorStop(0,'rgba(0,0,0,.61)');
    exposure.addColorStop(.27,'#000');
    exposure.addColorStop(.66,'rgba(0,0,0,.74)');
    exposure.addColorStop(1,'rgba(0,0,0,.29)');
    glass.fillStyle=exposure;glass.fillRect(x,y,w,h);
  }
  const rect = (x,y,w,h,col) => { c.fillStyle=col; c.fillRect(x,y,w,h); };
  function shade(x,y,w,h,a,b,across=false){
    const g=c.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h));
    g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g);
  }
  function type(x,y,str,h,ink,spacing=1){
    c.save();c.fillStyle=ink;c.font='bold '+h+'px Arial, sans-serif';
    c.textAlign='center';c.letterSpacing=spacing+'px';c.fillText(str,x,y);c.restore();
  }
  // Wrap a 16-unit gutter around every tile before mip generation.
  function store(k){
    const x=(k%4)*512+16,y=Math.floor(k/4)*512+16;
    dest.save();dest.beginPath();dest.rect(x-16,y-16,512,512);dest.clip();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dest.drawImage(tile,x+i*480,y+j*480);
    dest.globalCompositeOperation='destination-out';
    dest.globalAlpha=.44;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dest.drawImage(stencil,x+i*480,y+j*480);
    dest.restore();
    glass.clearRect(0,0,480,480);
  }
  const shadow='rgba(35,21,17,.45)',light='rgba(255,248,224,.6)',dim='rgba(26,29,38,.23)';
  function masonry(col,bw,bh){
    rect(0,0,480,480,col);
    for(let j=0;j<480/bh;j++){
      const y=j*bh;
      for(let i=-1;i<480/bw;i++){
        const x=(i+.5*(j&1))*bw;
        c.globalAlpha=rand()*.18;
        rect(x,y,bw,bh,rand()>.44?'#391e1c':'#f7ce9d');c.globalAlpha=1;
        rect(x,y,bw,.76,'#feddba65');rect(x,y,.82,bh,'#351e2438');
      }
    }
  }
  function pane(x,y,w,h,frame,rows=2,cols=2){
    const sun=rand()<.075;
    lightPane(x+2,y+2,w-4,h-4);
    for(let n=1;n<cols;n++)glass.clearRect(x+n*w/cols-1,y,2,h);
    for(let n=1;n<rows;n++)glass.clearRect(x,y+n*h/rows-1.75,w,3.5);
    rect(x-3,y-3,w+6,h+6,'#191d25');
    rect(x-1,y-1,w+2,h+2,frame);
    shade(x+2,y+2,w-4,h-4,sun?'#cf8e59':'#1e3143',sun?'#ffe0a2':choose(['#73898f','#546977','#434653','#718189']));
    if(!sun){
      const h2=(.09+rand()*.6)*h;
      if(rand()<.62){
        glass.fillStyle='rgba(0,0,0,.39)';
        glass.globalCompositeOperation='destination-out';glass.fillRect(x+2,y+2,w-4,h2);
        glass.globalCompositeOperation='source-over';
        rect(x+2,y+2,w-4,h2,choose(['#afad9f','#827c6b','#6f7880','#bda990']));
        for(let dy=4;dy<h2;dy+=4)rect(x+2,y+dy,w-4,1,dim);
      }else if(rand()<.5){
        rect(x+2,y+2,w*.2,h-4,'#dbcec678');rect(x+w*.8-1,y+2,w*.2,h-4,'#e3dcd572');
      }
      rect(x+5,y+h*.7,w*.29,h*.26,'#1f26384f');
    }
    for(let n=1;n<cols;n++)rect(x+n*w/cols-1,y,2,h,frame);
    for(let n=1;n<rows;n++)rect(x,y+n*h/rows-1.75,w,3.5,frame);
    shade(x,y,w,9,shadow,'#191f2300');shade(x,y,7,h,dim,'#191f2300',true);
    rect(x+1,y+h-3,w-2,1,light);
  }
  function ledge(x,y,w,h,col){
    shade(x+2,y+h,w,h+6,shadow,'#3e282400');
    rect(x,y,w,h,col);rect(x,y,w,1.4,light);rect(x,y+h-1,w,1.4,shadow);
  }
  // Federal brick, brownstone, cut limestone, mill lofts and office bays.
  const fronts=['#ac5741','#804134','#b5896f','#dfcfad','#c2af99','#934838','#d7d0c4','#b4ab9b'];
  for(let k=0;k<8;k++){
    const cut=k===2||k===3||k===4;
    if(k<6)masonry(fronts[k],cut?80:16,cut?32:6);else rect(0,0,480,480,fronts[k]);
    for(let j=0;j<3;j++){
      const y=j*160;
      if(k>1&&k!==5)ledge(0,y,480,8,'#e3d7c3');
      for(let i=0;i<3;i++){
        const x=i*160;
        if(k===6||k===7){
          const wide=k===7;
          if(!wide){rect(x+4,y,12,160,'#f4e6cc');rect(x+16,y,6,160,dim);}
          pane(x+(wide?4:31),y+23,wide?152:119,96,'#323d47',2,wide?4:3);
          ledge(x,y+123,160,wide?12:5,'#dbcebc');
          if(wide)shade(x,y+137,160,18,'#998775','#ccbeab');
          continue;
        }
        const stone=['#ded2b8','#c69d78','#e2c6a8','#f5e4cb','#e4d7c1','#b7664c'][k];
        const w=[71,69,81,81,111,118][k],left=x+80-w/2;
        if(cut){
          for(let p of [left-11,left+w+3]){rect(p,y+24,8,105,stone);rect(p+8,y+24,2,105,shadow);}
          rect(x+3,y+8,10,152,'#fff7cd52');rect(x+13,y+8,4,152,dim);
        }
        const frame=['#eee1cb','#dfd6c1','#513d35','#f5ecd7','#40372f','#2d3236'][k];
        pane(left,y+31,w,98,frame,k===5?4:2,k>=4?3:2);
        ledge(left-11,y+131,w+22,8,k===5?'#d9b493':stone);
        ledge(left-10,y+18,w+20,10,stone);
        if(k===1||k===3){
          ledge(left-16,y+13,w+32,6,stone);
          rect(x+73,y+15,14,14,'#f3dec2');rect(x+75,y+16,9,11,stone);
        }
        if(k===2){
          glass.clearRect(left-6,y+95,w+12,4);
          for(let n=0;n<=10;n++)glass.clearRect(left-5+n*(w+10)/10,y+97,2,35);
          rect(left-6,y+97,w+12,37,'#140d104b');
          for(let n=0;n<=10;n++)rect(left-5+n*(w+10)/10,y+97,2,35,'#242732');
          ledge(left-11,y+95,w+22,4,'#33323a');
        }
      }
    }
    store(k);
  }
  // Blue-green curtain walls. Glazing is further shaded by view angle.
  for(let k=8;k<=11;k++){
    rect(0,0,480,480,'#273748');
    const n=k===10?10:8,w=480/n;
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){
      const x=i*w,y=j*160;
      shade(x,y,w,160,['#38536a','#274256','#263644','#45789d'][k-8],
        ['#87a8b7','#7f959f','#607282','#649dc1'][k-8]);
      c.globalAlpha=rand()*.155;rect(x,y,w,160,rand()>.48?'#bde0e9':'#112539');c.globalAlpha=1;
      if(rand()<.33&&k!==11)rect(x,y,w,rand()*64+16,rand()<.12?'#f4bf7c':'#b3b9af94');
      if(k!==11){
        rect(x,y+123,w,35,k===8?'#455464':'#1c2b3c');
        rect(x,y+128,w,3,dim);
        rect(x,y+119,w,4,'#8d9da5');
      }
      const bar=[5,12,17,2][k-8];
      lightPane(x+bar,y+3,w-bar-1,k===11?149:116);
      rect(x,y,bar,160,k===11?'#385774':k===10?'#d5d1c6':'#a4b4ba');
      rect(x,y,1.5,160,light);rect(x+bar,y,bar*.4,160,dim);
      rect(x,y,w,3,k===11?'#305476':'#1c2c36');
    }
    store(k);
  }
  // Two distinct street stories per tile, each 8 to 10 m wide.
  for(let k=12;k<=15;k++){
    masonry(['#9b4c39','#b8997f','#bdb8ab','#d3c2a9'][k-12],k===12?16:60,k===12?6:30);
    for(let row=0;row<2;row++){
      const y=240*row,bar=row?'#213638':'#412c28';
      if(k===12||k===15){
        ledge(0,y+210,480,30,k===12?'#977965':'#ae9f8b');
        const x=row?308:37;
        const door=row?'#213e3a':'#5b2321';
        for(let p of [x-10,x+96])ledge(p,y+61,10,144,'#dfcfb3');
        ledge(x-21,y+44,138,16,'#dfcfb3');
        ledge(x-15,y+34,126,10,'#f6e6d2');
        rect(x,y+58,96,153,'#25242c');rect(x+9,y+61,80,151,door);
        pane(x+10,y+66,78,25,'#e6d5bb',1,4);
        for(let i=0;i<2;i++){
          const u=x+15+i*35;
          rect(u,y+98,30,69,shadow);rect(u+2,y+100,27,64,door);rect(u+2,y+164,27,1,light);
          rect(u,y+174,30,29,shadow);rect(u+2,y+176,27,25,door);
        }
        rect(x+79,y+150,4,13,'#cfac69');
        for(let i=0;i<4;i++)ledge(x-11-3*i,y+207+i*8,118+6*i,7,'#998977');
        for(let i=0;i<2;i++){
          const u=(row?36:210)+i*139;
          pane(u,y+62,90,115,'#d9ceb8');
          ledge(u-9,y+43,108,13,'#e1d3bc');ledge(u-11,y+179,112,10,'#e1d3bc');
        }
      }else{
        const shop=k===13,ink=shop?bar:'#566272';
        rect(9,y+31,462,207,ink);
        for(let i=0;i<5;i++){
          const x=14+i*91;
          pane(x,y+51,87,181,ink,1,1);
          glass.clearRect(x,y+51,87,shop?40:10);
          glass.clearRect(x,y+86,87,5);
          rect(x,y+86,87,5,ink);
          rect(x,y+166,87,62,'#1d1a1a61');
          if(shop&&i!==2){
            for(let j=0;j<5;j++){
              const h=rand()*32+8;
              rect(x+6+j*15,y+196-h,10,h,choose(['#dbbd7180','#cf8b4782','#b56551a3','#c5c4b677']));
            }
            rect(x,y+196,87,7,ink);rect(x,y+214,87,16,ink);
            rect(x+42,y+87,1,18,ink);rect(x+34,y+103,17,5,'#ffdf98');
          }else{
            rect(x+43,y+50,4,181,ink);rect(x+36,y+149,3,27,'#cec2a1');rect(x+51,y+149,3,27,'#cec2a1');
          }
        }
        ledge(5,y+11,470,42,ink);
        if(shop){

          const canv=row?'#36685b':'#8d3932';
          shade(12,y+53,456,26,canv,ink);rect(12,y+77,456,10,canv);
          for(let i=0;i<19;i++)rect(12+i*24,y+53,6,34,'#e8d5ad72');
          shade(12,y+87,456,26,shadow,'#15181b00');
        }else ledge(6,y+50,468,10,'#c2bbb1');
      }
      ledge(0,y,480,10,'#cfbba0');
      shade(0,y+193,480,47,'#151c2c00','#12192378');
    }
    store(k);
  }
  masonry('#877f75',160,80);store(16);
  masonry('#915340',16,6);store(17);
  rect(0,0,480,480,'#ffffff');store(18);
  rect(0,0,480,480,'#253040');
  type(240,83,'PRUDENTIAL',50,'#fbf3e1',1.5);
  rect(0,240,480,240,'#b8a28d');
  for(let y of [247,269,313,393,441])ledge(0,y,480,16,'#eadaca');
  for(let x=3;x<480;x+=20)ledge(x,338,12,39,'#e6d6c6');
  store(19);
  // Richardsonian arches for Trinity and monumental stone bays at Copley.
  for(let k=20;k<22;k++){
    const brown=k===20;
    masonry(brown?'#b58167':'#ddcfb9',60,20);
    const stone=brown?'#d7b59a':'#eadac7',lintel=brown?'#753f36':'#b6a891';
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      let x=80+160*i,y=240*j;
      ledge(x-80,y+3,160,12,lintel);
      for(let side of [-1,1]){
        const u=x+side*68;
        rect(u-8,y+18,16,201,stone);rect(u+8,y+18,5,201,dim);
        rect(u-8,y+32,16,8,lintel);rect(u-8,y+151,16,8,lintel);
      }
      c.beginPath();c.arc(x,y+98,52,Math.PI,Math.PI*2);c.lineTo(x+52,y+207);
      c.lineTo(x-52,y+207);c.closePath();c.fillStyle='#263241';c.fill();
      c.save();c.clip();
      glass.save();glass.beginPath();
      glass.arc(x,y+98,48,Math.PI,Math.PI*2);glass.lineTo(x+48,y+202);
      glass.lineTo(x-48,y+202);glass.closePath();glass.clip();
      for(let i=-2;i<=2;i++)lightPane(x-8+20*i,y+49,16,153);
      glass.clearRect(x-60,y+98,120,6);
      glass.restore();
      for(let n=-2;n<=2;n++){
        const u=x-10+20*n;
        shade(u,y+49,18,158,'#17293a','#869096');
        for(let a=0;a<9;a++){
          rect(u,y+47+a*18,18,1.8,shadow);
          if(brown&&rand()<.4)rect(u,y+50+a*18,17,13,choose(['#e7b95674','#5aaab79d','#b55a5390']));
        }
        rect(u,y+47,2,169,stone);
      }
      c.restore();
      for(let n=0;n<13;n++){
        c.beginPath();c.arc(x,y+98,55,Math.PI*(1+n/13),Math.PI*(1+(n+1)/13));
        c.strokeStyle=(n%2)?lintel:stone;c.lineWidth=14;c.stroke();
      }
      ledge(x-58,y+98,116,6,lintel);
      ledge(x-63,y+203,126,9,stone);
      ledge(x-80,y+218,160,10,lintel);
    }
    store(k);
  }
  // Painted transoms and three independent shop awnings.
  for(let k=22;k<24;k++){
    const bar=k===22?'#3e4b3b':'#63413b';
    rect(0,0,480,480,bar);
    for(let row=0;row<2;row++){
      const y=240*row;
      for(let i=0;i<6;i++){
        const u=5+i*79;
        pane(u,y+61,72,155,bar,1,1);
        glass.clearRect(u,y+96,72,4);
        rect(u,y+96,72,4,bar);
        if(i===(row?4:1)){
          rect(u+59,y+145,4,28,'#e4c18b');
          rect(u-3,y+213,80,25,'#6f6457');
        }else{
          for(let j=0;j<7;j++){
            const h=rand()*32+22;
            rect(u+2+j*9,y+193-h,7,h,choose(['#ebc57f84','#f6ebca85','#7c8e849d','#ce726681']));
          }
          rect(u,y+193,72,17,'#2729318e');
          rect(u+34,y+104,2,15,bar);rect(u+25,y+119,20,4,'#ffd696');
        }
      }

      ledge(0,y,480,8,'#dec7a5');
      ledge(0,y+51,480,8,'#967960');
      shade(0,y+199,480,41,'#19222a00','#181c28b0');
    }
    store(k);
  }
  // Painted clapboard siding. Tint the boards in the shader while preserving the
  // chalk trim and deep-blue reflections in the windows.
  function boards(y,h){
    rect(0,y,480,h,'#d8d3ca');
    for(let i=0;i<h;i+=10){
      shade(0,y+i,480,10,'#acaaa1','#e4e1da');
      rect(0,y+i,480,1,'#756e69');rect(0,y+i+9,480,1,light);
    }
  }
  function frame(x,y,w,h,shutters=false){
    if(shutters){
      for(let u of [x-30,x+w+6]){
        rect(u,y-4,24,h+7,'#294343');
        for(let i=0;i<h;i+=4)rect(u+2,y+i,20,1,'#638483');
      }
    }
    shade(x-8,y+h,w+21,17,shadow,'#33272200');
    rect(x-7,y-4,w+14,h+10,'#fff9ec');rect(x+w+7,y-3,4,h+12,dim);
    pane(x,y,w,h,'#fbf7ed',2,2);
    for(let i=1;i<4;i++)glass.clearRect(x+2,y+i*h/4,w-4,1.3);
    for(let i=1;i<4;i++)rect(x+2,y+i*h/4,w-4,1.3,'#dfd9ca');
    ledge(x-10,y-11,w+20,8,'#fff9ea');ledge(x-10,y+h+3,w+20,6,'#faf7eb');
  }
  for(let k=24;k<26;k++){
    boards(0,480);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      if(k===25&&i===0){
        frame(160*i+18,160*j+30,52,89);
        frame(160*i+88,160*j+30,52,89);
      }else frame(160*i+47,160*j+31,66,88,k===24);
    }
    for(let x of [0,473])rect(x,0,7,480,'#f4eee4');
    store(k);
  }
  for(let j=0;j<2;j++){
    const y=240*j;
    boards(y,240);
    const left=j?327:41,wood=j?'#263e49':'#803a33';
    rect(0,y+213,480,27,'#948e83');
    for(let x of [0,467])rect(x,y,13,213,'#fffbef');
    for(let x of [j?50:199,j?183:332])frame(x,y+55,89,116);
    ledge(left-13,y+42,129,12,'#fffbef');
    rect(left-9,y+53,121,159,'#faf7ec');
    rect(left,y+54,103,158,'#332e32');
    rect(left+6,y+58,91,154,wood);
    pane(left+13,y+68,77,60,'#e5d9c0',2,3);
    for(let x of [left+15,left+55]){
      rect(x,y+137,33,62,'#100c1888');rect(x+3,y+141,29,54,wood);
      rect(x,y+197,34,2,light);
    }
    rect(left+88,y+132,5,15,'#d0a765');
    ledge(left-8,y+209,120,5,'#efeae3');
    shade(0,y,480,28,shadow,'#2a221700');
  }
  store(26);
  boards(0,240);
  rect(0,240,480,240,'#353d48');
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
    const x=(i+.5*(j%2))*30,y=240+j*15;
    const f=Math.floor(rand()*21);
    rect(x,y,29,14,'rgb('+(60+f)+','+(65+f)+','+(72+f)+')');
    rect(x,y+1,30,1,'#ffffff24');
  }
  store(27);
  // Unidentified bays keep window displays without inventing a tenant.
  const shops=[
    ['#1e5153','#f4d39e','bakery'],
    ['#8b3527','#fff0d4','music'],
    ['#d8b877','#273340','books'],
    ['#344334','#f6e4be','plants'],
    ['#282731','#f47f57','cafe'],
    ['#375468','#edf3f2','bikes']
  ];
  function circle(x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  function line(x,y,a,b,w,col){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  for(let j=0;j<6;j++){
    const [bg,fg,theme]=shops[j];
    const y=240*(j%2);
    rect(0,y,480,240,bg);
    const entry=[24,192,350,188,18,354][j],trimGlass='#c0d1d9';
    for(let side of [0,1]){
      const left=side?entry+101:12,end=side?468:entry-8;
      if(end-left<28)continue;
      const w=end-left;
      lightPane(left,y+51,w,161);
      for(let i=0;i<w;i+=67)glass.clearRect(left+i,y+51,5,161);
      glass.clearRect(left,y+78,w,5);
      shade(left,y+51,w,164,'#142434','#765041');
      const aisle=(u,v,W,H,col)=>rect(left+u,y+v,Math.min(W,w-u),H,col);
      c.save();c.beginPath();c.rect(left,y+51,w,160);c.clip();
      for(let n=13;n<w;n+=62){
        line(left+n,y+60,left+n,y+94,1,'#382823');
        circle(left+n,y+99,9,'#ffce79');
        circle(left+n,y+99,18,'#ffc76d1f');
        aisle(n-12,93,24,7,'#452c22');
      }
      if(theme==='books'||theme==='music'){
        for(let level=0;level<3;level++){
          const shelf=201-level*30;
          for(let i=0;i<w;i+=theme==='music'?26:8){
            const h=20+rand()*7;
            aisle(i,shelf-h,theme==='music'?24:6,h,choose(['#a35d42','#7a7141','#446461','#c5b684','#492f39','#40465a']));
            if(theme==='music'){circle(left+i+12,y+shelf-h/2,8,'#272431');circle(left+i+12,y+shelf-h/2,2,fg);}
          }
          aisle(0,shelf,w,4,'#422d25');
        }
      }else if(theme==='plants'){
        for(let i=10;i<w;i+=40){
          aisle(i-8,175,20,21,'#b86644');
          const tip=120+rand()*50;
          for(let b=0;b<17;b++)circle(left+i+(rand()-.5)*31,y+tip+rand()*(178-tip),6,choose(['#335340','#6d8150','#5f7429']));
        }
      }else if(theme==='bikes'){
        for(let i=20;i<w-32;i+=99){
          for(let a of [i,i+49]){
            circle(left+a,y+177,19,'#161a23');circle(left+a,y+177,16,'#63534b');
            line(left+a,y+177,left+i+23,y+152,3,'#e9ad72');
          }
          line(left+i,y+177,left+i+30,y+177,3,fg);line(left+i+30,y+177,left+i+23,y+152,3,fg);
          line(left+i+49,y+177,left+i+43,y+144,3,'#f8c88e');
        }
      }else{
        for(let i=0;i<w;i+=50){
          aisle(i,148,40,19,theme==='bakery'?'#d5a255':'#d57556');
          aisle(i+4,167,5,34,'#221f1d');aisle(i+32,167,5,34,'#221f1d');
        }
        aisle(0,163,w,7,'#3e2922');
      }
      shade(left,y+78,w,132,'#8096a849','#b4c4d124');
      for(let i=0;i<w;i+=67){
        aisle(i,54,5,161,bg);aisle(i+5,54,1,161,trimGlass);
        line(left+i+54,y+80,left+i+8,y+193,10,'#e2f0fa12');
      }
      aisle(0,78,w,5,bg);aisle(0,213,w,4,fg);c.restore();
    }
    pane(entry,y+60,92,163,bg,1,2);
    rect(entry+37,y+141,3,19,fg);rect(entry+52,y+141,3,19,fg);
    rect(0,y+7,480,2,fg);rect(0,y+47,480,2,fg);
    if(j===1||j===5){
      for(let x=43;x<440;x+=14){circle(x,y+14,1.5,fg);circle(x,y+43,1.5,fg);}
    }

    shade(0,y+48,480,24,shadow,'#17141200');
    shade(0,y+213,480,27,'#27192900','#130d136a');
    if(j%2)store(28+(j>>1));
  }
  // Paired windows and keystones for Back Bay's flush-front row houses.
  masonry('#924a36',16,6);
  for(let row=0;row<3;row++)for(let i=0;i<3;i++){
    const x=160*i,y=row*160;
    ledge(x,y+140,160,8,'#b68161');
    for(let d of [16,85]){
      pane(x+d,y+38,57,95,'#e7ddc3',3,2);
      ledge(x+d-6,y+132,69,6,'#d3ae89');
    }
    ledge(x+8,y+23,143,11,'#d5b08d');
    ledge(x+4,y+20,151,5,'#e5c7a9');
    rect(x+72,y+15,16,20,'#e4cab2');
    rect(x+75,y+17,10,14,'#bd926b');
  }
  store(31);
  releaseCanvas(tile);releaseCanvas(stencil);
  const tex=new THREE.CanvasTexture(sheet);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return staticTexture(tex);
}

function facadeMaterial(T){
  const mat = new T.MeshLambertMaterial({map:atlas(T),vertexColors:true});
  mat.name = 'Boston | Masonry, limestone & glass';
  mat.customProgramCacheKey=()=> 'Boston district windows v1';
  mat.onBeforeCompile = shader => {
    shader.uniforms.uWindowNight=nightMix;
    shader.vertexShader = 'attribute float panel; varying float tileNo;\n'+
      shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n tileNo=panel;');
    shader.fragmentShader = film(shader)+'uniform float uWindowNight; varying float tileNo;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
        // Take derivatives before wrapping to retain the narrow mortar joints.
        float id=mod(floor(tileNo+.5),32.);
        vec2 cell = vec2(mod(id,4.),7.-floor(id/4.));
        vec2 tileUV = vMapUv*vec2(0.234375,0.1171875);
        vec2 coord=(cell*512.+16.+480.*fract(vMapUv*vec2(-1.,1.)))/vec2(2048.,4096.);
        vec2 res=vec2(2048.,4096.);
        float bayFootprint=length(fwidth(vMapUv));
        vec2 dx=dFdx(tileUV),dy=dFdy(tileUV);
        dx*=min(1.,24./max(.01,length(dx*res)));
        dy*=min(1.,24./max(.01,length(dy*res)));
        vec4 surfaceInk=textureGrad(map,coord,dx,dy);
        vec3 paper=surfaceInk.rgb;
        if(uWindowNight>0.){
          float pane=clamp((1.-surfaceInk.a)*2.273,0.,1.);
          if(pane>.01){
            // Address a room by its bay and floor, independent of the
            // camera. Give office suites groups of adjacent lit windows.
            bool office=id>=8. && id<=11.;
            bool display=id==13. || id==14. || id==22. || id==23. || (id>=28. && id<=30.);
            bool entry=id==12. || id==15. || id==26.;
            float bays=office?(id==10.?10.:8.):display?1.:3.;
            float floors=(display||entry||id==20.||id==21.)?2.:3.;
            vec2 room=floor(vMapUv*vec2(bays,floors));
            vec2 key=room+id*vec2(4.,11.);
            if(office)key.x=floor((key.x+mod(room.y,3.))*.5);
            vec3 h=fract(key.xyx*vec3(.1031,.1030,.0973));
            h+=dot(h,h.yzx+33.33);
            vec3 choice=fract((h.xxy+h.yxx)*h.zyx);
            float occupied=step(display?.1:office?.63:.55,choice.x);
            vec3 warm=mix(vec3(1.,.411,.123),vec3(1.,.747,.451),choice.y);
            vec3 tint=mix(warm,vec3(.696,.84,1.),step(office?.55:.91,choice.y));
            float level=(display?.42:office?.22:.29)*(.47+1.15*choice.z);
            float shade=clamp(.72+paper.g*1.7,.64,1.23);
            // Mips already integrate geometry coverage. Reduce contrast
            // between suites only when even a complete room is subpixel.
            float farGlass=smoothstep(.44,1.1,bayFootprint*floors);
            float energy=mix(level*occupied,display?.28:.106,farGlass);
            vec3 lit=tint*energy*shade;
            if(display)lit*=mix(vec3(.43),min(vec3(1.8),paper*4.6),.77);
            totalEmissiveRadiance+=uWindowNight*pane*(lit+vec3(.003,.007,.016));
          }
          // The Prudential name occupies the upper strip of its own tile.
          if(id==19.&&fract(vMapUv.y)>.65)totalEmissiveRadiance+=uWindowNight*paper*1.6;
        }
        if(id>7.5 && id<11.5){
          vec3 v=normalize(vViewPosition)*mat3(viewMatrix);
          float sky=smoothstep(-.03,.70,-v.y);
          float glint=smoothstep(.89,1.,dot(v,vec3(.754,-.412,-.51)));
          paper*=vec3(.75,.78,.86)+sky*vec3(.72,.72,.75)+glint*vec3(.96,.58,.29);
        }
        if(surfaceInk.a<.997){
          vec3 bn=normalize(vNormal)*mat3(viewMatrix),toEye=vViewPosition*mat3(viewMatrix);
          vec3 bi=-normalize(toEye);
          vec3 reflected=bwReflect(cameraPosition-toEye,bn,reflect(bi,bn),vec3(0.));
          float fres=1.-abs(dot(bn,bi));
          float shine=clamp((1.-surfaceInk.a)*2.273,0.,1.);
          totalEmissiveRadiance+=reflected*shine*(.175+.452*fres*fres)*vec3(.84,.92,1.);
        }
        // Apply siding colors without tinting white trim and window glass.
        if(id>23.5 && id<27.5){
          float mask=smoothstep(.18,.43,paper.g)*(1.-smoothstep(.64,.87,paper.g));
          paper*=mix(vec3(1.)/max(vColor,vec3(.06)),vec3(1.),mask);
        }
        // Stable screen-door fade keeps landing rails and shop fittings
        // from popping when an 88 m cell enters the close-detail range.
        if(tileNo>31.5){
          float amount=smoothstep(70.,99.,length(vViewPosition));
          float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))));
          if(grain<amount)discard;
        }
        diffuseColor.rgb*=paper;
      `);
  };
  return mat;
}
const white=[1,1,1],iron=[.09,.11,.14],slate=[.152,.177,.20],sand=[.80,.695,.55];
function tint(c,f){return [f*c[0],f*c[1],f*c[2]];}
function area(p){
  let a=0;
  for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];
  return a*.5;
}
function inside(p,x,z){
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[j],b=p[i];
    if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))yes=!yes;
  }
  return yes;
}
function ring(x,z,r,n,phase=0){
  return Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n+phase),z+r*Math.sin(i*2*Math.PI/n+phase)]);
}
function box(x,z,w,d,u=1,v=0){
  return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+.5*(a*u-b*v),z+.5*(a*v+b*u)]);
}
function bakeDistrict(T,mat,list,detail=false,distant=false,height,onRoad){
  let datum=0;
  const pos=[],normal=[],color=[],uv=[],panel=[],idx=[];
  function vertex(p,y,nx,ny,nz,u,v,t,c,shade=1){
    const ground=y<=0?Math.min(datum,height(p[0],p[1])-.28):datum;
    pos.push(p[0],ground+y,p[1]);
    normal.push(Math.round(127*nx),Math.round(127*ny),Math.round(127*nz));
    panel.push(detail?t+32:t);uv.push(u,v);
    color.push(Math.min(255,c[0]*255*shade),Math.min(255,c[1]*255*shade),Math.min(255,c[2]*255*shade));
  }
  function cap(p,y,t=16,c=white){
    if(p.length<3)return;
    const pts=p.map(v=>new T.Vector2(v[0],v[1]));
    const tris=T.ShapeUtils.triangulateShape(pts,[]);
    const start=pos.length/3;
    for(const q of p)vertex(q,y,0,1,0,(q[0]-p[0][0])/11,(q[1]-p[0][1])/11,t,c);
    for(const f of tris)idx.push(start+f[0],start+f[2],start+f[1]);
  }
  function wall(a,b,y,Y,t,c,repeat=1,U=0,V=0,W=1,s=.96,d=a,e=b){
    const k=pos.length/3,x=b[0]-a[0],z=b[1]-a[1],r=Math.hypot(x,z);
    if(r<.001)return;
    // An integer shift leaves repeating artwork unchanged and prevents
    // adjacent facades from sharing the same light pattern.
    if(t!==16&&t!==17&&t!==18&&t!==27)U+=(Math.imul(Math.round(a[0]*8),31)^Math.round(a[1]*8))&63;
    const h=Y-y,ax=z/r,az=-x/r,dy=(a[0]-d[0])*ax+(a[1]-d[1])*az;
    const inv=1/(Math.hypot(h,dy)||1),nx=ax*h*inv,ny=dy*inv,nz=az*h*inv;
    vertex(a,y,nx,ny,nz,U,V,t,c,s);
    vertex(b,y,nx,ny,nz,U+repeat,V,t,c,s);
    vertex(e,Y,nx,ny,nz,U+repeat,W,t,c);
    vertex(d,Y,nx,ny,nz,U,W,t,c);
    idx.push(k,k+2,k+1,k,k+3,k+2);
  }
  function tier(p,q,y,Y,c,t=18,close=true){
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      wall(p[i],p[j],y,Y,t,c,1,0,0,1,.85,q[i],q[j]);
    }
    if(close)cap(q,Y,18,c);
  }
  function block(p,y,Y,c,t=18){tier(p,p,y,Y,c,t);}
  // The mapped footprint of Fort Independence has two halves around its
  // parade ground. Keep the five bastions instead of extruding a city block.
  function fort(p,x){
    const granite=[.86,.91,1],coping=[.48,.47,.43],turf=[.19,.26,.086];
    const inner=p.map(([X,Z])=>[X===5257?X:5257+(X-5257)*.974,1748+(Z-1748)*.974]);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length,a=p[i],b=p[j],c=inner[i],d=inner[j];
      if(a[0]===5257&&b[0]===5257)continue;
      const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
      wall(a,b,-.18,7.35,16,granite,L/4.15,0,0,2.5,.53);
      wall(a,b,7.35,7.54,18,slate);
      wall(a,b,7.54,7.84,18,coping);
      wall(a,b,7.84,8.92,16,granite,L/4.15,0,0,.33);
      wall(a,b,8.92,9.16,18,coping);
      wall(a,b,9.16,10,18,turf,1,0,0,1,.75,c,d);
      if(L<6)continue;
      const point=(u,v)=>[a[0]+(u*dx+v*dz)/L,a[1]+(u*dz-v*dx)/L];
      const n=Math.round(L/5.1);
      for(let k=0;k<n;k++){
        const s=L*(k+.5)/n;
        wall(point(s-.55,.036),point(s+.55,.036),4.15,5.05,18,[.024,.025,.028]);
        wall(point(s-.69,.047),point(s+.69,.047),4.01,4.15,18,coping);
      }
    }
    cap(inner,10,18,turf);
    if(x>5257)return;
    // Projecting granite gate surround and recessed blue arched doors.
    const gate=(u,v)=>[5256-u-.136*v,1801.77-.136*u+v];
    const frame=(u,w,y,Y,d,col)=>block(box(...gate(u,d*.5),w,d,.991,.135),y,Y,col);
    frame(0,8.3,-.14,6.8,1.35,coping);
    frame(0,9,6.8,7.28,1.72,granite);
    for(const s of [-1,1])frame(s*3.06,1.03,0,6.8,1.71,granite);
    for(let i=0;i<24;i++){
      const a=i*4.8/24-2.4,b=a+.201;
      const top=3.2+Math.sqrt(Math.max(0,2.4**2-(a+.1)**2));
      wall(gate(a,1.375),gate(b,1.375),-.1,top,18,[.024,.071,.105]);
      wall(gate(a,1.39),gate(b,1.39),top,top+.48,18,granite);
    }
    // Flag above the western rampart, visible on the approach from Day Blvd.
    block(ring(5199,1795,.109,8),8,28,white);
    const red=[.68,.025,.036],blue=[.018,.051,.17];
    const wave=u=>[5199+Math.sin(u*1.62)*.44,1795+u];
    for(let j=0;j<13;j++)for(let i=0;i<12;i++){
      const a=wave(i*.51),b=wave((i+1)*.51),y=27.76-.255*(j+1);
      const col=j<7&&i<5?blue:j%2?white:red;
      wall(a,b,y,y+.256,18,col);wall(b,a,y,y+.256,18,col);
    }
  }
  function dome(x,z,y,r,h,c,rows=7,n=24){
    let a=ring(x,z,r,n),aY=y;
    for(let i=1;i<=rows;i++){
      const theta=i*Math.PI/(rows*2),b=ring(x,z,Math.max(.1,r*Math.cos(theta)),n);
      const bY=y+h*Math.sin(theta);
      tier(a,b,aY,bY,c,18,i===rows);a=b;aY=bY;
    }
  }
  // A ridge cuts every roof triangle into two half-planes. The resulting
  // pitches close against the surveyed perimeter even on concave houses.
  function pitchedRoof(data,c){
    const {p,x,z,e,h}=data;
    const N=p.length;
    let dx=1,dz=0,span=0;
    for(let i=0;i<N;i++){
      const a=p[i],b=p[(i+1)%N],w=b[0]-a[0],d=b[1]-a[1],L=Math.hypot(w,d);
      if(L>span){span=L;dx=w/L;dz=d/L;}
    }
    function project(a){return (a[0]-x)*dx+(a[1]-z)*dz;}
    function across(a){return (a[1]-z)*dx-(a[0]-x)*dz;}
    const w=p.map(project),d=p.map(across);
    if(Math.max(...w)-Math.min(...w)<Math.max(...d)-Math.min(...d))[dx,dz]=[-dz,dx];
    const cross=p.map(across),min=Math.min(...cross),max=Math.max(...cross);
    const center=(max+min)*.5,grade=(h-e)/Math.max((max-min)*.5,1);
    const delta=a=>across(a)-center;
    const hit=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const roofCol=[.82,.8,.75],inv=1/Math.hypot(1,grade);
    function section(loop,side){
      const k=pos.length/3,ns=grade*side*inv;
      for(const a of loop){
        const y=h-Math.abs(delta(a))*grade;
        vertex(a,y,-ns*dz,inv,ns*dx,project(a)/9,Math.min(.49,.005+Math.abs(delta(a))*.045),27,roofCol);
      }
      for(let i=2;i<loop.length;i++)idx.push(k,k+i,k+i-1);
    }
    for(const tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
      for(const side of [-1,1]){
        const loop=[];
        for(let i=0;i<3;i++){
          const a=p[tri[i]],b=p[tri[(i+1)%3]],da=delta(a)*side,db=delta(b)*side;
          if(da>=0)loop.push(a);
          if(da*db<0)loop.push(hit(a,b,da/(da-db)));
        }
        if(loop.length>2)section(loop,side);
      }
    }
    if(data.front&&h-e>1.88){
      const {a,b,L,u,v}=data.front;
      const da=delta(a),db=delta(b),acrossPeak=da*db<0;
      if(acrossPeak&&L>3.9){
        const center=L*da/(da-db);
        if(center>.96&&center<L-.96){
          const pt=(offset,d)=>[a[0]+u*(center+offset)+v*d,a[1]+v*(center+offset)-u*d];
          const y=e+(h-e)*.26;
          wall(pt(-.411,.044),pt(.411,.044),y,y+.737,18,white);
          wall(pt(-.34,.052),pt(.34,.052),y+.063,y+.664,18,iron);
          for(let k=0;k<5;k++)wall(pt(-.33,.067),pt(.33,.067),y+.104+k*.11,y+.155+k*.11,18,sand);
        }
      }
    }
    function gable(a,b){
      const k=pos.length/3,L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(L<.001)return;
      const nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L;
      for(const q of [a,b,b,a]){
        const i=pos.length/3-k,dy=i<2?0:h-e-Math.abs(delta(q))*grade;
        vertex(q,e+dy,nx,0,nz,i===1||i===2?L/8:0,.505+.48*dy/(h-e),27,c);
      }
      idx.push(k,k+2,k+1,k,k+3,k+2);
      for(const q of [a,b,b,a]){
        const i=pos.length/3-k-4;
        vertex([q[0]+.032*nx,q[1]+.032*nz],h-Math.abs(delta(q))*grade-(i<2?.18:0),nx,0,nz,0,0,18,sand);
      }
      idx.push(k+4,k+6,k+5,k+4,k+7,k+6);
    }
    for(let i=0;i<N;i++){
      const a=p[i],b=p[(i+1)%N],da=delta(a),db=delta(b);
      if(da*db<0){const q=hit(a,b,da/(da-db));gable(a,q);gable(q,b);}
      else gable(a,b);
    }
  }

  // The closest layer adds porch rails, shop awnings and projecting bays.
  // Changing its visibility leaves the main building geometry intact.
  function decorate(data,c,shop,first,style){
    const {p,h,e,front,kind,seed,wood,retail,terrace}=data;
    if(!front||kind||front.space<.5)return;
    const {a,b,L,u,v,space,i}=front;
    const point=(q,r)=>[a[0]+u*q+v*r,a[1]+v*q-u*r];
    const slab=(q,r,w,d)=>box(...point(q,r),w,d,u,v);
    const trim=[.9,.88,.79],sill=[.49,.42,.34],ash=[.26,.25,.25];
    const dice=rng(seed^0x6a194d);
    if(wood&&L>=3.6&&space>1.3){
      const floors=Math.max(1,Math.round((e-.48)/3.05));
      const level=(e-.48)/floors;
      const stack=(!data.pitched||dice()<.47)&&floors>=2?floors:1;
      const width=Math.min(L*.45,3.72);
      const q=(i%2?.8:.2)*L;
      const left=Math.max(.05,Math.min(L-width-.05,q-width*.5)),m=left+width/2;
      const reach=clearance(onRoad,...point(m,0),-u,-v,width/2,space);
      if(reach<1.12)return;
      const d=Math.min(1.65,reach-.55);
      // Continuous painted posts, a recessed landing, turned rails and steps.
      for(const side of [-1,1]){
        const X=m+(width*.5-.14)*side;
        block(slab(X,d-.14,.153,.153),.38,.45+level*stack,trim);
        for(let n=0;n<stack;n++){
          const y=.41+level*n;
          block(slab(X,d-.14,.24,.24),y,y+.53,tint(trim,.72));
          block(slab(X,d-.14,.28,.28),y+level-.33,y+level-.18,trim);
        }
      }
      for(let n=0;n<=stack;n++){
        const y=.42+level*n;
        block(slab(m,d*.5,width,d),Math.max(-.13,y-(n===0?.5:.18)),y,n?trim:sill);
        if(n===stack)break;
        for(let side of [-1,1]){
          const X=m+(width*.5-.14)*side;
          block(slab(X,d*.5,.081,d-.19),y+.78,y+.86,trim);
          block(slab(X,d*.5,.066,d-.19),y+.13,y+.19,trim);
          for(let r=.15;r<d-.2;r+=.23)wall(point(X,r+.027*side),point(X,r-.027*side),y+.17,y+.8,18,trim);
        }
        if(n){
          block(slab(m,d-.13,width-.2,.087),y+.8,y+.89,trim);
          block(slab(m,d-.13,width-.2,.063),y+.12,y+.18,trim);
          for(let f=left+.35;f<left+width-.24;f+=.19){
            wall(point(f-.028,d-.13),point(f+.028,d-.13),y+.17,y+.81,18,trim);
          }
        }
      }
      const roofline=.42+level*stack;
      block(slab(m,d*.5,width+.3,d+.28),roofline,roofline+.11,slate);
      if(reach>d+.51)for(let n=0;n<2;n++){
        block(slab(q,d+.39-.26*n,Math.min(1.6,width),.27),-.12,.14*(n+1),sill);
      }
      // A small brass porch lantern and transom above a paneled doorway.
      const lx=q+(i%2?-1:1)*Math.min(.86,.12*L);
      block(slab(lx,.1,.153,.166),.755*first,.825*first,[.99,.692,.31]);
      block(slab(lx,.1,.213,.195),.825*first,.84*first,iron);
      block(slab(lx,.1,.177,.18),.739*first,.755*first,iron);
      // The eaves and roof plane are in the permanent layer.
      return;
    }
    if(retail&&shop&&L>4.9){
      const n=Math.max(1,Math.round(L/8.4));
      for(let k=0;k<n;k++){
        const x0=k*L/n+.21,x1=(k+1)*L/n-.21;
        if(dice()>.74)continue;
        const cloth=[[.061,.19,.145],[.36,.06,.038],[.064,.105,.17],[.39,.222,.08]][(k+Math.abs(seed))%4];
        const deep=Math.min(.85,space-.2);
        wall(point(x0,deep),point(x1,deep),first*.666,first*.765,18,cloth,1,0,0,1,1,point(x0,.017),point(x1,.017));
        wall(point(x0,deep),point(x1,deep),first*.621,first*.666,18,cloth);
        wall(point(x0,deep),point(x1,deep),first*.621,first*.628,18,trim);
        if(k===0&&space>1){
          const sign=slab(x0,.54,.10,.94);
          block(sign,first*.72,first*.91,cloth);
          block(slab(x0,.56,.155,1.02),first*.91,first*.94,iron);
          block(slab(x0,.54,.14,.94),first*.72,first*.743,trim);
        }
      }
    }else if(terrace&&L>5&&space>.86){
      // Three-sided bay windows and stone plinths for brick terraces.
      const n=Math.max(1,Math.round(L/8.5)),w=Math.min(3.1,L/n*.41);
      const d=Math.min(.71,space-.47);
      for(let k=0;k<n;k++){
        const bay=(k+.5)*L/n;
        const shape=[point(bay-w/2,.029),point(bay-w*.26,d),point(bay+w*.26,d),point(bay+w/2,.029)];
        const y0=first+.05,Y=h-.91;
        if(Y-y0<2)continue;
        const count=Math.max(1,Math.round((Y-y0)/3.28));
        for(let j=0;j<3;j++)wall(shape[j],shape[j+1],y0,Y,style,c,1/3,0,0,count/3,.8);
        for(let level=0;level<=count;level++){
          const y=y0+(Y-y0)*level/count;
          block(shape,y-.109,y+.077,level===count?ash:sill);
        }
      }
    }
  }
  for(const data of list){
    const {x,z,h,e,kind,area:A,seed,wood,retail,front,terrace,zone,pitched}=data;
    datum=front?height((front.a[0]+front.b[0])/2,(front.a[1]+front.b[1])/2):height(x,z);
    if(kind==='fort'){if(!detail)fort(data.p,x);continue;}
    const simple=distant&&!kind&&h<62;
    const p=simple?data.shell:data.p;
    const rand=rng(seed),pick=a=>a[Math.floor(rand()*a.length)];
    const main=kind==='pru'||kind==='hancock';
    const church=kind==='trinity'||kind==='church';
    const low=h<25,brick=low&&A<800;
    let style = h<6 ? pick([0,1,5]) : brick ? pick([0,0,1,1,2,3,5]) :
      low ? pick([0,3,4,4,5,6]) : h<53 ? pick([3,4,4,5,6,7,8]) : pick([4,6,7,8,8,9,9,10,11]);
    if(kind==='pru')style=10;
    if(kind==='hancock')style=11;
    if(kind==='state'||kind==='library')style=3;
    if(church||kind==='stone'||kind==='belfry')style=2;
    if(kind==='glass')style=8;
    if(zone==='industrial')style=pick([5,5,6,7]);
    if(zone==='university')style=pick([0,4,4,5,6]);
    if(kind==='campus'||kind==='dome')style=4;
    if(terrace)style=pick([0,1,2,31,31]);
    if(zone==='residential'&&h>18)style=pick([0,1,4,5,6]);
    const survey=data.survey;
    if(survey&&!kind){
      if(survey.hill||survey.wall==='brick')style=survey.year>1950?pick([0,1,5]):pick([0,1,31,31]);
      if(survey.wall==='stone')style=3;
      if(survey.wall==='glass')style=8;
      if(survey.wall==='concrete')style=pick([4,6]);
    }
    if(wood)style=pick([24,24,25]);
    const glazing=style>=8&&style<=11;
    const basilica=church||kind==='stone'||kind==='belfry'||kind==='hall';
    const library=kind==='library'&&x<0;
    const base=style<3||style===5||style===31?12:15;
    const warm=pick([[1,.87,.76],[.92,.97,1],[1,.96,.87],[1,1,.96],[.98,.83,.65]]);
    const paint=pick([[.42,.59,.63],[.68,.797,.86],[.5,.62,.47],[.52,.59,.69],
      [.97,.77,.43],[.6,.34,.23],[.96,.94,.88],[.84,.82,.71],[.92,.88,.82],[.68,.72,.73]]);
    const c=wood?paint:tint(glazing?[.93,1,1]:warm,.72+rand()*.28);
    const roof=pick([[.74,.73,.75],[.5,.54,.65],[1,.96,.95],[.9,.86,.82]]);
    const trim=!glazing&&!pitched&&h>6&&h<64&&A>36&&kind!=='chapel'&&kind!=='hall';
    const crown=kind==='pru'?9:trim?Math.min(.84,h*.045):0;
    const top=e-crown;
    const first=wood?top/Math.max(1,Math.round((top-.48)/3.05))+.29:top<=5.7?top:Math.min(4.7,Math.max(3.9,.32*top));
    if(detail){
      decorate(data,c,retail,first,style);
      continue;
    }
    if(simple){
      const y=pitched?(e*.52+h*.48):h;
      const t=zone==='garage'?27:style;
      const floors=Math.max(1,Math.round(e/(wood?3.05:glazing?3.75:3.4)));
      for(let i=0;i<p.length;i++){
        const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
        const bays=Math.max(1,Math.round(L/(glazing?1.47:2.77)));
        wall(a,b,-.17,y,t,c,bays/(glazing?8:3),0,t===27?.501:0,t===27?.999:floors/3,.68);
      }
      cap(p,y,16,roof);
      continue;
    }
    const levels=Math.floor(survey?.stories||0);
    const floors=levels>1&&top/levels>2.35&&top/levels<4.8?levels-1:Math.max(1,Math.round((top-first)/(wood?3.05:glazing?3.75:3.4)));
    const off=Math.floor(rand()*3)/3;
    const groundTint=tint(c,retail?1:.96);
    const edgeTint=wood?white:tint(c,pick([.58,.69,.82,.94]));
    const expanded=trim?p.map(a=>{
      const f=.24/Math.max(1,Math.hypot(a[0]-x,a[1]-z));
      return [a[0]+(a[0]-x)*f,a[1]+(a[1]-z)*f];
    }):p;
    let longest=0,dir=[1,0];
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length,a=p[i],b=p[j],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
      if(L<.01)continue;
      if(L>longest){longest=L;dir=[dx/L,dz/L];}
      const narrow=L<1.7&&!glazing;
      const plain=narrow||h<3;
      const pts=glazing?8:3;
      const bays=Math.max(1,Math.round(L/(glazing?1.47:2.77)));
      const u=wood&&bays===3?0:Math.floor(rand()*pts)/pts;
      const frontage=front&&(front.i===i||(!wood&&front.secondary.includes(i)));
      const shop=retail&&frontage&&L>=4.9;
      const v=(i%2)*.5;
      if(kind==='chapel'){
        wall(a,b,-.1,1.24,18,iron);
        wall(a,b,1.24,h,17,white,L/7,0,0,1.33);
      }else if(zone==='garage'){
        wall(a,b,-.2,top,27,[.67,.71,.7],1,0,.503,.998,.75);
        if(frontage)wall([a[0]+.02*dz/L,a[1]-.02*dx/L],[b[0]+.02*dz/L,b[1]-.02*dx/L],
          -.1,top-.14,27,[.86,.88,.91],1,0,.51,.985,.58);
      }else if((basilica||library)&&L>2.25){
        const fenestration=Math.max(1,Math.round(L/(library?5.7:4.4)));
        const levels=Math.max(1,Math.round(top/(library?10.5:8)));
        wall(a,b,-.26,top,basilica?20:21,white,fenestration/3,0,0,levels*.5,.71);
      }else if(plain){
        const t=wood?27:style<3||style===5||style===31?17:18;
        wall(a,b,-.26,top,t,t===18?tint(sand,.71):c,L/8,0,t===27?.506:0,t===27?.994:top/9,.62);
      }else if(shop){
        const panes=Math.max(1,Math.round(L/8.4));
        const signs=[13,28,23,29,30,22];
        const start=Math.abs(seed+i*7)%6;
        for(let k=0;k<panes;k++){
          const q=[a[0]+dx*k/panes,a[1]+dz*k/panes],r=[a[0]+dx*(k+1)/panes,a[1]+dz*(k+1)/panes];
          const variant=((k+i+Math.abs(seed>>5))%2)*.5;
          wall(q,r,-.12,first,signs[(start+k)%6],groundTint,1,0,variant+.002,variant+.498,.77);
        }
        if(top>first)wall(a,b,first,top,style,c,bays/pts,u,off,off+floors/3,.88);
      }else if(frontage&&L>=3.6){
        const door=wood?26:glazing||zone==='commercial'||zone==='industrial'?14:base;
        const modules=wood?1:Math.max(1,Math.round(L/9));
        wall(a,b,-.08,Math.min(first,top),door,groundTint,modules,0,v+.002,v+.498,.71);
        if(top>first)wall(a,b,first,top,style,c,bays/pts,u,off,off+floors/3,.85);
      }else{
        wall(a,b,-.17,top,style,c,bays/pts,u,off,off+Math.max(1,Math.round(top/(wood?3.06:3.6)))/3,.68);
      }
      if(trim){
        if(wood){
          wall(a,b,top,h,18,white,1,0,0,1,.54,expanded[i],expanded[j]);
        }else{
          wall(a,b,top,top+.11,18,iron,1,0,0,1,1,expanded[i],expanded[j]);
          wall(expanded[i],expanded[j],top+.11,h,19,edgeTint,Math.max(1,L/7),0,.01,.49,.67);
        }
      }else if(kind==='pru'){
        wall(a,b,top,h,L>21?19:18,L>21?white:iron,1,0,.75,.99);
      }
    }
    if(pitched&&/hip|mansard/.test(survey?.roof)){
      const inset=survey.roof==='mansard'?.82:.44;
      tier(p,p.map(q=>[x+(q[0]-x)*inset,z+(q[1]-z)*inset]),e,h,slate,16);
    }else if(pitched)pitchedRoof(data,c);else cap(expanded,h,16,roof);
    const [u,v]=dir;
    const rect=(w,d,dx=0,dz=0)=>box(x+u*dx-v*dz,z+v*dx+u*dz,w,d,u,v);
    if(kind==='dome'){
      // Building 10, looking out over Killian Court. The ten Ionic shafts
      // follow a very shallow arc. The stepped drum carries the limestone cap.
      const X=-1401,Z=-631,ux=.913,vz=-.408;
      const point=(a,b)=>[X+ux*a-vz*b,Z+vz*a+ux*b];
      const bay=(w,d,a,b)=>box(...point(a,b),w,d,ux,vz);
      const cream=[.92,.878,.77],stone=[.74,.704,.62];
      block(ring(X,Z,17.3,40),h-.25,h+2.1,stone);
      block(ring(X,Z,16.4,40),h+2.1,h+6.8,cream);
      block(ring(X,Z,16.95,40),h+6.8,h+7.55,stone);
      block(ring(X,Z,16.82,40),h+7.55,h+8.26,cream);
      for(let k=0;k<5;k++)block(ring(X,Z,16.55-k*.39,40),h+8.26+k*.42,h+8.68+k*.42,cream);
      dome(X,Z,h+10.3,14.89,8.1,cream,9,40);
      block(ring(X,Z,2.65,20),h+18.32,h+18.55,slate);
      for(let k=0;k<10;k++){
        const t=(k-4.5)*4.08,pt=point(t,28.45-.001*t*t);
        block(ring(...pt,1.02,12),3.36,h-3.23,cream);
        block(ring(...pt,1.33,12),3.36,4.21,stone);
        block(ring(...pt,1.18,12),h-4.09,h-3.7,cream);
        block(box(...pt,2.67,2.67,ux,vz),h-3.75,h-3.08,stone);
      }
      block(bay(41,4.45,0,27.96),-.1,3.4,stone);
      block(bay(41.3,5.21,0,27.93),h-3.27,h,cream);
      for(const y of [h-3.23,h-2.6,h-.49])block(bay(41.7,5.61,0,27.93),y,y+.24,stone);
      for(let j=0;j<15;j++)block(bay(39,.47,0,35.89-j*.39),-.1,(j+1)*.22,stone);
    }else if(kind==='hall'){
      const X=-2532.8,Z=-1446.8,ux=.783,vz=.622;
      const tower=(w,d)=>box(X,Z,w,d,ux,vz);
      const ochre=[.66,.412,.262],granite=[.73,.633,.49];
      block(tower(9,9),0,25,white,20);
      const portico=(w,d,depth)=>box(X-vz*depth,Z+ux*depth,w,d,ux,vz);
      block(portico(10,3.4,5.1),0,1.3,granite);
      block(portico(4.5,.43,4.55),1.26,5.79,[.11,.076,.051]);
      block(portico(.08,.46,4.56),1.26,5.79,granite);
      block(portico(10.6,3.72,5.1),5.79,6.39,granite);
      for(const s of [-1,1])for(let i=0;i<2;i++){
        const t=s*(2.99+i*1.22);
        block(ring(X-vz*6.2+ux*t,Z+ux*6.2+vz*t,.48,8),1.22,5.91,granite);
      }
      for(let i=0;i<6;i++)block(portico(7,.43,8.67-.36*i),-.11,.21*(i+1),granite);
      block(tower(9.5,9.5),24.65,25.4,granite);
      block(tower(8.8,8.8),25.4,31.85,ochre,17);
      block(tower(9.2,9.2),31.79,32.26,granite);
      const p=tower(8.84,8.84);
      for(let i=0;i<4;i++)wall(p[i],p[(i+1)%4],32.26,38,20,white,2/3,0,0,.5);
      block(tower(9.5,9.5),38,38.71,granite);
      tier(tower(9.56,9.56),tower(.36,.36),38.71,47,slate);
      block(tower(.29,.29),47,48.3,[.95,.62,.18]);
      // Clock faces on all four sides, with gilt markers and dark pointers.
      for(let i=0;i<4;i++){
        const q=i*Math.PI/2,dx=ux*Math.cos(q)-vz*Math.sin(q),dz=ux*Math.sin(q)+vz*Math.cos(q);
        const pt=(a,f)=>[X+dx*a+dz*f,Z+dz*a-dx*f];
        const disc=(r,f,col)=>{
          const k=pos.length/3;
          for(let j=0;j<32;j++){
            const a=j*Math.PI/16;
            vertex(pt(Math.cos(a)*r,f),28.6+Math.sin(a)*r,dz,0,-dx,0,0,18,col);
          }
          for(let j=2;j<32;j++)idx.push(k,k+j,k+j-1);
        };
        disc(2.58,4.46,iron);disc(2.36,4.49,sand);
        for(let n=0;n<12;n++){
          const t=Math.sin(n*Math.PI/6),v=Math.cos(n*Math.PI/6);
          wall(pt(t*2.02-.06,4.52),pt(t*2.02+.06,4.52),28.6+v*2.02-.13,28.6+v*2.02+.13,18,iron);
        }
        wall(pt(-.087,4.54),pt(.087,4.54),28.5,29.6,18,iron,1,0,0,1,1,pt(-1.42,4.54),pt(-1.24,4.54));
        wall(pt(-.083,4.54),pt(.083,4.54),28.6,29.77,18,iron,1,0,0,1,1,pt(1.3,4.54),pt(1.47,4.54));
      }
    }else if(kind==='chapel'){
      const X=-1576,Z=-480;
      block(ring(X,Z,1.21,12),h,h+1.05,slate);
      for(let i=-1;i<=1;i+=2){
        tier(box(X+i*1.4,Z,.68,.57),box(X+i*.8,Z,.37,.4),h+.34,h+5.3,slate);
        tier(box(X+i*.8,Z,.43,.44),box(X+i*1.72,Z,.13,.13),h+5.3,h+10.98,slate);
      }
      block(box(X,Z,2,.45),h+4.63,h+5.5,slate);
      tier(ring(X,Z,.55,12),ring(X,Z,.24,12),h+2.72,h+4.64,[.51,.36,.2]);
    }else if(kind==='belfry'){

      const stonework=[.67,.411,.267];
      for(const q of p){
        block(ring(...q,.58,6),h-4,h+1.5,stonework);
        tier(ring(...q,.77,6),ring(...q,.07,6),h+1.5,h+4,slate);
      }
      tier(p,rect(.34,.34),h,h+7.4,[.26,.064,.037]);
    }else if(kind==='pru'){
      block(rect(28,24),h,h+6,slate);
      block(rect(23,18),h+6,h+12,iron);
      for(let i=-1;i<=1;i++){
        const X=x+i*u*8,Z=z+i*v*8;
        block(ring(X,Z,i?.54:1.1,8),h+12,h+(i?28:49),slate);
        if(!i){
          block(ring(X,Z,.59,8),h+49,h+65,white);
          block(ring(X,Z,.29,8),h+53,h+67,[.77,.07,.045]);
        }
      }
    }else if(kind==='state'){
      const gold=[1,.55,.074],bone=[.94,.86,.72],portico=[.97,.95,.87];
      const colonnade=(w,d,depth=15.7)=>box(x+.192*depth,z+.981*depth,w,d,.981,-.192);
      block(colonnade(31,5),-.12,5,bone);
      for(let step=0;step<18;step++){
        const rise=(step+1)*5/18;
        block(colonnade(18,.41,25.2-.373*step),-.08,rise,tint(bone,.87));
        block(colonnade(18,.45,25.2-.373*step),rise-.07,rise,portico);
      }
      for(let i=-4;i<=4;i++){
        const cx=x+.192*17+.981*i*3.58,cz=z+.981*17-.192*i*3.58;
        block(ring(cx,cz,.62,12),5,19.6,portico);
        block(ring(cx,cz,.98,12),5,5.58,bone);
        block(ring(cx,cz,1.01,12),18.9,19.6,bone);
      }
      block(colonnade(32,6),19.5,20.6,portico);
      tier(colonnade(32,6),colonnade(.01,6),20.6,24.7,portico);
      block(ring(x,z,14.6,32),h-5,h+4,bone);
      block(ring(x,z,13,32),h+4,h+10,slate);
      for(const [a,b] of ring(x,z,13.3,28))block(ring(a,b,.52,7),h+4,h+10,portico);
      block(ring(x,z,14.5,32),h+10,h+11.5,bone);
      dome(x,z,h+11.5,13.9,14,gold,9,36);
      block(ring(x,z,2.3,12),h+25,h+28.8,portico);
      dome(x,z,h+28.8,2.5,2.4,gold);
      block(ring(x,z,.34,7),h+31,h+34,gold);
    }else if(church){
      if(kind==='trinity'){
        // Entry doors face west across the square.
        for(const sign of [-1,1]){
          const cx=-68.55+sign*.9,cz=461.4+sign*2.19;
          const slab=(dx,dz,depth=0,side=0)=>box(cx-depth*.925+side*.38,cz+depth*.38+side*.925,dx,dz,.925,-.38);
          block(slab(.59,3.02),0,4.36,[.175,.079,.028]);
          block(slab(.73,3.37),4.26,4.53,[.49,.27,.13]);
          for(let j of [-1,1]){
            block(slab(.17,1.29,.29,j*.713),.07,4.22,[.075,.039,.033]);
            for(let i=0;i<3;i++)block(slab(.12,.94,.34,j*.713),.22+1.34*i,1.32+1.34*i,[.148,.077,.044]);
            block(slab(.13,.06,.42,j*.19),1.27,1.69,[.85,.48,.17]);
          }
        }
      }
      const r=kind==='trinity'?10:Math.min(5,Math.sqrt(A)*.16);
      const roofTile=[.27,.075,.042];
      const drum=ring(x,z,r,8,.39);
      block(drum,h,h+r*1.55,white,20);
      block(ring(x,z,r*1.07,8,.39),h+r*1.55,h+r*1.7,sand);
      tier(ring(x,z,r*1.1,8,.39),ring(x,z,r*.22,8,.39),h+r*1.7,h+r*3.3,roofTile);
      block(ring(x,z,.22,6),h+r*3.3,h+r*3.8,sand);
      for(const [a,b] of ring(x,z,r*.96,4,.39)){
        block(ring(a,b,r*.22,8),h,h+r*1.91,sand);
        tier(ring(a,b,r*.26,8),ring(a,b,.09,8),h+r*1.91,h+r*2.5,roofTile);
      }
    }else if(!main&&h>6&&A>48&&inside(p,x,z)){
      if(brick&&rand()<.45){
        const chimney=rect(.86,1.24,Math.min(2.3,longest*.18));
        block(chimney,pitched?e:h,h+1.61,white,17);
        block(chimney,h+1.61,h+1.82,slate);
      }else if(!pitched&&(h>25||rand()<.33)){
        const w=Math.min(19,Math.sqrt(A)*.35),D=w*.66;
        const pad=rect(w,D);
        if(pad.every(a=>inside(p,...a))){
          const dy=Math.min(6,w*.41);
          block(pad,h,h+dy,slate);
          block(rect(w+.28,D+.28),h+dy,h+dy+.22,tint(sand,.58));
          if(w>8)block(rect(w*.45,D*.68),h+dy+.22,h+dy*1.51,iron);
        }
      }
    }
  }
  if(!pos.length)return null;
  const g=new T.BufferGeometry();
  const attr=(name,data,n,normalized=false)=>g.setAttribute(name,new T.BufferAttribute(data,n,normalized));
  attr('position',new Float32Array(pos),3);
  attr('normal',new Int8Array(normal),3,true);
  attr('color',new Uint8Array(color),3,true);
  attr('uv',new Float32Array(uv),2);
  attr('panel',new Uint8Array(panel),1);
  g.setIndex(idx);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData.buildings=true;
  return mesh;
}

// The vector data includes adjoining sub-footprints for some major roofs.
// Select the central crossing for each tower instead of duplicating its crown.
function districtData(b,chooseFront,graph,coarse){
  let p=b.p;
  if(!p||p.length<3)return null;
  let h=Number(b.h);
  if(h<=0||!Number.isFinite(h))return null;
  const A=area(p);
  if(Math.abs(A)<2)return null;
  if(A<0)p=p.slice().reverse();
  let x=0,z=0;
  for(const q of p){x+=q[0];z+=q[1];}
  x/=p.length;z/=p.length;
  const near=(a,d,r)=>Math.hypot(x-a,z-d)<r;
  let kind='',zone=b.c||'';
  if(near(-1399,-629,14)&&h>22){kind='dome';h=26.3;}
  else if(near(-1575,-480,6)){kind='chapel';h=11;}
  else if(near(-2520,-1464,21)&&h>25){kind='hall';h=17;}
  else if(zone==='university'&&[[-1449.6,-491],[-1423.4,-502.8],[-1237,-516.4],[-1342.1,-633.2]].some(([X,Z])=>b.p[0][0]===X&&b.p[0][1]===Z)){
    kind='campus';h=18.95;
  }
  else if(zone==='university'&&near(-1399,-629,165)){kind='campus';h=Math.min(h,25);}
  else if(h>170&&(near(-618,759,45)||/Prudential Tower/i.test(b.n)))kind='pru';
  else if(h>190&&(near(-10,525,50)||/200 Clarendon/i.test(b.n)))kind='hancock';
  else if(near(931,-464,5)&&h>30){kind='state';h=25;}
  else if(near(927,-481,59))kind='library';
  else if(near(-39,450,8)&&h>49){kind='trinity';h=31;}
  else if(near(-43,450,30)&&h>8){
    if(h===45){kind='belfry';h=37;}
    else{kind='stone';h=Math.min(h,26);}
  }
  else if(near(-234,506,12)||near(-307,533,11))kind='library';
  else if(/church|chapel|cathedral/i.test(b.n)&&h>7&&h<39&&Math.abs(A)>95)kind='church';
  else if(near(-737,922,23)&&h>190)kind='glass';
  else if(near(5257,1747,95)&&Math.abs(A)>1200&&p.length>=16)kind='fort';
  else if(near(5257,1760,235)&&h>6)h=4.2;
  const seed=(Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663));
  const a=Math.abs(A);
  // Fill missing roof profiles in the two new residential districts only.
  // Stable choices keep the outline and siding color consistent across LODs.
  const town=graph?.city(x,z),somerville=town==='Somerville';
  const southie=town==='South Boston'&&z>1430&&x<4750;
  const estimate=!kind&&(somerville||southie)&&(!zone||zone==='residential')&&a<395&&h<17;
  const front=coarse&&!estimate?null:chooseFront(p,x,z,b.survey?.hill);
  let eaves=b.e;
  if(estimate){
    const pick=rng(seed^0x6c81921);
    if(a<48&&h<=5)zone='garage';
    else if(!front?.shops&&(zone||pick()<(somerville?.87:.55))){
      zone='residential';
      if(!eaves&&h>=8){
        const pitch=pick()<(somerville?.68:.29);
        if(h>=12&&h<=15)h=(pick()<(somerville?.43:.15)?7.38:10.42)+pick()*.74+(pitch?2.32:0);
        if(pitch)eaves=h-2.04-pick()*1.06;
      }
    }
  }
  const survey=b.survey;
  const frameHouse=/^(clapboard|vinyl|shingle|wood)$/.test(survey?.wall);
  const masonry=/^(brick|stone|glass|concrete)$/.test(survey?.wall);
  const wood=!b.store&&!kind&&!survey?.hill&&!masonry&&
    (zone==='residential'||frameHouse)&&zone!=='garage'&&a<535&&h<20&&h>=4;
  const pitched=wood&&survey?.roof!=='flat'&&eaves>=3&&h-eaves>1.1;
  const e=pitched?eaves:h;
  const central=near(-2350,-1218,487);
  const terrace=!survey?.hill&&!b.store&&!kind&&!zone&&h>=7&&h<26&&a<930&&(
    southie||near(-310,221,535)||near(517,-405,408)||near(-853,549,498)||near(-117,896,389));
  const dice=rng(seed^0x9421a7);
  const retail=!!(!survey?.hill&&!b.store&&!kind&&front&&h>3&&!wood&&zone!=='garage'&&(
    zone==='retail'||(front.shops&&dice()<(central?.91:.56))||
    (central&&zone==='commercial'&&(front.secondary.length>0||dice()<.49))||(!zone&&!front.quiet&&dice()<.22)));
  // Plan simplification is restricted to districts beyond 400 m.
  // The original perimeter remains the sole source for all near geometry.
  let shell=p;
  if(!kind&&h<62&&p.length>6){
    const q=p.slice();
    for(let i=q.length-1;i>=0&&q.length>4;i--){
      const a=q[(i+q.length-1)%q.length],b=q[i],c=q[(i+1)%q.length];
      const dx=c[0]-a[0],dz=c[1]-a[1];
      const f=Math.max(0,Math.min(1,((b[0]-a[0])*dx+(b[1]-a[1])*dz)/(dx*dx+dz*dz||1)));
      if(Math.hypot(b[0]-a[0]-f*dx,b[1]-a[1]-f*dz)<1.07)q.splice(i,1);
    }
    if(Math.abs(area(q)-a)<.17*a)shell=q;
  }
  return {p,shell,h,e,x,z,kind,area:a,seed,zone,wood,pitched,terrace,front,retail,survey,store:!!b.store};
}

// Index road segments by 64 m cell. Frontage scoring favours a long wall,
// parallel to a near road and facing it. No house numbers or business data.
function streetIndex(roads,graph){
  const measured=new Map()
  for(const s of graph.segments||[])if(s.pave){
    if(!measured.has(s.road))measured.set(s.road,new Map())
    measured.get(s.road).set(s.a.x+':'+s.a.z,s.pave)
  }
  const map=new Map();
  const key=(x,z)=>Math.floor(x/64)*10000+Math.floor(z/64);
  for(const road of roads){
    if(road.b||road.t==='motorway'||road.t==='trunk')continue;
    const p=road.p;
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[a,b]=p[i],dx=a-x,dz=b-z,L=Math.hypot(dx,dz);
      if(L<.5)continue;
      const s={x,z,u:dx/L,v:dz/L,L,pave:measured.get(road)?.get(x+':'+z),half:(road.w||7)*.5,
        shops:/Massachusetts Avenue|Newbury Street|Boylston Street|Brattle Street|Main Street|Beacon Street|Prospect Street|Washington Street|Tremont Street|Somerville Avenue|Highland Avenue|Elm Street|East Broadway|West Broadway|Seaport Boulevard|Congress Street/i.test(road.n),
        quiet:road.t==='residential',service:road.t==='service'};
      for(let X=Math.floor((Math.min(x,a)-38)/64);X<=Math.floor((Math.max(x,a)+38)/64);X++)
        for(let Z=Math.floor((Math.min(z,b)-38)/64);Z<=Math.floor((Math.max(z,b)+38)/64);Z++){
          const k=X*10000+Z;
          if(!map.has(k))map.set(k,[]);
          map.get(k).push(s);
        }
    }
  }
  return function(p,x,z,hill){
    let front=null,best=45;
    const secondary=[];
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1];
      const X=a[0]+.5*dx,Z=a[1]+.5*dz,L=Math.hypot(dx,dz);
      if(L<2.3)continue;
      const u=dx/L,v=dz/L;
      if((X-x)*v-(Z-z)*u<-.6)continue;
      const list=map.get(key(X,Z));
      if(!list){
        if(!map.size&&L>=4&&(!front||L<front.L))front={a,b,i,L,u,v,space:2.5};
        continue;
      }
      for(const s of list){
        const parallel=Math.abs(s.u*u+s.v*v);
        if(parallel<.61)continue;
        const q=Math.min(s.L,Math.max(0,(X-s.x)*s.u+(Z-s.z)*s.v));
        const rx=s.x+q*s.u-X,rz=s.z+q*s.v-Z;
        const depth=rx*v-rz*u;
        if(depth<1.5||depth>40)continue;
        const slip=Math.abs(rx*u+rz*v);
        if(slip>depth*.68+4)continue;
        const h=s.pave,side=s.v*rx-s.u*rz;
        const space=depth-(h?h.w+h.m*q+(side>0?1:-1)*(h.a+h.k*q):s.half);
        const score=space+slip*1.8+(1-parallel)*12+Math.max(0,5-L)*2.36+(s.service?7:0)-(s.shops?2.5:0);
        if(L>4.9&&space<16&&parallel>.91&&slip<5&&!s.service&&
          (s.shops||((hill||!s.quiet)&&space<9))&&!secondary.includes(i))secondary.push(i);
        if(score<best){front={a,b,i,L,u,v,space,shops:s.shops,quiet:s.quiet};best=score;}
      }
    }
    if(front)front.secondary=secondary;
    return front;
  };
}

export function addBuildings(THREE,scene,buildings,roads=[],graph,finishes){
  const group=new THREE.Group(),mat=facadeMaterial(THREE),chooseFront=streetIndex(roads,graph);
  group.name='Boston, Cambridge & Somerville | Architecture';
  const surveyed=streetArchitecture(THREE,group,buildings,finishes,graph.height,graph.killian);
  const atlas=finishes??group.getObjectByName('Landau Building')?.material;
  if(atlas){
    const B=batch(THREE,atlas),shops={};
    for(const b of buildings)if(b.store?.length)shops[b.store[0].id]=b;
    avenueDetails(B,shops);
    if(Object.keys(shops).length)group.add(B.mesh('Massachusetts Avenue | Upper stories'));
  }
  const districts=new Map();
  for(const b of buildings){
    if(surveyed(b))continue;
    if(isFourDecker(b)){group.add(fourDecker(THREE));continue;}
    let x=0,z=0;
    for(const p of b.p){x+=p[0];z+=p[1];}
    const id=Math.floor(x/b.p.length/240)+','+Math.floor(z/b.p.length/240);
    let block=districts.get(id);
    if(!block){
      block={id,left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity,
        buildings:[],shell:null,coarse:false,cells:null};
      districts.set(id,block);
    }
    block.buildings.push(b);
    for(const [X,Z] of b.p){
      block.left=Math.min(block.left,X);block.right=Math.max(block.right,X);
      block.top=Math.min(block.top,Z);block.bottom=Math.max(block.bottom,Z);
    }
  }
  // Score frontages and prepare close-up decorations only as a block enters
  // the near field. The horizon needs just the envelope and facade style.
  const active=new THREE.LOD();
  function facades(block,coarse){
    const cells=new Map(),items=[];
    for(const b of block.buildings){
      const d=districtData(b,chooseFront,graph,coarse);
      if(!d)continue;
      items.push(d);
      const f=d.front;
      if(coarse||!f||d.kind||(!d.wood&&!d.terrace&&!d.retail&&!d.survey))continue;
      const x=Math.floor((f.a[0]+f.b[0])/176)*88,z=Math.floor((f.a[1]+f.b[1])/176)*88;
      const key=x*100000+z;
      if(!cells.has(key))cells.set(key,{x,z,list:[],mesh:null,empty:false});
      cells.get(key).list.push(d);
    }
    block.coarse=coarse;
    block.cells=coarse?null:cells;
    block.shell=insert(block,items,false,coarse);
  }
  function insert(block,items,close,simple){
    let mesh=bakeDistrict(THREE,mat,items,close,simple,graph.height,graph.surfaceRoad);
    if(close){
      const faces=fineFronts(THREE,finishes,items,graph.height,graph.surfaceRoad);
      if(faces&&mesh)mesh.add(faces);
      else if(faces)mesh=faces;
    }
    if(mesh){
      mesh.name='Architecture | Block '+block.id+(close?' | Street':simple?' | Distant':' | Silhouette');
      mesh.traverse(m=>{if(m.geometry)staticGeometry(m.geometry)});
      active.add(mesh);mesh.updateMatrixWorld(true);
    }
    return mesh;
  }
  function retire(mesh){
    active.remove(mesh);mesh.traverse(m=>m.geometry?.dispose());
  }
  let lastX=Infinity,lastZ=Infinity;
  active.update=function(camera){
    const world=camera.matrixWorld.elements,X=world[12],Z=world[14];
    if((X-lastX)**2+(Z-lastZ)**2<5**2)return;
    lastX=X;lastZ=Z;
    for(const block of districts.values()){
      const dx=Math.max(0,block.left-X,X-block.right),dz=Math.max(0,block.top-Z,Z-block.bottom);
      const d2=dx*dx+dz*dz;
      block.distance=d2;
      const simple=d2>(block.coarse?401:472)**2;
      if(block.shell&&(d2>1650**2||block.coarse!==simple)){
        retire(block.shell);block.shell=null;
        if(block.cells)for(const cell of block.cells.values())if(cell.mesh)retire(cell.mesh);
        block.cells=null;
      }
      if(block.cells)for(const cell of block.cells.values()){
        if(cell.mesh&&(cell.x+44-X)**2+(cell.z+44-Z)**2>275**2){retire(cell.mesh);cell.mesh=null;}
      }
    }
    for(const block of districts.values()){
      if(!block.shell&&block.distance<1450**2)facades(block,block.distance>(block.coarse?401:472)**2);
      if(!block.cells)continue;
      for(const cell of block.cells.values()){
        const dist=(cell.x+44-X)**2+(cell.z+44-Z)**2;
        if(!cell.empty&&!cell.mesh&&dist<165**2){
          cell.mesh=insert(block,cell.list,true,false);
          cell.empty=!cell.mesh;
        }
        if(cell.mesh)cell.mesh.visible=dist<180**2;
      }
    }
  };
  group.add(active);
  scene.add(group);
  return group;
}
