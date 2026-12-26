import {useUI} from "./interface";
import {useEffect,useRef,useState} from "react";
import {pinyin} from "pinyin-pro";
import {hasTarget,wordForms,type Entry} from "./study";
import {gloss,type Scores} from "./deck";
import {tutor} from "./coaching";
import {Hear,Glyphs} from "./voice";
import {Pond} from "./garden-pond";
import {
 chooseFocus,compact,gardenStatus,limit,localCheck,makePrompt,pickFromLine,tileText,
 mixTiles,pieces,plain,searchBank,tipFor,validLine,validReview,type GardenResult,type Prompt,type Review
} from "./garden";
import "./garden.css";

type Collection={pool:Entry[];log:Scores};
type Props=Collection&{focusWord?:Entry;scope:number;record:(id:string,result:GardenResult)=>void;exit:()=>void};
type Bloom={word:Entry;review:Review;assisted:boolean};
type Feedback={review:Review;line:string;word:Entry;source:string};
const up=()=>window.scrollTo({top:0,behavior:"instant"});

export function GardenBooth({pool,log,start,study}:Collection&{start:()=>void;study:()=>void}){
 const ui=useUI();
 const count=pool.filter(w=>log["bloom-"+w.id]).length;
 return <article className="gardenBooth gardenScene">
   <Pond total={3} count={3}/>
   <div><span>{count} / {pool.length} {ui("words in bloom")}</span>
   <h2>{ui("Sentence garden")}</h2>
   <p>{ui("Turn your words into Mandarin sentences. Get a clue, fix a mistake and grow a lotus.")}</p>
   <button onClick={pool.length?start:study}>{pool.length?ui("Play Sentence garden"):ui("Study a word to start")} →</button></div>
 </article>
}

function WordBank({pool,log,insert,focus,used,disabled}:Collection&{
 insert:(s:string)=>void;focus:(word:Entry)=>void;used:Set<string>;disabled:boolean
}){
 const ui=useUI();
 const [query,search]=useState("");
 const [level,filter]=useState(0);
 const [page,go]=useState(0);
 const [review,onlyReview]=useState(false);
 const [choosing,choose]=useState(false);
 const [show,readings]=useState(true);
 const matches=searchBank(pool.filter(w=>(!level||w.level===level)&&(!review||gardenStatus(log,w.id).review)),query);
 const pages=Math.max(1,Math.ceil(matches.length/12));
 const current=Math.min(page,pages-1);
 const group=matches.slice(current*12,current*12+12);
 return <section className="gardenBank surface">
  <div className="row"><h2>{ui("My words")} <small>{pool.length}</small></h2>
    <button aria-pressed={choosing} onClick={()=>choose(!choosing)} disabled={disabled}>{choosing?ui("Cancel"):ui("Pick focus")}</button>
  </div>
  <div className="gardenSearch">
    <input aria-label={ui("Search studied words")} type="search" value={query} placeholder={ui("Chinese, pinyin or English")} onChange={e=>{search(e.target.value);go(0)}}/>
    <select aria-label={ui("Word bank level")} value={level} onChange={e=>{filter(+e.target.value);go(0)}}>
      <option value={0}>{ui("All HSK")}</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>HSK {n}</option>)}
    </select>
  </div>
  <div className="gardenFilters">
    <button onClick={()=>{onlyReview(!review);go(0)}} aria-pressed={review}>{ui("Try again")}</button>
    <button onClick={()=>readings(!show)} aria-pressed={show}>{ui("Pinyin + English")}</button>
    <small>{matches.length} {ui("found")}</small>
  </div>
  <p>{choosing?ui("Choose the word to practise. Your draft stays."):ui("Tap to insert at the cursor. ✿ marks a bloom.")}</p>
  <div className="gardenWords">
   {group.map(w=>{
    const state=gardenStatus(log,w.id);
    return <button key={w.id} disabled={disabled||choosing&&used.has(w.id)} title={w.word+" · "+w.py+" · "+w.meaning}
      onClick={()=>{if(choosing){focus(w);choose(false)}else insert(tileText(w))}}>
      <b lang="zh-Hans">{w.word}{state.bloom>0&&<i aria-label={ui("In bloom")}> ✿</i>}</b>
      {show&&<><span>{w.py}</span><small>{gloss(w)}</small></>}
    </button>
   })}
  </div>
  {!matches.length&&<p>{review?ui("No words waiting here. Turn off Try again to browse."):ui("Try another search or HSK level.")}</p>}
  {pages>1&&<div className="row gardenPages">
    <button aria-label={ui("Previous words")} disabled={!current} onClick={()=>go(current-1)}>←</button>
    <small>{current+1} / {pages}</small>
    <button aria-label={ui("Next words")} disabled={current+1>=pages} onClick={()=>go(current+1)}>→</button>
  </div>}
 </section>
}

