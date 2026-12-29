import {useUI} from "./interface";
import {useEffect, useRef, useState} from "react";
import {books,type Entry,type Mark} from "./study";
import {Pitch,names} from "./pitch";
import {bare,deal,distinct,gloss,modes,capacity,threshold,waves,sizes,soundText,studied,syllables,tones,type Deal,type Mode,type Scores} from "./deck";
import {focusMap,needs,labels,type Attempt,type Skill,type Memory} from "./memory";
import {Garden,GardenBooth} from "./sentence-garden";
import type {GardenResult} from "./garden";
import {NightOrders} from "./night-orders";
import {FoxPost,KoiCrossing} from "./festival-games";
import {PostArt,KoiArt} from "./festival-art";
import {TeaHouse,TeaArt} from "./tea-house";
import "./festival.css";
import {Recall} from "./recall";
import {priority} from "./deck";
import {Hear,Glyphs} from "./voice";

type Props={launch?:Mode|"garden"|Entry;onGarden:(id:string,result:GardenResult)=>void;now:number;log:Scores;memory:Memory;remember:(a:Attempt)=>void;marks:Record<string,Mark>;stars:Scores;onWin:(key:string,n:number)=>void;onStudy:(level?:number)=>void};
type BoardProps={round:Deal;remember:(a:Attempt)=>void;onDone:(misses:number)=>void};
const columnNames=["Characters","Pinyin","Meaning"];

