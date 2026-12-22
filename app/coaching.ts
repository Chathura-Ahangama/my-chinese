import {focusMap,guidance} from "./memory";
import {books,type Progress} from "./study";
import {studied,practiceSignal} from "./deck";

export function context(p:Progress,place:string,script:string[]=[]){
 const words=studied(books,p.marks,0).sort((a,b)=>p.marks[b.id].at-p.marks[a.id].at);
 const gaps=focusMap(p.memory,p.active);
 const focus=words.filter(w=>gaps.has(w.id)||practiceSignal(w.id,p.log,p.marks[w.id]).needsHelp)
  .sort((a,b)=>(gaps.get(b.id)?.weight||0)-(gaps.get(a.id)?.weight||0));
 return {guide:guidance(p.memory,p.active),level:p.active,place,words:words.slice(0,24).map(w=>w.word.slice(0,20)),focus:focus.slice(0,8).map(w=>w.word.slice(0,20)),script};
}
export async function tutor(payload:object,signal:AbortSignal){
 const r=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json","X-Kaikou":"1"},body:JSON.stringify(payload),signal});
 if(!r.ok)throw Error(r.status===429?"Gemini quota reached. Try again later.":r.status===403?"Open the app on localhost.":"Gemini is unavailable. Try the guided lesson.");
 return r.json();
}