function Model({line,english,tip}:{line:string;english:string;tip:string}){
 const ui=useUI();
 return <div className="gardenModel">
   <div lang="zh-Hans"><Glyphs text={line}/></div>
   <p>{pinyin(line).replace(/\s+([。？！，、])/g,"$1")}</p><p>{english}</p>
   <div><Hear text={line}/><Hear text={line} slow/></div>
   <p>{ui(tip)}</p>
 </div>
}

function Idea({prompt,insert,disabled,expand,show,help}:{prompt:Prompt;insert:(s:string)=>void;disabled:boolean;expand:()=>void;show:boolean;help:()=>void}){
 const ui=useUI();
 const [example,reveal]=useState(false);
 return <section className="gardenIdea">
   <div className="row"><h3>{ui("One idea")}</h3>
    <button disabled={disabled} onClick={expand} aria-expanded={show}>{show?ui("Hide tiles"):ui("Show tiles")}</button></div>
   <p>{prompt.english}</p>
   {show&&<>
    <div className="gardenChips">{prompt.tiles.map((t,i)=><button disabled={disabled} lang="zh-Hans" key={i} onClick={()=>insert(t)}>{t}</button>)}</div>
    <small>{ui("Shuffled book example · may include new words. Other sentences count too.")}</small>
    <button className="gardenLink" disabled={disabled} onClick={()=>{if(!example)help();reveal(!example)}}>{example?ui("Hide example"):ui("Teach me this one")}</button>
    {example&&<Model line={prompt.line} english={prompt.english} tip={tipFor(prompt.line,prompt.word)}/>}
   </>}
 </section>
}

const helpers=["我","你","他","她","我们","是","有","在","不","没","很","想","喜欢","的","了","吗","也","和","，","。","？"];

