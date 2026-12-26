import {useUI} from "./interface";
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {learn,books,type Progress} from "./study";
import {shuffled,studied} from "./deck";
import {Chant,Hear,Recorder} from "./voice";
import {context,tutor} from "./coaching";

import {episodes,type Episode} from "./episodes";

function Fox({rank}:{rank:number}){
 const ui=useUI();
 return <svg className="cityFox" viewBox="0 0 190 180" role="img" aria-label={ui("Xiǎodēng the fox")}>
 <ellipse cx="93" cy="164" rx="78" ry="9" fill="#0b2034" opacity=".4"/>
 <g className="foxTail"><path d="M93 149Q124 85 181 84Q173 164 93 157" fill="#ed793d"/><path d="M149 91L150 110L165 105L170 125Q182 107 181 84Z" fill="#fff0cb"/></g>
 <path d="M53 157Q46 100 89 81Q133 101 122 157Z" fill="#e26136"/>
 <ellipse cx="87" cy="134" rx="22" ry="28" fill="#ffe6b7"/>
 {[61,111].map(x=><ellipse key={x} cx={x} cy="157" rx="17" ry="8" fill="#ed793d"/>)}
 <g className="foxHead">
 <path d="M27 71Q16 39 24 11Q50 20 64 39Q85 31 109 39Q127 19 150 11Q157 45 146 71L157 88Q88 146 16 88Z" fill="#ff914e"/>
 <path d="M35 55L31 26L53 44M121 44L143 26L138 55" fill="#8c3836"/>
 <path d="M16 88Q50 68 86 97Q125 68 157 88Q87 146 16 88" fill="#fff3d2"/>
 {[56,116].map(x=><g key={x}><ellipse className="foxBlink" cx={x} cy="76" rx="5" ry="7" fill="#182437"/><ellipse cx={x} cy="89" rx="9" ry="4" fill="#ffac87"/></g>)}
 <path d="M78 93Q86 88 94 93Q86 107 78 93" fill="#182437"/>
 {rank>=2&&<path d="M86 45L89 53L97 56L89 59L86 68L83 59L75 56L83 53Z" fill="#ffed93"/>}
 {rank>=4&&<path d="M59 38L50 8L73 21L86 3L101 21L120 8L113 38Z" fill="#ffcd53" stroke="#ffe2a0" strokeWidth="3"/>}
 </g>
 {rank>=1&&<path d="M52 112Q89 125 121 112L126 124L118 126L148 139L132 149L104 128Q78 133 50 124Z" fill="#38c3b0"/>}
 {rank>=3&&<g><path d="M87 124v22" stroke="#8c3836" strokeWidth="4"/><circle cx="87" cy="140" r="9" fill="#ffcb50"/><circle cx="85" cy="137" r="3" fill="white"/></g>}
 </svg>
}

function Skyline(){
 return <svg viewBox="0 0 1000 250" className="skyTown" preserveAspectRatio="xMidYMax slice" aria-hidden>
 <defs><linearGradient id="night" x2="0" y2="1"><stop stopColor="#0b2439"/><stop offset=".65" stopColor="#285668"/><stop offset="1" stopColor="#e49162"/></linearGradient></defs>
 <path fill="url(#night)" d="M0 0h1000v250H0z"/>
 <circle cx="650" cy="90" r="65" fill="#ffdd94" opacity=".11"/><circle cx="650" cy="90" r="47" fill="#ffdfa1"/>
 {Array.from({length:44},(_,i)=><circle key={i} cx={(i*137)%1000} cy={10+i*67%145} r={i%3*.55+.45} fill="#ffebc7"/>)}
 <path fill="#173d4e" d="M0 139Q170 55 310 152T620 140T1000 120V250H0"/>
 {Array.from({length:13},(_,i)=><g transform={"translate("+i*83+" "+(196-i*23%50)+")"} key={i}>
 <path d="M0 70V0H72V70" fill="#122f40"/>
 <path d="M-15 0Q12 0 36-25Q61 0 88 0L77 6H-5" fill="#112a3d" stroke="#bd875f" strokeWidth="2"/>
 {[9,26,43,60].map(x=><rect key={x} x={x} y="14" width="7" height="13" fill={x%3?"#ffc46c":"#995d3c"}/>)}
 </g>)}
 <path d="M0 222H1000V250H0" fill="#0c2434"/>
 {Array.from({length:28},(_,i)=><path key={i} d={"M"+i*38+" "+(226+i*19%22)+"h"+(i%5*7+4)} stroke="#f7a267" opacity=".55" strokeWidth="2"/>)}
 </svg>
}

