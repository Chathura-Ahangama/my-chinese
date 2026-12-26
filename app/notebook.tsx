import {useUI} from "./interface";
import {useState,type Dispatch,type SetStateAction} from "react";
import {index,learn,type Entry,type Progress} from "./study";
import {gloss,soundText} from "./deck";
import {Chant,Hear} from "./voice";
import {buttons,pitches,collection,picks,quizFor,tips,type Drill} from "./focus-round";
import {Pitch} from "./pitch";
import {freshMemory,guidance,toneContrast,labels,recent,stats,styles,type Attempt,type Memory} from "./memory";
import "./notebook.css";

type Props={p:Progress;now:number;reading:()=>void};
type MemoryProps=Props&{update:Dispatch<SetStateAction<Progress>>;focus:boolean;scrollTop:()=>void};

export function Notebook({p,now,reading,practice}:Props&{practice:()=>void}){
 const ui=useUI();
 const list=picks(p,now),first=list[0];
 if(!first&&!guidance(p.memory,p.active).support.includes("reading"))return null;
 return <section className="notebook" aria-label={ui("Your next practice")}>
  <div className="memoryBand"><span className="memoryMark" aria-hidden>记</span>
   <div><small>小林 · {ui("Your next practice")}</small>
    <h2>{first?ui(labels[first.skill])+" · "+first.word.word:ui("Try a story with a little support")}</h2>
    {first&&<p>{ui(first.reason)}</p>}
   </div>
   <div className="memoryLinks">
    {first?<button className="primary" onClick={practice}>{ui.pair("Try "+list.length+(list.length===1?" check":" checks"),"试做 "+list.length+" 题")} →</button>:
     <button className="primary" onClick={reading}>{ui("Read with pinyin")}</button>}
   </div>
  </div>
 </section>;
}

