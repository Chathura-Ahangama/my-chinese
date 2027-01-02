import {extraLexicon,synthesisText} from "./readings";
import {tmpdir} from "node:os";
import {pinyin} from "pinyin-pro";
import {numbered,speechRate} from "../../phonetics";
import {mkdtempSync,writeFileSync,unlinkSync,rmdirSync,existsSync, readFileSync, openSync, readSync, closeSync} from "node:fs";
import {join} from "node:path";
import type { OfflineTts } from "sherpa-onnx-node";

const path=(name:string)=>join(process.cwd(),"study-data","voice",name);
let engine:Promise<OfflineTts>|undefined;
let queue=Promise.resolve();
let pending=0;
let clips:Record<string,[number,number]>|undefined;
function recording(text:string,py:string){
  const base=join(process.cwd(),"study-data");
  try{
    clips??=JSON.parse(readFileSync(join(base,"clips.json"),"utf8"));
    const tone=text.length===1&&py?numbered(py):"";
    // No fifth tone in the four-tone set. Standalone 了 and 得 are
    // recorded as liǎo and děi, not their grammatical readings.
    const key=tone&&clips?.[tone]?tone:tone==="de5"?"的":text;
    if(key==="了"&&tone==="le5")return;
    const clip=clips?.[key];
    if(!clip)return;
    const [offset,size]=clip;
    const bytes=new Uint8Array(size);
    const fd=openSync(join(base,"mandarin.bin"),"r");
    try{if(readSync(fd,bytes,0,size,offset)!==size)return}finally{closeSync(fd)}
    return new Response(bytes,{headers:{"content-type":"audio/mpeg","x-speaker":key.endsWith("5")?"Chinese Lessons":key===tone?"Chen Wang":"Yue Tan","cache-control":"private, no-store"}});
  }catch{/* The optional recordings are absent. Continue with the local voice. */}
}
async function load(){
  const {OfflineTts}=await import("sherpa-onnx-node");
  // Sherpa reads a file at initialization. Keep the bundled model read-only.
  const dir=mkdtempSync(join(tmpdir(),"kaikou-"));
  const lexicon=join(dir,"lexicon.txt");
  try{
    writeFileSync(lexicon,readFileSync(path("lexicon.txt"),"utf8")+"\n"+extraLexicon+"\n");
    return await OfflineTts.createAsync({
      model:{vits:{model:path("vits-zh-hf-fanchen-C.onnx"),lexicon,tokens:path("tokens.txt"),lengthScale:0.9},numThreads:2,provider:"cpu"},
      ruleFsts:["date.fst","number.fst","new_heteronym.fst"].map(path).join(","),
      maxNumSentences:1
    });
  }finally{
    if(existsSync(lexicon))unlinkSync(lexicon);
    rmdirSync(dir);
  }
}

// Convert the local model's mono samples to 16-bit PCM for native browser playback.
function wave(samples:Float32Array,rate:number){
  const lead=Math.round(rate*.16),tail=Math.round(rate*.3);
  const raw=new ArrayBuffer(44+(lead+samples.length+tail)*2);
  const bytes=Buffer.from(raw);
  bytes.write("RIFF",0);bytes.writeUInt32LE(bytes.length-8,4);bytes.write("WAVEfmt ",8);
  bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);
  bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);
  bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);
  bytes.write("data",36);bytes.writeUInt32LE(bytes.length-44,40);
  let peak=0;
  for(const sample of samples)peak=Math.max(peak,Math.abs(sample));
  const gain=Math.min(2.5,.72/Math.max(.01,peak));
  for(let i=0;i<samples.length;i++)bytes.writeInt16LE(Math.round(samples[i]*gain*32767),44+(lead+i)*2);
  return raw;
}

export async function POST(req:Request){
  if(req.headers.get("sec-fetch-site")==="cross-site" || !req.headers.get("content-type")?.startsWith("application/json")) return new Response(null,{status:403});
  if(Number(req.headers.get("content-length"))>4096)return new Response(null,{status:413});
  const body=await req.json().catch(()=>null);
  if(typeof body?.text!=="string" || body.text.length>240 || !/[一-鿿]/.test(body.text))return new Response(null,{status:400});
  const py=typeof body.py==="string"?body.py:"";
  const text=synthesisText(body.text,py);
  const installed=existsSync(path("vits-zh-hf-fanchen-C.onnx"));
  const alternate=text===body.text&&text.length===1&&py&&numbered(pinyin(text))!==numbered(py);
  if(body.voice==="original"||!installed||alternate){
    const audio=recording(body.text,py);
    if(audio)return audio;
  }
  if(!installed)return new Response(null,{status:503});
  if(pending>=8)return new Response(null,{status:429});
  // The neural engine handles one synthesis at a time. A rapid second
  // request can arrive before the abandoned one releases the engine.
  pending++;
  const previous=queue;
  let release!:()=>void;
  queue=new Promise<void>(resolve=>{release=resolve});
  await previous;
  try{
    if(req.signal.aborted)return new Response(null,{status:499});
    engine??=load();
    const voice=await engine;
    const {samples,sampleRate}=await voice.generateAsync({
      text:/[.!?。！？」”]$/.test(text)?text:text+"。",
      sid:body.voice==="low"?10:0,speed:speechRate(body.text,body.slow)
    });
    if(!samples.length)return new Response(null,{status:422});
    return new Response(wave(samples,sampleRate),{headers:{"content-type":"audio/wav","cache-control":"private, no-store"}});
  }catch(error){
    engine=undefined;
    // Avoid logging the learner's text or recordings.
    console.error("Mandarin synthesis failed",error instanceof Error?error.name:"unknown");
    return new Response(null,{status:503});
  }finally{pending--;release()}
}
