import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {useUI} from "./interface";
import {useDevice} from "./device";
import {books,index,status,type Entry,type Mark,type Progress} from "./study";
import {sections,settingsPages,type Panel} from "./preferences";
import {LearningMemory} from "./notebook";
import {Ink,StudyCalendar} from "./river";
import {Journey,type Destination} from "./journey";
import {Cloud} from "./cloud";
import {Chant,Hear} from "./voice";
import {quiet} from "./playback";

type Props={
 p:Progress; update:Dispatch<SetStateAction<Progress>>; now:number; ready:boolean;
 panel?:Panel; setPanel:(panel?:Panel)=>void; words:Entry[]; lanterns:Entry[];
 go:(section:Destination)=>void; open:(word:Entry)=>void; read:()=>void;
 jump:(word:Entry,earlier:Entry[])=>void; restore:(file:File)=>Promise<string>;
};

export function Settings({panel,setPanel,p,now,words,lanterns,update,go,open,jump,read,ready,restore}:Props){
 const ui=useUI(),device=useDevice();
 const dialog=useRef<HTMLDialogElement>(null),body=useRef<HTMLDivElement>(null);
 const current=panel==="menu"?"progress":panel==="focus"?"memory":panel;
 const title=ui(settingsPages.find(item=>item.id===current)?.name);
 function close(){dialog.current?.close();setPanel();quiet()}
 function top(){body.current?.scrollTo(0,0)}
 useEffect(()=>{
   const el=dialog.current;
   if(!panel||!el)return;
   if(!el.open)el.showModal();
   top();
   // Keep keyboard users inside the active pane after following a shortcut.
   if(panel==="menu")el.querySelector<HTMLButtonElement>(".settingsNav button")?.focus();
   else body.current?.focus({preventScroll:true});
 },[panel]);
 const leave=(action:()=>void)=>{close();action()};
 return <dialog ref={dialog} className="settingsBook" aria-label={ui("Settings")} data-menu={panel==="menu"}
    onClick={e=>{if(e.target===dialog.current)close()}} onCancel={close}>
   <div className="settingsFrame">
     <div className="settingsTitle">
       <strong><Ink name="settings"/>{ui("Settings")}</strong>
       <button className="settingsBack" onClick={()=>setPanel("menu")}><Ink name="arrow"/>{ui("Settings")}</button>
       <h2 id="settingsTitle">{title}</h2>
       <button className="settingsClose" aria-label={ui("Close settings")} onClick={close}><Ink name="close"/></button>
     </div>
     <nav className="settingsNav" aria-label={ui("Settings")}>
       {sections.map(group=><div key={group.label}>
         <small>{ui(group.label)}</small>
         {group.items.map(({id,name,icon})=><button key={id} data-section={id} aria-current={current===id?"page":undefined}
           onClick={()=>{quiet();setPanel(id)}}><Ink name={icon}/>{ui(name)}<Ink name="arrow"/></button>)}
       </div>)}
     </nav>
     <div className="settingsBody" ref={body} role="region" aria-labelledby="settingsTitle" tabIndex={-1}>
       {current==="progress"&&<Journey {...{p,words,now}} go={s=>leave(()=>go(s))}/>}
       {current==="calendar"&&<StudyCalendar level={p.active} log={p.log} now={now}/>}
       {current==="memory"&&<LearningMemory key={panel} {...{p,now,update}} focus={panel==="focus"} reading={()=>leave(read)} scrollTop={top}/>}
       {current==="journal"&&<Journal p={p} lanterns={lanterns.filter(w=>p.marks[w.id].saved)} open={w=>leave(()=>open(w))}/>}
       {current==="book"&&<Bookmarks p={p} jump={(w,list)=>leave(()=>jump(w,list))}/>}
       {current==="study"&&<StudyAids p={p} update={update}/>}
       {current==="display"&&<Appearance/>}
       {current==="tutor"&&<Coaching/>}
       {device.temporary&&<p role="status">{ui.pair("Browser storage is unavailable. Device preferences apply to this session only.","浏览器存储不可用，设备偏好仅在本次访问期间生效。")}</p>}
       {/* Keep the existing background sync lifecycle independent of this dialog. */}
       <div hidden={current!=="backup"}><Backup {...{p,update,ready,restore}}/></div>
     </div>
   </div>
 </dialog>
}

function Switch({label,hint,checked,change}:{label:string;hint?:string;checked:boolean;change:(on:boolean)=>void}){
 return <label className="prefSwitch">
   <span><b>{label}</b>{hint&&<small>{hint}</small>}</span>
   <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={e=>change(e.currentTarget.checked)}/>
 </label>
}

