import {useUI} from "./interface";
import {useState,useRef,useEffect,type PointerEvent} from "react";
import {Chant,Hear} from "./voice";
import {index} from "./study";

const packs=[
 {title:"Meet at the gate",icon:"好",ids:["1-271","1-138","1-227"],phrases:[
 ["Hello!","你好！","Put 你 (you) and 好 (good) together. The first third tone rises before the second."],
 ["How are you?","你好吗？","The little 吗 changes a greeting into a question. Give it a light ending."]],
 rule:"Ask a yes–no question",pattern:"Statement + 吗？",example:"你忙吗？",english:"Are you busy?",gap:"你好＿？",correct:2,options:["的","了","吗","和"],
 hint:"女 on the left, 子 on the right. Trace the left side first.",paths:["M32 10 L19 56 L43 73","M43 32 Q39 75 9 88","M7 40 L48 35","M51 21 L86 17 L67 40","M64 37 Q75 49 70 83 Q69 94 56 83","M44 56 L94 51"]},
 {title:"Tea by the river",icon:"一",ids:["1-427","1-17","1-36","1-423"],phrases:[
 ["One cup of tea","一杯茶","杯 counts cups. Before the first tone in 杯, 一 is pronounced yì."],
 ["I’d like a cup of tea.","我要一杯茶。","Put 我要 in front of your order. Try saying it to the tea seller."]],
 rule:"Order by the cup",pattern:"Number + 杯 + drink",example:"我要一杯水。",english:"I’d like a glass of water.",gap:"我要一＿茶。",correct:0,options:["杯","张","只","本"],
 hint:"一 means one. Sweep from left to right in a single stroke.",paths:["M10 53 L90 48"]},
 {title:"Tickets for friends",icon:"三",ids:["1-311","1-240"],phrases:[
 ["Three admission tickets","三张门票","张 counts flat things, including tickets. Say the number before 张."],
 ["I’d like to buy three tickets.","我要买三张门票。","买 means buy. Keep the order together and change the number to invite another friend."]],
 rule:"Count paper tickets",pattern:"Number + 张 + 门票",example:"我要买两张门票。",english:"I’d like to buy two tickets.",gap:"我要买三＿门票。",correct:1,options:["个","张","杯","本"],
 hint:"三 means three. Work from top to bottom. The last stroke is the longest.",paths:["M21 21 L79 19","M26 49 L74 47","M10 80 L90 77"]}
];
type Pack=typeof packs[number];
const stages=["Phrases","Pattern","Writing","Recall","Finish"];
const phases=[0,0,0,1,1,2,2,2,3,4];

