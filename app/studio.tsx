import {useUI} from "./interface";
import {useEffect,useState} from "react";
import {guidance,focusMap} from "./memory";
import type {Conversation} from "./edition";
import {dialogues,type Dialogue} from "./dialogues";
import {type Progress} from "./study";
import {Chant,Hear,Recorder,Glyphs} from "./voice";

function Radio({script,cues}:{script:string[];cues:string[]}){
 const ui=useUI();
 const [beat,step]=useState(0);
 const [slow,extend]=useState(false);
 const pause=beat%2===1;
 const duration=(slow?2:1)*Math.max(5,Math.ceil((script[beat]?.length||0)*.65));
 useEffect(()=>{
  if(!pause||beat>=script.length)return;
  const timer=window.setTimeout(()=>step(beat+1),duration*1000);
  return ()=>clearTimeout(timer);
 },[beat,pause,duration,script.length]);
 return <div className="radio">
 <small>{ui("Timed replay · speak during the gaps")}</small>
 {beat>=script.length?<button className="secondary" onClick={()=>step(0)}>{ui("Play again")}</button>:
 pause?<div key={beat+"-"+duration}><h2>{ui(cues[(beat-1)/2])}</h2><div className="radioClock"><i style={{animationDuration:duration+"s"}}/></div>
 <button onClick={()=>extend(!slow)}>{slow?ui("Normal pace"):ui("Give me more time")}</button><button onClick={()=>step(beat+1)}>{ui("I’m ready →")}</button></div>:
 <div key={beat}><h2>{ui("Listen…")}</h2><Hear text={script[beat]} auto onEnded={()=>step(beat+1)}/><button onClick={()=>step(beat+1)}>{ui("Skip audio")}</button></div>}
 </div>
}

type Props={d:Dialogue;p:Progress;open:(d:Dialogue)=>void;book:()=>void;finish:(variant:number,clean:boolean,text:string)=>void};
export function Studio({d,p,open,book,finish}:Props){
 const ui=useUI();
 const done=(i:number)=>p.log["talk-"+d.id+"-"+i]||0;
 const [branch,pick]=useState(()=>done(0)>done(1)?1:0);
 const v=d.variants[branch],list=dialogues.filter(s=>s.entry.level===d.entry.level);
 const scene={name:v.name,turns:[{zh:v.question,en:v.meaning,cue:v.cue,reply:v.answer},{zh:v.follow,en:v.english,cue:v.task,reply:v.reply}],end:v.end};
 const next=list.find(s=>s!==d&&!p.log["talk-"+s.id+"-0"]&&!p.log["talk-"+s.id+"-1"])||list[(list.indexOf(d)+1)%list.length];
 return <section className="studio">
 <div className="sceneBar"><div><small>HSK {d.entry.level} {ui("· Speaking studio")}</small><h1>{ui(d.title)}</h1></div>
 <select aria-label={ui("Choose a scene")} value={d.id} onChange={e=>open(list.find(s=>s.id===e.target.value)!)}>
 {list.map(s=><option value={s.id} key={s.id}>{p.log["talk-"+s.id+"-0"]||p.log["talk-"+s.id+"-1"]?"✓ ":""}{ui(s.title)}</option>)}</select></div>
 <div className="studioGrid">
 <ConversationRoom key={branch} scaffold={guidance(p.memory,p.active).support.includes("speaking")||focusMap(p.memory,p.active,["speaking"]).has(d.id)} scene={scene} finish={(clean,spoken)=>{if(spoken)finish(branch,clean,v.answer)}}>
 <div className="actions"><button className="primary" onClick={()=>pick(1-branch)}>{ui("Try the other ending →")}</button><button className="quiet" onClick={()=>open(next)}>{ui("Next scene →")}</button></div>
 </ConversationRoom>
 <aside className="surface takeNotes"><div className="eyebrow">{ui("In your pocket")}</div>
 <h2><Glyphs text={d.entry.word} entry={d.entry}/> <small>{d.entry.py}</small></h2>
 <p>{ui(d.tip)}</p>
 <details className="lastTurn"><summary>{ui("Warm up with an example")}</summary>
 <Chant small text={d.ask} show/>{ui.level<4&&<p>{d.en}</p>}<Chant small text={d.line} show/>{ui.level<4&&<p>{d.translation}</p>}<Hear text={d.ask+"\n"+d.line}/></details><button className="link" onClick={book}>{ui("Explore the pattern →")}</button>
 <hr/><small>{ui("Choose a situation")}</small>
 {d.variants.map((x,i)=><button className="branch" key={i} onClick={()=>pick(i)} aria-pressed={branch===i}>{done(i)?"✓":"◇"} {ui(x.name)}</button>)}
 <p>{list.filter(s=>p.log["talk-"+s.id+"-0"]||p.log["talk-"+s.id+"-1"]).length} / {list.length} {ui("scenes tried in HSK")} {d.entry.level}</p>
 </aside></div></section>
}


