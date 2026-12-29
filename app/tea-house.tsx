import {useEffect,useRef,useState} from "react";
import {gloss,soundText,type Deal} from "./deck";
import {describe,fits,flights} from "./tea";
import {useUI} from "./interface";
import {Hear} from "./playback";
import type {Entry} from "./study";
import "./tea-house.css";

function Blossom(){
  return <g fill="#fff6dd">
    {[0,72,144,216,288].map(angle=><ellipse key={angle} cy="-6" rx="4.5" ry="6" transform={"rotate("+angle+")"}/>)}
    <circle r="3.6" fill="#ef9e47"/>
  </g>;
}

const glazes=[["#b7f2dd","#238277"],["#ffcca4","#c14b43"],["#c8dfff","#4265aa"],["#ead3fc","#965694"]];
function Cup({index}:{index:number}){
  const [light,dark]=glazes[index];
  return <g>
    <ellipse cx="40" cy="48" rx="36" ry="6" fill={dark}/>
    <ellipse cx="40" cy="46" rx="36" ry="6" fill={light}/>
    <rect x="26" y="40" width="28" height="9" rx="4" fill={dark}/>
    <path fill={light} d="M7 11Q10 45 40 45T73 11Z"/>
    <path fill={dark} d="M10 22Q40 32 70 22L67 29Q40 39 13 29Z"/>
    <ellipse cx="40" cy="11" rx="33" ry="9" fill="#fff6d8"/>
    <ellipse cx="40" cy="12" rx="29" ry="6" fill="#e68f2e"/>
    <ellipse cx="40" cy="11" rx="26" ry="4" fill="#b75026"/>
    <path d="M23 11Q26 9 35 9" stroke="#ffda72" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <g transform="translate(40 30) scale(.72)"><Blossom/></g>
  </g>;
}

export function TeaArt(){
  return <g>
    <ellipse cx="117" cy="95" rx="80" ry="9" fill="#411b41"/>
    <path d="M133 52C173 14 191 73 140 80" stroke="#65c8b6" strokeWidth="11"/>
    <path d="M80 65Q64 62 50 39L37 44Q52 83 84 83" fill="#8bdcca"/>
    <ellipse cx="44" cy="41.5" rx="10" ry="4" transform="rotate(-20 44 41.5)" fill="#ffe6ae"/>
    <path d="M42 32Q33 26 41 21T40 9M54 29Q49 25 55 21" stroke="#ffdfbb" strokeLinecap="round" strokeWidth="3"/>
    <rect x="80" y="85" width="51" height="12" rx="6" fill="#2b8c81"/>
    <path d="M85 39C60 52 55 95 107 95S151 52 128 39Z" fill="#71cdbd"/>
    <path d="M88 40Q59 75 90 86Q58 79 78 47Z" fill="#baf5d7"/>
    <path d="M68 66Q109 79 146 66L144 75Q104 87 70 75Z" fill="#27837e"/>
    <circle cx="107" cy="67" r="18" fill="#dd6455" stroke="#ffe49c" strokeWidth="3"/>
    <g transform="translate(107 67)"><Blossom/></g>
    <path d="M79 38Q107 7 135 38" fill="#bcf0cf"/>
    <rect x="74" y="35" width="65" height="8" rx="4" fill="#ffce7d"/>
    <circle cx="107" cy="20" r="8" fill="#ff9768"/>
    <g transform="translate(128 70) scale(.68)"><Cup index={1}/></g>
  </g>;
}

