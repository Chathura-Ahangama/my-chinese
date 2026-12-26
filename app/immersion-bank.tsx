import {useState,type Dispatch,type SetStateAction} from "react";
import {useUI} from "./interface";
import {challenges,listening,menu,nextSeries,seriesKey,thinking,type Activity,type Challenge} from "./immersion";
import {drills} from "./book-reading";
import {mail} from "./postcards";
import {learn,type Progress} from "./study";
import {Chant,Hear,Recorder} from "./voice";
import {quiet} from "./playback";
import {shuffled} from "./deck";
import {Ink} from "./river";

type Props={p:Progress;update:Dispatch<SetStateAction<Progress>>;think:boolean;children:React.ReactNode;header:React.ReactNode};
type Session={mode:Activity;slot:number;cards:(Challenge&{retry?:boolean})[];total:number;turn:number;score:number};
const icons={radio:"Listening",transcript:"Reading",clock:"calendar",price:"City",where:"search",basket:"garden",later:"review",memory:"Think"} as const;
function top(){window.scrollTo({top:0,behavior:"instant"})}

export function ActivityBank({p,update,think,children,header}:Props){
 const ui=useUI(),level=p.active;
 const [round,set]=useState<Session>();
 const [choice,pick]=useState("");
 const [show,flip]=useState(false);
 const [slots,select]=useState<Partial<Record<Activity,number>>>({});
 function open(mode:Activity,slot:number){
   quiet();
   const cards=challenges(mode,level,slot);
   set({mode,slot,cards,total:cards.length,turn:0,score:0});
   pick("");flip(false);top();
 }
 function exit(){quiet();set(undefined);top()}
 if(!round)return <>{header}<div className="bankGrid">
   {(think?thinking:listening).map(mode=>{
     const [zh,en,tip,help]=menu[mode];
     const {index,done,total}=nextSeries(mode,level,p.log);
     const available=mode==="radio"?mail[level-1]:mode==="transcript"?drills[level-1]:undefined;
     const slot=slots[mode]??index;
     const label=ui.pair(en,zh);
     return <article key={mode} className="bankCard" data-mode={mode}>
       <button onClick={()=>open(mode,slot)}>
         <span><i><Ink name={icons[mode]}/></i><small>{ui.level<3?zh:"HSK "+level}　{total===1?(done?"✓":""):done+" / "+total}</small></span>
         <strong>{label} →</strong><span>{ui.pair(help,tip)}</span>
       </button>
       {available&&<select aria-label={label} value={slot} onChange={e=>select({...slots,[mode]:+e.target.value})}>
         {available.map((item,i)=><option key={item.id} value={i}>{p.log[seriesKey(mode,level,i)]?"✓ ":""}{i+1} · {ui(item.title)}</option>)}
       </select>}
     </article>;
   })}
 </div>{children}</>;

 const {mode,slot,score,cards,turn,total}=round;
 const card=cards[0],correct=card&&choice===card.answer;
 const previewing=card?.preview&&!show;
 const [zh,en]=menu[mode];
 const title=ui.pair(en,zh);
 const progress=nextSeries(mode,level,p.log);
 function answer(value:string,now:number){
   if(choice||!card)return;
   pick(value);quiet();
   if(!think&&!card.retry){
     update(prev=>learn(prev,now,{source:"Listening",skill:"listening",id:"",result:value===card.answer?"clear":"miss"}));
   }
 }
 function next(){
   if(!choice||!round)return;
   quiet();
   const rest=cards.slice(1);
   if(!correct&&!card.retry)rest.splice(Math.min(2,rest.length),0,{...card,retry:true,options:shuffled(card.options)});
   if(!rest.length){
     const when=Date.now();
     update(prev=>({...prev,log:{...prev.log,[seriesKey(mode,level,slot)]:when}}));
     select(prev=>({...prev,[mode]:undefined}));
   }
   set({...round,cards:rest,turn:turn+1,score:score+Number(!!correct&&!card.retry)});
   pick("");flip(false);top();
 }
 if(!card)return <div className="earTask bankResult">
   <small>{title} · HSK {level}</small>
   <h1>{score} / {total}</h1><p>{ui("First try ·")} {turn-total} {ui("retries")}</p>
   {progress.total>1&&<p>{progress.done} / {progress.total} {ui.pair("completed","已完成")}</p>}
   <div className="inline centered">
     <button className="primary" onClick={()=>open(mode,progress.index)}>{mode==="radio"?ui.pair("Next story","下一个故事"):mode==="transcript"?ui("Next pack"):ui("Another round")} →</button>
     {progress.total>1&&<button className="secondary" onClick={()=>open(mode,slot)}>{ui("Replay")}</button>}
     <button className="secondary" onClick={exit}>{ui("Done")}</button>
   </div>
 </div>;
 return <div key={mode+"-"+slot+"-"+turn} className="earTask bankTask">
   <div className="row"><small>HSK {level} · {title} · {card.retry?ui.pair("Try again","再试一次"):total-cards.filter(c=>!c.retry).length+1+" / "+total}</small>
     <button className="quiet" aria-label={ui("Exit exercise")} onClick={exit}>✕</button></div>
   <div className="bankPrompt">
     {previewing?<><h2>{ui.pair("Remember the order","记住顺序")}</h2><div className="objectRow">{card.preview}</div>
       <button className="primary" onClick={()=>flip(true)}>{ui.pair("Hide the shelf","藏起来")} →</button></>:
     think?<>{card.picture&&<div className="objectRow">{card.picture}</div>}
       <Chant text={card.text} small show={ui.level<=2}/><Hear text={card.text}/></>:
     <><h2>{card.prompt?ui(card.prompt):mode==="clock"?ui.pair("When does the train leave?","火车几点出发？"):mode==="price"?ui.pair("How much do you pay?","要付多少钱？"):ui("Which sentence did you hear?")}</h2>
       <div className="inline centered"><Hear text={card.audio??card.text} auto label={mode==="radio"?ui.pair("Play story","听故事"):ui("Listen")}/>
         <Hear text={card.audio??card.text} slow/></div></>}
   </div>
   {!previewing&&<div className={"earChoices"+(mode==="basket"||mode==="where"?" visualChoices":"")}>
     {card.options.map(value=><button key={value} disabled={!!choice} className={!choice?"":value===card.answer?"yes":choice===value?"no":""} onClick={()=>answer(value,Date.now())}>{value}</button>)}
   </div>}
   {choice&&<div className="earCheck" data-outcome={correct?"right":"wrong"} role="status">
     <b>{correct?ui("✓ Got it"):ui.pair("✕ Correct answer","✕ 正确答案")+" · "+card.answer}</b>
     {!think&&<Chant small text={card.text} show/>}
     <p>{card.explanation}</p>
     {card.tip&&!correct&&<p className="bankTip">{ui.pair(...card.tip)}</p>}
     <Hear text={card.text} auto={!correct} label={ui("Replay")}/> <button className="primary" onClick={next}>{ui("Continue")} →</button>
     <details><summary>{ui("Try it aloud · optional pronunciation check")}</summary><Recorder target={card.text}/></details>
   </div>}
 </div>;
}
