import { useState } from "react";
import type { Entry } from "./study";
import { soundText } from "./deck";
import { Hear, Glyphs } from "./voice";

export function WordCard({entry,known,total,learn,back,skip,games}:{entry:Entry;known:boolean;total:number;learn:()=>void;back?:()=>void;skip?:()=>void;games:()=>void}){
  const [hidden,setHidden]=useState(false);
  return <section className="surface lesson single">
    <div className="row"><span className="meta">HSK {entry.level} <i/> Word {entry.n} <i/> p. {entry.page}</span>
      <span className={known?"done":"eyebrow"}>{known?"✓ Studied":"New word"}</span>
    </div>
    <div className="word-face"><small className="tap-tip">Tap a character for sound & meaning</small>
      <h2 lang="zh-Hans"><Glyphs text={entry.word} entry={entry}/></h2>
      {hidden?<button className="secondary" onClick={()=>setHidden(false)}>Show reading & meaning</button>:
        <><p className="reading">{entry.py}</p><p className="definition">{entry.meaning.split(/ (?=[A-Z][a-z]+: )/).map((part,i)=>{
          const match=part.match(/^([A-Za-z ]+): (.+)$/);
          return <span key={i}>{match?<><small>{match[1]}</small> {match[2]}</>:part}</span>
        })}</p></>}
    </div>
    <div className="inline centered"><Hear py={entry.py} text={soundText(entry)}/><Hear py={entry.py} text={soundText(entry)} slow/>
      {!hidden&&<button className="quiet" onClick={()=>setHidden(true)}>Hide hints</button>}</div>
    <div className="actions">
      <button className="secondary" disabled={!back} onClick={back}>← Back</button>
      <button className="primary" onClick={known?(skip||games):learn}>{known?(skip?"Next word →":"Play games →"):(skip?"Studied · next →":"Mark studied")}</button>
      {!known&&skip&&<button className="quiet" onClick={skip}>Skip</button>}
    </div>
    <div className="word-games"><span aria-live="polite">{total===0?"Study a word to open Sentence garden.":total===1?"Sentence garden is ready.":total+" studied across your books"}</span>
      <button className="link" onClick={games}>Games →</button></div>
  </section>
}
