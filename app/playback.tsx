import {useUI} from "./interface";
import {useDevice,type Voice} from "./device";
import {useEffect,useRef,useState} from "react";

import {Analysis} from "./analyze";
import {speechRate} from "./phonetics";

type Clip={blob:Blob;speaker:string};
class VoiceError extends Error {
  constructor(readonly status:number){super("Voice unavailable")}
}
const clips=new Map<string,Clip>();
let cancelAudio:(()=>void)|undefined;
export function quiet(){cancelAudio?.()}
let player:HTMLAudioElement|undefined;

// Open the output on the tap itself, before the async request. Reuse that
// element across clips, including on mobile browsers that gate playback.
function openPlayer(){
  if(!player){
    player=new Audio("data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA");
    void player.play().catch(()=>{});
  }
  return player;
}

async function getClip(text:string,py:string,slow:boolean,signal:AbortSignal,voice:Voice){
  const id=JSON.stringify([text,py,slow,voice]);
  const cached=clips.get(id);
  if(cached)return cached;
  const request=()=>fetch("/api/say",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:text.replace(/[（）()]/g,""),py,slow,voice}),signal});
  let res=await request();
  // If rapid skips filled the local synthesis queue, retry only the current line.
  for(let i=0;res.status===429&&i<4;i++){
    await new Promise(resolve=>setTimeout(resolve,350*(i+1)));
    signal.throwIfAborted();
    res=await request();
  }
  if(!res.ok)throw new VoiceError(res.status);
  const blob=await res.blob();
  const clip={blob,speaker:res.headers.get("x-speaker")||"Local synthesis"};
  if(clips.size>=48)clips.delete(clips.keys().next().value!);
  clips.set(id,clip);
  return clip;
}

type Props={text:string;py?:string;slow?:boolean;auto?:boolean;label?:string;onLine?:(i:number)=>void;onEnded?:()=>void;credit?:boolean;gapMs?:number};
export function Hear({text,py="",slow=false,auto=false,label,onLine,onEnded,credit=false,gapMs=0}:Props){
 const ui=useUI();
 const {voice:preference}=useDevice();
  const [error,setError]=useState("");
  const [speaker,setSpeaker]=useState("");
  const [state,setState]=useState<"idle"|"loading"|"playing">("idle");
  const stop=useRef<(()=>void)|undefined>(undefined);
  const button=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!auto)return ()=>{stop.current?.()};
    // Avoid synthesizing a prompt when the learner immediately skips it.
    // A manual choice (for example Slow) during the delay takes precedence.
    const previous=cancelAudio;
    const timer=window.setTimeout(()=>{if(!stop.current&&(!cancelAudio||cancelAudio===previous))button.current?.click()},160);
    return ()=>{clearTimeout(timer);stop.current?.()};
  },[text,py,auto]);
  function play(){
    if(stop.current){stop.current();return}
    cancelAudio?.();
    const sound=openPlayer();
    const request=new AbortController();
    const lines=text.split("\n").filter(Boolean);
    let gapTimer=0;
    let url="";
    function clear(){
      sound.onended=sound.onplaying=sound.onerror=null;
      sound.pause();
      if(url){URL.revokeObjectURL(url);url=""}
    }
    function finish(){
      if(request.signal.aborted)return;
      request.abort();clearTimeout(gapTimer);clear();
      window.speechSynthesis?.cancel();
      if(cancelAudio===finish)cancelAudio=undefined;
      stop.current=undefined;setState("idle");onLine?.(-1);
    }
    cancelAudio=stop.current=finish;
    setError("");
    async function next(i:number){
      if(request.signal.aborted)return;
      clear();
      if(i===lines.length){finish();onEnded?.();return}
      onLine?.(i);setState("loading");
      const end=()=>{
        if(request.signal.aborted)return;
        if(!gapMs||i+1===lines.length)return void next(i+1);
        onLine?.(-1);
        gapTimer=window.setTimeout(()=>void next(i+1),gapMs);
      };
      const fail=(message="Couldn’t play this sound. Tap Listen to retry.")=>{
        if(request.signal.aborted)return;
        setError(message);finish();
      };
      let usingDevice=false;
      function fallback(error?:unknown){
        if(usingDevice||request.signal.aborted)return;
        usingDevice=true;clear();
        const synth=window.speechSynthesis;
        const voices=synth?.getVoices().filter(v=>v.localService&&/^(zh[-_](CN|Hans)|cmn)/i.test(v.lang));
        const voice=(preference==="female"&&voices?.find(v=>/xiaoxiao|huihui|xiaoyi|tingting|meijia|female|女声/i.test(v.name)))||voices?.[0];
        if(!voice){
          if(error instanceof VoiceError&&error.status===401)fail("Sign in again to play audio.");
          else if(error instanceof VoiceError&&error.status===503)fail("The speech server is unavailable. Install a Mandarin voice on this device for backup playback.");
          else fail();
          return;
        }
        const speech=new SpeechSynthesisUtterance(lines[i]);
        speech.lang="zh-CN";speech.voice=voice;speech.rate=speechRate(lines[i],slow,true);
        speech.onstart=()=>{setState("playing");setSpeaker("Device voice")};
        speech.onend=end;speech.onerror=()=>{if(!request.signal.aborted)fail()};
        synth.speak(speech);
      }
      try{
        const clip=await getClip(lines[i],py.includes("\n")?(py.split("\n")[i]||""):py,slow,request.signal,preference);
        if(request.signal.aborted)return;
        setSpeaker(clip.speaker);
        url=URL.createObjectURL(clip.blob);
        sound.src=url;
        sound.preservesPitch=true;
        sound.playbackRate=slow&&clip.blob.type==="audio/mpeg"?.75:1;
        sound.onended=end;sound.onerror=fallback;sound.onplaying=()=>setState("playing");
        await sound.play();
      }catch(error){fallback(error)}
    }
    void next(0);
  }
  return <span className="hear"><button ref={button} className="secondary" type="button" onClick={play} title={speaker||undefined}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6M19 6q6 6 0 12"/></svg>
    {state==="loading"?ui("Preparing…"):state==="playing"?ui("Stop"):ui(label)||(slow?ui("Slow"):ui("Listen"))}</button>
    {credit&&speaker&&<small>{["Chen Wang","Yue Tan","Chinese Lessons"].includes(speaker)?ui("Recorded by "):""}{speaker}</small>}
    {error&&<span className="sound-error" role="status">{ui.level>=4?"语音暂时无法播放，请稍后再试。":error}</span>}</span>;
}


