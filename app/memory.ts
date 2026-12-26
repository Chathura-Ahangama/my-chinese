import type {Entry,Progress} from "./study";

export const skills=["meaning","sound","tone","listening","reading","pattern","speaking"] as const;
export type Skill=typeof skills[number];
export const labels:Record<Skill,string>={meaning:"Word meanings",sound:"Pinyin recall",tone:"Tone choices",listening:"Listening",reading:"Reading",pattern:"Sentence patterns",speaking:"Speaking confidence"};
export const sources=["Lesson","Review","Arcade","Book","Story","Scene","Patterns","Workshop","City","Focus","Listening","Exam"] as const;
export const styles=["Surprise me","Everyday life","Comedy","Mystery","Film","Food","Travel"] as const;
export type Style=typeof styles[number];
export type Attempt={skill:Skill;result:"clear"|"hint"|"miss";id:string;source:typeof sources[number];tone?:number;choice?:number;slot?:number};
export type Event=Attempt&{at:number;level:number};
export type Memory={events:Event[];paused:boolean;style:Style;changed:number;reset:number};
export const freshMemory=():Memory=>({events:[],paused:false,style:"Surprise me",changed:0,reset:0});
const size=600;
const number=(x:unknown,max=Number.MAX_SAFE_INTEGER):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0&&x<=max;
function normalize(events:Event[],reset:number){
 const unique=new Map<string,Event>();
 for(const e of events)if(e.at>reset)unique.set([e.at,e.id,e.level,e.skill,e.source,e.result,e.slot,e.tone,e.choice].join("|"),e);
 return [...unique].sort(([a],[b])=>unique.get(a)!.at-unique.get(b)!.at||a.localeCompare(b)).slice(-size).map(([,v])=>v);
}
export function readMemory(value:unknown,index:Map<string,Entry>):Memory{
 const m=value as Memory;
 if(!m||!Array.isArray(m.events))return freshMemory();
 const reset=number(m.reset)?m.reset:0,events:Event[]=[];
 for(const e of m.events.slice(-size)){
  if(!e||!number(e.at)||!number(e.level,5)||!e.level||!skills.includes(e.skill)||!sources.includes(e.source)||
   !["clear","hint","miss"].includes(e.result)||typeof e.id!=="string"||(e.id?index.get(e.id)?.level!==e.level:!["reading","pattern","listening"].includes(e.skill)))continue;
  const {at,id,level,skill,source,result}=e;
  const row:Event={at,id,level,skill,source,result};
  if(skill==="tone"&&number(e.tone,5)&&e.tone&&number(e.choice,5)&&e.choice&&number(e.slot,24)){
    row.tone=e.tone;row.choice=e.choice;row.slot=e.slot;
  }
  events.push(row);
 }
 return {events:normalize(events,reset),reset,paused:m.paused===true,style:styles.includes(m.style)?m.style:styles[0],changed:number(m.changed)?m.changed:0};
}
export function mergeMemory(a:Memory,b:Memory):Memory{
 const reset=Math.max(a.reset,b.reset);
 const prefs=b.changed>=a.changed?b:a;
 return {...prefs,reset,events:normalize([...a.events,...b.events],reset)};
}
export function remember(p:Progress,attempts:Attempt[],when:number,index:Map<string,Entry>):Progress{
 const m=p.memory;
 if(m.paused||!attempts.length)return p;
 const events=m.events.slice();
 for(const a of attempts){
  const entry=index.get(a.id);
  if(a.id&&(!p.marks[a.id]||!entry))continue;
  const at=Math.max(when,(events.at(-1)?.at||0)+1,m.reset+1);
  events.push({...a,at,level:entry?.level||p.active});
 }
 return {...p,memory:{...m,events:events.slice(-size)}};
}

