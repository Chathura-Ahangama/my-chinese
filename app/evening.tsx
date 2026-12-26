import {useUI} from "./interface";
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {pinyin} from "pinyin-pro";
import {dayKey} from "./course";
import {type Progress,type Entry} from "./study";
import {checkpoint,pending,resumeExam,type Checkpoint,type Marking} from "./exam-resume";
import {compact,mixTiles,split} from "./garden";
import {gloss,soundText} from "./deck";
import {Hear,Recorder} from "./voice";
import {Ink} from "./river";
import {tutor} from "./coaching";
import {coverage,dictation,divergence,finishExam,matches,paper,prompt,validPassage,type Paper,type Passage} from "./exam";

type Submit=(mark:Marking)=>void;
type Task={kind:"write";passage:Passage;entry?:Entry}|{kind:"listen";entry:Entry}|{kind:"say";line:string};
type Props={p:Progress;update:Dispatch<SetStateAction<Progress>>;now:number;begin:()=>void};
const count=(n:number,label:string)=>n+" "+label+(n===1?"":"s");
function tasksFor(sheet:Paper):Task[]{
 const pattern=sheet.batch.find(w=>w.frame);
 const items:Task[]=[{kind:"write",passage:sheet.story}];
 for(const entry of sheet.batch)if(!entry.frame)items.push({kind:"listen",entry});
 if(pattern)items.push({kind:"write",passage:prompt(pattern,sheet.seed),entry:pattern});
 const lines=sheet.story.zh.match(/[^。！？“”]+[。！？]?/g)?.filter(s=>/[一-鿿]/.test(s))||[];
 const line=lines.find(s=>s.length<=30&&sheet.batch.some(w=>!w.frame&&s.includes(soundText(w))))||lines.find(s=>s.length<=30)||lines[0];
 items.push({kind:"say",line});
 return items;
}

