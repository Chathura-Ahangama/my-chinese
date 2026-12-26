import {useUI} from "./interface";
import {createContext,useContext,useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {pinyin} from "pinyin-pro";
import {books,type Entry,wordForms} from "./study";
import {Hear} from "./playback";

type Props={text:string;show?:boolean;entry?:Entry;accent?:string};
export const Shelf=createContext<{known?:Set<string>;saved:string[];toggle:(key:string)=>void}|null>(null);
type Selection={begin:number;button:HTMLButtonElement;char:string;py:string;word:string;reading:string;top:boolean;left:number};
const entries=books.flat();
const phrases:Record<string,string>={"多喝水":"Drink more water","喝牛奶":"Drink milk","一杯":"One cup or glass","两杯":"Two cups or glasses","下雨了":"It’s raining now","六点半":"Half past six","打电话":"Make a phone call","排队":"Wait in line","没卖完":"Not sold out","看过":"Have seen","停电了":"The power went out","出差":"Travel for work","来不及":"Too late to make it","开船":"Set sail","快五分钟":"Five minutes fast","迷路":"Lose one’s way","躲雨":"Shelter from the rain"};

export function Gloss({text,py,auto=false}:{text:string;py:string;auto?:boolean}){
 const ui=useUI();
  const book=entries.find(e=>e.word===text&&e.py.toLowerCase().replaceAll(" ","")===py.toLowerCase().replaceAll(" ",""));
  const [gloss,setGloss]=useState("");
  useEffect(()=>{
    if(book||phrases[text])return;
    const request=new AbortController();
    fetch("/api/gloss?"+new URLSearchParams({text,py}),{signal:request.signal})
      .then(r=>r.json()).then(data=>setGloss(data.gloss||"No entry for this character."))
      .catch(()=>{if(!request.signal.aborted)setGloss("Dictionary unavailable.")});
    return ()=>request.abort();
  },[book,text,py]);
  return <div className="gloss">
    <div className="row"><span><b lang="zh-Hans">{text}</b> {py}</span><Hear text={text} py={py} auto={auto} credit/></div>
    <p>{book?.meaning||phrases[text]||gloss||ui("Looking up…")}</p>
    <small>{book?"HSK "+book.level+ui(" · Word ")+book.n:phrases[text]?ui("In context"):"CC-CEDICT"}</small>
  </div>;
}

function Lookup({selection:s,close}:{selection:Selection;close:()=>void}){
 const ui=useUI();
  const shelf=useContext(Shelf);
  const [copied,copy]=useState("Copy");
  const key=s.word+"|"+s.reading;
  const card=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const outside=(event:Event)=>{if(!card.current?.contains(event.target as Node))close()};
    const escape=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();close();s.button.focus({preventScroll:true})}
    };
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
  },[close,s]);
  useEffect(()=>{
    if(!shelf)return;
    const place=()=>{
      const box=s.button.getBoundingClientRect();
      const node=card.current;
      if(!node)return;
      if(box.bottom<0||box.top>innerHeight){close();return}
      node.style.left=Math.max(10,Math.min(innerWidth-node.offsetWidth-10,box.left+box.width/2-node.offsetWidth/2))+"px";
      node.style.top=Math.max(8,box.top>node.offsetHeight+18?box.top-node.offsetHeight-8:Math.min(innerHeight-node.offsetHeight-8,box.bottom+8))+"px";
    };
    const observer=new ResizeObserver(place);
    if(card.current)observer.observe(card.current);
    place();
    window.addEventListener("scroll",place);
    window.addEventListener("resize",place);
    return ()=>{observer.disconnect();window.removeEventListener("scroll",place);window.removeEventListener("resize",place)};
  },[s,shelf,close]);
  if(shelf)return createPortal(<div ref={card} role="dialog" aria-label={ui("Word meaning")} className="lookup pocket">
    <button className="dismiss" aria-label={ui("Close meaning")} onClick={close}>×</button>
    <Gloss text={s.word} py={s.reading} auto/>
    <div className="inline">
      <button className="saveWord" aria-pressed={shelf.saved.includes(key)} onClick={()=>shelf.toggle(key)}>{shelf.saved.includes(key)?ui("✓ Saved"):ui("＋ Save")}</button>
      <button onClick={async()=>{try{await navigator.clipboard.writeText(s.word);copy("Copied")}catch{copy("Copy unavailable")}}}>{copied}</button>
    </div>
    {s.word.length>1&&<details><summary>{ui("Character ·")} {s.char}</summary><Gloss text={s.char} py={s.py}/></details>}
  </div>,s.button.closest("dialog")||document.body);
  return createPortal(<div ref={card} role="dialog" aria-label={ui("Character meaning")} className={"lookup"+(s.top?" above":"")} style={{left:s.left}}>
    <div className="row"><span className="eyebrow">{ui("Character")}</span><button aria-label={ui("Close meaning")} onClick={()=>{close();s.button.focus({preventScroll:true})}}>✕</button></div>
    <Gloss text={s.char} py={s.py} auto/>
    {s.word.length>1&&<><div className="eyebrow">{ui("In this word")}</div><Gloss text={s.word} py={s.reading}/></>}
  </div>,s.button.closest("dialog")||document.body);
}

