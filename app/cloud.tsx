import {useUI} from "./interface";
import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from "react";
import {parseProgress,type Mark,type Progress} from "./study";
import {mergeMemory} from "./memory";
import {combine} from "./deck";

const connection="kaikou.neon.enabled.v1";
export function mergeProgress(p:Progress,other:Progress){
 const marks:Record<string,Mark>={...p.marks};
 for(const [id,m] of Object.entries(other.marks)){
  const local=marks[id];
  if(!local||(m.spoken>0&&!local.spoken)||(m.at>local.at&&(!local.spoken||m.spoken)))marks[id]=m;
 }
 for(const [id,m] of Object.entries(marks)){
  const a=p.marks[id],b=other.marks[id];
  const latest=(a?.reviewed||0)>(b?.reviewed||0)?a:b;
  if(latest?.reviewed&&latest.reviewed>Math.max(m.at,m.reviewed||0))marks[id]={...m,due:latest.due,reviews:latest.reviews,reviewed:latest.reviewed};
 }
 return {...other,memory:mergeMemory(p.memory,other.memory),marks,log:combine(p.log,other.log),packBest:combine(p.packBest,other.packBest),savedWords:[...new Set([...other.savedWords,...p.savedWords])],stamps:combine(p.stamps,other.stamps),stars:combine(p.stars,other.stars)};
}
export function Cloud({p,update,ready}:{p:Progress;update:Dispatch<SetStateAction<Progress>>;ready:boolean}){
 const ui=useUI();
 const [enabled,toggle]=useState(false),[message,report]=useState(""),[attempt,retry]=useState(0);
 const rev=useRef<number|null>(null),synced=useRef("");
 useEffect(()=>{
  const restore=()=>{try{if(localStorage.getItem(connection)==="yes")toggle(true)}catch{}};
  const timer=setTimeout(restore,0);
  function refresh(){rev.current=null;retry(i=>i+1)}
  window.addEventListener("online",refresh);
  return ()=>{clearTimeout(timer);window.removeEventListener("online",refresh)};
 },[]);
 useEffect(()=>{
  if(!ready||!enabled)return;
  const signal=new AbortController();
  const snapshot=JSON.stringify(p);
  async function sync(){
   try{
    async function post(payload:object){
     const res=await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json","X-Kaikou":"1"},body:JSON.stringify(payload),signal:signal.signal});
     if(res.status===409){rev.current=null;retry(i=>i+1);throw Error()}
     if(!res.ok)throw Error();
     return res.json();
    }
    if(rev.current===null){
     report("Checking Neon…");
     const data=await post({action:"read"});
     if(signal.signal.aborted)return;
     if(data.snapshot){
      const remote=parseProgress(data.snapshot);
      const empty=!p.memory.changed&&!p.memory.events.length&&![p.marks,p.log,p.stamps,p.packBest,p.stars,p.savedWords].some(x=>Object.keys(x).length);
      const merged=empty?remote:mergeProgress(remote,p);
      synced.current=JSON.stringify(remote);rev.current=data.revision;
      if(JSON.stringify(merged)!==snapshot){update(merged);return}
     }else rev.current=0;
    }
    if(snapshot!==synced.current){
     report("Saving…");
     const result=await post({action:"save",snapshot,revision:rev.current});
     if(signal.signal.aborted)return;
     rev.current=result.revision;synced.current=snapshot;
    }
    report("Synced · "+new Date().toLocaleTimeString());
   }catch{if(!signal.signal.aborted)report("Sync pending. Your browser copy is still here. Try again.")}
  }
  const timer=setTimeout(sync,550);
  return ()=>{clearTimeout(timer);signal.abort()};
 },[ready,enabled,p,update,attempt]);
 function connect(next:boolean){
  try{
   localStorage.setItem(connection,next?"yes":"no");
   rev.current=null;synced.current="";toggle(next);report(next?"Connecting…":"Paused on this browser.");
  }catch{report("Allow browser storage to sync.")}
 }
 return <section className="cloudBox"><b>{ui("Neon · personal backup")}</b>
 <p>{ui("Merge and back up progress, learning memory, bookmarks and saved sentences. Audio and chat transcripts stay out of this database.")}</p>
 <button className="secondary" onClick={()=>connect(!enabled)}>{enabled?ui("Pause sync"):ui("Connect this browser")}</button>
 {enabled&&<button className="quiet" onClick={()=>{rev.current=null;retry(i=>i+1)}}>{ui("Sync now")}</button>}
 <p role="status">{ui(message)}</p></section>
}
