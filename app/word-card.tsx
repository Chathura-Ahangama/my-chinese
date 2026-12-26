import {useUI} from "./interface";
import { useState } from "react";
import type { Entry } from "./study";
import { soundText } from "./deck";
import { Hear, Glyphs } from "./voice";
import { Handwriting } from "./handwriting";

export function WordCard({entry,known,total,learn,back,skip,games}:{entry:Entry;known:boolean;total:number;learn:()=>void;back?:()=>void;skip?:()=>void;games:()=>void}){
 const ui=useUI();
  const [hidden,setHidden]=useState(ui.level>=4);
  return <section className="surface lesson single">
    <div className="row"><span className="meta">HSK {entry.level} <i/> {ui("Word")} {entry.n} <i/> {ui("p.")} {entry.page}</span>
      <span className={known?"done":"eyebrow"}>{known?ui("✓ Studied"):ui("New word")}</span>
    </div>
    <div className="word-face"><small className="tap-tip">{ui("Tap a character for sound & meaning")}</small>
      <h2 lang="zh-Hans"><Glyphs text={entry.word} entry={entry}/></h2>
      {hidden?<button className="secondary" onClick={()=>setHidden(false)}>{ui("Show reading & meaning")}</button>:
        <><p className="reading">{entry.py}</p><p className="definition">{entry.meaning.split(/ (?=[A-Z][a-z]+: )/).map((part,i)=>{
          const match=part.match(/^([A-Za-z ]+): (.+)$/);
          return <span key={i}>{match?<><small>{match[1]}</small> {match[2]}</>:part}</span>
        })}</p></>}
    </div>
    <div className="inline centered"><Hear py={entry.py} text={soundText(entry)}/><Hear py={entry.py} text={soundText(entry)} slow/>
      <Handwriting items={[entry]}/>
      {!hidden&&<button className="quiet" onClick={()=>setHidden(true)}>{ui("Hide hints")}</button>}</div>
    <div className="actions">
      <button className="secondary" disabled={!back} onClick={back}>{ui("← Back")}</button>
      <button className="primary" onClick={known?(skip||games):learn}>{known?(skip?ui("Next word →"):ui("Play games →")):(skip?ui("Studied · next →"):ui("Mark studied"))}</button>
      {!known&&skip&&<button className="quiet" onClick={skip}>{ui("Skip")}</button>}
    </div>
    <div className="word-games"><span aria-live="polite">{total===0?ui("Study a word to open Sentence garden."):total===1?ui("Sentence garden is ready."):total+ui(" studied across your books")}</span>
      <button className="link" onClick={games}>{ui("Games →")}</button></div>
  </section>
}