export function recent(m:Memory,level=5){
 return m.paused?[]:m.events.filter(e=>e.level<=level).slice().reverse();
}
export function toneContrast(m:Memory,level=5){
 const last=recent(m,level).filter(e=>e.skill==="tone"&&e.tone&&e.choice).slice(0,16);
 const contrasts=last.filter(e=>e.tone!==e.choice&&e.result==="miss").map(e=>({
  expected:e.tone!,chosen:e.choice!,count:last.filter(x=>x.tone===e.tone&&x.choice===e.choice).length
 })).sort((a,b)=>b.count-a.count);
 return contrasts[0]?.count>=2?contrasts[0]:undefined;
}
export function stats(m:Memory,level=5){
 const events=recent(m,level);
 return skills.map(skill=>{
   const list=events.filter(e=>e.skill===skill).slice(0,16);
   const clear=list.filter(e=>e.result==="clear").length;
   const helped=list.filter(e=>e.result==="hint").length;
   const latest=list.slice(0,6);
   const support=latest.length>=3&&latest.filter(e=>e.result!=="clear").length>=Math.ceil(latest.length/2);
   const strong=latest.length>=5&&latest.every(e=>e.result==="clear");
   return {skill,clear,helped,total:list.length,support,strong};
 });
}
export function needs(m:Memory,level=5){
 // One success can be immediate recall. Require another at least ten minutes later.
 const groups=new Map<string,Event[]>();
 for(const e of recent(m,level)){
   if(!e.id)continue;
   const key=e.id+":"+e.skill+":"+(e.slot??0);
   const list=groups.get(key)||[];
   list.push(e);groups.set(key,list);
 }
 const gaps=[];
 for(const list of groups.values()){
   const first=list.findIndex(e=>e.result!=="clear");
   if(first<0)continue;
   const last=list[0],error=list[first];
   if(first>=2&&last.at-list[first-1].at>=600000)continue;
   const misses=list.slice(0,5).filter(e=>e.result!=="clear").length;
   gaps.push({id:last.id,skill:last.skill,last,error,misses,recovering:first>0,
    weight:(first>0?0:8)+misses+(error.result==="miss"?1:0)});
 }
 return gaps.sort((a,b)=>b.weight-a.weight||b.last.at-a.last.at);
}
export function focusMap(m:Memory,level=5,filter?:Skill[]){
 const map=new Map<string,ReturnType<typeof needs>[number]>();
 for(const gap of needs(m,level))if(!map.has(gap.id)&&(!filter||filter.includes(gap.skill)))map.set(gap.id,gap);
 return map;
}
export type Guidance={style:Style;support:Skill[];stretch:Skill[]};
export function guidance(m:Memory,level:number):Guidance{
 const data=stats(m,level);
 return {style:m.paused?styles[0]:m.style,support:data.filter(d=>d.support).map(d=>d.skill),stretch:data.filter(d=>d.strong).map(d=>d.skill)};
}
export function validGuidance(x:Guidance|undefined){
 return x===undefined||!!x&&styles.includes(x.style)&&[x.support,x.stretch].every(arr=>Array.isArray(arr)&&arr.length<=skills.length&&arr.every(s=>skills.includes(s)));
}
const directions:Record<Style,string>={
 "Surprise me":"",
 "Everyday life":"Use a small, realistic errand with a neighbour or friend.",
 Comedy:"Use a playful misunderstanding with a clear funny payoff.",
 Mystery:"Make a tiny mystery. A concrete thing is missing, there is a clue, and the last line reveals the answer.",
 Film:"Set the story or exchange around a film, an actor or a cinema visit.",
 Food:"Set the exchange around making food, sharing a meal or ordering from a menu.",
 Travel:"Set the exchange on a trip with a specific place or transport detail."
};
export function preferredTheme(x:Guidance|undefined,fallback:string){
 return x&&validGuidance(x)&&x.style!=="Surprise me"?directions[x.style]:fallback;
}
export function teaching(x?:Guidance){
 if(!x||!validGuidance(x))return "";
 const {style,support,stretch}=x;
 const suggestions=[
  style!==styles[0]?"For new exercises, follow this chosen theme. "+directions[style]:"",
  support.includes("reading")?"Keep lines especially short, repeat key nouns, and ask literal questions.":stretch.includes("reading")?"Use one inference question with clear contextual clues.":"",
  support.includes("pattern")?"Reuse a single familiar sentence frame with one changed word.":stretch.includes("pattern")?"Let the learner vary the studied pattern.":"",
  support.includes("speaking")?"Make each learner reply a single short clause. Ask concrete questions.":stretch.includes("speaking")?"Invite one short reason in the reply.":"",
  support.includes("listening")||support.includes("tone")||support.includes("sound")?"Use short, easy-to-read-aloud phrases. Recycle the focus word in context twice.":"",
  support.includes("meaning")?"Make the meaning of the focus word obvious from context.":""
 ];
 return suggestions.filter(Boolean).join(" ");
}
