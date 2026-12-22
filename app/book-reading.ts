import {courses} from "./course";
import type {Letter,Question} from "./postcards";
import type {Mark} from "./study";

export const drills=courses.map((course,l)=>course.map(({title,words},i):Letter=>{
 const seen=new Set<string>();
 const examples=words.flatMap(w=>w.examples).filter(([zh,en])=>{
   if(!zh||!en||seen.has(zh)||seen.has(en))return false;
   seen.add(zh);seen.add(en);return true;
 });
 // Spread the four lines over the pack, keeping the same quiz on replay.
 const lines=Array.from({length:4},(_,n):[string,string]=>{
   const [zh,en]=examples[Math.floor(n*(examples.length-1)/3)];
   return [zh,en];
 });
 const questions=[i%4,(i+2)%4].map((clue,j):Question=>{
   const answer=(i+l+j*2)%3;
   const choices=[1,2].map(offset=>lines[(clue+offset)%4][1]);
   choices.splice(answer,0,lines[clue][1]);
   return ["What does line "+(clue+1)+" mean?",choices,answer,clue];
 });
 return {id:"book-"+(l+1)+"-"+i,stamp:"读",title,lines,questions};
}));

export function suggested(level:number,marks:Record<string,Mark>,stamps:Record<string,number>){
 const list=drills[level-1];
 const ranked=courses[level-1].map(({words},i)=>({
   i,known:words.filter(w=>marks[w.id]).length,done:!!stamps[list[i].id],
   last:Math.max(...words.map(w=>marks[w.id]?.at||0))
 })).sort((a,b)=>Number(a.done)-Number(b.done)||b.known-a.known||b.last-a.last);
 return ranked[0].i;
}