function Trace({pack,finish}:{pack:Pack;finish:(success:boolean)=>void}){
 const ui=useUI();
 const [count,set]=useState(0);
 const [msg,say]=useState("");
 const drawing=useRef<number[]>([]);
 const paths=useRef<(SVGPathElement|null)[]>([]);
 function point(e:PointerEvent<SVGSVGElement>){
   const r=e.currentTarget.getBoundingClientRect();
   return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];
 }
 function end(e:PointerEvent<SVGSVGElement>){
   const path=paths.current[count];
   if(!path||!drawing.current.length)return;
   const points=[...drawing.current,...point(e)];drawing.current=[];
   const len=path.getTotalLength();
   const near=(at:number,i:number,tolerance:number)=>{
     const p=path.getPointAtLength(len*at);
     return Math.hypot(p.x-points[i],p.y-points[i+1])<tolerance;
   };
   const middle=points.some((_,i)=>i%2===0&&near(.5,i,19));
   if(near(0,0,14)&&near(1,points.length-2,15)&&middle){
     set(count+1);say(count+1===pack.paths.length?"Beautifully done!":"Keep going");
   }else say("Start at the dot and follow the gold line.");
 }
 return <><h2>{ui("Trace")} {pack.icon}</h2><p>{pack.hint}</p>
 <svg className="inkPad" aria-label={ui("Trace ")+pack.icon} viewBox="0 0 100 100" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drawing.current=point(e)}}
 onPointerMove={e=>{if(drawing.current.length)drawing.current.push(...point(e))}} onPointerCancel={()=>drawing.current=[]} onPointerUp={end}>
 <path d="M0 50H100M50 0V100M0 0L100 100M0 100L100 0" stroke="#e1d6c8" strokeDasharray="2 2" strokeWidth=".5"/>
 {pack.paths.map((d,i)=><path ref={el=>{paths.current[i]=el}} key={i} d={d} stroke={i<count?"#12665e":i===count?"#d9972d":"#ddd6cb"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" fill="none"/>)}
 {count<pack.paths.length&&<circle r="3" fill="#a0321b"><animateMotion key={count} path={pack.paths[count]} dur="2s" repeatCount="2" fill="freeze"/></circle>}
 </svg><p role="status">{count} / {pack.paths.length} · {ui(msg)||ui("Follow the dot")}</p>
 {count===pack.paths.length?<button className="primary" onClick={()=>finish(true)}>{ui("Continue →")}</button>:<button className="quiet" onClick={()=>finish(false)}>{ui("Skip writing")}</button>}</>;
}

function Round({pack,done,leave,next}:{pack:Pack;done:(n:number)=>void;leave:()=>void;next?:()=>void}){
 const ui=useUI();
 const [step,go]=useState(0),[open,reveal]=useState(false),[weak,repeat]=useState<number[]>([]);
 const [answer,pick]=useState(-1),[written,write]=useState(false),[grammar,pass]=useState(false);
 const [intro,show]=useState(false);
 const phase=phases[step];
 useEffect(()=>{
   if(!intro)return;
   const id=setTimeout(()=>show(false),820);
   return ()=>clearTimeout(id);
 },[intro]);
 function advance(){
   if(phases[step+1]!==phase||step===0)show(true);
   go(step+1);if(step!==8)pick(-1);reveal(false);
 }
 const target=weak[0]??1;
 const phrase=pack.phrases[step===8?target:step-1];
 const test=step===4;
 const right=test?pack.correct:packs.indexOf(pack);
 const choices=test?pack.options:packs.map(p=>p.phrases[target][1]);
 const score=2-weak.length+Number(grammar)+Number(written)+Number(answer===right);
 const good=answer===right;
 return <div className="packRoom">
 <header><span className="eyebrow">HSK 1 · {ui(pack.title)}</span><button aria-label={ui("Exit lesson")} onClick={leave}>✕</button></header>
 {step>0&&<div className="stepsPack">{stages.map((s,i)=><span key={s} className={phase>=i?"on":""} aria-current={phase===i?"step":undefined}>{s}</span>)}</div>}
 <div className="packFace" key={step+String(intro)}>
 {intro?<><span className="wax" lang="zh-Hans">{ui(["说","问","写","练","好"][phase])}</span><h2>{stages[phase]}</h2></>:
 step===0?<><div className="eyebrow">{ui("Lantern lessons ·")} {packs.indexOf(pack)+1} / 3</div><h2>{ui(pack.title)}</h2>
 <div className="packPreview">{[...pack.phrases.map(p=>p[1]),pack.icon,pack.pattern].map((x,i)=><div key={i}><small>{ui(["Phrase","Phrase","Trace","Pattern"][i])}</small><b>{x}</b></div>)}</div>
 <p>{ui("Finish to add")} {pack.ids.map(id=>index.get(id)?.word).join(" · ")} {ui("to Practice and Games.")}</p><button className="primary" onClick={advance}>{ui("Open lesson →")}</button></>:
 step<=2?<><span className="eyebrow">{ui("How would you say this? ·")} {step}/2</span><h2>{phrase[0]}</h2>
 {open?<><Chant text={phrase[1]} show/><Hear text={phrase[1]} auto/><p>{phrase[2]}</p>
 <div className="inline"><button className="secondary" onClick={()=>{repeat([...weak,step-1]);advance()}}>{ui("Still learning")}</button><button className="primary" onClick={advance}>{ui("Got it ✓")}</button></div></>:<button className="primary" onClick={()=>reveal(true)}>{ui("Reveal")}</button>}</>:
 step===3?<><h2>{pack.rule}</h2><b>{pack.pattern}</b><Chant text={pack.example} show/><p>{pack.english}</p><Hear text={pack.example} auto/><button className="primary" onClick={advance}>{ui("Try it →")}</button></>:
 step===5?<><span className="wax">{pack.icon}</span><p>{pack.hint}</p><Hear text={pack.icon} auto/><button className="primary" onClick={advance}>{ui("Trace it →")}</button></>:
 step===6?<Trace pack={pack} finish={ok=>{write(ok);advance()}}/>:
 step===7?<><span className="wax">✦</span><h2>{ui("One last challenge")}</h2><p>{weak.length?ui("Let’s bring back a phrase you wanted to practice."):ui("Can you remember the longer phrase?")}</p><button className="primary" onClick={advance}>{ui("Test my memory →")}</button></>:
 step===9?<><span className="wax">✓</span><h2>{ui("Lantern lit!")}</h2><b>{score} {ui("/ 5 checks · Lesson complete")}</b>
 <p>{2-weak.length}{ui("/2 familiar phrases · Pattern")} {grammar?"✓":ui("to review")} {ui("· Writing")} {written?"✓":ui("skipped")} {ui("· Recall")} {good?"✓":ui("to review")}</p>
 <div className="inline">{next&&<button className="primary" onClick={next}>{ui("Next pack →")}</button>}<button className="secondary" onClick={leave}>{ui("Done")}</button></div></>:
 <><span className="eyebrow">{test?ui("Fill the gap"):ui("Pick the phrase")}</span><h2>{test?pack.gap:phrase[0]}</h2>
 <div className={"packChoices"+(test?" gapCheck":"")}>{choices.map((x,i)=><button key={x} disabled={answer>=0} className={answer<0?"":i===right?"yes":i===answer?"no":""} onClick={()=>{pick(i);if(test)pass(i===right)}}>{x}</button>)}</div>
 {answer>=0&&<div className="packResult" data-outcome={good?"right":"wrong"}><b role="status">{good?"✓ "+ui("Exactly!"):"✕ "+ui("Try saying this one")}</b><Chant small show text={test?pack.gap.replace("＿",choices[right]):choices[right]}/><div className="inline"><Hear text={test?pack.gap.replace("＿",choices[right]):choices[right]} auto/><button className="primary" onClick={()=>{if(!test)done(score);advance()}}>{ui("Continue →")}</button></div></div>}</>}
 </div></div>;
}

export function Packs({best,complete}:{best:Record<string,number>;complete:(id:string,n:number,words:string[])=>void}){
 const ui=useUI();
 const [slot,select]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const [running,run]=useState(false);
 const current=packs.findIndex(p=>best[p.icon]===undefined);
 function start(i:number){select(i);run(true);dialog.current?.showModal()}
 return <><div className="packLaunch"><button onClick={()=>start(Math.max(0,current))}>✦ {current<0?"Replay lessons":ui("Start a lesson")} {ui("· 2 min")}</button>
 {packs.map((p,i)=><button key={p.icon} title={ui(p.title)} aria-label={ui("Lesson ")+(i+1)+" "+ui(p.title)} onClick={()=>start(i)}>{best[p.icon]!==undefined?"✓":i+1}</button>)}</div>
 <dialog className="packDialog" ref={dialog} aria-label={ui("Lantern lessons")} onClose={()=>run(false)}>
 {running&&<Round key={slot} pack={packs[slot]} leave={()=>dialog.current?.close()} next={slot<2?()=>select(slot+1):undefined}
 done={n=>complete(packs[slot].icon,n,packs[slot].ids.filter(id=>index.has(id)))}/>}</dialog></>
}