function Tutor({episode,p}:{episode:Episode;p:Progress}){
 const ui=useUI();
 const [ready,setReady]=useState<boolean>(),[lines,setLines]=useState<string[]>([]);
 const [draft,write]=useState(""),[pending,wait]=useState(false),[error,warn]=useState(false);

 const [status,report]=useState("");
 const request=useRef<AbortController|null>(null);
 useEffect(()=>{
  const abort=new AbortController();
  tutor({kind:"status"},abort.signal).then(d=>setReady(d.ready)).catch(()=>setReady(false));
  return ()=>{abort.abort();request.current?.abort()};
 },[]);
 async function send(){
  const text=draft.trim();
  if(!text||pending)return;
  wait(true);warn(false);report("Starting…");
  const conversation=[...lines.slice(-4),text];

  const controller=new AbortController();request.current=controller;
  try{
   report("Thinking…");
   const {answer}=await tutor({...context(p,episode[1]),kind:"text",conversation},controller.signal);
   setLines([...lines,text,answer]);write("");
  }catch(err){if(!controller.signal.aborted){report(err instanceof Error?err.message:"No reply");warn(true)}}finally{wait(false)}
 }
 return <section className="surface localChat"><div className="eyebrow">{ui("Free conversation · HSK")} {p.active}</div><h2>{ui("Talk with Xiaolin")}</h2>
 {ready?<><p><small>{ui("Gemini · Google receives your messages, recent words and scene. Free-tier chats may be reviewed. Avoid personal details.")}</small></p>
 {lines.map((line,i)=><div className="chatLine" key={i}><small>{i%2?ui("Xiaolin"):ui("You")}</small><Chant small show={false} text={line}/>{!!(i%2)&&<Hear text={line}/>}</div>)}
 <form onSubmit={e=>{e.preventDefault();void send()}}><input value={draft} maxLength={140} placeholder="你好！" aria-label={ui("Message Xiaolin")} onChange={e=>write(e.target.value)} disabled={pending}/><button className="primary" disabled={!draft.trim()||pending}>{pending?ui("Thinking…"):ui("Send")}</button></form>
 {pending&&<><p role="status">{ui(status)}</p><button onClick={()=>request.current?.abort()}>{ui("Cancel")}</button></>}
 {error&&<p role="alert">{ui(status)}</p>}
 </>:<p>{ready===false?ui("Gemini is unavailable. Guided conversation still works."):ui("Checking Gemini…")}</p>}
 </section>
}

function Mission({episode,p,complete,back}:{episode:Episode;p:Progress;complete:(helped:boolean)=>void;back:()=>void}){
 const ui=useUI();
 const [branch,choose]=useState<0|1>(),[tiles,deal]=useState<string[]>([]),[built,build]=useState<string[]>([]);
 const [hint,help]=useState(false),[said,speak]=useState(false),[wrong,miss]=useState(false);
 const needed=useRef(false);
 const target=episode[branch?10:6].split("|");
 const ready=built.length===target.length;
 function start(n:0|1){
  const chunks=episode[n?10:6].split("|"),mix=shuffled(chunks);
  if(chunks.join("")===mix.join(""))mix.reverse();
  needed.current=false;choose(n);deal(mix);build([]);speak(false);miss(false);
 }
 return <div className="missionGrid"><article className="surface cityMission">
 <div className="row"><button className="quiet" onClick={back}>{ui("← Map")}</button><button aria-pressed={hint} onClick={()=>help(!hint)}>{ui("Pinyin & English")}</button></div>
 <h2>{ui(episode[0])}</h2><p>{ui(episode[3])}</p>
 <div className="friendLine"><small>{ui("Xiaolin")}</small><Chant text={episode[4]} show={hint} small/><Hear text={episode[4]}/>{hint&&<p>{episode[5]}</p>}</div>
 {branch===undefined?<><h3>{ui("Choose your reply")}</h3>{([0,1] as const).map(n=><button className="cityChoice" key={n} onClick={()=>start(n)}>{ui(episode[n?11:7])} →</button>)}</>:
 <div key={branch}><small>{ui("You ·")} {ui(episode[branch?11:7])}</small>
 {!ready?<><h3>{ui("Build your line")}</h3>
 <div className="orderLine">{target.map((_,i)=><span key={i}>{built[i]||"…"}</span>)}</div>
 <div className="inline">{tiles.map(word=><button className="secondary" key={word} disabled={built.includes(word)} onClick={()=>{
 if(word!==target[built.length]){needed.current=true;miss(true);return}miss(false);build([...built,word]);
 }}>{word}</button>)}</div>{wrong&&<p>{ui("Try starting the next part with")} {target[built.length][0]}.</p>}</>:
 <><Chant text={target.join("")} show={hint} small/><Hear text={target.join("")}/>
 {said?<><div className="friendLine"><small>{ui("Xiaolin")}</small><Chant text={episode[branch?12:8]} show={hint} small/><Hear auto text={episode[branch?12:8]}/>{hint&&<p>{episode[branch?13:9]}</p>}</div>
 <p role="status">{ui("✦ Lantern lit · Mission complete")}</p><button className="primary" onClick={back}>{ui("Back to the city")}</button></>:
 <><p>{ui("Say your reply aloud. Record and compare if you like.")}</p><Recorder key={target.join("")} target={target.join("")}/><button className="primary" onClick={()=>{speak(true);complete(needed.current)}}>{ui("I said it →")}</button></>}</>}
 <button className="quiet" onClick={()=>choose(undefined)}>{ui("Change reply")}</button></div>}
 </article><Tutor episode={episode} p={p}/></div>
}

