import {useUI} from "./interface";
import {useRef,useState} from "react";
import {gloss,shuffled,soundText} from "./deck";
import type {Entry} from "./study";
import {Hear,Chant} from "./voice";
import {Ink} from "./river";

export function WordLantern({pool,grow}:{pool:Entry[];grow:(word:Entry)=>void}){
 const ui=useUI();
 const dialog=useRef<HTMLDialogElement>(null);
 const [deck,deal]=useState<Entry[]>([]);
 const [show,reveal]=useState(false);
 const w=deck[0];
 function draw(){
   const next=deck.length>1?deck.slice(1):shuffled(pool);
   if(next.length>1&&next[0]===w)next.push(next.shift()!);
   deal(next);reveal(false);
 }
 return <>
   <button className="skyWord" onClick={()=>{draw();dialog.current?.showModal()}} aria-label={ui("Catch a word from my collection")}>
    <svg viewBox="0 0 72 102" aria-hidden="true">
     <defs>
       <radialGradient id="glowPaper" cy=".8" r=".78"><stop stopColor="#fff9ad"/><stop offset=".38" stopColor="#ffc45a"/><stop offset=".78" stopColor="#ed6124"/><stop offset="1" stopColor="#ac2819"/></radialGradient>
     </defs>
     <path d="M7 16Q36 3 65 16L55 76Q36 83 17 76Z" fill="url(#glowPaper)" stroke="#ffbf5e" strokeWidth="2"/>
     <path d="M8 16Q36 22 64 16M18 13 25 77M54 13 47 77M15 68Q36 73 57 68" fill="none" stroke="#af3622" opacity=".58" strokeWidth="2"/>
     <path d="M29 81 36 94 43 81" fill="#ffb154"/>
     <path d="M17 76Q36 81 55 76" fill="none" stroke="#ffda84" strokeWidth="4"/>
     <text x="36" y="53" textAnchor="middle" fontSize="22" fill="#7d2d13" lang="zh-Hans">词</text>
    </svg>
    <span>{ui("Catch a word")}</span>
   </button>
   <dialog className="catchSheet" ref={dialog} aria-label={ui("Catch a word")} onClose={()=>reveal(false)}>
    <div className="row"><span className="eyebrow">{ui("From your words · HSK")} {w?.level}</span>
     <button onClick={()=>dialog.current?.close()} aria-label={ui("Close word")}><Ink name="close"/></button></div>
    {w&&<div key={w.id}>
     <h2 lang="zh-Hans">{w.word}</h2>
     {show?<><p>{w.py} · {gloss(w)}</p>
       <Hear text={soundText(w)} py={w.py} auto/>
       <div className="catchLine">
        <Chant text={w.examples[0][0].replace(/[（）()]/g,"")} entry={w} show small/>
        <p>{w.examples[0][1]}</p><Hear text={w.examples[0][0]} label={ui("Hear sentence")}/>
       </div>
       <button className="primary" onClick={()=>{dialog.current?.close();grow(w)}}>{ui("Use in Sentence garden →")}</button></>:
       <><p>{ui("Say it aloud. What does it mean?")}</p><button className="primary" onClick={()=>reveal(true)}>{ui("Reveal & listen")}</button></>}
     {pool.length>1&&<button className="quiet" onClick={draw}>{ui("Another word")}</button>}
    </div>}
   </dialog>
 </>
}
