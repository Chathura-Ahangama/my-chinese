const curves=["M5 5 H47","M5 23 Q26 22 47 4","M5 15 Q23 42 47 5","M5 4 L47 27","M23 17 h6"];
export const names=["High","Rising","Dip","Falling","Light"];
export function Pitch({i}:{i:number}){
 return <svg aria-hidden="true" viewBox="0 0 52 32" width="42" height="28">
 <path d="M2 6H50 M2 16H50 M2 26H50" stroke="currentColor" opacity=".17" strokeDasharray="3 3"/>
 <path d={curves[i]} stroke="#b34526" strokeLinecap="round" strokeWidth="4" fill="none"/></svg>
}