function Write({passage,entry,submit}:{passage:Passage;entry?:Entry;submit:Submit}){
 const ui=useUI();
 const [draft,write]=useState(""),[busy,wait]=useState(false),[error,warn]=useState("");
 const [tiles,deal]=useState<string[]>([]),[used,pick]=useState<number[]>([]);
 const typed=useRef<HTMLTextAreaElement>(null);
 function insert(i:number){
   const field=typed.current;
   if(!field)return;
   const a=field.selectionStart,b=field.selectionEnd,word=tiles[i];
   const next=draft.slice(0,a)+word+draft.slice(b);
   if(next.length>350)return;
   write(next);pick(prev=>[...prev,i]);
   requestAnimationFrame(()=>field.setSelectionRange(a+word.length,a+word.length));
 }
 const [review,show]=useState<{verdict:"correct"|"repair"|"unsure";tip:string}>();
 const request=useRef<AbortController|null>(null);
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 useEffect(()=>{if(review)panel.current?.scrollIntoView({block:"nearest"})},[review]);
 const hit=matches(draft,passage.zh),diff=divergence(draft,passage.zh);
 const correct=review?.verdict==="correct",unsure=review?.verdict==="unsure";
 const empty=!compact(draft.trim());
 function compare(){
   show({verdict:hit?"correct":empty?"repair":"unsure",tip:passage.tip});
 }
 async function ask(){
   const controller=new AbortController();request.current=controller;
   warn("");wait(true);
   try{
     const data=await tutor({kind:"translation",language:ui.mode,passage,line:draft,pattern:entry?.id},controller.signal);
     if(!controller.signal.aborted)show(data.review);
   }catch{if(!controller.signal.aborted)warn("Gemini couldn’t check this. Compare with the model here or try again.")}
   finally{if(!controller.signal.aborted)wait(false)}
 }
 function finish(result:Marking["result"]){
   if(result==="clear"&&tiles.length)result="hint";
   submit({label:entry?entry.word:"Paragraph",result,note:passage.zh+" · "+ui(review?.tip||passage.tip),
     attempts:entry&&(result==="clear"||result==="hint"||result==="miss")?[{id:entry.id,source:"Exam",skill:"pattern",result}]:[]});
 }
 return <>
   <h2>{ui(passage.title)}</h2>
   <p>{entry?<>{ui("Use the pattern")} <b lang="zh-Hans">{entry.word}</b> {ui("to translate this sentence.")}</>:ui("Translate the whole message into Mandarin. Keep the meaning in your own words.")}</p>
   <blockquote lang="en">{passage.en}</blockquote>
   <textarea ref={typed} aria-label={ui("Your Mandarin translation")} lang="zh-Hans" rows={entry?2:4} placeholder="用中文写一写…" value={draft} maxLength={350}
     readOnly={busy||!!review} onChange={e=>{write(e.target.value);warn("")}}/>
   {!review&&!busy&&(tiles.length?<div className="examBank">
     <div className="row"><small>{ui("Tap to insert · assisted practice")}</small><button className="quiet" onClick={()=>{pick([]);write("")}}>{ui("Clear")}</button></div>
     {tiles.map((t,i)=><button key={i} lang="zh-Hans" disabled={used.includes(i)} onClick={()=>insert(i)}>{t}</button>)}
   </div>:<button className="quiet" onClick={()=>deal(mixTiles(split(compact(passage.zh))))}>{ui("Use word tiles · assisted")}</button>)}
   {!review?<><div className="examActions">
     <button disabled={busy} className={empty?"secondary":"primary"} onClick={compare}>{empty?ui("Show me how"):ui("Check translation")}</button>
     {!empty&&!hit&&<button className="secondary" disabled={busy||!/[一-鿿]/.test(draft)} onClick={ask}>{busy?ui("Checking…"):ui("Ask Gemini")}</button>}
   </div><small>{ui("Local check compares with one model. Ask Gemini sends the prompt, model and your translation for feedback on other wording.")}</small></>:
    <div ref={panel}>
     <div role="status" className="examNote" data-mark={correct?"right":unsure?"notice":"wrong"}>
       <strong>{correct?hit?ui("✓ Matches the model"):ui("✓ Gemini accepted your wording"):unsure?ui("Compare your wording"):empty?ui("Study this version"):ui("✕ Review the translation")}</strong>
       {!hit&&!empty&&<small>{ui("First difference")} {diff.next?ui("at character ")+(diff.before.length+1):ui("after the model ends")}{ui(". Different wording can work.")}</small>}
       <div lang="zh-Hans">{hit||empty?passage.zh:<>{diff.before}<mark>{diff.next}</mark>{diff.rest}</>}</div>
       <small>{pinyin(passage.zh)}</small>
       <p>{ui(review.tip)}</p>
       <Hear text={passage.zh} label={ui("Hear model")}/>
     </div>
     <div className="examActions">
       {unsure?<><button className="primary" onClick={()=>finish("miss")}>{ui("Practice this again")}</button>
        <button className="secondary" onClick={()=>finish("self")}>{ui("Same meaning · self-check")}</button>
        {/[一-鿿]/.test(draft)&&<button className="quiet" disabled={busy} onClick={ask}>{busy?ui("Checking…"):ui("Ask Gemini")}</button>}</>:
        <button className="primary" onClick={()=>finish(correct?"clear":"miss")}>{correct?ui("Continue →"):ui("Save for retry →")}</button>}
     </div>
     {unsure&&<small>{ui("Ask Gemini sends the prompt, model and your translation. Self-checks stay separate from your score.")}</small>}
    </div>}
   {error&&<p role="alert">{ui(error)}</p>}
 </>
}