export function LearningMemory({p,update,now,reading,focus,scrollTop}:MemoryProps){
 const ui=useUI();
 const m=p.memory,events=recent(m,p.active),list=picks(p,now);
 const [round,start]=useState<Drill[]>(()=>focus?list:[]),[confirm,ask]=useState(false);
 const [step,go]=useState(0),[wins,score]=useState(0);
 const skills=stats(m,p.active),guide=guidance(m,p.active);
 const contrast=toneContrast(m,p.active);
 const support=guide.support,helpReading=support.includes("reading");
 const finished=round.length>0&&step>=round.length;
 function show(drills:Drill[]=[]){
   ask(false);start(drills);go(0);score(0);
   scrollTop();
 }
 function preferences(change:Partial<Memory>,reset=false){
   const time=Date.now();
   update(old=>{
    const changed=Math.max(time,old.memory.changed+1,(old.memory.events.at(-1)?.at||0)+1);
    return {...old,memory:reset?{...freshMemory(),reset:changed,changed,paused:old.memory.paused}:{...old.memory,...change,changed}};
   });
   ask(false);
 }
 function record(a:Attempt){
   const time=Date.now();
   update(old=>learn(old,time,a));
   if(a.result==="clear")score(x=>x+1);
 }
 if(round.length)return <section className="memoryBook" aria-label={ui("Focus round")}>
 {finished?<div className="memoryFinish"><span className="memoryMark">好</span><h2>{wins} / {round.length} {ui("without help")}</h2>
 <p>{wins===round.length?ui("Let that settle. A later check tells me what stuck."):ui("I’ll bring the tricky parts back in practice.")}</p>
 <button className="primary" onClick={()=>show()}>{ui("See my memory →")}</button></div>:
 <Trial key={step} d={round[step]} pool={collection(p)} record={record} count={step+1} total={round.length}
 next={()=>{go(step+1);scrollTop()}}/>}
 </section>;

 return <section className="memoryBook">
 {m.paused?<p className="memoryPlan">{ui("Learning memory is paused. Regular study tracking continues.")}</p>:<>
 <div className="memoryIntro">
  <b>HSK 1{p.active>1?"–"+p.active:""} · {ui.pair(events.length+(events.length===1?" check":" checks"),events.length+" 次练习")}</b>
  {list.length>0&&<button className="primary" onClick={()=>show(list)}>{ui("Focus round")} →</button>}
 </div>
 {events.length>0?<div className="memoryChart">
 <small>{ui.pair("Unaided answers in your last 16 checks per skill. The newest check is on the right.","每项技能最近 16 次练习中独立答对的次数。最右边是最近一次。")}</small>
 <div className="memoryRows">{skills.map(s=>{
   const history=events.filter(e=>e.skill===s.skill).slice(0,16);
   const summary=ui("Unaided")+" "+s.clear+", "+ui("With help")+" "+s.helped+", "+ui("Missed")+" "+(s.total-s.clear-s.helped);
   return <div key={s.skill}><span>{ui(labels[s.skill])}</span>
    <div className="memoryDots" aria-label={summary} title={summary} role="img">
     {Array.from({length:16},(_,i)=><i key={i} className={history[15-i]?.result}/>)}
    </div>
    <b>{s.total?s.clear+" / "+s.total:"—"}</b>
   </div>;
 })}</div>
 <div className="memoryKey"><span>{ui("Unaided")}</span><span>{ui("With help")}</span><span>{ui("Missed")}</span></div>
 <details className="lastTurn"><summary>{ui("Recent checks")}</summary>
  {events.slice(0,12).map(e=><p className="memoryEvent" key={e.at+"-"+e.id+"-"+e.skill} data-result={e.result}>
   <b>{ui(labels[e.skill])}{index.has(e.id)&&" · "+index.get(e.id)?.word}</b>
   <span>{ui(e.source)} · {e.result==="clear"?ui("Unaided"):e.result==="hint"?ui("With help"):ui("Missed")} · {new Date(e.at).toLocaleDateString(ui.level>=3?"zh-CN":"en")}</span>
  </p>)}
  <small>{ui("Speaking is your own assessment. Tone choices measure the tones you select. Optional Google feedback never affects memory.")}</small>
 </details></div>:<p>{list.length?ui.pair("Try a focus round to see your first results here.","完成一次专项练习，就能在这里看到第一次的成绩。"):ui("Study a word to start a personalised round.")}</p>}
 <div className="memoryPlan"><b>{ui("How I’m adapting")}</b>
 {support.length>0?<p>{ui("Extra support for")} {support.map(k=>ui(labels[k])).join(" · ")} {helpReading&&ui("Reading starts with pinyin.")}</p>:<p>{events.length?ui("I’m watching for repeated difficulties before adding extra support."):ui("I’ll start with the words you’ve studied. Earlier marks help me choose, but they don’t count as new checks.")}</p>}
 {contrast&&<div className="contrastNote"><b>{ui("Listen for the difference")}</b>
 <p>{ui("In recent tone checks you chose")} {ui(pitches[contrast.chosen-1])} {ui("instead of")} {ui(pitches[contrast.expected-1])} {contrast.count} {ui("times.")} {ui(tips[contrast.expected-1])}</p>
 <div className="inline">{[contrast.expected,contrast.chosen].map(n=><Hear key={n} text={["妈","麻","马","骂","吗"][n-1]} py={["mā","má","mǎ","mà","ma"][n-1]} label={ui(buttons[n-1])}/>)}</div></div>}
 {guide.stretch.length>0&&<p>{ui("Recent independent wins in")} {guide.stretch.map(k=>ui(labels[k])).join(" · ")}</p>}
 {list.map((d,i)=><button key={d.word.id} onClick={()=>show([d])}><b>{d.word.word} · {ui(labels[d.skill])} →</b><small>{i+1}. {ui(d.reason)}</small></button>)}
 {helpReading&&<button onClick={reading}>{ui("Open Reading →")}</button>}</div>
 <label className="memoryPref">{ui("Give my next Gemini exercises more")}
 <select value={m.style} onChange={e=>preferences({style:e.target.value as Memory["style"]})}>{styles.map(s=><option value={s} key={s}>{ui(s)}</option>)}</select></label>
 <small>{ui("Changes apply to new material. Today’s saved issue stays the same.")}</small>
 </>}
 <hr/><p><small>{ui("The latest 600 checks across all levels go into your progress backup, including Neon when connected. Gemini gets teaching suggestions and selected study content. Pause to stop new memory checks and their influence. Normal progress and Gemini settings are separate.")}</small></p>
 <div className="actions"><button className="secondary" onClick={()=>preferences({paused:!m.paused})}>{m.paused?ui("Resume memory"):ui("Pause memory")}</button>
 <button className="quiet memoryReset" aria-expanded={confirm} onClick={()=>ask(!confirm)}>{ui("Reset memory")}</button></div>
 {confirm&&<div className="memoryPlan" role="alert"><p>{ui("Forget all learning checks and topic preferences across levels? Your learned words, review dates, stars and bookmarks will stay.")}</p>
 <button className="memoryReset" onClick={()=>preferences({},true)}>{ui("Forget learning checks")}</button><button onClick={()=>ask(false)}>{ui("Cancel")}</button></div>}
 </section>;
}

