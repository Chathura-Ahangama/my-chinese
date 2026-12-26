import {useRef,useState,type PointerEvent} from "react";
import {createPortal} from "react-dom";
import {gloss,soundText} from "./deck";
import {useUI} from "./interface";
import {Hear} from "./playback";
import {Ink} from "./river";
import type {Entry} from "./study";

type Stroke={cell:number;path:string};
type Stage="trace"|"recall"|"compare";
const pageSize=5;

// One live path while the pen is down. Commit a stroke on release so only
// undoable ink lives in React, and the rest of the app stays idle.
function Square({cell,model,strokes,add,readOnly}:{
 cell:number;model?:string;strokes:Stroke[];add:(stroke:Stroke)=>void;readOnly:boolean
}){
 const wet=useRef<SVGPathElement>(null);
 const pen=useRef<{pointer:number;path:string;box:DOMRect}|null>(null);
 function point(e:PointerEvent,box:DOMRect){
   return Math.round(200*(e.clientX-box.left)/box.width)+" "+Math.round(200*(e.clientY-box.top)/box.height);
 }
 function begin(e:PointerEvent<SVGSVGElement>){
   if(readOnly||!e.isPrimary||e.button!==0||pen.current)return;
   const box=e.currentTarget.getBoundingClientRect();
   e.currentTarget.setPointerCapture(e.pointerId);
   const path="M"+point(e,box)+"l0 .1";
   pen.current={pointer:e.pointerId,path,box};
   wet.current?.setAttribute("d",path);
 }
 function move(e:PointerEvent<SVGSVGElement>){
   const line=pen.current;
   if(!line||e.pointerId!==line.pointer)return;
   line.path+="L"+point(e,line.box);
   wet.current?.setAttribute("d",line.path);
 }
 function end(e:PointerEvent<SVGSVGElement>){
   if(e.pointerId!==pen.current?.pointer)return;
   const {path}=pen.current;
   pen.current=null;
   wet.current?.removeAttribute("d");
   if(e.type==="pointerup")add({cell,path});
 }
 return <div className="practiceSquare">
   <span lang="zh-Hans">{model}</span>
   <svg viewBox="0 0 200 200" aria-hidden="true" onPointerDown={begin} onPointerMove={move}
     onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
     <path d="M0 0L200 200M200 0L0 200M100 0V200M0 100H200" stroke="#bb7561" strokeOpacity=".48" strokeDasharray="4 4"/>
     <g fill="none" stroke="#132e3b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
       {strokes.map((s,i)=>s.cell===cell&&<path key={i} d={s.path}/>)}
       <path ref={wet}/>
     </g>
   </svg>
 </div>;
}

function Worksheet({words}:{words:Entry[]}){
 const ui=useUI();
 const [zh,en]=words[0].examples[0];
 return createPortal(<section className="writingPrint">
   <header><h1>开口 · {ui.pair("Handwriting","汉字练习")}</h1><b>{ui.pair("Date","日期")} _________________</b></header>
   <p>{ui.pair("Read each word aloud. Trace it, copy it, then cover the model and write it from memory.","大声读出每个词。先描红，再临摹，最后遮住范字默写。")}</p>
   {words.map(w=>{
     const han=soundText(w);
     return <article key={w.id}>
       <div><b lang="zh-Hans">{w.word}</b> <strong>{w.py}</strong> <span>{gloss(w)}</span></div>
       <div className="paperSquares">{Array.from({length:12},(_,i)=><span lang="zh-Hans" key={i}>{han[i]}</span>)}</div>
     </article>;
   })}
   <footer>
     <h2>{ui.pair("Translate into Mandarin","翻译成中文")}</h2>
     <p lang="en">{en}</p>
     <div className="paperLines"/>
     <p>{ui.pair("Fold here to hide the example","沿虚线折叠，遮住例句")}</p>
     <b lang="zh-Hans">{zh}</b>
   </footer>
 </section>,document.body);
}