function Listen({w,seed,submit}:{w:Entry;seed:number;submit:Submit}){
 const ui=useUI();
 const [han,setHan]=useState(""),[py,setPy]=useState(""),[shown,reveal]=useState(false);
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(shown)panel.current?.scrollIntoView({block:"nearest"})},[shown]);
 const {written,sound,pitch,digits,note}=dictation(w,han,py);
 const line=prompt(w,seed),ok=written&&sound;
 function next(){
   submit({label:w.word,result:ok?"clear":"miss",note:w.py+" · "+gloss(w)+(sound?"":" · "+ui(note)),
     attempts:[{source:"Exam",id:w.id,skill:"meaning",result:written?"clear":"miss"},
       {source:"Exam",id:w.id,skill:pitch?"tone":"sound",result:sound?"clear":"miss",...pitch}]});
 }
 return <>
   <h2>{ui("Catch it by ear")}</h2>
   <p>{ui("Listen, then write the word and its pronunciation. Use tone marks or numbers, like nǐ hǎo or ni3 hao3.")}</p>
   <div className="examSound"><Hear text={soundText(w)} py={w.py}/><Hear text={soundText(w)} slow py={w.py}/><span>{gloss(w)}</span></div>
   <div className="examFields"><label>{ui("Chinese characters")}<input value={han} maxLength={50} readOnly={shown} onChange={e=>setHan(e.target.value)} lang="zh-Hans" autoComplete="off"/></label>
   <label>{ui("Pinyin with tones")}<input value={py} maxLength={100} readOnly={shown} onChange={e=>setPy(e.target.value)} spellCheck={false} autoComplete="off" autoCapitalize="none"/></label></div>
   {!shown?<button className="primary" onClick={()=>reveal(true)}>{han.trim()||py.trim()?ui("Check both"):ui("Show me how")}</button>:
    <div ref={panel}>
     <div role="status" className="examNote" data-mark={ok?"right":"wrong"}>
      <strong>{written?ui("✓ Characters"):ui("✕ Characters")} · {sound?ui("✓ Pinyin"):ui("✕ Pinyin")}</strong>
      <div><span lang="zh-Hans">{w.word}</span> · {w.py}</div>
      {!sound&&<p>{digits} · {ui(note)}</p>}
      <p>{line.zh}<br/>{line.en}</p><Hear text={line.zh} label={ui("Hear it in context")}/>
     </div>
     <button className="primary" onClick={next}>{ok?ui("Continue →"):ui("Save for retry →")}</button>
    </div>}
 </>
}

function Say({line,submit}:{line:string;submit:Submit}){
 const ui=useUI();
 function finish(result:Marking["result"]){submit({label:"Pronunciation",result,note:line,attempts:[]})}
 return <>
   <h2>{ui("Send a voice note")}</h2>
   <p>{ui("Imagine replying to a friend. Read this line aloud, then compare the tones and rhythm with the model.")}</p>
   <blockquote><span lang="zh-Hans">{line}</span><small>{pinyin(line)}</small></blockquote>
   <div className="inline"><Hear text={line}/><Hear text={line} slow/></div>
   <Recorder target={line}/>
   <small>{ui("Self-assessment · optional recording. Speaking is separate from your written score.")}</small>
   <div className="examActions">
    <button className="primary" onClick={()=>finish("self")}>{ui("I said it clearly")}</button>
    <button className="secondary" onClick={()=>finish("miss")}>{ui("Try again later")}</button>
    <button className="quiet" onClick={()=>finish("skip")}>{ui("Skip speaking")}</button>
   </div>
 </>
}

function Steps({marks,total}:{marks:Marking[];total:number}){
 return <div className="examSteps">{Array.from({length:total},(_,i)=><i key={i} data-state={marks[i]?.result||(i===marks.length?"here":"waiting")}/>)}</div>
}

