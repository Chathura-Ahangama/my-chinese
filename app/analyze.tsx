import {useUI} from "./interface";
import {useEffect,useRef,useState} from "react";
import {convert,pinyin} from "pinyin-pro";
import {compare} from "./phonetics";
import {tutor} from "./coaching";

async function encode(url:string,signal:AbortSignal){
 const bytes=await (await fetch(url,{signal})).arrayBuffer();
 const decoded=await new OfflineAudioContext(1,1,16000).decodeAudioData(bytes);
 const samples=decoded.getChannelData(0);
 if(samples.length>209900)throw Error("Please record a shorter phrase.");
 const raw=new Uint8Array(44+samples.length*2),v=new DataView(raw.buffer);
 raw.set(new TextEncoder().encode("RIFF....WAVEfmt ....................data"));
 for(const [offset,value] of [[4,raw.length-8],[16,16],[24,16000],[28,32000],[40,raw.length-44]])v.setUint32(offset,value,true);
 for(const [offset,value] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(offset,value,true);
 let voiced=0;
 samples.forEach((x,i)=>{
   if(Math.abs(x)>.008)voiced++;
   v.setInt16(44+i*2,Math.max(-32768,Math.min(32767,x*32767)),true);
 });
 if(voiced<150)throw Error("Too quiet. Try again closer to the microphone.");
 let binary="";
 for(let i=0;i<raw.length;i+=8192)binary+=String.fromCharCode(...raw.subarray(i,i+8192));
 return btoa(binary);
}
export function Analysis({url,target,py}:{url:string;target:string;py?:string}){
 const ui=useUI();
 const [pending,wait]=useState(false),[message,report]=useState(""),[heard,set]=useState("");
 const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 const expected=py?py.trim().split(/\s+/):pinyin(target,{type:"array",nonZh:"removed"});
 async function analyze(){
   const controller=new AbortController(),signal=controller.signal;
   request.current=controller;wait(true);report("");set("");
   try{
     const audio=await encode(url,signal);
     const result=await tutor({kind:"pronunciation",audio},signal);
     if(!result.heard){report("I couldn’t hear the tones clearly. Try a slower take.");return}
     set(convert(result.heard.replace(/5\b/g,"").replaceAll("v","ü")));
     report(compare(expected,result.heard,target));
   }catch(e){if(!signal.aborted)report(e instanceof Error&&e.name==="Error"?e.message:"Couldn’t read the clip. Try recording again.")}
   finally{if(!signal.aborted)wait(false)}
 }
 if(!expected.length)return null;
 return <div className="analysis"><small>{ui("Analyze sends this clip to Google Gemini. Feedback is approximate, especially for connected tones. It won’t change your progress.")}</small>
 <button className="secondary" disabled={pending} onClick={analyze}>{pending?ui("Listening…"):ui("Analyze pronunciation")}</button>
 {heard&&<><p>{ui("Heard ·")} {heard}</p><p>{ui("Model ·")} {expected.join(" ")}</p></>}
 <b role="status">{ui(message)}</b></div>
}
