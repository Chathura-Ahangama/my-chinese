// The proxy authenticates hosted requests. Require same-origin JSON as well.
export function local(req:Request){
 const host=req.headers.get("host")||"";
 const origin=req.headers.get("origin");
 const allowed=process.env.STUDY_PASSWORD
   ? host && origin==="https://"+host
   : !process.env.VERCEL && /^(localhost|127\.0\.0\.1):\d+$/.test(host)&&origin==="http://"+host;
 return allowed&&
 req.headers.get("x-kaikou")==="1"&&req.headers.get("content-type")==="application/json";
}
export const respond=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});

