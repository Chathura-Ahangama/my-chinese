import {useUI} from "./interface";
import {RadioArt} from "./radio-art";
import {ActivityBank} from "./immersion-bank";
import {useState,type Dispatch,type SetStateAction} from "react";
import {books,learn,type Progress} from "./study";
import {distinct,gloss,shuffled,soundText,studied} from "./deck";
import {focusMap} from "./memory";
import {Chant,Hear,Recorder} from "./voice";
import {quiet} from "./playback";
import "./listening.css";

type Mode="words"|"lines"|"serve"|"order";
type Item={text:string;answer:string;id?:string;py?:string;meaning?:string;picture?:string};
type Card=Item&{options:string[];retry?:boolean};
type Round={mode:Mode;cards:Card[];total:number;score:number;step:number};
type Props={p:Progress;update:Dispatch<SetStateAction<Progress>>;think:boolean;study:()=>void};
const goods=[["🍎","个苹果"],["🍌","根香蕉"],["🥚","个鸡蛋"],["🍞","片面包"],["🥛","杯牛奶"],["🍵","杯茶"]];
function market(order:boolean,stage:number){
 const items:Item[]=goods.flatMap(([icon,noun])=>["一","两","三"].slice(0,stage+1).map(n=>{
   const picture=icon.repeat(n==="一"?1:n==="两"?2:3),phrase=n+noun;
   return {text:"我要"+phrase+"。",picture,answer:order?phrase:picture};
 }));
 return shuffled(items).slice(0,6).map(item=>{
  const others=shuffled(items.filter(i=>i!==item));
  // Contrast both the quantity and the object, so counting alone won't solve it.
  const near=others.find(i=>i.picture!.slice(0,2)===item.picture!.slice(0,2));
  const same=others.find(i=>i.picture!.length===item.picture!.length);
  const options=shuffled([...new Set([item.answer,near?.answer,same?.answer,...others.map(i=>i.answer)].filter((s):s is string=>!!s))].slice(0,stage+3));
  return {...item,options};
 });
}
function shelf(p:Progress,lines:boolean){
 const weak=focusMap(p.memory,5,["listening"]);
 const words=distinct(shuffled(studied(books,p.marks,0)).sort((a,b)=>(weak.get(b.id)?.weight||0)-(weak.get(a.id)?.weight||0)));
 const seen=new Set<string>(),items:Item[]=[];
 for(const w of words){
   const [text,meaning]=lines?shuffled(w.examples)[0]:[soundText(w),gloss(w)];
   if(!text||!meaning||text.length>240||seen.has(text)||seen.has(meaning))continue;
   seen.add(text);seen.add(meaning);
   items.push({text,meaning,answer:lines?meaning:text,id:w.id,py:lines?undefined:w.py});
 }
 return items.slice(0,6).map(item=>({...item,options:shuffled([item.answer,...shuffled(items.filter(i=>i!==item)).slice(0,3).map(i=>i.answer)])}));
}
const headings={words:"Catch the word",lines:"Follow the sentence",serve:"听一听",order:"说一说"};
export function Listening({p,update,think,study}:Props){
 const ui=useUI();
 const [round,set]=useState<Round>(),[guess,pick]=useState(""),[show,reveal]=useState(false);
 const [voice,select]=useState(()=>localStorage.getItem("kaikou.voice")||"low");
 const stage=Math.min(2,[1,2].filter(i=>p.log["market-"+i]).length);
 const count=distinct(studied(books,p.marks,0)).length;
 function start(mode:Mode){
   const cards=think?market(mode==="order",stage):shelf(p,mode==="lines");
   pick("");reveal(false);set({mode,cards,total:cards.length,score:0,step:0});
   window.scrollTo({top:0,behavior:"instant"});
 }
 const card=round?.cards[0],order=round?.mode==="order",serve=round?.mode==="serve";
 function answer(choice:string,when:number){
   if(!card||!round||guess)return;
   pick(choice);quiet();
   const id=card.id;
   if(id&&!card.retry)update(prev=>learn(prev,when,{id:round.mode==="lines"?"":id,skill:"listening",source:"Listening",result:choice===card.answer?"clear":"miss"}));
 }
 function next(){
   if(!round||!card)return;
   const cards=round.cards.slice(1),right=guess===card.answer;
   if(!right&&!card.retry)cards.splice(Math.min(2,cards.length),0,{...card,options:shuffled(card.options),retry:true});
   const score=round.score+Number(right&&!card.retry);
   if(!cards.length&&score>=round.total*.75&&think&&stage<2){
     const when=Date.now();update(prev=>({...prev,log:{...prev.log,["market-"+(stage+1)]:when}}));
   }
   set({...round,score,cards,step:round.step+1});pick("");reveal(false);
 }
 return <section className="earLab">
 {!round?<ActivityBank p={p} update={update} think={think} header={<header><RadioArt market={!!think}/><small>HSK {p.active}　·　{ui.pair("6 activities","六种练习")}</small>
 <h1>{think?ui("Think in Mandarin"):ui("Listen first")}</h1>
 <p>{think?ui.pair("Picture a shelf, pack a basket or work out a new meeting time. Try each task in Mandarin.","记住货架上的物品，装好购物篮，算出新的见面时间。用中文试一试。"):ui("Six short listens or fewer. Missed sounds come back after a pause. Replay at either speed, then try the line yourself.")}</p>
 <b>{ui.pair("Switch HSK levels for new challenges.","切换级别，练习不同的内容。")}</b></header>}>
 <div className="bankDivider"><h2>{think?ui.pair("Night market","小林的小店"):ui.pair("From your collection","我的词库")}</h2>
 <small>{think?ui(["One item","One or two","Mixed orders"][stage])+" · "+(stage<2?ui("5 of 6 unlocks the next counter"):ui("All counters open")):count+ui(" studied words · all HSK levels")}</small></div>
 {think&&<details><summary>{ui("Meet the menu · picture warm-up")}</summary><div className="menuGrid">{goods.map(([pic,noun])=><div key={pic}>{pic}<Chant text={"一"+noun} small show/><Hear text={"一"+noun}/></div>)}</div><p>{ui("一 · one　两 · two　 三 · three. Listen for the measure word between the number and the item. These starter phrases stay separate from your HSK collection.")}</p></details>}
 <div className="earModes">{(think?["serve","order"] as const:["words","lines"] as const).map((m,i)=><button key={m} disabled={!think&&count<2} onClick={()=>start(m)}>
 <small>0{i+1}　{think?ui(headings[m]):i?"句子":"词语"}</small><strong>{think?i?ui("Place an order"):ui("Serve the customer"):ui(headings[m])} →</strong>
 <span>{ui((think?["Hear an order and tap the matching picture.","Name the picture aloud. Reveal the choices and finish the sentence."]:["Hear Mandarin and find the characters.","Listen to a book example and choose its meaning."])[i])}</span></button>)}</div>
 {!think&&count<2&&<button className="primary" onClick={study}>{ui("Study two different words first →")}</button>}
 <label>{ui("Playback across the app")}　<select value={voice} onChange={e=>{quiet();select(e.target.value);localStorage.setItem("kaikou.voice",e.target.value)}}><option value="low">{ui("Lower voice")}</option><option value="original">{ui("Original recordings")}</option></select></label>
 <small>{ui("Some readings need a different speaker. Your choice stays on this device.")}</small></ActivityBank>:
 !card?<div className="earTask"><small>✦　{think?"收工啦！":ui("Session complete")}</small><h1>{round.score} / {round.total}</h1>
 <p>{ui("First try ·")} {round.step-round.total} {ui("retries")}</p>
 <button className="primary" onClick={()=>start(think?order?"serve":"order":round.mode)}>{think?ui("Switch roles"):ui("Another round")} →</button> <button className="secondary" onClick={()=>set(undefined)}>{ui("Done")}</button></div>:
 <div key={round.step} className="earTask"><div className="row"><small>{ui(headings[round.mode])} · {card.retry?"↻":round.total-round.cards.filter(c=>!c.retry).length+1+" / "+round.total}</small><button className="quiet" aria-label={ui("Exit exercise")} onClick={()=>set(undefined)}>✕</button></div>
 {card.options.length<2?<p>{ui("Try a few more words to unlock distinct examples.")}</p>:<>
 {order?<><div className="orderPic">{card.picture}</div><h2>我要……</h2>{!show&&<button className="primary" onClick={()=>reveal(true)}>我说好了 →</button>}</>:<>
 <div className="earWave" aria-hidden>{[10,23,46,26,16,38,64,33,16,42,25,10].map((n,i)=><i key={i} style={{height:n}}/>)}</div>
 <Hear text={card.text} py={card.py} auto label={serve?"听":ui("Listen")}/> <Hear text={card.text} py={card.py} slow label={serve?"慢一点":ui("Slow")}/></>}
 {(!order||show)&&<div className={"earChoices"+(serve?" pics":"")}>{card.options.map(s=><button key={s} disabled={!!guess} className={!guess?"":s===card.answer?"yes":guess===s?"no":""} onClick={()=>answer(s,Date.now())}>{s}</button>)}</div>}
 {guess&&<div className="earCheck" data-outcome={guess===card.answer?"right":"wrong"} role="status"><b>{guess===card.answer?think?"✓ 对了！":ui("✓ Got it"):think?"再听一次":ui("Listen once more")}</b>
 <Chant small text={card.text} show/>{card.meaning&&<p>{card.meaning}</p>}
 <Hear text={card.text} py={card.py} auto={order||guess!==card.answer} label={think?"听":ui("Replay")}/> <button className="primary" onClick={next}>{think?"继续":ui("Continue")} →</button>
 <details><summary>{think?"跟我说":ui("Try it aloud · optional pronunciation check")}</summary><Recorder target={card.text} py={card.py}/></details></div>}
 </>}</div>}</section>
}
