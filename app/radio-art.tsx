export function RadioArt({market}:{market:boolean}){
 return <svg viewBox="0 0 300 210" aria-hidden="true" className="radioArt">
   <circle cx="148" cy="102" r="95" fill="#ffd294" opacity=".10"/>
   <circle cx="148" cy="102" r="81" stroke="#ffefad" strokeDasharray="1 6" fill="none"/>
   <ellipse cx="153" cy="181" rx="96" ry="9" fill="#071b2b" opacity=".45"/>
   {[[30,128],[239,31],[39,54],[264,119],[81,21]].map(([x,y],i)=>
     <path key={x} transform={`translate(${x} ${y}) scale(${i%2?1:.66})`} d="M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z" fill="#ffe3a6"/>)}
   {market?<g>
     <path d="M79 99 218 30M91 106 229 51" stroke="#bd6737" strokeWidth="7" strokeLinecap="round"/>
     <path d="M177 51 218 30M187 68 229 51" stroke="#ffd088" strokeWidth="6" strokeLinecap="round"/>
     <ellipse cx="150" cy="111" rx="91" ry="29" fill="#ffe1a3"/>
     <ellipse cx="150" cy="112" rx="84" ry="24" fill="#aa4935"/>
     {[107,144,186].map((x,i)=><g key={x} transform={`translate(${x},${i===1?116:107})`}>
       <path fill="#fff2cc" d="M-25 7Q-25-16 0-30Q24-18 27 5Q10 24-25 7"/>
       <path fill="none" strokeWidth="3" stroke="#e7ac69" d="M0-27Q-11-18-13-5M0-27Q10-15 12-5M0-27V-6"/>
     </g>)}
     <path fill="#e36d41" d="M59 111a91 29 0 0 0 182 0Q213 180 150 182T59 111"/>
     <path d="M77 140Q150 180 223 140" fill="none" stroke="#ffc566" strokeWidth="7"/>
     {[93,118].map(x=><path key={x} className="steam" d={`M${x} 61q-9-8 0-15t0-15`} stroke="#ffedc3" strokeLinecap="round" strokeWidth="4" fill="none"/>)}
   </g>:<g transform="rotate(-6 150 100)">
    <path d="M102 80V50q0-10 10-10h80q9 0 9 10v32" fill="none" stroke="#ffc57e" strokeWidth="7"/>
    <rect x="62" y="67" rx="19" width="181" height="113" fill="#a7492d"/>
    <rect x="60" y="60" rx="17" width="181" height="112" fill="#ffb66e"/>
    <rect x="69" y="69" rx="13" width="163" height="94" fill="#ec7648"/>
    <circle cx="116" cy="116" r="40" stroke="#ffc881" strokeWidth="4" fill="#134056"/>
    {[12,20,28,34].map(r=><circle key={r} r={r} cx="116" cy="116" stroke="#ffdba9" strokeOpacity=".34" fill="none"/>)}
    <circle cx="116" cy="116" r="10" fill="#ffcd85"/>
    <rect x="165" y="84" width="56" height="23" rx="4" fill="#fff0c8"/>
    <path d="M170 94h46" stroke="#9a3c23" strokeDasharray="2 4" strokeWidth="6"/>
    <path d="M192 84v23" stroke="#a83520" strokeWidth="3"/>
    {[179,207].map(x=><circle key={x} cx={x} cy="133" r="11" fill="#133a4e" stroke="#ffdb8e" strokeWidth="3"/>)}
    <path className="steam" d="M48 79q-12 12 0 24M36 66q-22 24 0 50M254 87q13 13 0 26M267 75q21 21 0 48" fill="none" stroke="#ffdf93" strokeWidth="4" strokeLinecap="round"/>
   </g>}
 </svg>
}
