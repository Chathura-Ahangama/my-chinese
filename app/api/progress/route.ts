import {neon} from "@neondatabase/serverless";
import {parseProgress} from "../../study";
import {local,respond} from "../private";

export async function POST(req:Request){
 if(!local(req))return respond({},403);
 if(!process.env.DB_URL)return respond({},503);
 if(Number(req.headers.get("content-length"))>8000000)return respond({},413);
 const body=await req.json().catch(()=>null);
 if(!body)return respond({},400);
 try{
  const sql=neon(process.env.DB_URL,{fetchOptions:{signal:AbortSignal.timeout(15000)}});
  if(body.action==="read"){
   await sql`CREATE TABLE IF NOT EXISTS public.kaikou_progress_v1 (
     id smallint PRIMARY KEY CHECK (id=1), revision integer NOT NULL,
     snapshot text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
   )`;
   const [row]=await sql`SELECT revision,snapshot FROM public.kaikou_progress_v1 WHERE id=1`;
   return respond(row||{revision:0});
  }
  const version=body.revision;
  if(body.action!=="save"||!Number.isSafeInteger(version)||version<0||typeof body.snapshot!=="string")return respond({},400);
  let snapshot;
  try{
   const p=parseProgress(body.snapshot);
   // Never persist arbitrary fields carried by an imported backup.
   for(const [id,m] of Object.entries(p.marks)){
    const {at,due,spoken,streak,reviews,reviewed,helped,saved,example}=m;
    p.marks[id]={at,due,spoken,streak,reviews,reviewed,helped,saved,example};
   }
   snapshot=JSON.stringify(p);
  }catch{return respond({},400)}
  const rows=version===0?
    await sql`INSERT INTO public.kaikou_progress_v1(id,revision,snapshot) VALUES(1,1,${snapshot}) ON CONFLICT DO NOTHING RETURNING revision`:
    await sql`UPDATE public.kaikou_progress_v1 SET snapshot=${snapshot},revision=revision+1,updated_at=now() WHERE id=1 AND revision=${version} RETURNING revision`;
  return rows.length?respond(rows[0]):respond({},409);
 }catch{return respond({},503)}
}