export function ConversationRoom({scene,finish,children,scaffold}:{scaffold?:boolean;scene:Conversation;finish:(clean:boolean,spoken:boolean)=>void;children?:React.ReactNode}){
 const ui=useUI();
 const [turn,step]=useState(0),[hint,reveal]=useState(false),[translate,show]=useState(false);
 const [assisted,help]=useState(false),[readOnly,read]=useState(false),[radio,tune]=useState(false);
 const [py,pinyin]=useState(true),[audioOnly,blind]=useState(false);
 const current=scene.turns[turn];
 const script=[...scene.turns.flatMap(t=>[t.zh,t.reply]),scene.end];
 function advance(said:boolean){
   if(!said)read(true);
   if(turn===scene.turns.length-1)finish(!assisted&&!hint,said&&!readOnly);
   step(turn+1);reveal(false);show(false);
 }
 function reset(){step(0);help(false);read(false);tune(false);reveal(false);show(false)}
 return <div className="take surface conversation">
 {current?<div className="takeBody" key={turn}>
 <div className="row"><small>{ui(scene.name)} · {turn+1} {ui("of")} {scene.turns.length}</small>
 <div className="inline"><button className="quiet" aria-pressed={py} onClick={()=>{blind(false);pinyin(!py)}}>{ui("Pinyin")} {py?"✓":""}</button>
 <button className="quiet" aria-pressed={audioOnly} onClick={()=>blind(!audioOnly)}>{ui("Audio only")} {audioOnly?"✓":""}</button></div></div>
 {turn>0&&<details className="lastTurn"><summary>{ui("Previous exchange")}</summary><Chant small text={scene.turns[turn-1].zh} show={py}/><Chant small text={scene.turns[turn-1].reply} show={py}/><Hear text={script.slice((turn-1)*2,turn*2).join("\n")}/></details>}
 <div className="partner"><small>{ui("Xiaolin")}</small>
 {audioOnly&&!translate?<div className="talkWave">{[12,25,36,20,42,30,13].map((h,i)=><i key={i} style={{height:h,animationDelay:i*.1+"s"}}/>)}</div>:<Chant text={current.zh} small show={py}/>}
 {translate&&<p>{current.en}</p>}
 <div className="actions"><Hear text={current.zh} auto={turn>0}/><Hear text={current.zh} slow/><button onClick={()=>show(!translate)}>{translate?ui("Hide translation"):ui("Translate")}</button></div></div>
 <small>{ui("Your turn · use your own words")}</small><h2>{ui(current.cue)}</h2>
 {scaffold&&!hint&&<details className="lastTurn" onToggle={e=>{if(e.currentTarget.open)help(true)}}><summary>{ui("A smaller hint · first sound")}</summary><Chant small text={current.reply.slice(0,1)+"…"} show/></details>}
 {hint&&<div className="compare"><small>{ui("One way to say it")}</small><Chant text={current.reply} show small/><Hear text={current.reply} auto/><Hear text={current.reply} slow/></div>}
 <div className="actions">
 <button className="primary" onClick={()=>advance(true)}>{turn===0?ui("I said it · continue →"):ui("I said it · finish →")}</button>
 <button className="secondary" onClick={()=>{reveal(!hint);help(true)}}>{hint?ui("Hide example"):ui("Show a reply")}</button></div>
 <div className="actions">{turn>0&&<button className="quiet" onClick={reset}>{ui("Start over")}</button>}
 {hint&&<button className="quiet" onClick={()=>advance(false)}>{ui("Continue without speaking →")}</button>}</div>
 <details className="lastTurn"><summary>{ui("Record & compare")}</summary><Recorder key={current.reply} target={current.reply}/></details>
 </div>:<div className="sceneWin"><div className="wax burst">灯</div><h2>{readOnly?ui("You followed the conversation."):assisted?ui("You got there with a little help."):ui("You kept the conversation going!")}</h2>
 <p>{readOnly?ui("No speaking credit added. Try it out loud when you’re ready."):assisted?ui("The key line will come back for practice."):ui("Your key line is saved for practice.")}</p>
 {radio?<Radio script={script} cues={scene.turns.map(t=>t.cue)}/>:<div className="partner"><Chant small text={scene.end} show/><Hear auto text={scene.end}/></div>}
 <div className="actions"><button className="secondary" onClick={reset}>{ui("Try again")}</button><button className="secondary" onClick={()=>tune(!radio)}>{radio?ui("Close timed replay"):ui("Timed replay")}</button></div>
 <details className="lastTurn"><summary>{ui("Full conversation")}</summary><Hear text={script.join("\n")} label={ui("Play all")}/>{script.map((s,i)=><div key={i}><small>{i%2?ui("Example reply"):ui("Xiaolin")}</small><Chant small show text={s}/></div>)}</details>
 {children}
 </div>}
 </div>
}