function Compose({pool,log,initial,used,completed,record,finish,online,toggleOnline,free,setFree}:Collection&{
 completed:Bloom[];
 initial:Entry;used:Set<string>;record:Props["record"];finish:(b:Bloom)=>void;
 online:boolean;toggleOnline:()=>void;free:boolean;setFree:(free:boolean)=>void;
}){
 const ui=useUI();
 const [prompt,setPrompt]=useState(()=>makePrompt(initial));
 const [tiles,showTiles]=useState(used.size===0);
 const [idea,showIdea]=useState(used.size<2);
 const [draft,write]=useState("");
 const [history,save]=useState<string[]>([]);
 const [feedback,report]=useState<Feedback>();
 const [shown,reveal]=useState(false);
 const [note,notify]=useState("");
 const [busy,wait]=useState(false);
 const editor=useRef<HTMLTextAreaElement>(null);
 const response=useRef<HTMLDivElement>(null);
 const pending=useRef<AbortController|null>(null);
 const helped=useRef(new Set<string>());
 const mistakes=useRef(new Set<string>());
 const checked=useRef(new Map<string,Feedback>());
 const word=prompt.word;
 useEffect(()=>()=>pending.current?.abort(),[]);
 useEffect(()=>{
   if(feedback||note)response.current?.scrollIntoView({block:"nearest"});
 },[feedback,note,shown]);
 function change(next:string){
   if(next===draft||busy)return;
   if(next.length>limit){notify("Try a shorter sentence, up to 100 characters.");return}
   save(old=>[...old.slice(-49),draft]);write(next);notify("");
 }
 function insert(s:string){
   const el=editor.current;
   if(!el)return;
   const start=el.selectionStart,end=el.selectionEnd;
   const text=draft.slice(0,start)+s+draft.slice(end);
   change(text);
   // Keep the caret in place between tile taps without opening a phone keyboard.
   requestAnimationFrame(()=>{
     el.setSelectionRange(start+s.length,start+s.length);
     if(!window.matchMedia("(max-width:740px)").matches)el.scrollIntoView({block:"nearest"});
   });
 }
 function select(target:Entry){
   setPrompt(makePrompt(target));setFree(false);showTiles(true);showIdea(true);report(undefined);reveal(false);notify("");up();
 }
 function rotate(){
   const other=chooseFocus(pool,log,Date.now(),new Set([...used,word.id]));
   if(other)select(other);
 }
 function markHelp(id:string){helped.current.add(id)}
 function stop(){
   pending.current?.abort();pending.current=null;wait(false);
 }
 function accept(f:Feedback){
   const {word:w,line,review:r}=f;
   if(r.verdict!=="unclear")checked.current.set(w.id+":"+compact(line),f);
   if(r.verdict==="natural"){
     const missed=mistakes.current.has(w.id),assisted=missed||helped.current.has(w.id);
     record(w.id,missed?"repair":assisted?"help":"clear");
     finish({word:w,review:r,assisted});
     return;
   }
   if(r.verdict==="repair"&&!mistakes.current.has(w.id)){
     mistakes.current.add(w.id);record(w.id,"miss");
   }
   if(r.verdict==="repair"||r.verdict==="focus"){
     const correct={...f,line:r.model,review:{...r,verdict:"natural" as const}};
     checked.current.set(w.id+":"+compact(r.model),correct);
   }
   report(f);reveal(false);
 }
 async function check(){
   if(busy||pending.current)return;
   const line=draft.trim().replace(/\s+/g,"");
   notify("");report(undefined);
   if(!validLine(line)){notify("Write a short line in Chinese. Use Chinese characters, numbers and ordinary punctuation.");return}
   const retry=feedback&&hasTarget(feedback.word,line)?feedback.word:undefined;
   const w=free?retry??pickFromLine(pool,line,used):word;
   if(!w){notify("Include a studied word you haven’t grown this round. Pick one in My words.");return}
   if(!hasTarget(w,line)){notify(ui.pair("Try using "+w.word+" in your line, or switch to Free build.","请在句子里用上“"+w.word+"”，或切换到自由造句。"));return}
   // A few entries share the same book example. Keep that route playable offline.
   if(completed.some(b=>compact(b.review.model)===compact(line))&&!w.examples.some(([zh])=>compact(plain(zh))===compact(line))){
     notify("You’ve grown that sentence already. Change one detail or try a new idea.");return;
   }
   if(wordForms(w.word).includes(compact(line))){
     notify("You have the word. Add someone, an action or a detail to make a sentence.");return;
   }
   const cached=checked.current.get(w.id+":"+compact(line));
   if(cached){accept({...cached,line});return}
   const local=localCheck(w,line);
   if(local){accept({line,word:w,review:local,source:"Local check"});return}
   if(!online){unverified(w,"Local checks are limited.");return}
   const request=new AbortController();
   pending.current=request;wait(true);
   try{
     const data=await tutor({kind:"sentence",language:ui.mode,id:w.id,line},request.signal);
     if(request.signal.aborted)return;
     if(validReview(data.review,w,line))accept({line,word:w,review:data.review,source:"Xiaolin · Gemini"});
     else unverified(w,"The tutor couldn’t verify this line.");
   }catch(error){
     if(!request.signal.aborted)unverified(w,error instanceof Error&&error.message.includes("quota")?"Gemini’s quota is full.":"The tutor is unavailable.");
   }finally{
     if(pending.current===request){pending.current=null;wait(false)}
   }
 }
 function unverified(w:Entry,message:string){
   const idea=free?makePrompt(w):prompt;
   if(free){setPrompt(idea);setFree(false)}
   showTiles(true);showIdea(true);
   const mismatch=idea.order.findIndex((_,i)=>!compact(draft).startsWith(idea.order.slice(0,i+1).join("")));
   const clue=mismatch<0?"":" For the book version, try “"+idea.order[mismatch]+"” "+(mismatch?"after “"+idea.order[mismatch-1]+"”.":"first.");
   notify(ui(message)+ui.pair(" Your sentence is ungraded. Try again or build the example below."+clue," 暂不评分，请再试试或用下面的词块拼出例句。"+(mismatch<0?"":"试着"+(mismatch?"在“"+idea.order[mismatch-1]+"”后面放":"先放")+"“"+idea.order[mismatch]+"”。")));
 }
 const correction=feedback&&["repair","focus"].includes(feedback.review.verdict);
 const extra=word.word==="就要...了"?["就要","了"]:wordForms(word.word).filter(validLine);
 return <div className="gardenBoard">
  <section className="gardenDesk surface">
    <div className="gardenTabs">{["Guided","Free build"].map((s,i)=><button key={s} disabled={busy} aria-pressed={free===!!i}
      onClick={()=>{setFree(!!i);report(undefined);notify("")}}>{ui(s)}</button>)}</div>
    {free?<div className="gardenFree"><h2>{ui("Say something of your own.")}</h2><p>{ui("Use any studied word you haven’t grown this round. Type or tap words below.")}</p></div>:
    <div className="gardenTarget">
     <div><small>{gardenStatus(log,word.id).review?ui("Try again"):ui("Use this word")} · HSK {word.level}</small>
       <div><strong lang="zh-Hans">{word.word}</strong> {word.py}</div><p>{gloss(word)}</p>
     </div>
     <div><Hear text={tileText(word)} py={word.py}/>
     {pool.length>used.size+1&&<button className="gardenLink" disabled={busy} onClick={rotate}>{ui("Swap word")}</button>}</div>
    </div>}
    <textarea ref={editor} aria-label={ui("Your Mandarin sentence")} lang="zh-Hans" placeholder={ui("Tap words or type here…")} value={draft}
      onChange={e=>change(e.target.value)} maxLength={limit} rows={2} disabled={busy}
      onKeyDown={e=>{if(!e.nativeEvent.isComposing&&e.key==="Enter"){e.preventDefault();void check()}}}/>
    <div className="gardenTools">
     <button disabled={busy||!history.length} onClick={()=>{write(history.at(-1)??"");save(history.slice(0,-1));notify("")}}>{ui("Undo")}</button>
     <button disabled={!draft||busy} onClick={()=>change("")}>{ui("Clear")}</button>
     {/[一-鿿]/.test(draft)&&<Hear key={draft} text={draft} label={ui("Hear")}/>}
     {busy?<button className="secondary" onClick={stop}>{ui("Cancel check")}</button>:
      <button className="primary" disabled={!draft.trim()} onClick={check}>{feedback?ui("Check again"):ui("Check sentence")} →</button>}
    </div>
    <label className="gardenOnline"><input type="checkbox" checked={online} onChange={toggleOnline} disabled={busy}/> <span>{ui("Ask Gemini about new sentences")}<small>{online?ui("When local checks don’t cover a line, Gemini gets it and the focus word details. AI can make mistakes."):ui("Local only · book examples and some beginner patterns.")}</small></span></label>
    <div ref={response} role="status">
     {busy&&<p className="gardenNote">{ui("Xiaolin is reading your sentence…")}</p>}
     {note&&<p className="gardenNote">{ui(note)}</p>}
     {feedback&&<div className="gardenCorrection" data-outcome={feedback.review.verdict==="repair"?"wrong":undefined}>
       <small>{ui(feedback.source)} · {feedback.word.word}</small>
       <h3>{feedback.review.verdict==="repair"?ui("✕ Try one change"):correction?ui("Use the focus word on its own"):ui("Tell me a little more")}</h3>
       <p lang="zh-Hans">{feedback.line}</p>
       <p>{ui(correction?feedback.review.clue:feedback.review.tip)}</p>
       {correction&&<><button className="gardenLink" onClick={()=>{markHelp(feedback.word.id);reveal(!shown)}}>{shown?ui("Hide example"):ui("Show me how")}</button>
       {shown&&<Model line={feedback.review.model} english={feedback.review.english} tip={feedback.review.tip}/>}</>}
       <button className="secondary" onClick={()=>{reveal(false);editor.current?.focus()}}>{ui("Edit my sentence ↑")}</button>
     </div>}
    </div>
    {!free&&(idea?<Idea key={word.id} prompt={prompt} insert={insert} disabled={busy} expand={()=>showTiles(!tiles)} show={tiles} help={()=>markHelp(word.id)}/>:
     <div className="gardenIdea"><h3>{ui("Last flower · your own idea")}</h3><p>{ui("Try using")} {word.word} {ui("in a question or a line about your day.")}</p>
      <button className="gardenLink" onClick={()=>showIdea(true)}>{ui("Give me an idea")}</button></div>)}
    <details className="gardenExtras"><summary>{ui("Helper words & punctuation")}</summary>
     <small>{ui("Extra tiles · these won’t mark new words studied.")}</small>
     <div className="gardenChips">{[...new Set([...(!free?extra:[]),...helpers])].map(t=><button key={t} disabled={busy} lang="zh-Hans" onClick={()=>insert(t)}>{t}</button>)}</div>
    </details>
  </section>
  <div className="gardenPreview">
   <button onClick={()=>editor.current?.scrollIntoView({block:"center"})}>
    <span lang="zh-Hans">{draft||"…"}</span> {ui("Edit ↑")}</button>
  </div>
  <WordBank pool={pool} log={log} used={used} disabled={busy} insert={insert} focus={select}/>
 </div>
}

