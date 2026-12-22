// Personal, loopback-only installation. Never trust forwarded host headers.
export function local(req:Request){
 const host=req.headers.get("host")||"";
 return /^(localhost|127\.0\.0\.1):\d+$/.test(host)&&req.headers.get("origin")==="http://"+host&&
 req.headers.get("x-kaikou")==="1"&&req.headers.get("content-type")==="application/json";
}
export const respond=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});

