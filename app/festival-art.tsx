import type {Animal} from "./festival";

const pelts={fox:"#ff8740",rabbit:"#fff5e1",panda:"#fff7e6",cat:"#f8c156",bear:"#bb6b43",frog:"#83cc73"};
export function Portrait({animal,features:[scarf,glasses,hat]}:{animal:Animal;features:number[]}){
 const dark="#282139",cream="#fff3d5",pink="#f7a28d",fur=pelts[animal],cloth=scarf?"#2462cc":"#df243d";
 const round=animal==="bear"||animal==="panda";
 const frog=animal==="frog",fox=animal==="fox";
 return <g fill={fur}>
   <path d="M11 107Q19 72 50 73Q81 72 89 107" />
   {[0,1].map(i=><g key={i} transform={i?"translate(100 0) scale(-1 1)":undefined}>
     {round?<><circle cx="20" cy="29" r="15" fill={animal==="panda"?dark:fur}/><circle cx="20" cy="29" r="8" fill={pink}/></>:
     frog?<circle cx="26" cy="32" r="16"/>:animal==="rabbit"?<>
       <ellipse cx="28" cy="23" rx="11" ry="22" transform="rotate(-17 28 23)"/>
       <ellipse cx="28" cy="23" rx="5" ry="16" fill={pink} transform="rotate(-17 28 23)"/></>:
     <><path d="M12 48L8 10Q8 6 13 9L42 27Z"/><path d="M16 38L14 17L30 28" fill={fox?dark:pink}/></>}
   </g>)}
   <path d="M50 20Q86 20 91 55L97 61Q82 84 50 84Q18 84 3 61L9 55Q14 20 50 20Z"/>
   {fox?<path fill={cream} d="M3 61Q20 49 50 66Q80 49 97 61Q79 84 50 84Q21 84 3 61"/>:
    !frog&&<ellipse cx="50" cy="65" rx="21" ry="14" fill={cream}/>}
   {animal==="cat"&&<path d="M35 23L39 35M50 21V34M65 23L61 35" stroke="#c17b36" strokeWidth="5" strokeLinecap="round"/>}
   {[31,69].map(x=><g key={x}>
     {animal==="panda"&&<ellipse cx={x} cy="51" rx="13" ry="14" fill={dark}/>}
     <ellipse cx={x} cy="49" rx="6" ry="7" fill={dark}/>
     <circle cx={x-2} cy="46" r="2" fill="white"/>
     <ellipse cx={x<50?21:79} cy="63" rx="6" ry="3" fill="#ff796d" opacity=".7"/>
   </g>)}
   {!frog&&<path d="M44 59Q50 55 56 59Q50 70 44 59" fill={dark}/>}
   <path d={frog?"M37 63Q50 74 63 63":"M42 66Q50 73 58 66"} stroke={dark} strokeWidth="2.6" strokeLinecap="round" fill="none"/>
   {!glasses&&<g fill="none" stroke={dark} strokeWidth="4">
     <circle cx="31" cy="49" r="14" fill="#dcf8ff" fillOpacity=".28"/>
     <circle cx="69" cy="49" r="14" fill="#dcf8ff" fillOpacity=".28"/>
     <path d="M45 48Q50 44 55 48M17 48L8 44M83 48L92 44"/>
   </g>}
   {!hat&&<g transform="rotate(7 50 21)"><path d="M29 24Q31 5 50 5T71 24" fill="#483457"/>
     <rect x="21" y="20" width="58" height="9" rx="4.5" fill="#241d36"/><circle cx="50" cy="14" r="4" fill="#ffcb55"/></g>}
   <path d="M25 80Q50 86 75 80" fill="none" stroke={cloth} strokeWidth="11" strokeLinecap="round"/>
   <path d="M59 82L70 81L81 100L66 99Z" fill={cloth}/>
   <circle cx="50" cy="85" r="5.5" fill="#ffdb73"/><path d="M47 86H53" stroke="#8f4733" strokeWidth="2"/>
 </g>;
}

export const fishColors=["#ff845b","#ffda52","#75e9ef","#ed9bff"];
export function Fish({i}:{i:number}){
 return <g fill={fishColors[i]}>
   <path d="M50 67Q24 73 28 97Q43 96 50 83Q57 96 72 97Q76 73 50 67M32 29Q7 31 11 56L36 45M68 29Q93 31 89 56L64 45"/>
   <path fill="#fff4d8" d="M50 3C15 3 23 49 50 80C77 49 85 3 50 3"/>
   <path d="M50 4Q31 3 30 22L45 19L52 29L69 20Q66 3 50 4M34 47Q45 31 55 46L66 41L60 57L42 62"/>
   <circle cx="34" cy="19" r="3.6" fill="#132538"/><circle cx="66" cy="19" r="3.6" fill="#132538"/>
 </g>;
}
export function Lotus({i}:{i:number}){
 return <g fill={fishColors[i]} stroke="#fff1d3" strokeWidth="1.8">
   {Array.from({length:7},(_,k)=><path key={k} d="M50 53Q16 33 50 4Q84 33 50 53" transform={"rotate("+k*360/7+" 50 50)"}/>)}
   <circle cx="50" cy="50" r="13" fill="#ffdd84"/>
 </g>;
}
export function PostArt(){
 return <>
   <g transform="translate(66 7) scale(.98)"><Portrait animal="fox" features={[1,0,0]}/></g>
   <g transform="rotate(-8 114 92)">
     <rect x="79" y="78" width="72" height="36" fill="#fff0c3" rx="5"/>
     <path d="M80 81L115 103L150 81M80 112L105 97M150 112L125 97" stroke="#cb8652" strokeWidth="2"/>
     <circle cx="115" cy="100" r="8" fill="#bc302a"/>
   </g>
 </>;
}
export function KoiArt(){
 return <>
   <ellipse cx="114" cy="63" rx="86" ry="39" stroke="#9df6d9" strokeOpacity=".4"/>
   <g transform="translate(55 9) rotate(32 50 50)"><Fish i={0}/></g>
   <g transform="translate(125 60) scale(.5)"><Lotus i={3}/></g>
   <g transform="translate(136 8) scale(.33)"><Lotus i={1}/></g>
 </>;
}