function Trial({d,pool,count,total,record,next}:{d:Drill;pool:Entry[];count:number;total:number;record:(a:Attempt)=>void;next:()=>void}){
 const ui=useUI();
 const {skill,word,slot}=d;
 const [quiz]=useState(()=>quizFor(d,pool));
 const [reveal,show]=useState(false),[result,set]=useState<Attempt["result"]>();
 const sentence=skill==="speaking"||skill==="pattern";
 const [zh,en]=word.examples[0];
 function mark(ok:boolean,choice?:number){
   if(result)return;
   const status=ok?"clear":quiz.self?"hint":"miss";
   set(status);record({id:word.id,source:"Focus",skill,result:status,
    ...(skill==="tone"?{tone:quiz.tone,choice,slot}:{})});
 }
 return <div className="focusTrial">
 <small>{ui(labels[skill])} · {count} / {total}</small>
 <h2>{ui(quiz.prompt)}</h2>
 {sentence?<p>{en}</p>:skill==="listening"?<Hear text={soundText(word)} py={word.py} auto/>:<strong lang="zh-Hans">{word.word}</strong>}
 {!result&&!reveal&&(quiz.self?<button className="primary" onClick={()=>show(true)}>{ui("Reveal example")}</button>:
 <div className="focusOptions">{quiz.options.map((s,i)=><button key={i} className="secondary" onClick={()=>mark(i===quiz.correct,i+1)}>{skill==="tone"&&<Pitch i={i}/>}{skill==="tone"?ui(s):s}</button>)}</div>)}
 {(result||reveal)&&<div className="memoryPlan" role="status" data-result={result}>
 {result&&<b>{result==="clear"?"✓ "+ui("You got it."):"↻ "+ui("One to revisit")}</b>}
 <Chant text={sentence?zh:word.word} show small entry={word}/>
 {!sentence&&<p>{gloss(word)}</p>}
 {skill==="tone"&&<p>{ui(buttons[quiz.tone-1])} · {ui(tips[quiz.tone-1])}</p>}
 <Hear text={sentence?zh:soundText(word)} py={sentence?"":word.py} auto/><Hear text={sentence?zh:soundText(word)} py={sentence?"":word.py} slow/>
 </div>}
 {reveal&&!result&&<div className="actions"><button className="secondary" onClick={()=>mark(false)}>{ui("I needed help")}</button><button className="primary" onClick={()=>mark(true)}>{ui("I got it unaided")}</button></div>}
 {result&&<button className="primary" onClick={next}>{count===total?ui("Finish round"):ui("Next check")} →</button>}
 </div>
}