// This optional challenge tests recall of the student's own final line.
// A mismatch here says nothing about the grammar of a different answer.
function Rebuild({bloom,close}:{bloom:Bloom;close:()=>void}){
 const ui=useUI();
 const {word,review}=bloom;
 const [order]=useState(()=>pieces(review.model,word));
 const [tiles]=useState(()=>mixTiles(order));
 const [picks,pick]=useState<number[]>([]);
 const [hint,show]=useState(false);
 const text=picks.map(i=>tiles[i]).join("");
 const same=text===order.join("");
 const full=tiles.length===picks.length;
 const prefix=order.join("").startsWith(text);
 const next=order.find((_,i)=>order.slice(0,i+1).join("").length>text.length);
 return <div className="surface gardenWin">
   <small>{ui("From memory ·")} {word.word}</small>
   <h2>{same?ui("You remembered it!"):ui("Rebuild your sentence")}</h2>
   {same?<Model line={review.model} english={review.english} tip={review.tip}/>:<>
    <p>{review.english}</p>
    <p className="gardenRebuild" lang="zh-Hans">{text||"…"}</p>
    <div className="gardenChips">{tiles.map((t,i)=><button key={i} disabled={picks.includes(i)} lang="zh-Hans"
     onClick={()=>{pick([...picks,i]);show(false)}}>{t}</button>)}</div>
    <div role="status">
     {full?<p>{ui("That’s a different order. Try to remember your earlier line. Other sentences may also work.")}</p>:
      hint?<p>{prefix?ui("The next tile was ")+next+"。":ui("Try undoing a tile until the beginning matches.")}</p>:
      <p>{ui("Recall your exact wording. This won’t change your score.")}</p>}
    </div>
    <div className="actions">
     <button className="secondary" disabled={!picks.length} onClick={()=>pick(picks.slice(0,-1))}>{ui("Undo")}</button>
     <button className="secondary" disabled={full} onClick={()=>show(true)}>{ui("Clue")}</button>
     <Hear text={review.model} label={ui("Listen")}/>
    </div>
   </>}
   <button className="primary" onClick={close}>{ui("Back to my garden")}</button>
 </div>
}

