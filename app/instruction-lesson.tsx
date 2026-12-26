import {useState} from "react";
import {pinyin} from "pinyin-pro";
import {chineseFor,lessons,useUI} from "./interface";
import {Hear} from "./voice";

export function InstructionLesson(){
 const ui=useUI();
 const cursor=ui.steps[ui.level-1],list=lessons[ui.level-1];
 const [review,choose]=useState<number>();
 const i=review??Math.min(cursor,list.length-1);
 const [guess,pick]=useState("");
 const [test,quiz]=useState(false);
 const key=list[i],han=chineseFor(key).replace(/ →$/,""),correct=guess===key;
 const choices=[key,list[(i+3)%list.length],list[(i+7)%list.length]];
 const slot=(i*7+ui.level)%3;
 choices.unshift(...choices.splice(slot));
 function reset(n?:number){choose(n);pick("");quiz(false)}
 return <section className="instructionLesson">
   <header>
    <div><small>Mandarin for this app · {cursor} / {list.length}</small>
     <h2 lang="zh-Hans">{han}</h2> <span>{pinyin(han)}</span>
     {!test&&<b>{key}</b>}
    </div>
    <div className="inline"><Hear text={han} label="Hear it"/>{!test&&<button className="secondary" onClick={()=>{choose(i);quiz(true)}}>Test me</button>}</div>
   </header>
   {test?<><p>Which action does this button perform?</p>
    <div className="inline">{choices.map(s=><button key={s} disabled={correct} data-grade={guess===s?(correct?"right":"wrong"):undefined}
      className="secondary" onClick={()=>{pick(s);if(s===key&&i===cursor)ui.advance(ui.level)}}>{s}</button>)}</div>
    <p role="status">{guess&&(correct?"✓ Correct! Look for "+han+" on the site.":"✕ "+guess+" is "+chineseFor(guess)+". Try again.")}</p>
    {correct&&<button className="primary" onClick={()=>reset()}>{cursor===list.length?"Done":"Next instruction →"}</button>}
   </>:<p>{ui.level===1?"Learn one button at a time. English stays visible.":"Mandarin comes first. Check the English beside each new instruction."}</p>}
   {cursor>0&&<details><summary>Review learned instructions</summary><div className="inline">{list.slice(0,cursor).map((s,n)=><button className="quiet" key={s} onClick={()=>reset(n)}>{chineseFor(s)} · {s}</button>)}</div></details>}
 </section>
}
