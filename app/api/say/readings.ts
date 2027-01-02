import {numbered} from "../../phonetics";

// The VITS lexicon gives each isolated character just one pronunciation.
// Give alternate readings private tokens so the model gets the lesson tones
// without changing the displayed text or breaking up connected speech.
const readings:Record<string,string>={
 "差cha1":"ㄔㄚˉ","地de5":"ㄉㄜ˙","干gan1":"ㄍㄢˉ","教jiao1":"ㄐㄧㄠˉ",
 "少shao4":"ㄕㄠˋ","谁shei2":"ㄕㄟˊ","背bei1":"ㄅㄟˉ","长chang2":"ㄔㄤˊ",
 "倒dao3":"ㄉㄠˇ","得dei3":"ㄉㄟˇ","得de5":"ㄉㄜ˙","发fa4":"ㄈㄚˋ",
 "数shu3":"ㄕㄨˇ","喂wei2":"ㄨㄟˊ","重chong2":"ㄔㄨㄥˊ","行hang2":"ㄏㄤˊ",
 "空kong4":"ㄎㄨㄥˋ","调tiao2":"ㄊㄧㄠˊ","为wei2":"ㄨㄟˊ","种zhong4":"ㄓㄨㄥˋ",
 "转zhuan4":"ㄓㄨㄢˋ","啊a2":"ㄚˊ","处chu3":"ㄔㄨˇ","划hua2":"ㄏㄨㄚˊ",
 "卷juan4":"ㄐㄩㄢˋ","量liang2":"ㄌㄧㄤˊ","切qie1":"ㄑㄧㄝˉ","散san3":"ㄙㄢˇ",
 "挑tiao3":"ㄊㄧㄠˇ","待dai1":"ㄉㄞˉ","落la4":"ㄌㄚˋ","扇shan1":"ㄕㄢˉ",
 "吐tu4":"ㄊㄨˋ","应ying4":"ㄧㄥˋ","还huan2":"ㄏㄨㄢˊ","乐yue4":"ㄩㄝˋ",
 "了liao3":"ㄌㄧㄠˇ","觉jiao4":"ㄐㄧㄠˋ","好hao4":"ㄏㄠˋ","看kan1":"ㄎㄢˉ"
};
const symbols=new Map(Object.keys(readings).map((key,i)=>[key,String.fromCharCode(0xe000+i)]));
export const extraLexicon=Array.from(symbols,([key,symbol])=>symbol+" "+[...readings[key]].join(" ")).join("\n");

export function synthesisText(text:string,py:string){
  if(text.length===1&&py)return symbols.get(text+numbered(py))??text;
  // The bundled dictionary uses hái for these repayment phrases.
  return text.replace(/还(?=钱|款)/g,symbols.get("还huan2")!);
}