export function CityInvitation({p,open}:{p:Progress;open:()=>void}){
 const ui=useUI();
 const count=episodes.filter((_,i)=>p.log["city-"+i]).length;
 const next=episodes[count],words=studied(books,p.marks,0).length;
 const gap=next?next[2]-words:0;
 return <button className="cityInvite" onClick={open}><Fox rank={[1,3,6,10].filter(n=>count>=n).length}/>
 <span><b>{next?ui(next[0]):ui("Island of lights")}</b><small>{gap>0?gap+ui(" more ")+(gap===1?ui("word"):ui("words"))+ui(" to unlock"):ui("Lantern City · ")+count+ui(" / 10 lit")}</small></span>
 <span aria-hidden>→</span></button>
}

export function City({p,update,study,play}:{p:Progress;update:Dispatch<SetStateAction<Progress>>;study:()=>void;play:()=>void}){
 const ui=useUI();
 const [visit,enter]=useState<number>();
 const words=studied(books,p.marks,0).length;
 const lit=episodes.filter((_,i)=>p.log["city-"+i]).length;
 const rank=[1,3,6,10].filter(n=>lit>=n).length;
 const next=episodes.findIndex((_,i)=>!p.log["city-"+i]);
 const gap=next<0?0:Math.max(0,episodes[next][2]-words);
 function go(n?:number){enter(n);window.scrollTo(0,0)}
 if(visit!==undefined)return <Mission episode={episodes[visit]} p={p} back={()=>go()} complete={helped=>{
 const now=Date.now();update(old=>learn({...old,log:{...old.log,["city-"+visit]:now}},now,{skill:"pattern",id:"",source:"City",result:helped?"miss":"clear"}))
 }}/>;
 return <section className="cityHome">
 <header className="cityBanner"><Skyline/><div><div className="eyebrow">{ui("Season one ·")} {lit} {ui("/ 10 lanterns")}</div><h1>{ui("Lantern City")}</h1><p>{next<0?ui("The island is glowing. Try another ending."):gap?ui.pair("Study "+gap+" more words to reach "+episodes[next][0]+".","再学 "+gap+" 个词就能到达"+episodes[next][1]+"。"):ui.pair("Xiaolin is waiting at "+episodes[next][0]+".","小林在"+episodes[next][1]+"等你。")}</p>
 <button onClick={()=>gap?study():go(Math.max(0,next))}>{gap?ui("Study words"):next<0?ui("Play again"):ui("Continue the story")} →</button></div><Fox rank={rank}/></header>
 <div className="row foxStatus"><div><b>{ui("小灯 · Xiǎodēng")}</b><small>{ui(["First steps","Jade scarf","Moon mark","Golden bell","Island crown"][rank])} · {rank===4?ui("All gifts earned"):ui("Next gift at ")+[1,3,6,10][rank]+ui(" lit")}</small></div><button className="secondary" onClick={play}>{ui("Games ↗")}</button></div>
 <div className="cityStops">{episodes.map(([name,zh,need],i)=>{
 const done=!!p.log["city-"+i],locked=!done&&(i!==next||words<need);
 return <button key={name} disabled={locked} className={done?"lit":locked?"":"openStop"} onClick={()=>go(i)}><span>{done?"✓":i+1}</span><div>{ui.level<3&&<small>{zh}</small>}<b>{ui(name)}</b><small>{done?ui("Replay"):locked?(words<need?ui.pair(need+" studied words","学会 "+need+" 个词"):ui.pair("Finish chapter "+i,"完成第 "+i+" 章")):ui("Speak with Xiaolin →")}</small></div></button>
 })}</div>
 <p>{words} {ui("words studied across HSK 1–5. Each chapter needs the previous lantern. Tap new characters to hear them.")}</p>
 </section>
}
