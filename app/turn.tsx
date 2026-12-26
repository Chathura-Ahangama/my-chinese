import {useUI} from "./interface";
import {useState} from "react";
import { Entry, Progress, hasTarget, remix, scenes, status, wordForms } from "./study";
import { Chant,Hear,Recorder,Glyphs } from "./voice";
import {examplesByRule,matchingRule} from "./patterns";
import {dialogues} from "./dialogues";

type TurnProps={
  initialSample?:number; onScene?:()=>void; onLine?:(w:Entry,i:number)=>void;
  e:Entry; progress:Progress; practice:boolean; more:boolean; nextLabel:string;
  onNext:()=>void; onChoose:(e:Entry)=>void; onPractice:()=>void; onKnown:()=>void;
  onRated:(independent:boolean,line:string,sample:number)=>void;
  settings:(next:Partial<Progress>)=>void;
};
export function Turn({e,initialSample=0,onScene,onLine,progress,practice,more,nextLabel,onNext,onChoose,onPractice,onKnown,onRated,settings}:TurnProps){
 const ui=useUI();
  const [translation,revealEnglish]=useState(false);
  const english=ui.level>=4?translation:progress.english;
  const mark=progress.marks[e.id];
  const [step,setStep]=useState(practice?2:0);
  const [sample,setSample]=useState(practice && mark ? mark.example||0:initialSample);
  const [choice,setChoice]=useState(0);
  const [draft,setDraft]=useState(practice?mark?.saved||"":"");
  const [bookLine,setBookLine]=useState(practice && (!mark?.saved || mark.saved===e.examples[mark.example||0][0]));
  const [showTip,setTip]=useState(false);
  const [hint,setHint]=useState(false);
  const [reveal,setReveal]=useState(false);
  const [won,setWon]=useState(false);
  const [edit,setEdit]=useState(false);
  const [saved,setSaved]=useState(false);
  const [zh,en]=e.examples[sample];
  const isRule=!!e.frame;
  const scene=sample===0?scenes[e.id]:undefined;
  const change=remix(e,zh,sample);
  const hasSwap=change.lines.length>0;
  const usingOwn=edit || !!draft;
  const current=bookLine && step>=2?zh:usingOwn?draft.trim():change.lines[choice]||zh;
  const valid=!!current && /[一-鿿]/.test(current)&&hasTarget(e,current);
  const memory=practice&&draft?dialogues.find(s=>s.id===e.id)?.variants.find(v=>v.answer===draft):undefined;
  const ask=memory?.question||scene?.ask;
  const count= e.id==="1-240" ? ["一","两","三","四"].findIndex(w=>current.includes(w+"张"))+1:0;
  const recall = bookLine;
  const target=recall?zh:current||zh;
  const clue=memory?.cue||({ "你好！":"Say hello.","你好吗？":"Ask how they are.","我不忙，你呢？":"Say you’re free and return the question." } as Record<string,string>)[practice?draft:""]||(recall?en:count?`Ask for ${count} admission ticket${count===1?"":"s"}.`:usingOwn?
    (practice?"Use “"+(e.frame?e.word:e.meaning.replace(/^\w+: /,""))+"” in your own sentence.":"Say your version from memory."):
    e.gloss?"Change the example using “"+e.gloss+"”.":hasSwap?"Use the new version you just made.":en);
  const go=(s:number)=>{setBookLine(s===2&&step===0);setStep(s);setTip(false);setHint(false);setReveal(false)};
  function selectExample(i:number){setSample(i);setDraft("");setChoice(0);setEdit(false);go(0)}
  function speak(independent:boolean){
    if(won||!valid)return;
    onRated(independent,target,sample);
    setWon(true);setStep(3);
  }
  const rule=isRule?e:matchingRule(zh,e.level);
  const related=isRule?examplesByRule.get(e.id)?.slice(0,3):undefined;
  const dialogue=dialogues.find(d=>d.id===e.id);
  const tools=<div className="inline toggles">
    <button aria-pressed={progress.pinyin} onClick={()=>settings({pinyin:!progress.pinyin})}>{ui("Pinyin")}</button>
    <button aria-pressed={english} onClick={()=>ui.level>=4?revealEnglish(!english):settings({english:!english})}>{ui("English")}</button>
  </div>;
  return <section className="lesson surface" aria-label={ui("Speaking lesson")}>
    {!won&&<div className="steps">{[isRule?"Pattern":"Book line","Remix","Speak"].map((s,i)=>
        <button key={i} aria-current={step===i?"step":undefined} onClick={()=>{if(step!==i)go(i)}} disabled={i===2&&step===1&&!valid}>
        <b>{step>i?"✓":i+1}</b>{ui(s)}</button>)}</div>}
    <div className="inside">
      {step===0&&<>
        <div className="row">
          <span className="meta">HSK {e.level} <i/> {isRule?ui("Pattern"):ui("Word")} {e.n} <i/> {ui("p.")} {e.page}</span>{tools}
        </div>
        <div className="focus"><strong lang="zh-Hans"><Glyphs text={e.word} entry={e}/></strong> {progress.pinyin&&e.py&&<span>{e.py}</span>}{(english||isRule)&&<span className="meaning">{isRule?ui(e.meaning):e.meaning}</span>}</div>
        {e.examples.length>1&&<div className="inline centered examples">{e.examples.map((_,i)=><button key={i} aria-pressed={i===sample} onClick={()=>selectExample(i)}>{ui("Example")} {i+1}</button>)}</div>}
        <Chant entry={e} text={zh} show={progress.pinyin} accent={isRule?change.from:undefined}/>
        {english&&<p className="translation">{en}</p>}
        <div className="actions">
          <Hear text={zh}/><Hear text={zh} slow/>
          <button className="primary" onClick={()=>{go(1);if(!hasSwap&&!usingOwn){setEdit(true);setDraft(zh)}}}>{ui("Make it yours")} <span>→</span></button>
        </div>
        <div className="foot">
          <button className="quiet" onClick={()=>setTip(!showTip)} aria-expanded={showTip}>{showTip?ui("Hide tip"):ui("Remix tip")} <span>{showTip?"−":"+"}</span></button>
          {mark?<span className="done">✓ {ui(status(mark))}</span>:<button className="quiet" onClick={onKnown}>+ {isRule?ui("Save rule"):ui("I know this word")}</button>}
        </div>
        {showTip&&<div className="tip">
          <b lang="zh-Hans"><Glyphs text={change.from?zh.replaceAll(change.from,"〔 … 〕"):zh}/></b>
          <p>{scene?.tip|| (isRule?ui(e.meaning):change.from?ui("Keep the highlighted word. Choose another phrase for the gap, then say the sentence."):ui("Keep the focus word and change one detail about the person, place or action."))}</p>
          
        </div>}
        {rule&&<div className="grammarLens">
          <small>{isRule?ui("Change one piece"):ui("Related pattern · HSK ")+rule.level}</small>
          <b>{isRule?zh.replaceAll(change.from,"＿＿"):rule.word}</b>
          <p>{isRule?change.from+" → "+e.swap+" · "+e.gloss:ui(rule.meaning)}</p>
          {!isRule&&<button className="link" onClick={()=>onChoose(rule)}>{ui("Try this pattern →")}</button>}
          {!!related?.length&&<details><summary>{ui("See it in the book")}</summary>
          {related.map(({word,sample})=><button key={word.id+":"+sample} onClick={()=>onLine?.(word,sample)}>{word.examples[sample][0]} →</button>)}</details>}
        </div>}
        {!rule&&<div className="grammarLens"><small>{ui("Build around")} {e.word}</small><b>{change.from?zh.replaceAll(change.from,"＿＿"):zh.replace(e.word,"＿＿")}</b><p>{scene?.tip||(change.from?ui("Keep the surrounding words. Try ")+change.choices[0]+ui(" in the gap."):ui("Cover the focus word. Say the whole line, then change a detail about yourself."))}</p></div>}
        {dialogue&&onScene&&<button className="link" onClick={onScene}>{ui("Act it out ·")} {ui(dialogue.title)} →</button>}
      </>}
      {step===1&&<>
        <div className="row"><span className="eyebrow">{ui("Your version")}</span>{tools}</div>
        <h2>{scene?.twist|| (isRule?ui("Try the same pattern with a new detail."):ui("Change one detail. Make it true for you."))}</h2>
        <p className="description">{scene?.tip||e.meaning}</p>
        {hasSwap&&<div className="choices">{change.choices.map((s,i)=><button key={s} aria-pressed={!usingOwn&&i===choice} onClick={()=>{setChoice(i);setEdit(false);setDraft("")}}>
          <span lang="zh-Hans">{s}</span>{e.gloss&&<small>{e.gloss}</small>}</button>)}</div>}
        {!hasSwap&&!usingOwn&&<p className="description">{ui("Open the editor and replace any part around")} {e.word}.</p>}
        {usingOwn&&<label className="edit">{ui("Your Mandarin sentence")}
          <textarea lang="zh-Hans" rows={2} maxLength={240} value={draft} onChange={ev=>{setEdit(true);setDraft(ev.target.value)}}/>
          {!valid&&<small>{isRule?ui("Write a sentence in Mandarin."):ui("Include ")+wordForms(e.word)[0]+ui(" in your line.")}</small>}
        </label>}
        {current&&<Chant text={current} entry={e} show={progress.pinyin} accent={!usingOwn&&hasSwap?change.choices[choice]:undefined}/>}
        {english&&count>0&&<p className="translation">{ui("I want to buy")} {count===1?ui("one ticket"):count+ui(" tickets")}.</p>}
        <div className="actions">
          {valid&&<Hear text={current}/>}
          <button className="secondary" onClick={()=>{setEdit(!usingOwn);setDraft(usingOwn?"":current)}}>{usingOwn?ui("Use example"):ui("Edit freely")}</button>
          <button className="primary" disabled={!valid} onClick={()=>{if(!hasSwap&&!usingOwn){setEdit(true);setDraft(zh)}else go(2)}}>{!hasSwap&&!usingOwn?ui("Write my line"):ui("Hide & speak")} →</button>
        </div>
        <small className="attribution">{ui("Keep the pattern as a guide. Check your own changes as you speak.")}</small>
      </>}
      {step===2&&<>
        <span className="eyebrow">{practice?ui("Practice · HSK ")+e.level:ui("Your turn")} {ask?"· "+ui(scene?.title):""}</span>
        {ask&&!recall?<><Chant text={ask} show={progress.pinyin} small/><Hear text={ask}/></>:null}
        <h2>{recall?clue:ui(clue)}</h2>
        {practice&&recall&&<p className="description">{ui("Say the Mandarin sentence, then compare it with the example.")}</p>}
        {!reveal&&<><button className="link" onClick={()=>setHint(true)}>{hint?ui("Hint · ")+e.word+" "+e.py:ui("Show a hint")}</button></>}
        <Recorder key={target} target={target}/>
        {!reveal?<button className="primary" onClick={()=>setReveal(true)}>{ui("Check my reply →")}</button>:<>
          <div className="tip compare">
            <span className="eyebrow">{recall?isRule?ui("Pattern example"):ui("Book line"):usingOwn?ui("Your line"):ui("One possible reply")}</span>
            <Chant entry={e} text={target} show={progress.pinyin} small/>
            <Hear text={target}/>
          </div>
          <div className="actions">
            <button className="secondary" onClick={()=>{setReveal(false)}}>{ui("Retry")}</button>
            <button className="secondary" onClick={()=>speak(false)}>{ui("I needed help")}</button>
            {!hint&&<button className="primary" onClick={()=>speak(true)}>{ui("I said it unaided")}</button>}
          </div>
        </>}
        <small className="attribution">{ui("Self-check · no automated pronunciation score")}</small>
      </>}
      {step===3&&<div className="success" role="status">
        <div className="lantern-burst" aria-hidden>{["灯","灯","灯","灯","灯"].map((_,i)=><i key={i}/>)}</div>
        <span className="eyebrow">{ui("Lantern lit ·")} {ui(status(mark))}</span>
        <h2>{count&&!recall?ui("The gate opens."):practice?ui("Back in your own words."):ui("You said it!")}</h2>
        {count>0&&!recall&&<div className="tickets">{Array.from({length:count},(_,i)=><span lang="zh-Hans" key={i}>门票 <b>✦</b></span>)}</div>}
        {scene&&!recall&&<p lang="zh-Hans"><Glyphs text={scene.reply}/></p>}
        <Chant entry={e} text={target} show={progress.pinyin} small/>
        <p className="description">{isRule?ui("Saved to grammar practice."):ui("Saved to Practice.")} {mark?.helped?ui("Try it again in ten minutes."):mark?.streak===1?ui("Try it again tomorrow."):ui("Your next review is scheduled.")}</p>
        <div className="actions">
          {dialogue&&onScene&&<button className="secondary" onClick={onScene}>{ui("Act it out →")}</button>}
          <button className="secondary" onClick={()=>{setWon(false);go(1)}}>{ui("Another version")}</button>
          <button className="primary" onClick={more?onNext:onPractice}>{more?ui(nextLabel):ui("Open Practice")} →</button>
        </div>
      </div>}
      {step===1&&mark?.saved&&mark.saved!==draft&&<button className="link" onClick={()=>{setDraft(mark.saved||"");setEdit(true);setSaved(true)}}>{saved?ui("Restore saved line"):ui("Use my saved line")}</button>}
    </div>
  </section>;
}
