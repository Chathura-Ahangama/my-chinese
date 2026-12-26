import {useUI} from "./interface";
import {useRef,useState,type Dispatch,type SetStateAction} from "react";
import {learn,type Entry,type Progress} from "./study";
import {gloss,soundText} from "./deck";
import {Chant,Hear} from "./voice";
import {buttons,pitches,collection,detail,picks,quizFor,tips,type Drill} from "./focus-round";
import {Pitch} from "./pitch";
import {freshMemory,guidance,toneContrast,labels,recent,stats,styles,type Attempt,type Memory} from "./memory";
import "./notebook.css";

type Props={p:Progress;update:Dispatch<SetStateAction<Progress>>;now:number;reading:()=>void};
export function Notebook({p,update,now,reading}:Props){
 const ui=useUI();
 const modal=useRef<HTMLDialogElement>(null);
 const [round,start]=useState<Drill[]>([]),[confirm,ask]=useState(false);
 const [step,go]=useState(0),[wins,score]=useState(0);
 const m=p.memory,events=recent(m,p.active),list=picks(p,now);
 const [first]=list;
 const skills=stats(m,p.active),guide=guidance(m,p.active);
 const contrast=toneContrast(m,p.active);
 const support=guide.support,helpReading=support.includes("reading");
 const finished=round.length>0&&step>=round.length;
 function show(drills:Drill[]=[]){
   ask(false);start(drills);go(0);score(0);
   if(!modal.current?.open)modal.current?.showModal();
   if(modal.current)modal.current.scrollTop=0;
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
 function openReading(){modal.current?.close();reading()}
 const title=m.paused?"Learning memory paused":first?ui(labels[first.skill])+" · "+first.word.word:helpReading?"Try a story with a little support":"Xiaolin’s memory";
 const caption=m.paused?"Your usual progress still saves.":first?.reason||(events.length?"Your recent checks are saved. Come back after a break.":"Study a word to start a personalised round.");
 return <section className="notebook" aria-label={ui("Xiaolin’s memory")}>
 <div className="memoryBand"><span className="memoryMark" aria-hidden>记</span>
 <div><small>小林 · {events.length?ui("Your next practice"):ui("Xiaolin’s pick")}</small><h2>{ui(title)}</h2><p>{ui(caption)}</p></div>
 <div className="memoryLinks">
 {first?<button className="primary" onClick={()=>show(list)}>{ui("Try")} {list.length} {list.length===1?ui("check"):ui("checks")} →</button>:helpReading?<button className="primary" onClick={openReading}>{ui("Read with pinyin")}</button>:null}
 <button className="quiet" onClick={()=>show()}>{ui("View memory")}</button></div></div>
 <dialog className="memoryBook" aria-label={ui("Learning memory")} ref={modal} onClose={()=>start([])}>
 <div className="row"><small className="eyebrow">小林 · {round.length?ui("Focus round"):ui("Learning memory")}</small>
 <button aria-label={ui("Close memory")} onClick={()=>modal.current?.close()}>✕</button></div>
 {round.length?finished?<div className="memoryFinish"><span className="memoryMark">好</span><h2>{wins} {ui("of")} {round.length} {ui("without help")}</h2>
 <p>{wins===round.length?ui("Let that settle. A later check tells me what stuck."):ui("I’ll bring the tricky parts back in practice.")}</p>
 <button className="primary" onClick={()=>show()}>{ui("See my memory →")}</button></div>:
 <Trial key={step} d={round[step]} pool={collection(p)} record={record} count={step+1} total={round.length}
 next={()=>{go(step+1);if(modal.current)modal.current.scrollTop=0}}/>:<>
 <h2>{ui("What Xiaolin remembers")}</h2>
 <p>{m.paused?ui("Learning memory is paused. Regular study tracking continues."):"HSK 1"+(p.active===1?"":"–"+p.active)+" · "+events.length+ui(" checks. Each row shows how often you answered without help in your latest 16 checks for that skill.")}</p>
 {!m.paused&&<>
 <div className="memoryRows">{skills.map(s=><div key={s.skill}><span>{ui(labels[s.skill])}</span>
 <div className="memoryDots" aria-hidden>{Array.from({length:16},(_,i)=><i key={i} className={i<s.clear?"clear":i<s.clear+s.helped?"hint":i<s.total?"miss":""}/>)}</div>
 <b>{s.total?s.clear+" / "+s.total:"—"}</b></div>)}</div>
 <div className="memoryKey"><span>{ui("Unaided")}</span><span>{ui("Help")}</span><span>{ui("Missed")}</span></div>
 <p><small>{ui("Speaking is your own assessment. Tone choices measure the tones you select. Optional Google feedback never affects memory.")}</small></p>
 <div className="memoryPlan"><b>{ui("How I’m adapting")}</b>
 {support.length>0?<p>{ui("Extra support for")} {support.map(k=>labels[k].toLowerCase()).join(", ")}. {helpReading&&ui("Reading starts with pinyin.")}</p>:<p>{events.length?ui("I’m watching for repeated difficulties before adding extra support."):ui("I’ll start with the words you’ve studied. Earlier marks help me choose, but they don’t count as new checks.")}</p>}
 {contrast&&<div className="contrastNote"><b>{ui("Listen for the difference")}</b>
 <p>{ui("In recent tone checks you chose")} {ui(pitches[contrast.chosen-1])} {ui("instead of")} {ui(pitches[contrast.expected-1])} {contrast.count} {ui("times.")} {tips[contrast.expected-1]}</p>
 <div className="inline">{[contrast.expected,contrast.chosen].map(n=><Hear key={n} text={["妈","麻","马","骂","吗"][n-1]} py={["mā","má","mǎ","mà","ma"][n-1]} label={buttons[n-1]}/>)}</div></div>}
 {guide.stretch.length>0&&<p>{ui("Recent independent wins in")} {guide.stretch.map(k=>labels[k].toLowerCase()).join(", ")}.</p>}
 {list.map((d,i)=><button key={d.word.id} onClick={()=>show([d])}><b>{d.word.word} · {ui(labels[d.skill])} →</b><small>{i+1}. {ui(d.reason)}</small></button>)}
 {helpReading&&<button onClick={openReading}>{ui("Open Reading →")}</button>}</div>
 <label className="memoryPref">{ui("Give my next Gemini exercises more")}
 <select value={m.style} onChange={e=>preferences({style:e.target.value as Memory["style"]})}>{styles.map(s=><option value={s} key={s}>{ui(s)}</option>)}</select></label>
 <small>{ui("Changes apply to new material. Today’s saved issue stays the same.")}</small>
 {!!events.length&&<details className="lastTurn"><summary>{ui("Recent checks")}</summary>{events.slice(0,12).map((e,i)=><p className="memoryEvent" key={i}><b>{ui(detail(e))}</b><span>{ui(e.source)} · {e.result==="clear"?ui("Unaided"):e.result==="hint"?ui("With help"):ui("Missed")} · {new Date(e.at).toLocaleDateString()}</span></p>)}</details>}
 </>}
 <hr/><p><small>{ui("The latest 600 checks across all levels go into your progress backup, including Neon when connected. Gemini gets teaching suggestions and selected study content. Pause to stop new memory checks and their influence. Normal progress and Gemini settings are separate.")}</small></p>
 <div className="actions"><button className="secondary" onClick={()=>preferences({paused:!m.paused})}>{m.paused?ui("Resume memory"):ui("Pause memory")}</button>
 <button className="quiet" onClick={()=>ask(!confirm)}>{ui("Reset memory")}</button></div>
 {confirm&&<div className="memoryPlan"><p>{ui("Forget all learning checks and topic preferences across levels? Your learned words, review dates, stars and bookmarks will stay.")}</p>
 <button onClick={()=>preferences({},true)}>{ui("Forget learning checks")}</button><button onClick={()=>ask(false)}>{ui("Cancel")}</button></div>}
 </>}
 </dialog>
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
 {(result||reveal)&&<div className="memoryPlan" role="status">
 {result&&<b>{result==="clear"?ui("You got it."):ui("One to revisit")}</b>}
 <Chant text={sentence?zh:word.word} show small entry={word}/>
 {!sentence&&<p>{gloss(word)}</p>}
 {skill==="tone"&&<p>{ui(buttons[quiz.tone-1])} · {tips[quiz.tone-1]}</p>}
 <Hear text={sentence?zh:soundText(word)} py={sentence?"":word.py} auto/><Hear text={sentence?zh:soundText(word)} py={sentence?"":word.py} slow/>
 </div>}
 {reveal&&!result&&<div className="actions"><button className="secondary" onClick={()=>mark(false)}>{ui("I needed help")}</button><button className="primary" onClick={()=>mark(true)}>{ui("I got it unaided")}</button></div>}
 {result&&<button className="primary" onClick={next}>{count===total?ui("Finish round"):ui("Next check")} →</button>}
 </div>
}
