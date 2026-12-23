function Lotus({x,y,scale,open}:{x:number;y:number;scale:number;open:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
   <ellipse cy="13" rx="66" ry="7" fill="#071e31" opacity=".42"/>
   <path fill="#2b7e7b" d="M-6 9C-96-12-67 37 1 10L41 21C102 6 45-10-6 9"/>
   <path d="M-48 10Q-22 8 0 11T40 9" fill="none" stroke="#89dbbf"/>
   <path stroke="#75baa0" strokeWidth="3" d="M0 10V-8"/>
   {open?<g className="lotusOpen">
     <circle cy="-18" r="68" fill="url(#pondHalo)"/>
     {[-74,-45,0,45,74].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0Q-26-18 0-51Q26-18 0 0" fill="url(#pondPetal)" stroke="#ffd3bc"/>)}
     <circle r="10" cy="-9" fill="#ffd470"/>
     {[-63,-26,26,63].map(a=><path key={a} transform={`rotate(${a})`} d="M0 2Q-16-14 0-29Q16-14 0 2" fill="url(#pondPetal)" stroke="#ffdfc4"/>)}
   </g>:<g>
     <path d="M0 1Q-18-10 0-34Q18-10 0 1" fill="#eda398"/>
     <path d="M0 1Q-15-2-14-20Q-2-16 0-7Q2-16 14-20Q15-2 0 1" fill="#6db899"/>
   </g>}
 </g>
}

export function Pond({count,total}:{count:number;total:number}){
 return <svg viewBox="0 0 560 190" preserveAspectRatio="xMaxYMax meet" className="gardenPond" aria-hidden="true">
  <defs>
   <linearGradient id="pondPetal" x2="0" y2="1"><stop stopColor="#fff0d6"/><stop offset=".5" stopColor="#ffa991"/><stop offset="1" stopColor="#cb455d"/></linearGradient>
   <radialGradient id="pondHalo"><stop stopColor="#ffd379" stopOpacity=".5"/><stop offset="1" stopColor="#ffd379" stopOpacity="0"/></radialGradient>
   <linearGradient id="pondMountain"><stop stopColor="#376678" stopOpacity="0"/><stop offset=".35" stopColor="#376678"/><stop offset="1" stopColor="#3e6574"/></linearGradient>
  </defs>
  <circle cx="348" cy="67" r="116" fill="url(#pondHalo)"/>
  <circle cx="348" cy="67" r="39" fill="#ffdf9f"/>
  <circle cx="348" cy="67" r="48" fill="none" stroke="#ffdf9f" opacity=".35"/>
  <path d="M0 118Q112 94 183 47Q196 40 222 63L295 95L365 63Q382 56 400 72L560 119Z" fill="url(#pondMountain)"/>
  <path d="M37 121Q140 119 188 83T288 97Q339 123 396 71L474 14Q485 6 521 40L560 49V121Z" fill="#174055"/>
  <path d="M149 121C248 83 258 138 394 94S482 106 560 44V124Z" fill="#092b3d"/>
  <g fill="none" strokeLinecap="round">
   <path d="M235 44q9-2 16 4 4-8 14-9m-46 18q7-2 10 2 3-5 9-6" stroke="#102a40" strokeWidth="2"/>
   {[30,46,27,18,33,15,19,9].map((w,i)=><path key={i} stroke="#ffc888" opacity={.8-i*.08} strokeWidth="2" d={`M${346-w/2+i%3*3} ${124+i*6}h${w}`}/>)}
   {[0,1,2,3,4,5,6,7,8].map(i=><path key={i} stroke="#8ddfcd" opacity=".45" d={`M${82+i*51} ${131+i*17%54}h${i*13%34+14}`}/>)}
   {[0,1,2,3,4,5].map(i=><path key={i} stroke="#061e2b" strokeWidth="3" d={`M560 192q${-i*12} -12 ${-i*17} ${-37-(i*51)%86}`}/>)}
  </g>
  {[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><circle key={i} className="gardenFirefly" cx={60+(i*171)%471} cy={12+(i*31)%112} r={1+i%3*.55} style={{animationDelay:-i*.71+"s"}} fill="#ffe5a2"/>)}
  {Array.from({length:total},(_,i)=><Lotus key={i} x={311+(i-(total-1)/2)*137} y={i===1?161:143} scale={i===1?1:.82} open={count>i}/>)}
 </svg>
}
