import {useUI} from "./interface";
import {useRef,useState} from "react";
import {gloss,shuffled,soundText,type Deal} from "./deck";
import {shift,assess} from "./orders";
import type {Entry} from "./study";
import type {Attempt} from "./memory";
import {Hear} from "./voice";
import "./night-orders.css";

function Guest({index,happy}:{index:number;happy:boolean}){
 const fur=["#ffb564","#ede4ce","#9bc5d0","#d59a80"][index%4];
 return <svg className="nightGuest" viewBox="0 0 120 96" aria-hidden="true">
   <path fill={fur} d="M16 54 20 8Q21 2 27 6L49 22Q60 19 73 22L94 6Q100 2 101 10L104 54Q109 89 60 89T16 54"/>
   <path fill="#eb7964" d="M26 16 40 26 25 33M94 16 80 26 95 33"/>
   <ellipse cx="60" cy="67" rx="31" ry="19" fill="#fff3da"/>
   <g stroke="#412537" strokeWidth="3.5" strokeLinecap="round" fill="none">
    <path d={happy?"M31 51q6-11 12 0m34 0q6-11 12 0":"M37 45v6m46-6v6"}/>
    <path d="M57 58h6l-3 3zM60 62q-5 10-11 3m11-3q5 10 11 3"/>
    <path strokeWidth="2" d="M26 60 8 57m18 9L9 70m85-10 18-3m-18 9 17 4"/>
   </g>
   {[32,88].map(x=><ellipse key={x} cx={x} cy="86" rx="13" ry="9" fill="#fff3da"/>)}
 </svg>
}

type Props={round:Deal;onDone:(errors:number)=>void;remember:(a:Attempt)=>void};
export function NightOrders({round,onDone,remember}:Props){
 const ui=useUI();
 const {cards,level}=round;
 const [queue,setQueue]=useState(()=>shift(cards,level));
 const [menu,setMenu]=useState(round.columns[0]);
 const [picks,setPicks]=useState<Entry[]>([]);
 const [line,setLine]=useState(-1);
 const [hint,setHint]=useState(false);
 const [result,setResult]=useState<"served"|"practice"|"miss">();
 const [errors,setErrors]=useState(0);
 const [combo,setCombo]=useState(0);
 const history=useRef(new Map<string,Attempt["result"]>());
 const ticket=queue[0];
 const {words,translate,retry}=ticket;
 const done=cards.length-queue.length;
 const served=result==="served"||(result==="practice"&&retry===true);
 const complete=done+Number(served);
 const full=picks.length===words.length;
 const label=(word:Entry)=>translate?gloss(word):word.word;
 const audio={text:words.map(soundText).join("\n"),py:words.map(w=>w.py).join("\n")};
 function serve(){
   if(!full||result)return;
   const {attempts,correct}=assess(ticket,picks,hint,history.current);
   attempts.forEach(remember);
   setResult(!correct?"miss":hint?"practice":"served");
   setCombo(correct&&!hint?combo+1:0);
   if(!correct||(hint&&!retry))setErrors(errors+1);
 }
 function next(){
   const rest=queue.slice(1);
   if(!served)rest.splice(2,0,{...ticket,retry:true});
   if(!rest.length){onDone(errors);return}
   setQueue(rest);setMenu(shuffled(cards));setPicks([]);setLine(-1);setResult(undefined);setHint(false);
 }
 return <div className="nightShift">
   <div className="nightStats">
    <span>{complete}/{cards.length} {ui("served")}</span>
    <div aria-hidden="true">{cards.map((w,i)=><i key={w.id} className={i<complete?"lit":""}/>)}</div>
    <span>×{combo} {ui("streak")}</span>
   </div>
   <div className="nightCounter" key={done+errors+":"+!!result}>
    <Guest index={done+errors-Number(!!result&&!served)} happy={served}/>
    <div>
     <b className={result?"outcomeBadge":undefined} data-outcome={result&&(served?"right":result==="miss"?"wrong":"notice")}>
       {served?ui("✓ 谢谢！ · Thank you!"):result==="miss"?ui("✕ Check the order"):result==="practice"?ui("Practice round"):retry?ui("Return guest"):queue.length===1?ui("Last call"):translate?ui("Special order"):ui("Table ")+(done+1)}
     </b>
     <p>{result?served?ui("Say it back with the guest."):ui("This order will come back."):translate?ui("Pick the English meanings"):ui("Pick the Chinese words")}</p>
     <Hear {...audio} gapMs={240} auto={!result} label={ui("Replay")} onLine={setLine}/>
     <Hear {...audio} gapMs={600} slow onLine={setLine}/>
    </div>
   </div>
   {result?<div role="status">
    <div className="nightReceipt">{words.map((word,i)=>
     <div key={i} className={(line===i?"speaking ":"")+(picks[i]===word?"":"incorrect")}>
       <b>{i+1}</b>
       <div><strong lang="zh-Hans">{word.word}</strong> {word.py} <span>· {gloss(word)}</span>
       {picks[i]!==word&&<p>{ui("You picked")} {picks[i].word} · {picks[i].py} · {gloss(picks[i])}</p>}</div>
       <Hear text={soundText(word)} py={word.py} label={ui("Hear ")+(i+1)}/>
     </div>)}</div>
    <button className="nightServe" onClick={next}>{complete===cards.length?ui("Finish shift"):queue.length===1?ui("Try again"):ui("Next guest")} →</button>
   </div>:<>
    <div className="nightTray" aria-label={ui("Your tray")}>
     {words.map((word,i)=><button key={i} disabled={!picks[i]} aria-current={i===line?"step":undefined}
       aria-label={picks[i]?ui("Remove ")+label(picks[i]):ui("Slot ")+(i+1)} onClick={()=>setPicks(picks.filter((_,j)=>i!==j))}>
       {picks[i]?label(picks[i]):i+1}{hint&&<small>{word.py}</small>}
     </button>)}
    </div>
    <div className={"nightMenu"+(translate?" english":"")}>
     {menu.map(w=><button key={w.id} disabled={full} lang={translate?"en":"zh-Hans"} onClick={()=>setPicks([...picks,w])}>{label(w)}</button>)}
    </div>
    <div className="nightActions">
      <button disabled={hint} onClick={()=>setHint(true)}>{ui("Pinyin hint")}</button>
      <button className="nightServe" disabled={!full} onClick={serve}>{ui("Serve")} {picks.length}/{words.length} →</button>
    </div>
    <p>{hint?retry?ui("Use the pinyin to finish this retry."):ui("Hint used · this guest will return."):ui("Repeats allowed · tap a filled slot to remove it.")}</p>
   </>}
 </div>
}