function Appearance(){
 const ui=useUI(),{moon,motion,compact,change}=useDevice();
 return <>
   <div className="themeChoices">
     {[false,true].map(dark=><button key={+dark} className={dark?"moonPreview":"paperPreview"}
       aria-pressed={dark===moon} onClick={()=>change("moon",dark)}>
       <span aria-hidden><Ink name={dark?"moon":"Today"}/><i/><i/><i/></span>
       <b>{dark?ui.pair("Moonlight","月色"):ui.pair("Paper","宣纸")}{dark===moon&&<Ink name="check"/>}</b>
     </button>)}
   </div>
   <Switch label={ui.pair("Low power mode","省电模式")} checked={!motion} change={on=>change("motion",!on)}
     hint={ui.pair("Keep artwork still and reduce blur. Timed games still work.","保持插画静止，减少模糊效果。计时游戏仍可正常进行。")}/>
   <Switch label={ui.pair("Compact sidebar","精简侧边栏")} checked={compact} change={on=>change("compact",on)}
     hint={ui.pair("Show only icons on wider screens.","宽屏上只显示图标。")}/>
   <p className="prefNote">{ui.pair("Appearance is saved on this device.","外观设置保存在此设备上。")}</p>
 </>
}

function StudyAids({p,update}:Pick<Props,"p"|"update">){
 const ui=useUI(),{voice,changeVoice}=useDevice();
 return <>
   <div className="voiceSample">
     <div>{p.pinyin&&<small lang="zh-Hans">Nǐ hǎo</small>}<strong lang="zh-Hans">你好</strong>
       {p.english&&ui.level<4&&<small>Hello</small>}</div>
     <Hear key={voice} text="你好" py="nǐ hǎo" label={ui("Listen")} credit/>
   </div>
   <label className="prefSelect">{ui("Playback across the app")}
     <select value={voice} onChange={e=>{quiet();changeVoice(e.target.value)}}>
       <option value="female">{ui("Female voice")}</option><option value="low">{ui("Lower voice")}</option><option value="original">{ui("Original recordings")}</option>
     </select>
   </label>
   <small>{ui("Some readings need a different speaker. Your choice stays on this device.")}</small>
   <h3>{ui("Patterns")} · {ui("Practice")}</h3>
   <Switch label={ui("Pinyin")} checked={p.pinyin} change={pinyin=>update(old=>({...old,pinyin}))}/>
   <Switch label={ui.pair("English at HSK 1–3","HSK 1–3 显示英文")} checked={p.english} change={english=>update(old=>({...old,english}))}
     hint={ui.pair("At HSK 4 and 5, reveal English for one turn at a time.","HSK 4 和 5 每次只显示当前练习的英文。")}/>
   <p className="prefNote">{ui.pair("Menu instructions gradually introduce Chinese at HSK 1 and 2, use both languages at HSK 3 and switch to Chinese at HSK 4 and 5.","HSK 1 和 2 逐步引入中文指令，HSK 3 使用双语，HSK 4 和 5 使用中文。")}</p>
 </>
}

function Coaching(){
 const ui=useUI(),{coach,issue,garden,change}=useDevice();
 return <>
   <p className="prefNote">{ui.pair("Gemini receives selected study content and teaching suggestions. Google may review free-tier requests. These choices stay on this device.","Gemini 会收到选定的学习内容和教学建议。谷歌可能审核免费请求。这些设置保存在此设备上。")}</p>
   <Switch label={ui.pair("Daily story and scene","每日故事和情景对话")} checked={issue} change={v=>change("issue",v)}
     hint={ui.pair("Create a daily issue automatically when you visit Today, Reading, Scenes or Fun.","访问今天、阅读、对话或趣味时，自动生成每日内容。")}/>
   <Switch label={ui("Auto-create my daily exchange")} checked={coach} change={v=>change("coach",v)}
     hint={ui.pair("Prepare a short reply exercise once per level each day on Today.","每天在今天页面为每个级别准备一次简短的回复练习。")}/>
   <Switch label={ui("Ask Gemini about new sentences")} checked={garden} change={v=>change("garden",v)}
     hint={ui("When local checks don’t cover a line, Gemini gets it and the focus word details. AI can make mistakes.")}/>
 </>
}

