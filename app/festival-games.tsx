import {useEffect,useRef,useState,type PointerEvent} from "react";
import {gloss,soundText,type Deal} from "./deck";
import type {Attempt} from "./memory";
import {Hear} from "./playback";
import {useUI} from "./interface";
import {clues,delivery,ponds,extend,type Guest} from "./festival";
import {Portrait,Fish,Lotus,fishColors} from "./festival-art";

type Props={round:Deal;remember:(a:Attempt)=>void;onDone:(errors:number)=>void};
const animalNames={fox:["Fox","狐狸"],bear:["Bear","小熊"],panda:["Panda","熊猫"],rabbit:["Rabbit","兔子"],cat:["Cat","小猫"],frog:["Frog","青蛙"]};
function Meter({count,total,misses}:{count:number;total:number;misses:number}){
 const ui=useUI();
 return <div className="progress-line"><span>{count} / {total}</span>
   <div className="meter"><div style={{width:100*count/total+"%"}}/></div>
   <span>{misses} {ui(misses===1?"miss":"misses")}</span></div>;
}

export function FoxPost({round:{cards,level},remember,onDone,known}:Props&{known:ReadonlySet<string>}){
 const ui=useUI();
 const [queue,deal]=useState(()=>cards.map((word,i)=>delivery(word,cards,level,i)));
 const [picked,choose]=useState<Guest>();
 const [hint,translate]=useState(false);
 const [radio,tune]=useState(false);
 const heard=useRef(false);
 const clue=useRef<HTMLDivElement>(null);
 const verdict=useRef<HTMLDivElement>(null);
 const [misses,miss]=useState(0);
 const [turn,advance]=useState(0);
 const tried=useRef(new Set<string>());
 const {word,lines,guests,target,tested,phonetic}=queue[0];
 const correct=picked===target;
 const listening=radio&&!picked&&!hint;
 useEffect(()=>{
   if(picked)verdict.current?.scrollIntoView({block:"nearest"});
   else if(turn)clue.current?.scrollIntoView({block:"nearest"});
 },[picked,turn]);
 const ready=lines.every(line=>line[3].every(w=>known.has(w)));
 const description=lines.map(line=>line[ready?0:1]).join(ready?"":" ");
 const text=ready?description+"\n"+soundText(word):soundText(word);
 const badge=(g:Guest)=>phonetic?g.word.py:gloss(g.word);
 function send(g:Guest){
   if(picked)return;
   choose(g);
   if(g!==target)miss(misses+1);
   // Missing the visual clue isn't a vocabulary error. Only score the badge.
   if(!tried.current.has(word.id)){
     tried.current.add(word.id);
     if(!listening||heard.current)remember({id:word.id,source:"Arcade",skill:listening?"listening":phonetic?"sound":"meaning",result:g.word!==word?"miss":hint?"hint":"clear"});
   }
 }
 function next(){
   const rest=queue.slice(1);
   if(!correct)rest.splice(Math.min(rest.length,2),0,{...delivery(word,cards,level,turn+1),phonetic});
   if(!rest.length){onDone(misses);return}
   heard.current=false;
   deal(rest);advance(turn+1);choose(undefined);translate(false);
 }
 const other=tested.find(t=>picked&&picked.features[t]!==target.features[t]);
 return <div className="foxPost">
   <Meter count={cards.length-queue.length+Number(correct)} total={cards.length} misses={misses}/>
   <div className="mailClue" key={turn} ref={clue}>
     <div><small>{ui.pair("Secret delivery","秘密投递")} · {phonetic?ui("Pinyin"):ui.pair("Meaning","词义")}</small>
       <strong lang={ready?"zh-Hans":"en"}>{listening&&ready?ui.pair("Listen for the clue and password.","听描述和暗号。"):description}</strong>
       <strong>{ui.level>=4?"🔑":"Password"} · {listening?"🔊":<span className="postWord" lang="zh-Hans">{word.word}</span>}</strong>
       {ready&&!listening&&(ui.level<=2||hint)&&<span>{lines.map(line=>line[2]).join(" ")}</span>}
       {ready&&(hint||picked)&&<span lang="en">{lines.map(([,en])=>en).join(" ")}</span>}
       {hint&&!picked&&<span>{word.py} · {gloss(word)}</span>}
       {!picked&&<label><input type="checkbox" checked={radio} onChange={e=>{tune(e.target.checked);translate(false)}}/>{ui.pair("Listen first","先听后看")}</label>}
     </div>
     <div className="inline centered"><Hear text={text} py={ready?"\n"+word.py:word.py} auto={listening} onEnded={()=>{heard.current=true}} label={ui("Listen")}/>
       {!picked&&<button aria-pressed={hint} onClick={()=>translate(!hint)}>{hint?ui.pair("Hide hint","隐藏提示"):radio?ui.pair("Reveal clue","显示线索"):ready?ui.pair("Translate clue","翻译线索"):ui("Hint")}</button>}</div>
   </div>
   <div className="lineup" data-size={guests.length}>
     {guests.map(g=>{
       const [en,zh]=animalNames[g.animal];
       return <button key={g.animal} className={"guest "+g.animal} disabled={!!picked}
         data-outcome={!picked?undefined:g===target?"right":g===picked?"wrong":undefined} onClick={()=>send(g)}>
         <svg aria-hidden viewBox="0 0 100 94"><Portrait {...g}/></svg>
         <span>{picked&&g===target?"✓ ":picked===g?"✕ ":""}{badge(g)}</span>
         <span className="srFestival">{ui.pair(en,zh)} {g.features.map((v,t)=>clues[t][v][1]).join(" ")}</span>
       </button>
     })}
   </div>
   {picked&&<div ref={verdict} className="postVerdict" data-outcome={correct?"right":"wrong"} role="status">
     <div><b>{correct?ui.pair("✓ Delivered!","✓ 已送达！"):ui.pair("✕ Wrong recipient","✕ 收件人不对")}</b>
       {other!==undefined&&<p>{ready&&clues[other][target.features[other]][0]} {clues[other][target.features[other]][1]}</p>}
       <p>{word.word} · {word.py} · {gloss(word)}</p>
     </div>
     <div className="inline centered"><Hear text={soundText(word)} py={word.py} auto/>
       <button className="primary" onClick={next}>{correct&&queue.length===1?ui("Finish level"):ui.pair("Next letter","下一封信")} →</button></div>
   </div>}
 </div>;
}

