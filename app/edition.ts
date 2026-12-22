import {books,index,type Progress} from "./study";
import {grammar} from "./grammar";
import {focusMap,guidance,type Guidance} from "./memory";
import {plan} from "./lesson-plan";
import {practiceSignal} from "./deck";

export type Turn={zh:string;en:string;cue:string;reply:string};
export type Conversation={name:string;turns:Turn[];end:string};
export type Issue={
 title:string;lines:{zh:string;en:string}[];
 checks:{ask:string;right:string;wrong:string;why:string}[];
 scene:Conversation;
 pattern:string;tip:string;
 joke:{setup:string;punch:string;meaning:string};
 riddle:{question:string;clue:string;answer:string;why:string};
 example:{zh:string;en:string};
};
export type Brief={guide?:Guidance;level:number;ids:string[];rule:string;date:string;previous:string;idiom:number};
export const sayings=[
 ["一举两得","Get two things done with a single action.","一两做学习"],
 ["好事成双","Good things come in pairs.","好两朋友"],
 ["七上八下","Feel nervous and unsettled.","七八上下忙"],
 ["不知不觉","Without even noticing.","不知道时间"],
 ["自言自语","Talk to yourself.","说话自己"],
 ["半途而废","Give up halfway.","半路学习"],
 ["三心二意","Have a wandering mind or keep changing your mind.","三二心想"],
 ["一心一意","Devote your whole attention to one thing.","一心很喜欢"],
 ["人山人海","A huge crowd, a sea of people.","人山海多"],
 ["画蛇添足","Spoil something by adding an unnecessary detail.","画蛇脚多"],
 ["心花怒放","Be absolutely delighted.","开心花高兴"],
 ["一见如故","Feel like old friends from the first meeting.","见朋友认识你"],
 ["马上","Right away. A handy everyday expression.","马上现在"],
 ["没问题","No problem. A casual way to agree.","没问题好"],
 ["慢慢来","Take your time. A gentle way to reassure someone.","慢来不忙"],
 ["说来话长","It’s a long story.","说话来长"]
];
export function serial(date:string){
 const [y,m,d]=date.split("-").map(Number);
 return Math.floor(Date.UTC(y,m-1,d)/86400000);
}
export function sayingFor(p:Progress,date:string){
 const chars=new Set(books.flat().filter(w=>w.level<=p.active&&p.marks[w.id]).map(w=>w.word).join(""));
 const ranking=sayings.map((s,i)=>({i,hits:[...s[2]].filter(c=>chars.has(c)).length})).sort((a,b)=>b.hits-a.hits);
 const first=ranking.filter(x=>x.hits>0);
 const list=first.length>=5?first:ranking;
 return list[serial(date)%list.length].i;
}
export function briefFor(p:Progress,date:string,previous=""):Brief|undefined{
 const known=books.flat().filter(w=>w.level<=p.active&&p.marks[w.id]&&/^[一-鿿]{1,10}$/u.test(w.word));
 const ranked=plan(known,p,Date.now());
 if(!ranked)return;
 const day=serial(date),pool=known.filter(w=>w.id!==ranked.word.id);
 const start=day%Math.max(pool.length,1);
 const recent=pool.slice().sort((a,b)=>p.marks[b.id].at-p.marks[a.id].at);
 const weak=recent.filter(w=>practiceSignal(w.id,p.log,p.marks[w.id]).needsHelp);
 const ids=Array.from(new Set([ranked.word,...weak.slice(0,7),...recent.slice(0,10),...pool.slice(start),...pool.slice(0,start)].map(w=>w.id))).slice(0,32);
 const rules=grammar.flat().filter(r=>p.marks[r.id]&&r.level<=p.active).sort((a,b)=>p.marks[a.id].due-p.marks[b.id].due);
 const gaps=focusMap(p.memory,p.active);
 const rule=rules.find(r=>gaps.has(r.id))||rules[day%Math.max(1,rules.length)];
 return {ids,guide:guidance(p.memory,p.active),rule:rule?.id||"",level:p.active,date,previous,idiom:sayingFor(p,date)};
}
export function validIssue(data:unknown,brief:Brief):data is Issue{
 const d=data as Issue;
 const text=(x:unknown,max=240)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
 const zh=(x:string)=>text(x,110)&&/[一-鿿]/u.test(x)&&!/[<>]/.test(x);
 if(!d||!text(d.title,80)||!Array.isArray(d.lines)||d.lines.length<3||d.lines.length>6||
   !d.lines.every(l=>l&&zh(l.zh)&&text(l.en))||!Array.isArray(d.checks)||d.checks.length!==2||
   !d.checks.every(c=>c&&text(c.ask)&&text(c.right)&&text(c.wrong)&&c.right.trim()!==c.wrong.trim()&&text(c.why)))return false;
 const s=d.scene;
 if(!s||!text(s.name,80)||!Array.isArray(s.turns)||s.turns.length!==2||!zh(s.end)||
   !s.turns.every(t=>t&&zh(t.zh)&&text(t.en)&&text(t.cue)&&zh(t.reply)))return false;
 const target=index.get(brief.ids[0])?.word;
 const story=d.lines.map(l=>l.zh).join(" "),dialogue=s.turns.map(t=>t.reply).join(" ");
 if(!target||!story.includes(target)||!dialogue.includes(target)||/很不忙/.test(story+dialogue))return false;
 return zh(d.pattern)&&story.includes(d.pattern)&&text(d.tip)&&zh(d.joke?.setup)&&zh(d.joke?.punch)&&text(d.joke?.meaning)&&
   zh(d.riddle?.question)&&zh(d.riddle?.answer)&&text(d.riddle?.clue)&&text(d.riddle?.why)&&zh(d.example?.zh)&&
   d.example.zh.includes(sayings[brief.idiom][0])&&text(d.example.en);
}