export function Garden({pool,scope,log,record,exit,focusWord}:Props){
 const ui=useUI();
 const inScope=pool.filter(w=>!scope||w.level===scope);
 const [word,deal]=useState(()=>focusWord??chooseFocus(inScope,log,Date.now(),new Set())!);
 const [blooms,grow]=useState<Bloom[]>([]);
 const [phase,move]=useState<"play"|"success"|"recap">("play");
 const [online,toggle]=useState(()=>{
   try{return localStorage.getItem("kaikou.garden.tutor")!=="off"}catch{return false}
 });
 function toggleOnline(){
   toggle(!online);
   try{localStorage.setItem("kaikou.garden.tutor",online?"off":"on")}catch{/* Session only. */}
 }
 const [free,setFree]=useState(false);
 const [rebuild,setRebuild]=useState<Bloom>();
 const total=Math.min(3,inScope.length);
 const used=new Set(blooms.map(b=>b.word.id));
 const last=blooms.at(-1);
 const count=blooms.length;
 function next(restart=false){
   if(!restart&&count>=total){move("recap");up();return}
   const target=chooseFocus(inScope,log,Date.now(),restart?new Set():used);
   if(!target)return;
   if(restart)grow([]);
   deal(target);move("play");up();
 }
 return <section className="garden">
  <div className="row board-nav"><button onClick={exit}>{ui("← Games")}</button><span>{pool.filter(w=>log["bloom-"+w.id]).length} / {pool.length} {ui("words in bloom")}</span></div>
  <div className="gardenScene">
   <Pond total={total} count={count}/>
   <div><span>{count} / {total} {ui("lotus flowers")}</span><h1>{ui("Sentence garden")}</h1>
   <p>{phase==="recap"?ui("Your garden is in bloom."):phase==="success"?ui("A new lotus opened."):ui("Grow a lotus with each sentence.")}</p></div>
  </div>
  {phase==="play"?<Compose pool={pool} log={log} record={record} used={used} completed={blooms} initial={word} online={online} toggleOnline={toggleOnline}
    free={free} setFree={setFree} finish={b=>{grow([...blooms,b]);move("success");up()}}/>:
   phase==="success"&&last?<div className="surface gardenWin" role="status">
    <small>{last.word.word} · {last.assisted?ui("With practice"):ui("First try")}</small>
    <h2 data-outcome="right">✓ {last.assisted?ui("You worked it out!"):ui("Your sentence works!")}</h2>
    <Model line={last.review.model} english={last.review.english} tip={last.review.tip}/>
    {last.assisted&&<p>{ui("Look for this word in Try again. Write a fresh line later without a hint.")}</p>}
    <button className="primary" onClick={()=>next()}>{count===total?ui("See my garden"):ui("Next word")} →</button>
   </div>:rebuild?<Rebuild bloom={rebuild} close={()=>{setRebuild(undefined);up()}}/>:<div className="surface gardenWin">
    <h2>{count} {count===1?ui("sentence"):ui("sentences")} {ui("complete")}</h2>
    <p>{ui("Read each one aloud. Can you change one detail and say it again?")}</p>
    {blooms.map(({word:w,review,assisted},i)=><div className="gardenRow" key={w.id}>
     <div><small>{w.word} · {assisted?ui("Practise again"):ui("First try")}</small>
     <p lang="zh-Hans">{review.model}</p>{review.english}</div>
     <div><Hear text={review.model}/><button className="gardenLink" onClick={()=>{setRebuild(blooms[i]);up()}}>{ui("Rebuild")}</button></div></div>)}
    <div className="actions"><button className="secondary" onClick={exit}>{ui("All games")}</button><button className="primary" onClick={()=>next(true)}>{ui("Grow another round →")}</button></div>
   </div>}
 </section>
}
