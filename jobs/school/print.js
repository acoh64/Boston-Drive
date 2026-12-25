import {repeat,print} from '../../posters.js'

export function schoolPrint(){
 const cone=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">
  <ellipse rx="15" ry="3" fill="#365069" opacity=".43"/>
  <path fill="#203952" d="M-12-1l2-3h19l3 3v3h-24Z"/>
  <path fill="#ff571e" d="M-8-3l6-26h4l6 26Z"/>
  <path fill="#ffc347" d="M-8-3l6-26h1l-2 26Z"/>
  <path fill="white" d="M-4-21h8l1 5h-10ZM-6-11h12l1 4h-14Z"/></g>`
 return print(19,'#2c6892','#abdce0',87,`
  <path d="M0 95V56l25-7v25h10V43h21v32h7V36l9-3V22h21v48h26V40h24v14h20V21l29-5v56h13V58h18v11h8V43h18v25h14V31h11v28h16V39h27l7 58Z" fill="#497d99"/>
  <path d="M191 17L182 22V72h9Zm-27 7-1-4 20-4v6l-19 4ZM74 24h18v46h-4V26H74Z" fill="#c7e3e6"/>
  <path d="M0 93L129 66l87 5 110-17v45H0Z" fill="#a3c8d5"/>
  <path d="M0 89Q101 39 209 78Q110 63 0 108Z" fill="#f7fbf6"/>
  <path d="M0 96Q120 61 320 83v99H0Z" fill="#e0f3ef"/>
  <path d="M39 182C382 148 316 96 189 89Q351 105 0 146v36Z" fill="#95bdd2"/>
  <path fill="none" d="M-2 158C260 128 314 100 186 94M18 183C253 153 352 110 202 98" stroke="#456983" stroke-width="4"/>
  ${cone(295,107,.75)}${cone(114,96,.5)}${cone(35,120,.96)}
  <g transform="translate(113,59) rotate(-8 72 45)">
   <ellipse cx="72" cy="81" rx="81" ry="8" fill="#527691"/>
   <path d="M-2 73v-32l11-30 8-6 84 1 30 36 18 10v25L91 82Z" fill="#11273e"/>
   <path d="M12 8h92l24 33H94l-10-26-74-2Z" fill="#264763"/>
   <path d="M9 14l70 1 7 25H3Zm80 1h12l22 25h-10Zm-2 3 10 22h11Z" fill="#78b2c7"/>
   <path d="M121 42h13l17 14v15l-58 6v-31Z" fill="#38668a"/>
   <path d="M0 45h93v22H0Z" fill="#274461"/>
   <path d="M4 15l8-10h8V1h59v4h24l5 5-82-1Z" fill="#f8fffb"/>
   <path d="M0 41h14v19H0Zm76 0h14v18H76ZM30 10h30v3H30Z" fill="#ee3825"/>
   <path d="M0 44h13v8H0Zm77 0h12v8H77Z" fill="#ffae45"/>
   <path d="M32 52h23v9H32ZM0 67h88v4H0Zm96-19 44-3 3 3-48 3Z" fill="#cadde0"/>
   <ellipse cx="108" cy="72" rx="10" ry="14" fill="#101c31"/><ellipse cx="108" cy="72" rx="5" ry="9" fill="#bcd3d4"/>
   <ellipse cx="141" cy="69" rx="7" ry="12" fill="#101c31"/><ellipse cx="141" cy="69" rx="3" ry="7" fill="#87aabe"/>
  </g>
  <path d="M12 148l51 2-28-14 60 11-45-29 78 26-8-13 49 17-91 11Z" fill="#ffffff"/>
  ${cone(68,168,1.58)}${cone(294,165,1.82)}
  ${repeat(87,i=>`<circle cx="${i*67%319}" cy="${i*i*31%179}" r="${.9+(i%9)*.13}" fill="#fff" opacity=".76"/>`)}
 `)
}
