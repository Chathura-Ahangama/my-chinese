import {useUI} from "./interface";
import {useState} from "react";
import {type Deal,gloss,toneError,soundsLike,soundText,tones,syllables,shuffled} from "./deck";
import type {Attempt} from "./memory";
import type {Entry} from "./study";
import {Hear} from "./voice";

type Trial={word:Entry;reverse:boolean;retry?:boolean};
type Props={round:Deal;onDone:(errors:number)=>void;remember:(a:Attempt)=>void};

function Melody({word}:{word:Entry}){
 const paths=["","M4 6H56","M4 26L56 5","M4 16Q30 42 56 7","M4 5L56 28","M26 16h8"];
 return <div className="sparkPitch">{syllables(word).map((s,i)=><div key={i} style={{animationDelay:i*.15+"s"}}>
 <svg viewBox="0 0 60 36" aria-hidden><path d={paths[tones(word)[i]]} pathLength="1" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>{s}</div>)}</div>
}

export function Recall({round,onDone,remember}:Props){
 const ui=useUI();
 const {cards,mode,level}=round;
 const spark=mode==="spark",rain=mode==="rain";
 const [queue,setQueue]=useState<Trial[]>(()=>[
   ...cards.map(word=>({word,reverse:false})),
   ...(spark?cards.map(word=>({word,reverse:true})):[])
 ]);
 const [options,mix]=useState(round.columns[0]);
 const [typed,type]=useState("");
 const [show,reveal]=useState(false),[paused,pause]=useState(false);
 const [answer,setAnswer]=useState<"right"|"wrong"|"late"|"hint">();
 const [misses,miss]=useState(0),[turn,tick]=useState(0);
 const {word,reverse,retry}=queue[0];
 const total=cards.length*(spark?2:1);
 const expected=word;
 const available=rain?options.filter(w=>w===word||options.filter(x=>x!==word).slice(0,2).includes(w)):options;
 function check(w?:Entry,hint=false){
   if(answer)return;
   const ok=w===expected;
   const pitch=!ok&&!hint&&spark&&!reverse&&!show?toneError(typed,expected):undefined;
   if(!retry&&(w||spark))remember({id:expected.id,source:"Arcade",skill:pitch?"tone":rain?"meaning":reverse?"listening":"sound",result:ok?"clear":hint?"hint":"miss",...pitch});
   if(!ok){
     miss(n=>n+1);setAnswer(hint?"hint":rain&&!w?"late":"wrong");return;
   }

   setAnswer("right");
 }
 function next(){
   const rest=queue.slice(1);
   if(answer!=="right")rest.splice(Math.min(2,rest.length),0,{...queue[0],retry:true});
   if(!rest.length){onDone(misses);return}
   type("");setQueue(rest);setAnswer(undefined);reveal(false);mix(shuffled(cards));tick(turn+1);
 }
 return <div className="recall">
   <div className="progress-line"><span>{total-queue.length} / {total}</span><div className="meter"><div style={{width:100*(total-queue.length)/total+"%"}}/></div><span>{misses} {misses===1?ui("miss"):ui("misses")}</span></div>
   <div key={turn} className="sparkStage">
   {answer?<div role="status">
      <div className="outcomeBadge" data-outcome={answer==="hint"||answer==="late"?"notice":answer}>
        {answer==="right"?ui("✓ You got it"):answer==="late"?ui("Time’s up"):answer==="hint"?ui("Here’s the answer"):ui("✕ Not quite")}{answer!=="right"&&ui(" · Coming back soon")}
      </div>
      <strong lang="zh-Hans">{expected.word}</strong>
      <Melody word={expected}/><p>{gloss(expected)}</p>
      <Hear auto text={soundText(expected)} py={expected.py} label={ui("Replay")}/><Hear slow text={soundText(expected)} py={expected.py}/>
      <div><button className="primary" onClick={next}>{answer==="right"&&queue.length===1?ui("Finish level"):ui("Continue")} →</button></div>
   </div>:<>
     {spark&&!reverse?<><small>{retry?ui("One more try"):ui("Picture the sound")}</small><strong lang="zh-Hans">{word.word}</strong>
       {!show&&<><p>{ui("Say it aloud or in your head.")}</p><form className="recallForm" onSubmit={e=>{e.preventDefault();if(typed.trim())check(soundsLike(typed,word)?word:undefined)}}>
       <input autoComplete="off" autoCapitalize="none" spellCheck={false} aria-label={ui("Pronunciation from memory")} placeholder={ui("Optional · nǐ hǎo or ni3hao3")} value={typed} onChange={e=>type(e.target.value)}/>
       <button disabled={!typed.trim()} type="submit">{ui("Check")}</button></form>
       <small>{ui("Use 5 for a light tone and v for ü.")}</small>
       <div><button className="primary" onClick={()=>reveal(true)}>{ui("Show sound choices →")}</button></div>
       <button className="quiet" onClick={()=>check(undefined,true)}>{ui("Teach me")}</button></>}</>:
     rain?<><h2>{gloss(word)}</h2><button className="quiet" aria-pressed={paused} onClick={()=>pause(!paused)}>{paused?ui("Resume motion"):ui("Pause motion")}</button></>:
     <><p>{ui("Which word did you hear?")}</p>
     <Hear auto text={soundText(word)} py={word.py} label={ui("Play again")}/></>}
     {(!spark||reverse||show)&&<div className={rain?"fireRain":"soundOptions"}>
       {available.map((w,i)=><button key={w.id}
         style={rain?{animationPlayState:paused?"paused":"running",animationDuration:Math.max(5,10-level*.5)+"s",animationDelay:i*.12+"s"}:undefined}
         onAnimationEnd={rain&&w===word?()=>check():undefined} onClick={()=>check(w)}>
         {spark&&!reverse?w.py:w.word}</button>)}
     </div>}
   </>}
   </div>
 </div>
}
