import type {Entry,Progress} from "./study";
import {focusMap,labels} from "./memory";
import {practiceSignal} from "./deck";

export type Exchange={title:string;question:string;english:string;reply:string[];meaning:string;tip:string;sentence?:string};
export function fullReply(x:Exchange){
 const plain=x.reply.join("");
 if(typeof x.sentence==="string"&&/^[一-鿿，、。？！]{2,80}$/u.test(x.sentence)&&x.sentence.replace(/[^一-鿿]/gu,"")===plain)return x.sentence;
 return plain.replace(/(.+)(你呢|您呢)$/u,"$1，$2")+(/\?\s*$/.test(x.meaning)||/[吗呢]$/u.test(plain)?"？":"。");
}
export function validExchange(value:unknown,target:string):value is Exchange{
 if(!value||typeof value!=="object")return false;
 const x=value as Exchange;
 const short=(s:unknown,n:number)=>typeof s==="string"&&s.trim().length>0&&s.length<=n;
 return short(x.title,65)&&short(x.question,55)&&/^[一-鿿，、。？！]+$/u.test(x.question)&&
   short(x.english,160)&&short(x.meaning,160)&&short(x.tip,220)&&
   Array.isArray(x.reply)&&x.reply.length>=2&&x.reply.length<=7&&new Set(x.reply).size>1&&
   x.reply.every(t=>short(t,10)&&/^[一-鿿]+$/u.test(t))&&x.reply.join("").includes(target);
}

export function plan(words:Entry[],p:Progress,now:number){
 const gaps=focusMap(p.memory,p.active);
 const score=(w:Entry)=>{
  const id=w.id,m=p.marks[id],last=p.log["recall-"+id]||0;
  const {miss,hit}=practiceSignal(id,p.log,m);
  const missed=miss>hit;
  const assisted=m.helped&&m.at>hit;
  const due=m.due<=now;
  const gap=gaps.get(id);
  const reason=gap&&!gap.recovering?"Another look · "+labels[gap.skill]:missed?"Try a word that slipped away":assisted?"Try it without the hint":due?"A word due for review":!m.spoken?"From recognition to a reply":"A new use for a familiar word";
  const weight=(gap?.weight||0)*2+(missed?12:0)+(assisted?7:0)+(due?4:0)+(!m.spoken?2:0)-(!missed&&!assisted&&last&&now-last<86400000?30:0);
  return {word:w,weight,reason,missed,assisted,last,watch:gap&&!gap.recovering};
 };
 const list=words.filter(w=>w.level<=p.active&&p.marks[w.id]&&/^[一-鿿]{1,10}$/u.test(w.word)).map(score)
  .sort((a,b)=>b.weight-a.weight||a.last-b.last||p.marks[b.word.id].at-p.marks[a.word.id].at);
 if(!list.length)return;
 const top=list[0],word=top.word;
 const familiar=list.slice(1).map(x=>x.word.word).filter(w=>w!==word.word);
 const support=top.missed||top.assisted||top.watch;
 const challenge=support?"guided":(p.marks[word.id].reviews||0)>=2||top.last?"stretch":"steady";
 return {word,reason:top.reason,challenge,familiar:[...new Set(familiar)].slice(0,18)};
}
