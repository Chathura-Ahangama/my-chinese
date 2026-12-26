import type { Entry, Mark } from "./study";

export const modes = [
  {id:"tea",title:"Tea house",hint:"Arrange the tea cups using clues in Mandarin.",task:"Read the clues. Tap the cups to place them from left to right. Tap a placed cup to take it back."},
  {id:"post",title:"Fox post",hint:"A secret password. A crowd of lookalikes. Who gets the letter?",task:"Match the Mandarin description and the password on the envelope to a recipient’s badge."},
  {id:"koi",title:"Koi crossing",hint:"Wake the koi and weave paths to the lotus flowers.",task:"Pick the word, then guide its koi to the marked lotus. Paths can’t cross."},
  {id:"spark",title:"Sound sparks",hint:"See it. Say it. Hear it come back.",task:"Try the sound before revealing any clues. Then listen for the same word in reverse."},
  {id:"rain",title:"Firefly rain",hint:"Catch the falling character for each meaning.",task:"Catch the right light before it reaches the river. Pause motion whenever you like."},
  {id:"tray",title:"Night orders",hint:"Run a midnight stall. Hear Mandarin and serve words or meanings.",task:"Fill the tray in the order you hear. Replay freely. Hints and mistakes cost a retry."},
  {id:"link", title:"Three of a kind", hint:"Connect characters, pinyin and meaning.", task:"Tap one tile in each column to make a set."},
  {id:"flip", title:"Moonlit pairs", hint:"Flip the cards and find their partners.", task:"Find the character card and its partner. Remember where they hide."},
  {id:"echo", title:"Echo pier", hint:"Hear the word and find its characters.", task:"Listen, then choose the word you heard."},
  {id:"tone", title:"Tone trails", hint:"Trace the melody of each word.", task:"Tap the tones in syllable order. Use the dictionary tones."},
  {id:"rush", title:"Lantern dash", hint:"Catch the meaning before the light fades.", task:"Choose the right meaning. A missed lantern comes back."},
] as const;
export type Mode = typeof modes[number]["id"];
export const sizes = [2,3,4,6,8];
export function threshold(level:number){return sizes[level]??level+4}
export function capacity(count:number){return count>8?count-4:sizes.filter(n=>n<=count).length-1}
export function waves(level:number){return level>=9&&(level+1)%5===0?2:1}
export type Scores = Record<string,number>;
export function scores(raw:unknown):Scores{
  const safe:Scores={};
  if(raw && typeof raw==="object"){
    for(const [k,v] of Object.entries(raw)) if(modes.some(m=>k.startsWith(m.id+"-")&&/^(0|[1-9]\d{0,3})$/.test(k.slice(m.id.length+1))&&Number(k.slice(m.id.length+1))<=capacity(4300))&&[1,2,3].includes(v))safe[k]=v;
  }
  return safe;
}
export function combine(a:Scores,b:Scores){
  const merged={...a};
  for(const [key,value] of Object.entries(b))merged[key]=Math.max(value,merged[key]||0);
  return merged;
}
export function shuffled<T>(items:readonly T[]){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
export function gloss(w:Entry){
  const text=w.meaning.replace(/^[a-z ]+:\s*/i,"").split(/;| [A-Z][a-z]+: /)[0].trim();
  return (text.length>28?text.replace(/\s*\([^)]*\)$/,""):text) || w.meaning;
}
export function bare(s:string){
  return s.normalize("NFD").replace(/[\u0300\u0301\u0304\u030c]/g,"").normalize("NFC");
}
export function tones(w:Entry){
  return syllables(w).map(s=>{
    const mark=s.normalize("NFD").match(/[\u0300\u0301\u0304\u030c]/)?.[0];
    return mark?"\u0304\u0301\u030c\u0300".indexOf(mark)+1:5;
  });
}
export function syllables(w:Entry){return w.py.replace(/\s+'r/g,"'r").split(/\s+/).filter(s=>/[a-zü]/i.test(bare(s)))}
// Only diagnose a typed tone when the base syllables match and the learner specified a tone.
export function toneError(text:string,w:Entry){
 const input=text.trim().toLowerCase().normalize("NFC").replace(/u:|v/g,"ü");
 const parts=input.match(/[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+[0-5]?/gu)||[];
 const target=syllables(w),pitch=tones(w);
 if(parts.length!==target.length||parts.some((s,i)=>bare(s).replace(/[0-5]$/,"")!==bare(target[i])))return;
 for(let i=0;i<parts.length;i++){
  const s=parts[i],mark=s.normalize("NFD").match(/[\u0304\u0301\u030c\u0300]/);
  const choice=mark?"\u0304\u0301\u030c\u0300".indexOf(mark[0])+1:/[0-5]$/.test(s)?Number(s.at(-1))||5:0;
  if(choice&&choice!==pitch[i])return {tone:pitch[i],choice,slot:i};
 }
}
export function soundsLike(text:string,w:Entry){
 const clean=(s:string)=>s.toLowerCase().normalize("NFC").replace(/u:|v/g,"ü").replace(/[\s'’.-]/g,"");
 const input=clean(text);
 const numbered=syllables(w).map((s,i)=>bare(s)+tones(w)[i]).join("");
 return input===clean(w.py)||input.replace(/0/g,"5")===clean(numbered);
}
export function soundText(w:Entry){return w.word.replace(/[（）()…\.]/g,"")}

// All clues, including incorrect options, are selected from the same learned set.
// Never put visually identical answers or homophones in competition.
export function distinct(words:Entry[]){
  const used=new Set<string>();
  return words.filter(w=>{
    const keys=[soundText(w),w.py.toLowerCase().replace(/[^a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/gi,""),gloss(w).toLowerCase()];
    if(keys.some((key,i)=>!key||used.has(i+key))||!tones(w).length)return false;
    keys.forEach((key,i)=>used.add(i+key));
    return true;
  });
}
export function studied(groups:Entry[][],marks:Record<string,Mark>,level:number){
  return groups.flat().filter(w=>!!marks[w.id]&&!w.frame&&(!level||w.level===level));
}
// The latest independent success retires a previous request for help.
export function practiceSignal(id:string,log:Scores,mark?:Mark){
  const miss=Math.max(log["miss-"+id]||0,log["retry-"+id]||0);
  const hit=Math.max(log["hit-"+id]||0,log["recall-"+id]||0,mark?.reviews?mark.reviewed||0:0,mark?.spoken&&!mark.helped?mark.at:0);
  return {miss,hit,needsHelp:miss>hit||!!mark?.helped&&mark.at>hit};
}
export function priority(words:Entry[],log:Scores,marks:Record<string,Mark>,now:number){
  function weight(w:Entry){
    const {miss,hit}=practiceSignal(w.id,log,marks[w.id]);
    if(miss>hit)return 5;
    if(miss&&now-hit>=86400000)return 4;
    if(hit&&now-hit<86400000)return 0;
    return marks[w.id]?.helped?3:marks[w.id]?.due<=now?2:1;
  }
  return shuffled(words).sort((a,b)=>weight(b)-weight(a));
}
export function deal(pool:Entry[],mode:Mode,level:number,focus:Entry[]=[]){
  const count=sizes[level]??8;
  const eligible=distinct(pool);
  if(eligible.length<threshold(level))throw Error("Level locked");
  // The arcade supplies newest first. Keep room for older memories on each board.
  const unique=level<5?distinct(shuffled(pool)):[...eligible.slice(0,3),...shuffled(eligible.slice(3)).slice(0,5)];
  const base=unique.length>=count&&(!focus.length||level>=5)?unique:shuffled(eligible);
  const chosen=focus.filter(w=>eligible.includes(w)).slice(0,Math.min(count-1,level<5?1:2));
  const cards=shuffled(distinct([...chosen,...base,...eligible]).slice(0,count));
  if(cards.length!==count)throw Error("Not enough distinct words");
  const columns=[shuffled(cards),shuffled(cards),shuffled(cards)];
  if(columns[0].every((w,i)=>columns[1][i]===w&&columns[2][i]===w))columns[1].reverse();
  const flips=shuffled(cards.flatMap((w,i)=>[
    {w,face:w.word,han:true},
    {w,face:level%2===1||(level>=2&&i%2===1)||gloss(w).length>28?w.py:gloss(w),han:false}
  ]));
  const choices=cards.map(w=>shuffled([w,...shuffled(cards.filter(c=>c!==w)).slice(0,Math.min(1+level,5))]));
  return {cards,columns,flips,choices,mode,level};
}
export type Deal=ReturnType<typeof deal>;