function Desk({words,close}:{words:Entry[];close:()=>void}){
 const ui=useUI();
 const [at,select]=useState(0);
 const [stage,setStage]=useState<Stage>("trace");
 const [overlay,showModel]=useState(false);
 const [strokes,setStrokes]=useState<Stroke[]>([]);
 const w=words[at],han=soundText(w),tracing=stage==="trace",compare=stage==="compare";
 const offset=Math.floor(at/pageSize)*pageSize;
 const batch=words.slice(offset,offset+pageSize);
 const end=at===words.length-1;
 function change(next:Stage,i=at){
   showModel(false);
   if(next!=="compare")setStrokes([]);
   select(i);
   setStage(next);
 }
 return <>
   <header className="brushHead">
     <span className="brushSeal" lang="zh-Hans" aria-hidden="true">字</span>
     <div><h2>{ui.pair("Handwriting","练字")}</h2>
       <small>HSK {w.level} · {at+1} / {words.length}</small></div>
     <button aria-label={ui("Close")} onClick={close}><Ink name="close"/></button>
   </header>
   <div className="brushFace" key={w.id}>
     <div className="brushCue">
       <div><strong>{w.py}</strong> <span>{gloss(w)}</span></div>
       <Hear text={han} py={w.py}/>
     </div>
     <p aria-live="polite">{tracing?ui.pair("Trace the pale characters, then try without a guide.","先描红，再试着默写。"):
       compare?ui.pair("Compare the shapes and spacing with the model.","对照范字，看看字形和间距。"):
       ui.pair("Write from memory, one character per square.","凭记忆写出来，每格一个字。")}</p>
     <div className="brushGrid" data-count={han.length} data-compare={compare} key={tracing?"trace":"recall"}>
       {Array.from(han,(char,cell)=><Square key={cell} cell={cell} model={tracing||overlay?char:undefined} readOnly={compare}
         add={s=>setStrokes(old=>[...old,s])} strokes={strokes}/>)}
     </div>
     {compare?<div className="brushAnswer"><button aria-pressed={overlay} onClick={()=>showModel(!overlay)}>
       <strong lang="zh-Hans">{w.word}</strong>{overlay?ui.pair("Hide guide","隐藏范字"):ui.pair("Overlay guide","叠加范字")}</button>
       <div lang="zh-Hans">{w.examples[0][0]}</div><Hear text={w.examples[0][0]}/></div>:
       <div className="inline centered brushEdit">
         <button disabled={!strokes.length} onClick={()=>setStrokes(old=>old.slice(0,-1))}>↶ {ui("Undo")}</button>
         <button disabled={!strokes.length} onClick={()=>setStrokes([])}>{ui("Clear")}</button>
       </div>}
     <div className="inline centered">
       {!tracing&&<button className="secondary" onClick={()=>change(compare?"recall":"trace")}>{compare?ui("Try again"):ui.pair("Trace again","再描一遍")}</button>}
       <button className="primary" onClick={()=>{
         if(!compare)change(tracing?"recall":"compare");
         else if(end)close();
         else change("trace",at+1);
       }}>{tracing?ui.pair("Write from memory","默写"):!compare?ui.pair("Compare","对照范字"):end?ui("Done"):ui("Next word")}</button>
     </div>
   </div>
   <footer className="brushFoot">
     <button onClick={()=>window.print()}><Ink name="Reading"/>{ui.pair("Print / PDF","打印或存为 PDF")} · {offset+1}{batch.length>1?"–"+(offset+batch.length):""}</button>
     {words.length>1&&<div>
       <button disabled={!at} aria-label={ui.pair("Previous word","上一个词")} onClick={()=>change("trace",at-1)}>←</button>
       <button disabled={end} aria-label={ui("Next word")} onClick={()=>change("trace",at+1)}>→</button>
     </div>}
   </footer>
   <Worksheet words={batch}/>
 </>;
}

export function Handwriting({items}:{items:Entry[]}){
 const ui=useUI();
 const modal=useRef<HTMLDialogElement>(null);
 const [words,start]=useState<Entry[]>();
 if(!items.some(w=>!w.frame))return null;
 return <>
   <button className="secondary openBrush" onClick={()=>{
     start(items.filter(w=>!w.frame));
     modal.current?.showModal();
   }}><Ink name="Sentences"/>{ui.pair("Handwriting","练字")}</button>
   <dialog ref={modal} className="brushDesk" aria-label={ui.pair("Handwriting","练字")} onClose={e=>{
     e.stopPropagation();
     start(undefined);
   }}>
     {words&&<Desk words={words} close={()=>modal.current?.close()}/>}
   </dialog>
 </>;
}