function Round({sheet,initial,save,complete,again,close,remaining}:{sheet:Paper;initial:Marking[];save:(paper:Checkpoint)=>void;complete:(marks:Marking[])=>void;again:()=>void;close:()=>void;remaining:number}){
 const ui=useUI();
 const [tasks,assign]=useState(()=>tasksFor(sheet));
 const [marks,setMarks]=useState(initial);
 const [retry,repeat]=useState(false);
 const task=tasks[marks.length];
 const top=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
    const modal=top.current?.closest("dialog");
    modal?.scrollTo(0,0);
    top.current?.focus({preventScroll:true});
 },[marks.length]);
 function submit(mark:Marking){
   const next=[...marks,mark];
   setMarks(next);
   if(retry)return;
   if(next.length===tasks.length)complete(next);
   else save({sheet,marks:next});
 }
 const missed=tasks.filter((_,i)=>marks[i]?.result==="miss");
 const score=marks.filter(m=>m.result==="clear").length;
 const total=marks.filter((m,i)=>tasks[i].kind!=="say"&&(m.result==="clear"||m.result==="miss")).length;
 return <>
   <div className="examHead"><h3 tabIndex={-1} ref={top}>{retry?ui("Retry"):ui("Day-end exam")} · {task?(marks.length+1)+" / "+tasks.length:ui("Report")}</h3>
    <button onClick={close} aria-label={ui("Close exam")}>✕</button></div>
   <Steps marks={marks} total={tasks.length}/>
   {task?<section key={marks.length}>
    {task.kind==="write"?<Write passage={task.passage} entry={task.entry} submit={submit}/>:task.kind==="listen"?<Listen w={task.entry} seed={sheet.seed} submit={submit}/>:<Say line={task.line} submit={submit}/>}
   </section>:<>
    <h2>{retry?ui("Retry complete"):ui("Paper complete")}</h2>
    <p>{total?score+" / "+total+ui(" checked answers correct. "):""}{remaining?ui.pair(count(remaining,"item"),String(remaining))+ui(" left in this collection."):ui("You’ve practiced every studied word and pattern in this collection.")}</p>
    <div className="examReport">{marks.map((m,i)=><details key={i}><summary><strong>{ui(m.label)}</strong><b data-state={m.result}>{ui({clear:"✓ Correct",miss:"↻ Practice",self:"Self-checked",skip:"Skipped",hint:"✓ With tiles"}[m.result])}</b></summary><p>{m.note}</p></details>)}</div>
    <div className="examActions">
     {!!missed.length&&<button className="primary" onClick={()=>{repeat(true);assign(missed);setMarks([])}}>{ui("Retry")} {missed.length} →</button>}
     <button className={missed.length?"secondary":"primary"} onClick={again}>{remaining?ui("Next paper →"):ui("Start another collection")}</button>
     <button className="quiet" onClick={close}>{ui("Done")}</button>
    </div>
    <small>{retry?ui("Retries keep your first results intact."):ui("The score counts first attempts. Tile matches, self-checks and speaking stay separate.")}</small>
   </>}
 </>
}