type Props={round:Deal;onDone:(errors:number)=>void;known:ReadonlySet<string>};
export function TeaHouse({round:{cards,level},onDone,known}:Props){
  const ui=useUI();
  const [trays]=useState(()=>flights(cards,level));
  const [stage,change]=useState(0);
  const [placed,place]=useState<Entry[]>([]);
  const [checked,check]=useState(false);
  const [hint,help]=useState(false);
  const [misses,miss]=useState(0);
  const board=useRef<HTMLDivElement>(null);
  const result=useRef<HTMLDivElement>(null);
  const {choices,clues}=trays[stage];
  const ready=clues.every(c=>c.rule.words.every(w=>known.has(w)));
  const phrases=ready?Array.from(new Set(clues.map(c=>c.rule.phrase))):[];
  const explain=(c:typeof clues[number])=>ready?ui.pair(describe(c,"en"),describe(c,"zh")):describe(c,"en");
  const broken=checked?clues.find(c=>!fits(placed,c)):undefined;
  const solved=checked&&!broken;
  const complete=placed.length===choices.length;
  const done=stage+Number(solved);
  const final=stage+1===trays.length;
  useEffect(()=>{
    if(checked){
      result.current?.focus({preventScroll:true});
      result.current?.scrollIntoView({block:"nearest"});
    }else if(stage)board.current?.scrollIntoView({block:"nearest"});
  },[stage,checked]);

  function move(cup:Entry){
    if(solved)return;
    check(false);
    place(placed.includes(cup)?placed.filter(w=>w!==cup):[...placed,cup]);
  }
  function serve(){
    if(checked||!complete)return;
    if(!clues.every(c=>fits(placed,c)))miss(misses+1);
    check(true);
  }
  function next(){
    if(final){onDone(misses);return}
    change(stage+1);place([]);help(false);check(false);
  }
  const cup=(w:Entry)=><>
    <svg aria-hidden="true" viewBox="0 0 80 57"><Cup index={choices.indexOf(w)}/></svg>
    <b lang="zh-Hans">{w.word}</b>
  </>;
  return <div className="teaHouse" ref={board}>
    <div className="progress-line">
      <span>{ui.pair("Tray","茶盘")} {stage+1} / {trays.length}</span>
      <div className="meter"><div style={{width:100*done/trays.length+"%"}}/></div>
      <span>{misses} {ui(misses===1?"miss":"misses")}</span>
    </div>
    <div className="teaNote" key={stage}>
      <div className="teaTools">
        <b>{ui.pair("The host’s note","店主的便条")}</b>
        <div className="inline centered">
          {ready?<Hear text={clues.map(c=>describe(c,"zh")).join("\n")}/>:
            <Hear text={choices.map(soundText).join("\n")} py={choices.map(w=>w.py).join("\n")} gapMs={300} label="Hear the cups"/>}
          {!solved&&<button className="quiet" aria-pressed={hint} onClick={()=>help(!hint)}>
            {hint?ui.pair("Hide hint","隐藏提示"):ui("Hint")}
          </button>}
        </div>
      </div>
      {clues.map((clue,i)=><div className="teaClue" key={i} data-outcome={checked?fits(placed,clue)?"right":"wrong":undefined}>
        <b>{checked?fits(placed,clue)?"✓":"✕":i+1}</b>
        <div><span lang={ready?"zh-Hans":"en"}>{describe(clue,ready?"zh":"en",true)}</span>
          {hint&&<p>{explain(clue)}</p>}
        </div>
      </div>)}
    </div>
    <div className="teaTray" aria-live="polite">
      {choices.map((_,i)=>{
        const w=placed[i];
        return w?<button className="teaPlaced" key={i} disabled={solved} onClick={()=>move(w)}
          aria-label={ui.pair("Cup "+(i+1)+" · "+w.word+(solved?"":" · Take back"),"第 "+(i+1)+" 杯 · "+w.word+(solved?"":" · 收回"))}>{cup(w)}</button>:
          <span key={i} className="teaSeat" aria-current={i===placed.length?"step":undefined}>{i+1}</span>;
      })}
    </div>
    {!solved&&<div className="teaRack">
      {choices.map(w=><button key={w.id} className="teaCup" aria-pressed={placed.includes(w)} onClick={()=>move(w)}>
        {cup(w)}
        {(hint||checked)&&<small>{w.py}</small>}
      </button>)}
    </div>}
    {checked&&<div className="teaFeedback" role="status" tabIndex={-1} data-outcome={solved?"right":"wrong"} ref={result}>
      {broken?<><b>{ui.pair("✕ Check clue "+(clues.indexOf(broken)+1),"✕ 再看第 "+(clues.indexOf(broken)+1)+" 条线索")}</b>
        <p>{explain(broken)}</p>
        <small>{ui.pair("Tap a cup to take it back, then try again.","点一下茶杯收回，再试一次。")}</small></>:
        <b>{ui.pair("✓ Perfectly placed","✓ 茶杯全摆对了")}</b>}
    </div>}
    {solved?<div className="inline centered teaFinish">
      <Hear text={placed.map(soundText).join("\n")} py={placed.map(w=>w.py).join("\n")} gapMs={300} label={ui.pair("Hear the cups","听词语")}/>
      <button className="primary" onClick={next}>{final?ui("Finish level"):ui.pair("Next tray","下一盘")} →</button>
    </div>:<div className="inline centered teaFinish">
      <button className="quiet" disabled={!placed.length} onClick={()=>{check(false);place([])}}>{ui.pair("Clear tray","清空茶盘")}</button>
      <button className="primary" disabled={!complete||checked} onClick={serve}>{ui.pair("Serve tea","上茶")} →</button>
    </div>}
    {hint&&ready&&<div className="teaPhrases">{phrases.map(([zh,py,en])=>
      <div key={zh}>
        <Hear text={zh} label={zh}/>
        <span>{py}{ui.level<4&&<small>{en}</small>}</span>
      </div>
    )}</div>}
    {(hint||checked)&&<div className="teaWords">{(solved?placed:choices).map(w=>
      <div key={w.id}><b>{w.word}</b> · {w.py} <span>{gloss(w)}</span></div>)}</div>}
  </div>;
}