export function KoiCrossing({round:{cards},remember,onDone}:Props){
 const ui=useUI();
 const [boards]=useState(()=>ponds(cards));
 const [stage,change]=useState(0);
 const {routes,n}=boards[stage];
 const [done,save]=useState<number[][]>([]);
 const [path,draw]=useState<number[]>([]);
 const [misses,miss]=useState(0);
 const [wrong,show]=useState<number>();
 const [guide,help]=useState(false);
 const [blocked,warn]=useState(false);
 const pointer=useRef<number|null>(null);
 const i=done.length,route=routes[i],word=route.word;
 const awake=path.length>0,arrived=path.at(-1)===route.goal;
 const count=boards.slice(0,stage).reduce((v,b)=>v+b.routes.length,0)+i+Number(arrived);
 const occupied=new Set([...done.flat(),...routes.flatMap(r=>r===route?[]:[r.start,r.goal])]);
 function wake(j:number){
   if(awake||j<0||j<i)return;
   // The final fish is the only one left. A forced tap can't establish recall.
   if(wrong===undefined&&i+1<routes.length)remember({id:word.id,source:"Arcade",skill:"meaning",result:j===i?"clear":"miss"});
   if(j!==i){
     if(wrong===undefined)miss(misses+1);
     show(j);return;
   }
   show(undefined);draw([route.start]);
 }
 function step(cell:number){
   if(arrived)return;
   if(!awake){wake(routes.findIndex(r=>r.start===cell));return}
   const updated=extend(path,cell,n,occupied);
   warn(updated===path&&path.at(-1)!==cell);
   draw(updated);
 }
 function drag(event:PointerEvent<HTMLDivElement>){
   if(pointer.current!==event.pointerId||!awake||arrived)return;
   const box=event.currentTarget.getBoundingClientRect();
   const x=Math.floor((event.clientX-box.left)*n/box.width),y=Math.floor((event.clientY-box.top)*n/box.height);
   if(x>=0&&y>=0&&x<n&&y<n)step(y*n+x);
 }
 function guidePath(){
   // A perfectly legal detour can block a later fish. Reroute earlier
   // crossings when necessary without clearing any vocabulary results.
   save(routes.slice(0,i).map(r=>r.solution));
   draw([route.start]);warn(false);help(true);
 }
 function next(){
   if(count===cards.length){onDone(misses);return}
   if(i+1===routes.length){change(stage+1);save([])}
   else save([...done,path]);
   draw([]);help(false);warn(false);show(undefined);
 }
 const pos=(cell:number)=>[cell%n+.5,Math.floor(cell/n)+.5];
 const last=path.at(-1);
 const clue=gloss(word);
 return <div className="koiPlay">
   <Meter count={count} total={cards.length} misses={misses}/>
   <div className="pondCue" role="status" data-outcome={wrong!==undefined?"wrong":arrived?"right":blocked?"notice":undefined}>
     <div>
       <small>{!awake?ui.pair("Wake the word for","唤醒对应的词"):arrived?ui.pair("✓ Safe crossing","✓ 顺利过塘"):
         blocked?ui.pair("Use the next free square, up, down, left or right.","只能走到上下左右相邻的空格。"):
         ui.pair("Tap or drag from the koi to the ringed flower.","从锦鲤出发，点击或拖动到带圈的荷花。")}</small>
       <strong>{awake?word.word+" · "+word.py+" · ":""}{clue}</strong>
       {wrong!==undefined&&<span>✕ {routes[wrong].word.word} · {routes[wrong].word.py} · {gloss(routes[wrong].word)}</span>}
     </div>
     {awake&&<Hear key={word.id} text={soundText(word)} py={word.py} auto/>}
   </div>
   <div className="pondFrame">
     <div className="pondBoard" style={{gridTemplateColumns:"repeat("+n+",1fr)"}} data-awake={awake}
       onPointerDown={e=>{if(awake&&!arrived&&e.isPrimary&&e.button===0){
         pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);drag(e);
       }}} onPointerMove={drag} onLostPointerCapture={()=>pointer.current=null}>
       <svg className="pondPaths" aria-hidden viewBox={"0 0 "+n+" "+n}>
         {[...done,path].map((cells,j)=>cells.length>1&&<polyline key={j} points={cells.map(c=>pos(c).join(",")).join(" ")}
           stroke={fishColors[j]} fill="none" strokeWidth=".17" strokeLinecap="round" strokeLinejoin="round"/>)}
       </svg>
       {Array.from({length:n*n},(_,cell)=>{
         const start=routes.findIndex(r=>r.start===cell),goal=routes.findIndex(r=>r.goal===cell);
         const pad=start>=i&&(!awake||start!==i);
         const fish=cell===last,ring=awake&&goal===i;
         const marked=guide&&!arrived&&route.solution.includes(cell)&&!path.includes(cell);
         const label=pad?routes[start].word.word:fish?ui.pair("Koi","锦鲤"):ring?ui.pair("Destination","终点"):
           ui.pair("Row "+(Math.floor(cell/n)+1)+", column "+(cell%n+1),"第"+(Math.floor(cell/n)+1)+"行第"+(cell%n+1)+"列");
         return <button key={cell} aria-label={label} className={(pad?"wordPad ":"")+(ring?"ringed ":"")+(marked?"routeDot ":"")+(wrong===start?"badPad":"")}
           disabled={arrived||!awake&&!pad} onClick={e=>{if(!awake||e.detail===0)step(cell)}}>
           {pad?<span lang="zh-Hans">{routes[start].word.word}</span>:fish?<svg aria-hidden viewBox="0 0 100 100"><Fish i={i}/></svg>:
            goal>=0?<svg aria-hidden viewBox="0 0 100 100"><Lotus i={goal}/></svg>:null}
         </button>
       })}
     </div>
   </div>
   <div className="inline centered pondTools">
     {arrived?<><button className="primary" onClick={next}>{count===cards.length?ui("Finish level"):ui.pair("Next koi","下一条锦鲤")} →</button>
       <div className="pondLine"><span lang="zh-Hans">{word.examples[0][0]}</span><Hear text={word.examples[0][0]}/></div></>:
     awake?<><button className="secondary" disabled={path.length<2} onClick={()=>{draw(path.slice(0,-1));warn(false)}}>↶ {ui("Undo")}</button>
       <button className="secondary" onClick={guidePath}>{ui.pair("Show safe path","显示可行路线")}</button></>:
       <small>{ui.pair("Tap a Chinese word to release a koi.","点选汉字，放出锦鲤。")}</small>}
   </div>
 </div>;
}
