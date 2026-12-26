import {useUI} from "./interface";
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {learn,books,index,rate,type Progress} from "./study";
import {guidance} from "./memory";
import {dayKey} from "./course";
import {tutor} from "./coaching";
import {Chant,Hear} from "./voice";
import {Shelf} from "./glyphs";
import {briefFor,validIssue,sayings,sayingFor,serial,type Issue,type Brief} from "./edition";
import {ConversationRoom} from "./studio";
import {Fun} from "./fun";
import "./issue.css";

type Saved={brief:Brief;issue:Issue};
type Props={p:Progress;update:Dispatch<SetStateAction<Progress>>;date:string;view:string;fun:()=>void};
const pending=new Map<string,Promise<Saved>>();
const setting="kaikou.daily.issue.auto";
const backoff=new Map<string,number>();
const storageKey=(level:number)=>"kaikou.issue.v1."+level;
function loadIssue(brief:Brief){
 const key=storageKey(brief.level),id=key+"."+brief.date;
 const existing=pending.get(id);
 if(existing)return existing;
 const job=tutor({kind:"edition",...brief},AbortSignal.timeout(50000)).then(({edition})=>{
   if(!validIssue(edition,brief))throw Error();
   backoff.delete(key);
   const value={brief:{...brief,guide:undefined},issue:edition};
   try{localStorage.setItem(key,JSON.stringify(value))}catch{}
   return value;
 }).finally(()=>pending.delete(id));
 pending.set(id,job);
 return job;
}