// Recordings only exist for the current speaking turn. Stop tracks on every exit.
export function Recorder({target,py}:{target:string;py?:string}){
 const ui=useUI();
  const [mode,setMode]=useState<"idle"|"asking"|"recording"|"ending">("idle");
  const [url,setUrl]=useState("");
  const [message,setMessage]=useState("");
  const active=useRef<MediaRecorder|null>(null);
  const alive=useRef(false);
  const timeout=useRef(0);
  useEffect(()=>{
    alive.current=true;
    return ()=>{
      alive.current=false;
      window.clearTimeout(timeout.current);
      active.current?.stream.getTracks().forEach(t=>t.stop());
      active.current=null;
    };
  },[]);
  useEffect(()=>()=>{if(url) URL.revokeObjectURL(url)},[url]);
  function stop(){
    if(active.current?.state==="recording"){
      setMode("ending");active.current.stop();
      active.current.stream.getTracks().forEach(t=>t.stop());
    }
    window.clearTimeout(timeout.current);
  }
  async function record(){
    if(mode==="recording") return stop();
    if(!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder==="undefined"){
      setMessage("Recording needs localhost or HTTPS and a compatible browser. You can still speak and check yourself.");return;
    }
    cancelAudio?.();
    setMode("asking");setMessage("");
    let stream:MediaStream|undefined;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!alive.current){stream.getTracks().forEach(t=>t.stop());return}
      const rec=new MediaRecorder(stream);
      active.current=rec;
      const chunks:Blob[]=[];
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.onstop=()=>{
        rec.stream.getTracks().forEach(t=>t.stop());
        if(!alive.current||active.current!==rec)return;
        if(chunks.length)setUrl(URL.createObjectURL(new Blob(chunks,{type:rec.mimeType})));
        else setMessage("No audio captured. Try a longer take.");
        setMode("idle");active.current=null;
      };
      rec.onerror=()=>{rec.stream.getTracks().forEach(t=>t.stop());if(alive.current){setMode("idle");setMessage("Recording failed. You can still self-check.")}};
      setUrl("");rec.start();setMode("recording");
      timeout.current=window.setTimeout(stop,12000);
    }catch{
      stream?.getTracks().forEach(t=>t.stop());
      if(alive.current){setMode("idle");setMessage("Microphone unavailable. Check permission or speak without recording.")}
    }
  }
  return <div className="recorder">
    <button className={mode==="recording"?"recording secondary":"secondary"} disabled={mode==="asking"||mode==="ending"} onClick={record}>
      <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" aria-hidden><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>
      {mode==="recording"?ui("Stop recording"):mode==="asking"?ui("Allow mic…"):url?ui("Record again"):ui("Record myself")}</button>
    {url&&<audio controls src={url} aria-label={ui("Your voice recording")}/>}
    <small aria-live="polite">{ui(message)|| (mode==="recording"?ui("Listening · stops after 12 seconds"):ui("Private unless you choose Analyze."))}</small>
    {url&&<Analysis key={url} url={url} target={target} py={py}/>}
  </div>;
}
