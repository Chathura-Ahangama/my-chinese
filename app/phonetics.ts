// Convert the displayed tone marks to audio-cmn and CC-CEDICT keys.
export function numbered(reading:string){
  const syllable=reading.toLowerCase().replaceAll("ü","v").replace(/[ǖǘǚǜ]/g,c=>"v"+["\u0304","\u0301","\u030c","\u0300"]["ǖǘǚǜ".indexOf(c)]).normalize("NFD");
  const marks=["\u0304","\u0301","\u030c","\u0300"];
  const tone=marks.findIndex(mark=>syllable.includes(mark));
  return syllable.replace(/[^a-z]/g,"")+(tone<0?5:tone+1);
}
