import {readFileSync} from "node:fs";
import {join} from "node:path";
import {numbered} from "../../phonetics";

let dictionary:Record<string,[string,string][]>|undefined;

export function GET(req:Request){
  const params=new URL(req.url).searchParams;
  const text=params.get("text")||"";
  const py=params.get("py")||"";
  if(!/^[一-鿿]{1,8}$/.test(text)||py.length>100)return new Response(null,{status:400});
  try{
    dictionary??=JSON.parse(readFileSync(join(process.cwd(),"study-data","glosses.json"),"utf8"));
    const choices=dictionary?.[text]||[];
    const key=py.split(" ").map(numbered).join(" ");
    const match=choices.find(([r])=>r.toLowerCase()===key)??choices[0];
    return Response.json({gloss:match?.[1].split(" · ").slice(0,3).join(" · ")??""},{headers:{"Cache-Control":"private, max-age=86400"}});
  }catch{return new Response(null,{status:503})}
}