export function DailyIssue({p,update,date,view,fun}:Props){
 const ui=useUI();
 const [saved,save]=useState<Saved>(),[auto,toggle]=useState(false),[busy,wait]=useState(false),[error,report]=useState("");
 const [screen,open]=useState<"read"|"scene"|null>(null),modal=useRef<HTMLDialogElement>(null);
 const level=p.active,brief=briefFor(p,date);
 const support=guidance(p.memory,level).support;
 const content=saved?.issue,plan=saved?.brief||brief;
 const topic=plan?.idiom??sayingFor(p,date);
 const available=!!brief;
 useEffect(()=>{
  let active=true;
  async function restore(){
   let cached:Saved|undefined,enabled=false;
   try{
    enabled=localStorage.getItem(setting)==="yes";
    cached=JSON.parse(localStorage.getItem(storageKey(level))||"null");
    if(cached&&(!cached.brief||cached.brief.level!==level||!sayings[cached.brief.idiom]||
      !Array.isArray(cached.brief.ids)||!cached.brief.ids.every(id=>p.marks[id])||!validIssue(cached.issue,cached.brief)))cached=undefined;
   }catch{cached=undefined}
   if(!active)return;
   toggle(enabled);
   if(!brief)return;
   if(cached?.brief.date===date){save(cached);return}
   if(!enabled&&!pending.has(storageKey(level)+"."+date))return;
   if((backoff.get(storageKey(level))||0)>Date.now()){
     report("Automatic generation paused after an error. You can retry manually.");return;
   }
   wait(true);
   try{
    const fresh=await loadIssue({...brief,previous:cached?.issue.title||""});
    if(active)save(fresh);
   }catch(e){backoff.set(storageKey(level),Date.now()+300000);if(active)report(problem(e))}
   finally{if(active)wait(false)}
  }
  const timer=setTimeout(restore,0);
  return ()=>{active=false;clearTimeout(timer)};
  // Freeze the day's plan as soon as there is study history. Changes during an exercise apply tomorrow.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[date,level,available]);
 function problem(e:unknown){
   return e instanceof Error&&e.message.includes("quota")?e.message:"Today’s issue couldn’t load. Your books and Fun cards still work.";
 }
 async function generate(){
   if(!brief||busy)return;
   wait(true);report("");
   try{save(await loadIssue(brief))}
   catch(e){backoff.set(storageKey(level),Date.now()+300000);report(problem(e))}
   finally{wait(false)}
 }
 function enable(yes:boolean){
   toggle(yes);
   try{localStorage.setItem(setting,yes?"yes":"no")}catch{}
   if(yes&&!content&&!busy)void generate();
 }
 function show(next:"read"|"scene"){
   open(next);modal.current?.showModal();if(modal.current)modal.current.scrollTop=0;
 }
 const target=plan&&index.get(plan.ids[0]),rule=plan&&index.get(plan.rule);
 const readKey="post-"+level+"-"+date,sceneKey="role-"+level+"-"+date;
 const link=target&&content?.scene.turns.find(t=>t.reply.includes(target.word));
 const known=new Set(books.flat().filter(w=>p.marks[w.id]).map(w=>w.word));
 const home=view==="Today",play=view==="Fun";
 return <Shelf.Provider value={{known,saved:p.savedWords,toggle:key=>update(old=>({...old,savedWords:old.savedWords.includes(key)?old.savedWords.filter(x=>x!==key):[key,...old.savedWords]}))}}>
 <section className={"issue "+(home?"homeIssue":"")} aria-label={ui("Daily issue")}>
 {play&&<div className="funTitle"><span className="eyebrow">{ui("开口 · After class")}</span><h1>{ui("Just for fun")}</h1><p>{ui("Tap the Chinese to hear it. Take one phrase into your day.")}</p></div>}
 <div className="issueStrip">
 {home&&<button className="dailySeal" onClick={fun}><span lang="zh-Hans">趣</span><span><small>{ui("Today’s expression")}</small><b lang="zh-Hans">{sayings[topic][0]} ↗</b></span></button>}
 <div className="issueIntro"><small>HSK {level} · {target?ui("Built around ")+target.word:ui("Daily edition")}{rule?" · "+rule.word:""}</small>
 <b>{content?(view==="Scenes"?content.scene.name:content.title):busy?ui("Xiaolin is writing…"):available?ui("A story and a scene from your words"):ui("Study a word to unlock a daily story")}</b>
 {!content&&available&&<small>{ui("Gemini uses selected words and grammar. Free-tier requests may be reviewed.")}</small>}
 {error&&<small role="alert">{ui(error)}</small>}</div>
 <div className="issueActions">
 {content?<>{view!=="Scenes"&&<button className="primary" onClick={()=>show("read")}>{p.log[readKey]?"✓ ":""}{ui("Read story")}</button>}
 {view!=="Reading"&&<button className="secondary" onClick={()=>show("scene")}>{p.log[sceneKey]?"✓ ":""}{ui("Play scene")}</button>}</>:available&&
 <button disabled={busy} className="primary" onClick={()=>void generate()}>{busy?ui("Preparing…"):error?ui("Try again"):ui("Create today’s issue")}</button>}
 {available&&<label><input type="checkbox" checked={auto} onChange={e=>enable(e.target.checked)}/> {ui("Auto-create daily")}</label>}
 </div></div>
 {play&&<Fun key={content?.title||"base"} day={serial(date)} topic={topic} issue={content}/>}
 <dialog className="issueModal" ref={modal} onClose={()=>open(null)} aria-label={ui("Daily exercise")}>
 {content&&screen&&<><header><div><small>HSK {level} · {screen==="read"?ui("Daily reading"):ui("Daily scene")} · Gemini</small><h2>{screen==="read"?content.title:content.scene.name}</h2></div>
 <button aria-label={ui("Close exercise")} onClick={()=>modal.current?.close()}>✕</button></header>
 {screen==="read"?<DailyReader issue={content} support={support.includes("reading")} next={()=>show("scene")} complete={results=>{
  const now=Date.now();update(old=>learn({...old,log:{...old.log,[readKey]:now,["read-"+dayKey(now)]:now}},now,...results.map(correct=>({skill:"reading" as const,id:"",source:"Story" as const,result:correct?"clear" as const:"miss" as const}))));
 }}/>:<ConversationRoom scaffold={support.includes("speaking")} scene={content.scene} finish={(clean,spoken)=>{
  if(!spoken||!target||!link)return;
  const when=Date.now();update(old=>learn({...old,marks:{...old.marks,[target.id]:rate(old.marks[target.id],clean,when,link.reply,0)},log:{...old.log,[sceneKey]:when}},when,{id:target.id,skill:"speaking",source:"Scene",result:clean?"clear":"hint"}));
 }}><button className="secondary" onClick={()=>modal.current?.close()}>{ui("Done")}</button></ConversationRoom>}</>}
 </dialog>
 </section></Shelf.Provider>;
}

function DailyReader({issue,next,complete,support}:{issue:Issue;next:()=>void;complete:(results:boolean[])=>void;support:boolean}){
 const ui=useUI();
 const [py,show]=useState(support),[en,translate]=useState(false),[answers,answer]=useState<number[]>([]);
 const [options]=useState(()=>issue.checks.map(c=>Math.random()<.5?[c.right,c.wrong]:[c.wrong,c.right]));
 const [pos,step]=useState(0);
 const check=issue.checks[pos],picked=answers[pos];
 return <div className="dailyStory freshStory">
 <div className="inline tools"><Hear text={issue.lines.map(l=>l.zh).join("\n")} label={ui("Read aloud")}/>
 <button aria-pressed={py} onClick={()=>show(!py)}>{ui("Pinyin")}</button><button aria-pressed={en} onClick={()=>translate(!en)}>{ui("English")}</button></div>
 <small>{ui("Tap any character to listen, look it up or save it.")}</small>
 {issue.lines.map((l,i)=><div className="mailLine" key={i}><Hear text={l.zh}/><div><Chant small show={py} text={l.zh}/>{en&&<p>{l.en}</p>}</div></div>)}
 <details className="lastTurn"><summary>{ui("Notice the pattern")}</summary><Chant small text={issue.pattern} show/><p>{issue.tip}</p></details>
 <section className="issueQuiz" aria-live="polite">
 {check?<><small>{ui("Check")} {pos+1} {ui("of 2")}</small><h3>{check.ask}</h3>
 {options[pos].map((o,i)=><button className={picked!==undefined&&o===check.right?"correct":"secondary"} disabled={picked!==undefined} key={i} onClick={()=>answer([...answers,i])}>{o}</button>)}
 {picked!==undefined&&<><p><b>{options[pos][picked]===check.right?ui("Exactly. "):ui("Look again. ")+check.right+" · "}</b>{check.why}</p>
 <button className="primary" onClick={()=>{step(pos+1);if(pos===1)complete(answers.map((a,i)=>options[i][a]===issue.checks[i].right))}}>{pos?ui("Finish reading"):ui("Next question")} →</button></>}</>:
 <><h3>{ui("Reading complete ·")} {answers.filter((a,i)=>options[i][a]===issue.checks[i].right).length} {ui("/ 2 correct")}</h3>
 <p>{ui("Take the story into a conversation.")}</p><button className="primary" onClick={next}>{ui("Play the scene →")}</button></>}
 </section></div>
}
