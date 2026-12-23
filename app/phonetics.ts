// Give light syllables such as 了 room in connected speech. Keep standalone
// word drills at their original pace, including four-character words.
export function speechRate(text:string,slow:boolean,device=false){
  const count=text.match(/\p{Script=Han}/gu)?.length??0;
  const sentence=count>=5 || (count>=2 && /[。！？!?，,]/.test(text));
  if(device)return sentence?(slow ? .55 : .76):(slow ? .61 : .88);
  return sentence?(slow ? .59 : .74):(slow ? .68 : .9);
}

// Convert the displayed tone marks to audio-cmn and CC-CEDICT keys.
export function numbered(reading:string){
  const syllable=reading.toLowerCase().replaceAll("ü","v").replace(/[ǖǘǚǜ]/g,c=>"v"+["\u0304","\u0301","\u030c","\u0300"]["ǖǘǚǜ".indexOf(c)]).normalize("NFD");
  const marks=["\u0304","\u0301","\u030c","\u0300"];
  const tone=marks.findIndex(mark=>syllable.includes(mark));
  return syllable.replace(/[^a-z]/g,"")+(tone<0?5:tone+1);
}

const tips=["hold the pitch high and steady","glide upward","drop low before lifting gently in isolation","fall sharply from high to low","keep it short and light"];
export function compare(target:string[],heard:string,text:string){
 const chars=text.replace(/[^一-鿿]/g,"");
 const actual=heard.replaceAll("ü","v").split(" ");
 if(actual.length!==target.length)return "Different number of syllables. Try one short phrase at a time.";
 const keys=target.map(numbered);
 for(const [i,key] of keys.entries()){
   const sound=actual[i];
   if(sound===key)continue;
   const base=key.slice(0,-1);
   if(base!==sound.slice(0,-1))return "Syllable "+(i+1)+" sounded different. Listen again for "+target[i]+" and repeat it slowly.";
   // ASR may report citation tones for connected speech.
   if(chars.length===target.length&&keys[i+1]){
     const fourth=keys[i+1].endsWith("4");
     if(chars[i]==="一"&&(sound==="yi1"||sound===(fourth?"yi2":"yi4")))continue;
     if(chars[i]==="不"&&fourth&&(sound==="bu4"||sound==="bu2"))continue;
   }
   if(key.endsWith("3")&&keys[i+1]?.endsWith("3")&&sound.endsWith("2"))continue;
   return "Listen for "+target[i]+" at syllable "+(i+1)+" · "+tips[Number(key.at(-1))-1]+".";
 }
 return "That sounded close to the model. Try it once at conversation speed.";
}
