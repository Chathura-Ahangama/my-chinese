import {shuffled} from "./deck";
import type {Entry} from "./study";
import type {Attempt} from "./memory";

export type Ticket={words:Entry[];translate:boolean;retry?:boolean};

// Give every word a lead role. Later guests can ask for doubles, so even
// a two-word menu still requires listening to the last sound.
export function shift(cards:Entry[],level:number):Ticket[]{
 const max=Math.min(4,2+Math.floor(level/3));
 const used=new Set<string>();
 return shuffled(cards).map((lead,i)=>{
   const translate=i===cards.length-1 || (level>=2 && i%3===2);
   const length=Math.min(max,2+Math.floor(i/2));
   const words=[lead,...shuffled(cards.filter(w=>w!==lead)).slice(0,length-1)];
   if(Math.random()<0.35){
     words[words.length-1]=words[Math.floor(Math.random()*(words.length-1))];
   }
   const order=shuffled(words);
   const key=()=>order.map(w=>w.id).join(",");
   // Different leads can produce the same sequence after shuffling.
   if(used.has(key()))order.reverse();
   used.add(key());
   return {words:order,translate};
 });
}

export function assess(ticket:Ticket,picks:Entry[],hint:boolean,history:Map<string,Attempt["result"]>){
 const attempts:Attempt[]=[];
 const missed=new Set(ticket.words.filter((word,i)=>word!==picks[i]));
 if(!ticket.retry){
   for(const word of new Set(ticket.words)){
     const previous=history.get(word.id);
     const result=hint?"hint":missed.has(word)?"miss":"clear";
     // Never retire a miss with an immediate repetition in the same shift.
     if(previous==="miss"||previous===result||(previous==="hint"&&result==="clear"))continue;
     history.set(word.id,result);
     attempts.push({id:word.id,result,source:"Arcade",skill:"listening"});
   }
 }
 return {attempts,correct:!missed.size};
}
