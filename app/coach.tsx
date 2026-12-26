import {useUI} from "./interface";
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {guidance,focusMap} from "./memory";
import {learn,books,index,type Entry,type Progress} from "./study";
import {grammar} from "./grammar";
import {dayKey} from "./course";
import {gloss,shuffled} from "./deck";
import {tutor} from "./coaching";
import {fullReply,plan,validExchange,type Exchange} from "./lesson-plan";
import {Chant,Hear} from "./voice";
import "./coach.css";

type Challenge={word:Entry;reason:string;challenge:string;exchange:Exchange};
type Props={p:Progress;now:number;update:Dispatch<SetStateAction<Progress>>;line:(word:Entry)=>void};
const words=books.flat();
export function Coach({p,now,update,line}:Props){
 const ui=useUI();
 const current=plan(words,p,now);
 const key="kaikou.coach.v1."+p.active;
 const day=dayKey(now);
 const request=useRef<AbortController|null>(null);
 const [lesson,set]=useState<Challenge>(),[busy,wait]=useState(false),[error,report]=useState("");
 const [finished,finish]=useState(false);
 const [enabled,enable]=useState(false);
 useEffect(()=>{
   const timer=setTimeout(()=>{
     try{
      const saved=JSON.parse(localStorage.getItem(key)||"null");
      const word=index.get(saved?.id);
      if(saved?.day===day&&word&&p.marks[word.id]&&validExchange(saved.exchange,word.word)){
       set({word,exchange:saved.exchange,challenge:saved.challenge,reason:saved.reason});finish(!!saved.done);
      }
      enable(localStorage.getItem("kaikou.daily.coach")==="yes");
     }catch{/* Local caching is optional. */}
   },0);
   return ()=>{clearTimeout(timer);request.current?.abort()};
   // Restored once per level and day. Keep the current exercise stable during progress saves.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[key,day]);
 function cache(data:Challenge,done=false){
   try{localStorage.setItem(key,JSON.stringify({day,id:data.word.id,exchange:data.exchange,reason:data.reason,challenge:data.challenge,done}))}catch{}
 }
 async function create(){
   if(request.current||!current)return;
   const controller=new AbortController();request.current=controller;
   wait(true);report("");
   const {word,challenge,reason,familiar}=current;
   const gaps=focusMap(p.memory,p.active);
   const rule=grammar.flat().filter(r=>r.level<=p.active&&p.marks[r.id]).sort((a,b)=>(gaps.get(b.id)?.weight||0)-(gaps.get(a.id)?.weight||0)||p.marks[a.id].due-p.marks[b.id].due)[0];
   try{
     const {exchange}=await tutor({kind:"lesson",guide:guidance(p.memory,p.active),level:p.active,target:word.word,gloss:gloss(word).slice(0,80),
       words:familiar,challenge,grammar:rule?.meaning.slice(0,110)||"",avoid:lesson?.exchange.title||""},controller.signal);
     if(!validExchange(exchange,word.word))throw Error();
     const data={word,challenge,reason,exchange};
     cache(data);set(data);finish(false);
   }catch(e){
     if(!controller.signal.aborted)report(e instanceof Error&&e.message.includes("quota")?e.message:"Xiaolin couldn’t prepare a new exchange. Try a book example instead.");
   }finally{request.current=null;if(!controller.signal.aborted)wait(false)}
 }
 const available=!!current;
 useEffect(()=>{
   if(!enabled||lesson||!available||error)return;
   const timer=setTimeout(()=>void create(),80);
   return ()=>clearTimeout(timer);
   // Trigger once on opt-in or the first available word. Never regenerate on a progress write.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[enabled,lesson,available,error]);
 if(!current)return null;
 function record(helped:boolean){
   if(!lesson)return;
   const id=lesson.word.id,time=Date.now();
   update(old=>learn({...old,log:{...old.log,[(helped?"retry-":"recall-")+id]:time}},time,{id,skill:"pattern",source:"Workshop",result:helped?"hint":"clear"}));
   cache(lesson,true);finish(true);
 }
 return <section className="dailyCoach" aria-label={ui("Xiaolin’s workshop")}>
 <div className="coachHeader"><span className="eyebrow">{ui("小林 · Xiaolin’s workshop")}</span><small>HSK {p.active} · Gemini</small></div>
 {busy?<p role="status">{ui("Writing a short exchange with")} {current.word.word}…</p>:
 lesson&&!finished?<Puzzle data={lesson} record={record}/>:<>
 {lesson&&finished&&<div className="coachDone"><small>✓ {lesson.exchange.title}</small>
 <Chant small show text={fullReply(lesson.exchange)}/><p>{lesson.exchange.meaning}</p>
 <div className="inline"><Hear text={fullReply(lesson.exchange)}/><button className="quiet" onClick={()=>line(lesson.word)}>{ui("Explore the book pattern →")}</button></div></div>}
 <div className="coachHeader"><div><h2>{ui(current.reason)}</h2>
 <p>{current.word.word} · {current.word.py}{ui.level<4&&" · "+gloss(current.word)}</p></div>
 <button className="primary" onClick={()=>void create()}>{lesson?ui("New exchange"):ui("Try a short exchange")} →</button></div>
 </>}
 {!lesson&&!enabled&&<small>{ui("Uses your studied words and grammar with Gemini. Free-tier requests may be reviewed.")}</small>}
 {error&&<p role="status">{ui(error)} <button className="secondary" onClick={()=>line(current.word)}>{ui("Book example")}</button></p>}
 <details><summary>{ui("Daily coaching")} {enabled?ui("on"):ui("off")}</summary>
 <small>{ui("Gemini receives selected study words, a grammar cue and difficulty. Google may review free-tier requests. Auto-create runs once per level per day when you visit Today.")}</small>
 <label><input type="checkbox" checked={enabled} onChange={e=>{
   const on=e.target.checked;enable(on);
   try{localStorage.setItem("kaikou.daily.coach",on?"yes":"no")}catch{}
 }}/> {ui("Auto-create my daily exchange")}</label></details>
 </section>;
}

function Puzzle({data,record}:{data:Challenge;record:(helped:boolean)=>void}){
 const ui=useUI();
 const {exchange:x,word,challenge}=data;
 const [pieces]=useState(()=>{
   const list=shuffled(x.reply);
   if(list.join("")===x.reply.join("")){const i=list.findIndex(w=>w!==list[0]);[list[i],list[0]]=[list[0],list[i]]}
   return list;
 });
 const [order,pick]=useState<number[]>([]),[hint,help]=useState(false),[tip,show]=useState("");
 const [revealed,reveal]=useState(false),[miss,mark]=useState(false);
 const ready=order.length===pieces.length;
 const sentence=order.map(i=>pieces[i]).join(""),answer=x.reply.join("");
 function check(){
   if(sentence!==answer){
    mark(true);const i=order.findIndex((v,j)=>pieces[v]!==x.reply[j]);
    show("For Xiaolin’s version, try "+x.reply[i]+" next.");pick(order.slice(0,i));
   }else reveal(true);
 }
 return <div className="coachPuzzle">
 <h2>{x.title}</h2><small>{ui(data.reason)} · {word.word} · {challenge==="guided"?ui("With clues"):challenge==="stretch"?ui("Extra challenge"):ui("Build a reply")}</small>
 <div className="coachBubble"><Chant small show={hint||challenge==="guided"} text={x.question}/><Hear text={x.question}/>
 {(hint||challenge==="guided")&&<p>{x.english}</p>}</div>
 {!revealed?<><p>{ui("Say it first, then build your reply.")}</p><b>{x.meaning}</b>
 <div className="coachOrder" aria-live="polite">{sentence||"…"}</div>
 <div className="inline">{pieces.map((s,i)=><button className="secondary" key={i} lang="zh-Hans" disabled={order.includes(i)} onClick={()=>{show("");pick([...order,i])}}>{s}</button>)}</div>
 {tip&&<p role="status">{ui(tip)}</p>}
 <div className="inline"><button className="quiet" disabled={!order.length} onClick={()=>{pick(order.slice(0,-1));show("")}}>{ui("Undo")}</button>
 {!hint&&<button className="quiet" onClick={()=>help(true)}>{ui("Hint")}</button>}
 {hint&&<button className="quiet" onClick={()=>{mark(true);reveal(true)}}>{ui("Show reply")}</button>}
 <button className="primary" disabled={!ready} onClick={check}>{ui("Check reply")}</button></div>
 {hint&&<p>{x.tip} {ui("Start with")} {x.reply[0]}.</p>}</>:
 <div className="coachDone"><small>{miss||hint?ui("One way to say it"):ui("✓ You built the reply")}</small>
 <Chant small show text={fullReply(x)}/><Hear text={fullReply(x)} auto/>
 <p>{x.meaning}</p><p>{x.tip}</p>
 <div className="inline"><button className="primary" onClick={()=>record(miss||hint)}>{ui("Finish exchange")}</button>
 <button className="quiet" onClick={()=>record(true)}>{ui("More help next time")}</button></div></div>}
 </div>;
}