export function Evening({p,update,now,begin}:Props){
 const ui=useUI();
 const modal=useRef<HTMLDialogElement>(null);
 const request=useRef<AbortController|null>(null);
 const [sheet,set]=useState<Paper>();
 const [saved,remember]=useState(()=>resumeExam(p,ui));
 const paused=saved&&pending(saved.sheet,p)?saved:undefined;
 const [started,start]=useState(false),[busy,wait]=useState(false),[error,warn]=useState("");
 useEffect(()=>()=>request.current?.abort(),[]);
 const {studied,left}=coverage(p);
 const done=studied.length-left.length,finished=p.log["exam-day-"+dayKey(now)];
 function save(value?:Checkpoint){
   remember(value);checkpoint(value);
 }
 function open(){
   const next=paused?.sheet??paper(p,Date.now());
   if(!next){begin();return}
   set(next);start(false);warn("");wait(false);
   if(!modal.current?.open)modal.current?.showModal();
   modal.current?.scrollTo(0,0);
 }
 function startPaper(next:Paper){
   set(next);save({sheet:next,marks:[]});start(true);
 }
 function close(){modal.current?.close()}
 async function generate(sheet:Paper){
   const controller=new AbortController();request.current=controller;
   wait(true);warn("");
   try{
     const {story}=await tutor({kind:"exam",language:ui.mode,ids:sheet.batch.map(w=>w.id)},controller.signal);
     if(controller.signal.aborted)return;
     if(!validPassage(story))throw Error();
     startPaper({...sheet,story});
   }catch{if(!controller.signal.aborted)warn("A fresh story wasn’t available. The local paper is ready.")}
   finally{if(!controller.signal.aborted)wait(false)}
 }
 function complete(marks:Marking[]){
   if(!sheet)return;
   save();
   const time=Date.now();
   update(old=>pending(sheet,old)?finishExam(old,sheet,marks.flatMap(m=>m.attempts),time):old);
 }
 const nw=sheet?.batch.filter(w=>!w.frame).length||0;
 const rules=sheet?sheet.batch.length-nw:0;
 return <>
  <button className="examInvite" onClick={open}>
   <svg viewBox="0 0 96 78" fill="none" aria-hidden="true">
    <circle cx="47" cy="34" r="30" fill="#ffde98"/>
    <path d="M2 60Q23 44 37 48T68 38Q78 34 94 36L94 65H2Z" fill="#396076"/>
    <path d="M1 37Q16 51 47 53T95 45L95 71H1Z" fill="#1d3a53"/>
    <path d="M28 53V28L46 24V53M48 53V22L64 28V53" fill="#faf0d5" stroke="#18374e" strokeWidth="2"/>
    <path d="M31 33L42 30M31 38L42 35M52 29L60 32M52 34L60 37M52 39L60 42" stroke="#ba543d" strokeWidth="1.7"/>
    <path d="M21 57H77M31 62H59M41 67H50" stroke="#ffcc77" strokeWidth="2" strokeLinecap="round"/>
   </svg>
   <span><small>{paused?ui.pair("Resume paper","继续测验")+" · "+(paused.marks.length+1)+" / "+(paused.sheet.batch.length+2):finished?ui("✓ Completed today"):ui("Tonight · 晚间练习")}</small><b>{ui("Day-end exam")}</b>
    <span>{studied.length?ui("Translate a paragraph, write by ear and speak."):ui("Study your first words to unlock your paper.")}</span></span>
   <span className="examMeter">{studied.length?done+" / "+studied.length+ui(" covered"):ui("Start a lesson")}<Ink name="arrow"/></span>
  </button>
  <dialog className="exam" ref={modal} aria-label={ui("Day-end exam")} onClose={()=>{request.current?.abort();set(undefined);start(false)}}>
   {sheet&&(started?<Round sheet={sheet} initial={paused?.marks??[]} save={save} complete={complete} again={open} close={close} remaining={left.length}/>:<>
     <div className="examHead"><h3>{ui("HSK 1–5 · Day-end exam")}</h3><button onClick={close} aria-label={ui("Close exam")}>✕</button></div>
     {paused?<>
       <h2>{ui(sheet.story.title)}</h2>
       <p>{ui.pair("Pick up at question "+(paused.marks.length+1)+" of "+(sheet.batch.length+2)+".","共 "+(sheet.batch.length+2)+" 题，从第 "+(paused.marks.length+1)+" 题继续。")}</p>
       <Steps marks={paused.marks} total={sheet.batch.length+2}/>
       <div className="examActions">
         <button className="primary" onClick={()=>start(true)}>{ui.pair("Resume paper →","继续测验 →")}</button>
         <button className="secondary" onClick={()=>{save();set(paper(p,Date.now()))}}>{ui.pair("Discard and start over","放弃进度，重新开始")}</button>
       </div>
       <small>{ui.pair("This tab remembers completed questions. Drafts and recordings are cleared when you leave.","本标签页会保留已完成的题目。退出时会清除草稿和录音。")}</small>
     </>:<>
     <h2>{ui("One last conversation")}</h2>
     <p>{ui("Work through your collection in short papers. This one covers")} {ui.pair([nw&&count(nw,"word"),rules&&count(rules,"pattern")].filter(Boolean).join(" and "),[nw&&nw+" 个词",rules&&rules+" 个句型"].filter(Boolean).join("和"))}{ui(". Finish it to save your results.")}</p>
     <div className="examCover"><div className="row"><b>{left.length?ui("This collection"):ui("Collection complete")}</b><span>{done} / {studied.length}</span></div>
      <div className="meter"><div style={{width:100*done/studied.length+"%"}}/></div>
      <small>{left.length?ui("Each paper picks remaining items, starting with weak spots."):ui("This next paper starts a new pass through all your words and patterns.")}</small></div>
     <ol><li>{ui("Translate an English paragraph into Mandarin.")}</li>
       {nw>0&&<li>{ui("Listen and write the characters and tones.")}</li>}
       {rules>0&&<li>{ui("Use a sentence pattern from your lessons.")}</li>}
       <li>{ui("Speak a line and compare your pronunciation.")}</li></ol>
     <div className="examActions">
      <button className="primary" disabled={busy} onClick={()=>startPaper(sheet)}>{ui("Start paper →")}</button>
      <button disabled={busy} className="secondary" onClick={()=>generate(sheet)}>{busy?ui("Writing…"):ui("New story with Gemini")}</button>
     </div>
     <small>{ui("Start paper works locally. New story sends this paper’s target words and pattern to Gemini. Free-tier requests may be reviewed.")}</small>
     {error&&<p role="alert">{ui(error)}</p>}
     </>}
   </>)}
  </dialog>
 </>
}
