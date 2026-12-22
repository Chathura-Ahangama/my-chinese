import {books,index,type Progress,type Entry} from "./study";
import {bare,distinct,gloss,shuffled,syllables,tones} from "./deck";
import {labels,needs,stats,type Skill,type Attempt} from "./memory";

export type Drill={word:Entry;skill:Skill;reason:string;slot:number};
export const pitches=["high","rising","dipping","falling","light"];
export const buttons=["1 · High —","2 · Rising ↗","3 · Dip ∨","4 · Fall ↘","5 · Light ·"];
export const tips=["Hold it high and steady.","Start lower and glide up.","Keep it low. In isolation, dip and rise.","Start high and drop sharply.","Keep it short and unstressed."];
const words=books.flat();

export function collection(p:Progress){
 return words.filter(w=>w.level<=p.active&&p.marks[w.id]).sort((a,b)=>p.marks[b.id].at-p.marks[a.id].at);
}
export function picks(p:Progress,now:number):Drill[]{
 const pool=collection(p),memory=p.memory;
 if(memory.paused)return [];
 const gaps=needs(memory,p.active);
 const list:Drill[]=[];
 function add(word:Entry,skill:Skill,reason:string,slot=0){
  if(!word||!p.marks[word.id]||list.some(d=>d.word.id===word.id)||list.length>=3)return;
  if(skill==="tone"&&!tones(word)[slot])return;
  list.push({word,skill,reason,slot});
 }
 for(const gap of gaps){
  if(gap.recovering&&now-gap.last.at<600000)continue;
  const word=index.get(gap.id);
  if(!word)continue;
  const {tone,choice,source}=gap.error;
  const reason=gap.recovering?"You got this once. Try it again after a break.":tone&&choice?
   "You chose "+pitches[choice-1]+" instead of "+pitches[tone-1]+" in "+source.toLowerCase()+".":
   gap.error.result==="hint"?"You used help last time. Try it with the answer hidden.":"You missed this in "+source.toLowerCase()+". Let’s try it another way.";
  add(word,gap.skill,reason,gap.error.slot);
 }
 const weak=stats(memory,p.active).find(s=>s.support&&s.skill!=="reading");
 const blocked=new Set(gaps.filter(g=>g.recovering&&now-g.last.at<600000).map(g=>g.id));
 for(const word of pool){
  if(blocked.has(word.id))continue;
  const mark=p.marks[word.id],id=word.id;
  if(mark.helped&&!memory.events.some(e=>e.id===id&&e.skill==="speaking"))add(word,"speaking","Your last spoken line used a hint.");
  if((p.log["miss-"+id]||0)>(p.log["hit-"+id]||0)&&!memory.events.some(e=>e.id===id))add(word,"meaning","An earlier game flagged this word. Let’s check the meaning.");
  if(list.length===3)break;
 }
 const fresh=pool.filter(w=>!blocked.has(w.id)).sort((a,b)=>p.marks[a.id].due-p.marks[b.id].due);
 const last=new Set(memory.events.filter(e=>e.source==="Focus").slice(-3).map(e=>e.id));
 const order=[...fresh.filter(w=>!last.has(w.id)),...fresh.filter(w=>last.has(w.id))];
 for(const word of order){
  if(list.length===3)break;
  if(!list.length&&weak)add(word,weak.skill,"A little extra practice based on your recent checks.");
  else if(!list.length&&p.marks[word.id].due<=now)add(word,"meaning","This word is due. Start with a quick meaning check.");
  else if(list.length===2&&!p.marks[word.id].spoken)add(word,"speaking","You’ve studied this word. Try using it in a sentence.");
  else add(word,list.length===1?"listening":"sound","A familiar word in a different kind of exercise.");
 }
 return list;
}
export function quizFor(d:Drill,pool:Entry[]){
 const {word,skill,slot}=d;
 const choices=distinct([word,...shuffled(pool.filter(w=>w!==word))]).slice(0,4);
 const text=skill==="meaning"?gloss:skill==="sound"?(w:Entry)=>w.py:(w:Entry)=>w.word;
 const tone=tones(word)[slot];
 const self=skill==="pattern"||skill==="speaking"||skill!=="tone"&&choices.length<2;
 const prompt=skill==="tone"?"Which tone for "+bare(syllables(word)[slot])+" (syllable "+(slot+1)+")?":skill==="listening"?"Which word do you hear?":skill==="sound"?"How do you read this?":skill==="meaning"?"What does this mean?":"Say this in Mandarin";
 const options=skill==="tone"?buttons:shuffled(choices.map(text));
 const correct=skill==="tone"?tone-1:options.indexOf(text(word));
 return {self,prompt,options,correct,tone};
}
export function detail(a:Attempt){
 const word=index.get(a.id)?.word;
 return labels[a.skill]+(word?" · "+word:"");
}