function Bookmarks({p,jump}:Pick<Props,"p"|"jump">){
  const ui=useUI(),level=p.active,all=books[level-1],current=index.get(p.places[level-1])!;
  const [offset,setOffset]=useState("");
  const [bring,setBring]=useState(false);
  const selected=all.find(w=>w.n===offset.trim().toLowerCase()||w.n===offset.trim()+"a");
  const earlier=selected?all.slice(0,all.indexOf(selected)).filter(w=>!p.marks[w.id]):[];
  return <div className="bookmarkForm">
    <button className="currentBookmark" onClick={()=>jump(current,[])}>
      <Ink name="Reading"/><span><small>HSK {level} · {ui("Open word library →")}</small>
      <b>{current.n}　{current.word} · {current.py}</b></span><Ink name="arrow"/>
    </button>
      <label>{ui("Start HSK")} {level} {ui("at word number")}
        <input placeholder={ui("e.g. 45 or 37b")} value={offset} onChange={ev=>setOffset(ev.target.value)}/>
      </label>
      {offset&&<p>{selected?selected.word+" · "+selected.py+ui(" · page ")+selected.page:ui("No matching entry in this book.")}</p>}
      <label className="checkbox"><input type="checkbox" checked={bring} onChange={ev=>setBring(ev.target.checked)}/>{ui("Add")} {earlier.length} {ui("earlier entries to Practice and Games as recognized")}</label>
      <button disabled={!selected} className="primary" onClick={()=>selected&&jump(selected,bring?earlier:[])}>{ui("Start here →")}</button>

  </div>;
}

function Journal({p,lanterns,open}:Pick<Props,"p"|"lanterns"|"open">){
  const ui=useUI();
  const [journalPage,showPage]=useState(0);
  return <div className="spokenBook">
      <p>{ui("Say a line for three different words or grammar topics to light all three lanterns today. Keep your latest sentence for each entry here.")}</p>
      {lanterns.length===0&&<div className="tip">{ui("Finish your first speaking turn to light a lantern.")}</div>}
      {lanterns.slice(journalPage*3,journalPage*3+3).map(w=>
        <Saved key={w.id} entry={w} mark={p.marks[w.id]} open={()=>open(w)}/>)}
      {lanterns.length>3&&<div className="row pages"><button disabled={!journalPage} onClick={()=>showPage(journalPage-1)}>←</button><span>{journalPage+1} / {Math.ceil(lanterns.length/3)}</span><button disabled={(journalPage+1)*3>=lanterns.length} onClick={()=>showPage(journalPage+1)}>→</button></div>}

  </div>;
}

export function Saved({entry,mark,open}:{entry:Entry;mark:Mark;open:()=>void}){
 const ui=useUI();
  if(!mark.saved)return null;
  return <div className="tip saved"><span className="eyebrow">HSK {entry.level} · {entry.word} · {ui(status(mark))}</span><Chant text={mark.saved} show small/><div className="inline centered"><Hear text={mark.saved}/><button className="quiet" onClick={open}>{ui("Revisit lesson →")}</button></div></div>;
}

function Backup({p,update,ready,restore}:Pick<Props,"p"|"update"|"ready"|"restore">){
 const ui=useUI();
 const [notice,setNotice]=useState("");
  function exportData(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="kaikou-progress-"+new Date().toISOString().slice(0,10)+".json";
    link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
 return <div className="backupPanel">
      <Cloud p={p} update={update} ready={ready}/>
      <h3>{ui("Carry your progress")}</h3>
      <p>{ui("Progress lives in this browser. Move a backup to another device to merge saved words and restore your bookmarks. The most recent speaking result for each entry wins.")}</p>
      <div className="inline">
        <button className="secondary" onClick={exportData}>{ui("Export")}</button>
        <label className="secondary import">{ui("Import")}<input type="file" accept="application/json,.json" onChange={ev=>{const file=ev.target.files?.[0];if(file)void restore(file).then(setNotice);ev.target.value=""}}/></label>
      </div>
      <p role="status">{ui(notice)}</p>
      <details><summary>{ui.pair("Sources and credits","来源与致谢")}</summary><small>{ui("Private study copy · LingLing Mandarin books 1–5. Book numbers include split readings. Sentence pinyin is generated. Word and syllable recordings by Yue Tan and Chen Wang via")} <a href="https://github.com/hugolpz/audio-cmn">audio-cmn</a> {ui("(CC BY-SA). Neutral le, de, me and ne from")} <a href="https://www.chinese-lessons.com/sounds/Mandarin_sounds.zip">Chinese Lessons</a> (<a href="https://creativecommons.org/licenses/by-nc-nd/3.0/us/">CC BY-NC-ND 3.0 US</a>{ui("). Other audio uses local synthesis or a device voice. Additional definitions adapted from")} <a href="https://www.mdbg.net/chinese/dictionary?page=cc-cedict">CC-CEDICT</a> {ui("via MDBG (")}<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).</small></details>

 </div>;
}