function Medals({n}:{n:number}){
 const ui=useUI();
  return <span className="medals" aria-label={n+ui(" of 3 stars")}>{[1,2,3].map(i=><span key={i} className={i<=n?"gold":""}>★</span>)}</span>
}
function Painting({mode}:{mode:Mode}){
  const ui=useUI();
  return <svg className="painting" viewBox="0 0 230 118" aria-hidden="true" fill="none">
    <circle cx="116" cy="70" r="52" fill="#fff4c7" opacity=".12"/>
    <circle cx="116" cy="70" r="66" stroke="#ffe1a7" opacity=".22"/>
    <path d="M0 106Q44 80 90 107T180 98T240 103V130H0" fill="#0b2735" opacity=".23"/>
    {[[37,34],[189,55],[57,85],[170,18],[205,88],[78,18]].map(([x,y],i)=><path key={x} transform={`translate(${x} ${y}) scale(${i%2?.68:1})`} d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z" fill="#ffe6a4"/>)}
    {mode==="post"&&<PostArt/>}
    {mode==="koi"&&<KoiArt/>}
    {mode==="tea"&&<TeaArt/>}
    <g className={mode==="post"||mode==="koi"||mode==="tea"?undefined:"bob"}>
    {mode==="spark"&&<g><circle cx="115" cy="60" r="41" fill="#ffcd79"/><circle cx="115" cy="60" r="34" fill="#fff5dc"/><text x="115" y="74" fontSize="40" fill="#903345" textAnchor="middle">音</text>{[0,1,2].map(i=><path key={i} d={"M"+(165+8*i)+" "+(48-i*4)+"q12 "+(12+4*i)+" 0 "+(24+8*i)} stroke="#ffe8b1" strokeWidth="4" strokeLinecap="round"/>)}</g>}
    {mode==="rain"&&[0,1,2].map(i=><g key={i} transform={"translate("+(69+i*46)+" "+[62,82,48][i]+")"}><path d="M0-36V0" stroke="#bafce9" strokeDasharray="3 4"/><circle r="22" fill="#d6ff98" opacity=".18"/><circle r="14" fill="#ffed95"/><text y="6" fontSize="17" fill="#174253" textAnchor="middle">{"水火风"[i]}</text></g>)}
    {mode==="tray"&&<g><path d="M70 57H160Q154 109 115 103Q76 109 70 57" fill="#fff2ce"/><path d="M65 57H165M78 78H152M91 94H139" stroke="#ef855d" strokeWidth="6"/>{[94,115,136].map(x=><path key={x} d={"M"+x+" 46q-10-9 0-16t0-14"} stroke="#ffdd97" strokeWidth="4"/>)}</g>}
    {mode==="link"&&["字","zì",ui.level>=4?"词":"word"].map((t,i)=><g key={t} transform={`translate(${68+47*i} ${i===1?52:69}) rotate(${(i-1)*12})`}>
      <rect x="-24" y="-29" width="48" height="62" rx="7" fill="#172f3e"/>
      <rect x="-24" y="-32" width="48" height="62" rx="7" fill={["#ffcf74","#fff2d3","#a8e3d1"][i]}/>
      <text textAnchor="middle" y="5" fontSize={i===0?25:16} fill="#172f3e" fontWeight="600">{t}</text>
    </g>)}
    {mode==="flip"&&[-1,1].map(i=><g key={i} transform={`translate(${114+23*i} 62) rotate(${i*14})`}><rect x="-29" y="-40" width="58" height="80" fill="#102b3d" rx="6" stroke="#ffdc91" strokeWidth="2"/><rect x="-24" y="-35" width="48" height="70" rx="3" stroke="#ab8454"/><path d="M0-21 5-5 18 0 5 5 0 21-5 5-18 0-5-5Z" stroke="#ffc665" strokeWidth="2"/><circle r="4" fill="#fff3c9"/></g>)}
    {mode==="echo"&&<g strokeLinecap="round"><path d="M74 70V57a41 41 0 0 1 82 0v13" stroke="#ffdb90" strokeWidth="9"/>{[73,157].map(x=><rect key={x} x={x-11} y="57" width="22" height="38" rx="10" fill="#ff875a" stroke="#7a3232" strokeWidth="3"/>)}{[16,30,48,25,13].map((v,i)=><path key={i} stroke="#fff3c9" strokeWidth="5" d={`M${96+i*9.5} ${70-v/2}v${v}`}/>)}</g>}
    {mode==="tone"&&<g stroke="#ffda8d" strokeWidth="4" strokeLinejoin="round"><path d="M54 57 116 24 157 52 115 103Z" fill="#ff7457"/><path d="M116 24 115 103 54 57 157 52Z" fill="#184153"/><path d="M115 103q27 4 48-15" strokeDasharray="5 4"/><circle cx="116" cy="55" r="9" fill="#fff4c7"/></g>}
    {mode==="rush"&&<g><path d="M116 8v102M100 22h32m-32 66h32" stroke="#fcd183" strokeWidth="6"/><rect x="74" y="25" width="84" height="61" rx="29" fill="#ff7244"/><ellipse cx="116" cy="55" rx="28" ry="31" fill="#ffb345"/><ellipse cx="116" cy="55" rx="12" ry="31" fill="#ffe191"/><path d="M109 96v14m14-14v14" stroke="#ff8950" strokeWidth="4"/></g>}
    </g>
  </svg>
}

export function Arcade({launch,now,marks,log,remember,stars,onWin,onStudy,memory,onGarden}:Props){
 const ui=useUI();
  const [garden,setGarden]=useState(launch==="garden"||typeof launch==="object");
  const [scope,setScope]=useState(0);

  const [turn,setTurn]=useState(0);
  const [win,setWin]=useState<{points:number;errors:number}>();
  const [pages,page]=useState<Partial<Record<Mode,number>>>({});
  const [firstWave,saveWave]=useState<{cards:Entry[];errors:number}>();
  const pool=studied(books,marks,scope).sort((a,b)=>marks[a.id].at-marks[b.id].at);
  const compatible=distinct(pool).reverse();
  const available=compatible.length;
  const total=Object.values(stars).reduce((a,b)=>a+b,0);
  const study=()=>onStudy(scope||undefined);
  const training:Partial<Record<Skill,Mode>>={meaning:"rain",listening:"echo",tone:"tone",sound:"spark"};
  const ids=new Set(compatible.map(w=>w.id));
  const found=needs(memory,scope||5).find(g=>training[g.skill]&&ids.has(g.id)&&(!g.recovering||now-g.last.at>=600000));
  const suggested=modes.find(m=>found&&m.id===training[found.skill]);
  function makeDeal(id:Mode,l:number,target=""){
    const match:Record<Mode,Skill[]>={tea:["sound","meaning"],post:["meaning","sound","listening"],koi:["meaning"],tone:["tone"],spark:["sound","tone","listening"],echo:["listening"],tray:["listening"],rain:["meaning"],rush:["meaning"],link:["sound","meaning"],flip:["meaning","sound"]};
    const gaps=focusMap(memory,scope||5,match[id]);
    const adapt=gaps.size>0||["tea","post","koi","spark","tray","rain"].includes(id);
    const focus=adapt?priority(compatible.filter((w,i)=>l<5||i>=3||gaps.has(w.id)),log,marks,now)
      .sort((a,b)=>Number(b.id===target)-Number(a.id===target)||(gaps.get(b.id)?.weight||0)-(gaps.get(a.id)?.weight||0)):[];
    return deal(adapt||l>=5?compatible:pool,id,l,focus);
  }
  const [round,setRound]=useState<Deal|undefined>(()=>{
    if(!launch||typeof launch==="object"||launch==="garden"||available<2)return;
    let level=0;
    while(stars[launch+"-"+level])level++;
    return makeDeal(launch,Math.min(level,capacity(available)));
  });
  function start(id:Mode,l:number,target=""){
    saveWave(undefined);setRound(makeDeal(id,l,target));setTurn(t=>t+1);setWin(undefined);window.scrollTo(0,0);
  }
  function exit(){setRound(undefined);setWin(undefined);window.scrollTo(0,0)}
  if(garden)return <Garden focusWord={turn===0&&typeof launch==="object"?launch:undefined} pool={studied(books,marks,0).sort((a,b)=>marks[b.id].at-marks[a.id].at)} scope={scope} log={log} record={onGarden} exit={()=>{setGarden(false);setTurn(t=>t+1);window.scrollTo(0,0)}}/>;
  if(!round)return <section className="arcade">
    <div className="hero theme0"><div className="sky"/><div className="hero-copy"><div className="eyebrow">{ui("Games ·")} {total} {total===1?ui("star"):ui("stars")}</div><h1>{ui("Night arcade")}</h1>
      <p>{ui("Deliver secret letters, guide koi through the pond or grow a sentence. Every game uses words you’ve studied.")}</p></div></div>
    <div className="row arcade-tools"><div><h2>{ui("Choose a game")}</h2><small>{pool.length} {ui("studied ·")} {available} {ui("distinct matches")}</small></div>
      <select aria-label={ui("Game word pool")} value={scope} onChange={ev=>{setScope(+ev.target.value);page({})}}>
        <option value={0}>{ui("All HSK levels")}</option>{books.map((_,i)=><option key={i} value={i+1}>HSK {i+1}</option>)}
      </select></div>
    <GardenBooth pool={pool} log={log} start={()=>{setGarden(true);window.scrollTo(0,0)}} study={study}/>
    {available<2&&<div className="need row"><p>{available?ui("One more distinct word for the star games."):ui("Study two different words for the star games.")} {ui("Mark them studied in Words or set your place in the book.")}</p><button className="primary" onClick={study}>{ui("Study words →")}</button></div>}
    {suggested&&found&&available>=2&&<div className="arcadePick"><div><small>{ui("Xiaolin’s pick ·")} {ui(labels[found.skill])}</small><b>{ui(suggested.title)} {ui("with")} {compatible.find(w=>w.id===found.id)?.word}</b></div>
     <button className="secondary" onClick={()=>{
       let level=0;while(stars[suggested.id+"-"+level])level++;
       start(suggested.id,Math.min(level,capacity(available)),found.id);
     }}>{ui("Try this game →")}</button></div>}
    <div className="booths">
      {modes.map(mode=>{
        const earned=(i:number)=>stars[mode.id+"-"+i]||0;
        const cap=capacity(available);
        let first=0;
        while(earned(first))first++;
        const next=Math.min(first,cap);
        const last=Math.floor(first/5);
        const group=pages[mode.id]??Math.floor(Math.max(0,next)/5);
        const jump=(n:number)=>page({...pages,[mode.id]:n});
        const sum=Object.entries(stars).reduce((n,[k,v])=>n+(k.startsWith(mode.id+"-")?v:0),0);
        return <article key={mode.id} className={"surface booth "+mode.id}>
          <button className="art" aria-label={ui("Play ")+ui(mode.title)} disabled={next<0} onClick={()=>start(mode.id,next)}><Painting mode={mode.id}/></button>
          <div className="booth-copy"><div className="row"><h2>{ui(mode.title)}</h2><span className="score">★ {sum}</span></div>
          <p>{ui(mode.hint)}</p>
          {last>0&&<div className="row trail"><button disabled={!group} aria-label={ui("Earlier levels")} onClick={()=>jump(group-1)}>‹</button>
            <small>{ui("Levels")} {group*5+1}–{group*5+5}</small><button disabled={group>=last} aria-label={ui("Later levels")} onClick={()=>jump(group+1)}>›</button></div>}
          <div className="levels">{sizes.map((_,j)=>{
            const i=group*5+j,size=threshold(i);
            const locked=cap<i||first<i;
            const desc=cap<i?ui.pair("Study "+size+" distinct words","学 "+size+" 个不同的词"):locked?ui.pair("Win level "+i+" first","请先通过第 "+i+" 关"):waves(i)>1?ui("Two rounds"):ui.pair(Math.min(8,size)+" words",Math.min(8,size)+" 个词");
            return <button key={i} aria-label={ui(mode.title)+ui.pair(" level "+(i+1)," 第 "+(i+1)+" 关")+", "+ui(desc)} title={ui(desc)} disabled={locked} onClick={()=>start(mode.id,i)} className={earned(i)?"cleared":next===i?"next":""}>
              {locked?<svg width="14" height="16" viewBox="0 0 14 16" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden><rect x="1" y="6" width="12" height="9" rx="2"/><path d="M4 6V4a3 3 0 1 1 6 0v2"/></svg>:i+1}{earned(i)>0&&<Medals n={earned(i)}/>}</button>
          })}</div>
          <button className="launch" disabled={next<0} onClick={()=>start(mode.id,next)}>{next<0?ui("Needs 2 words"):ui.pair((earned(next)?"Replay":"Play")+" level "+(next+1)+" · "+(waves(next)>1?"2 rounds":(sizes[next]??8)+" words"),(earned(next)?"重玩":"开始")+"第 "+(next+1)+" 关 · "+(waves(next)>1?"两轮":(sizes[next]??8)+" 个词"))+" →"}</button>
          {first>cap&&first>=5&&<small>{ui("Level")} {first+1} {ui("needs")} {threshold(first)} {ui("distinct words.")}</small>}</div>
        </article>
      })}
      <article className="passport"><div className="eyebrow">{ui("Your stars")}</div><strong>{total}</strong>
        <p>{ui("Win a round to open the next level. Boards grow to eight words. From level 6, three recent words meet five older ones. Every fifth level from 10 has two rounds.")}</p>
        <p>{ui("Sound sparks, Firefly rain and Night orders bring missed words back into play.")}</p><p>{ui("Stars stay with you across HSK filters. Replay to beat your best.")}</p><button className="secondary" onClick={study}>{ui("Study more words →")}</button>
      </article>
    </div>
  </section>;
  const {mode,level,cards}=round;
  const game=modes.find(m=>m.id===mode)!;
  function finish(errors:number){
    if(waves(level)>1&&!firstWave){
      saveWave({cards,errors});
      setRound(deal([...compatible.filter(w=>!cards.includes(w)),...cards],mode,level));
      setTurn(t=>t+1);window.scrollTo(0,0);return;
    }
    errors+=firstWave?.errors??0;
    const points=errors===0?3:errors<=Math.ceil(cards.length*waves(level)/2)?2:1;
    page(old=>({...old,[mode]:Math.floor((level+1)/5)}));
    setWin({points,errors});onWin(mode+"-"+level,points);window.scrollTo(0,0);
  }
  const props={round,onDone:finish,remember};
  const known=new Set(pool.map(w=>w.word));
  const more=threshold(level+1);
  const recap=Array.from(new Set([...(firstWave?.cards??[]),...cards]));
  const errorLabel=mode==="tray"?(win?.errors===1?"order repeated":"orders repeated"):(win?.errors===1?"missed attempt":"missed attempts");
  return <div className="play-zone" key={turn}>
    <div className="row board-nav"><button onClick={exit}>{ui("← Games")}</button><span className="eyebrow">{ui.pair("Level "+(level+1),"第 "+(level+1)+" 关")}{waves(level)>1&&" · "+ui.pair("Round","轮次")+" "+(firstWave?2:1)+"/2"}</span><button onClick={()=>start(mode,level)}>{ui("Deal again")}</button></div>
    <section className="surface board">
      {win?<div className="victory" role="status">
        <div className="prize"><Medals n={win.points}/>
          <div aria-hidden className="confetti">{Array.from({length:24},(_,i)=><i key={i} style={{left:(i*29%99)+"%",animationDelay:(i%7)*.09+"s"}}/>)}</div>
        </div>
        <h2>{ui("Level")} {level+1} {ui("cleared!")}</h2>
        <p>{recap.length} {ui("words ·")} {win.errors?win.errors+" "+ui(errorLabel):ui("Perfect round")} · {stars[mode+"-"+level]} {ui("/ 3 best")}</p>
        {more&&available<more&&<p>{ui("Study")} {more-available} {ui("more distinct")} {more-available===1?ui("word"):ui("words")} {ui("to open level")} {level+2}.</p>}
        <div className="actions">
          <button className="secondary" onClick={exit}>{ui("All games")}</button><button className="secondary" onClick={()=>start(mode,level)}>{ui("Replay")}</button>
          {more&&<button className="primary" onClick={available>=more?()=>start(mode,level+1):study}>{available>=more?ui("Level ")+(level+2):ui("Study words")} →</button>}
        </div>
        <div className="recap">{recap.map(w=><div key={w.id}><strong lang="zh-Hans"><Glyphs text={w.word} entry={w}/></strong><span>{w.py}</span><span>{gloss(w)}</span></div>)}</div>
      </div>:<>
        <h2>{ui(game.title)}</h2><p>{ui(game.task)}</p>
        {mode==="tea"?<TeaHouse {...props} known={known}/>:mode==="post"?<FoxPost {...props} known={known}/>:mode==="koi"?<KoiCrossing {...props}/>:mode==="link"||mode==="flip"?<Match {...props}/>:mode==="tray"?<NightOrders {...props}/>:mode==="spark"||mode==="rain"?<Recall {...props}/>:<Quiz {...props}/>}
      </>}
    </section>
  </div>
}

function ProgressLine({done,total,misses}:{done:number;total:number;misses:number}){
 const ui=useUI();
  return <div className="progress-line"><span>{done} / {total}</span><div className="meter"><div style={{width:(done*100/total)+"%"}}/></div><span>{misses} {misses===1?ui("miss"):ui("misses")}</span></div>
}
function Match({round,onDone}:BoardProps){
 const ui=useUI();
  const {mode,columns,cards,flips}=round;
  const [found,setFound]=useState<string[]>([]);
  const [picks,setPicks]=useState<{key:string;col:number;word:Entry}[]>([]);
  const [miss,setMiss]=useState(0);
  const [busy,setBusy]=useState(false);
  const [feedback,say]=useState<{ok:boolean;text:string}>();
  const timer=useRef(0);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const pair=mode==="flip";
  function pick(key:string,col:number,word:Entry){
    if(busy||found.includes(word.id))return;
    const existing=picks.some(p=>p.key===key);
    if(pair&&existing)return;
    const next=pair?[...picks]:picks.filter(p=>p.col!==col);
    if(!existing)next.push({key,col,word});
    setPicks(next);say(undefined);
    if(next.length<(pair?2:3))return;
    setBusy(true);
    const ok=next.every(p=>p.word.id===word.id);
    say({ok,text:ok?"✓ "+word.word+" · "+word.py+" · "+gloss(word):pair?"✕ Different words. Try another pair.":"✕ These three don’t match. Try again."});
    if(!ok)setMiss(m=>m+1);
    timer.current=window.setTimeout(()=>{
      if(ok){
        if(found.length+1===cards.length){onDone(miss);return}
        setFound([...found,word.id]);
      }
      setPicks([]);setBusy(false);
    },ok?520:900);
  }
  return <>
    <ProgressLine done={found.length} total={cards.length} misses={miss}/>
    <p className="feedback" role="status" data-outcome={feedback&&(feedback.ok?"right":"wrong")}>{ui(feedback?.text)||" "}</p>
    {pair?<div className={"pairs count"+cards.length}>
      {flips.map(({w,face,han},i)=>{
        const solved=found.includes(w.id);
        const up=solved||picks.some(p=>p.key===String(i));
        return <button key={i} disabled={solved} aria-label={up?face:ui("Card ")+(i+1)} className={"flip-card "+(up?"up ":"")+(solved?"solved":"")} onClick={()=>pick(String(i),i,w)}>
          {up?<span lang={han?"zh-Hans":"en"}>{face}</span>:<svg viewBox="0 0 52 52" width="48" height="48" aria-hidden><path d="M26 4 32 20 48 26 32 32 26 48 20 32 4 26 20 20Z" fill="none" stroke="#ffcb76" strokeWidth="3"/><path d="M26 4v22l-6-6ZM48 26H26l6-6ZM26 48V26l6 6ZM4 26h22l-6 6Z" fill="#fff6d5"/></svg>}
        </button>
      })}
    </div>:<div className="triples">
      {columnNames.map(n=><small key={n}>{n}</small>)}
      {cards.map((_,r)=>columns.map((column,c)=>{
        const w=column[r],key=c+"-"+r,solved=found.includes(w.id);
        return <button key={key} disabled={solved} aria-pressed={picks.some(p=>p.key===key)} onClick={()=>pick(key,c,w)} lang={c===0?"zh-Hans":"en"}>
          {solved?"✓ " :""}{[w.word,w.py,gloss(w)][c]}</button>
      }))}
    </div>}
  </>
}

function Quiz({round,onDone,remember}:BoardProps){
 const ui=useUI();
  const tested=useRef(new Set<string>());
  const [queue,setQueue]=useState(round.cards);
  const [miss,setMiss]=useState(0);
  const [paused,pause]=useState(false);
  const [answer,show]=useState<"right"|"wrong"|"timeout">();
  const [picked,setPicked]=useState<Entry>();
  const [seq,setSeq]=useState<number[]>([]);
  const [tick,setTick]=useState(0);
  const w=queue[0],toneList=tones(w);
  const {mode,level,cards,choices}=round;
  const options=choices[cards.indexOf(w)];
  const rush=mode==="rush",tone=mode==="tone";
  const duration=Math.max(3,12-level*2);
  useEffect(()=>{
    if(!rush||paused||answer)return;
    const id=window.setTimeout(()=>{
      show("timeout");setMiss(m=>m+1);
    },duration*1000);
    return ()=>clearTimeout(id);
  },[tick,duration,paused,answer,rush]);
  function choose(correct:boolean){
    if(answer)return;
    if(!tone&&!tested.current.has(w.id)){
      tested.current.add(w.id);
      remember({id:w.id,skill:rush?"meaning":"listening",result:correct?"clear":"miss",source:"Arcade"});
    }
    show(correct?"right":"wrong");
    if(!correct)setMiss(n=>n+1);
  }
  function next(){
    if(answer==="right"&&queue.length===1){onDone(miss);return}
    setQueue(answer==="right"?queue.slice(1):[...queue.slice(1),w]);
    show(undefined);setPicked(undefined);setSeq([]);setTick(t=>t+1);
  }
  return <div className="quiz">
    <ProgressLine done={cards.length-queue.length} total={cards.length} misses={miss}/>
    {rush&&<div className="row rush-control"><div className="wick">{!paused&&!answer&&<i key={tick} style={{animationDuration:duration+"s"}}/>}</div>
    <button className="quiet" aria-pressed={paused} onClick={()=>pause(!paused)}>{paused?ui("Start timer"):ui("No timer")}</button></div>}
    {tone?<div className="melody">
      <strong lang="zh-Hans">{w.word}</strong><p>{gloss(w)}</p>
      <div className="syllables">{syllables(w).map((sound,i)=><span key={i} className={seq[i]===toneList[i]?"sung":""} aria-current={!answer&&seq.length===i?"step":undefined}>{seq[i]||answer?sound:bare(sound)}</span>)}</div>
      {!answer&&<p>{ui("Pick the pitch of")} <b>{bare(syllables(w)[seq.length])}</b> {ui("· dictionary tone")}</p>}
      <div className="tone-buttons">{names.map((label,i)=><button key={label} disabled={!!answer} onClick={()=>{
        const slot=seq.length,key=w.id+":"+slot,expected=toneList[slot];
        if(!tested.current.has(key)){
          tested.current.add(key);
          remember({id:w.id,skill:"tone",result:expected===i+1?"clear":"miss",source:"Arcade",slot,tone:expected,choice:i+1});
        }
        setSeq([...seq,i+1]);
        if(expected!==i+1)choose(false);
        else if(slot+1===toneList.length)choose(true);
      }}><Pitch i={i}/>{ui(label)}<b>{["mā","má","mǎ","mà","ma"][i]}</b></button>)}</div>
    </div>:<>
      {rush?<div className="rush-word"><strong lang="zh-Hans">{w.word}</strong>{level<2&&<p>{w.py}</p>}</div>:<div className="sound-game"><div aria-hidden className="waves">{[14,24,40,28,56,36,20,46,18].map((v,i)=><i key={i} style={{height:v}}/>)}</div><Hear key={tick} py={w.py} text={soundText(w)}/><Hear key={"s"+tick} py={w.py} text={soundText(w)} slow/></div>}
      <div className="options">{options.map(x=><button key={x.id} disabled={!!answer} className={answer&&x===w?"right":""}
        data-outcome={picked===x&&x!==w?"wrong":undefined} onClick={()=>{setPicked(x);choose(x===w)}}>
        {answer&&x===w?"✓ ":picked===x?"✕ ":""}
        {rush?gloss(x):<span lang="zh-Hans">{x.word}</span>}
      </button>)}</div>
    </>}
    {answer&&<div className="result" role="status" data-outcome={answer==="timeout"?"notice":answer}>
      <b>{answer==="right"?ui("✓ Correct"):answer==="timeout"?ui("Time’s up · try again soon"):ui("✕ Not quite · try again soon")}</b>
      <p>{w.word} · {w.py} · {gloss(w)}</p>
      {tone&&answer!=="right"&&<p>{syllables(w)[seq.length-1]} {ui("needs")} {ui(names[toneList[seq.length-1]-1])}{ui(". You chose")} {ui(names[seq[seq.length-1]-1])}.</p>}
      {tone&&<Hear auto text={soundText(w)} py={w.py}/>}
      {tone&&toneList.some((n,i)=>n===3&&toneList[i+1]===3)&&<p>{ui("Two dips together? The first often sounds rising in speech.")}</p>}
      {tone&&<p>{toneList.map(i=>ui(names[i-1])).join(" → ")}</p>}
      <button className="primary" onClick={next}>{answer==="right"&&queue.length===1?ui("Finish level"):ui("Continue")} →</button>
    </div>}
  </div>
}