export function Glyphs({text,entry,accent,show}:Props){
 const ui=useUI();
  const shelf=useContext(Shelf);
  const [selection,select]=useState<Selection|null>(null);
  const parts=text.match(/[\u3400-\u9fff]|[^\u3400-\u9fff]+/gu)||[];
  const readings=pinyin(text,{type:"array",nonZh:"consecutive"});
  const word=accent||(entry&&!entry.frame&&wordForms(entry.word).find(w=>text.includes(w)))||"";
  const start=word?text.indexOf(word):-1;
  const py=entry?.py.split(" ")||[];
  const familiar=new Set<number>();
  if(shelf?.known&&typeof Intl.Segmenter==="function"){
    for(const {segment,index} of new Intl.Segmenter("zh-CN",{granularity:"word"}).segment(text)){
      if(shelf.known.has(segment))for(let j=0;j<segment.length;j++)familiar.add(index+j);
    }
  }
  const pieces=parts.map((part,i)=>{
    const index=parts.slice(0,i).join("").length;
    const off=index-start;
    const hot=start>=0&&off>=0&&off<word.length;
    const sound=hot&&!accent&&py.length===word.length&&!entry?.word.includes("(")?py[off]:readings[i];
    return {part,index,hot,sound:sound||part};
  });
  function lookup(button:HTMLButtonElement,i:number){
    const {index,part,sound,hot}=pieces[i];
    let begin=index,match=part;
    if(hot&&!accent&&word.length<=8){
      begin=start;match=word;
    }else if(typeof Intl.Segmenter==="function"){
      const segment=new Intl.Segmenter("zh-CN",{granularity:"word"}).segment(text).containing(index);
      if(segment&&/^[一-鿿]{2,8}$/.test(segment.segment)){
        begin=segment.index;match=segment.segment;
      }
    }
    if(shelf){
      for(const phrase of Object.keys(phrases)){
        const from=text.lastIndexOf(phrase,index);
        if(from>=0&&index<from+phrase.length&&phrase.length>=match.length){match=phrase;begin=from}
      }
    }
    const rect=button.getBoundingClientRect();
    const reading=pieces.filter(p=>p.index>=begin&&p.index<begin+match.length).map(p=>p.sound).join(" ");
    select({begin,button,char:part,py:sound,word:match,reading,top:rect.top>innerHeight/2,
      left:Math.max(12,Math.min(innerWidth-400,rect.left+rect.width/2-188))});
  }
  return <>{pieces.map(({part,hot,sound,index},i)=>{
    const han=/[㐀-鿿]/.test(part);
    const body=<>{show&&<small>{sound!==part?sound:""}</small>}{part}</>;
    if(!han)return show===undefined?part:<span key={i}>{body}</span>;
    return <button key={i} className={"glyph"+(familiar.has(index)?" familiar":"")+(shelf&&selection&&index>=selection.begin&&index<selection.begin+selection.word.length?" marked":"")+(hot&&show!==undefined?" hot":"")} type="button" aria-label={ui("Look up ")+part}
      aria-haspopup="dialog" aria-expanded={!!selection&&selection.button.dataset.index===String(i)} data-index={i}
      onClick={event=>lookup(event.currentTarget,i)}>{body}</button>;
  })}{selection&&<Lookup selection={selection} key={selection.button.dataset.index} close={()=>select(null)}/>}</>;
}

export function Chant({small=false,...props}:Props&{show:boolean;small?:boolean}){
  return <div className={"chant"+(small||props.text.length>19?" compact":"")} lang="zh-Hans" aria-label={props.text}><Glyphs {...props}/></div>;
}
