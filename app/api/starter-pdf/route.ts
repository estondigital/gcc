import {makePDF,tailored} from '../../../lib/starter-pdf'
export async function GET(req:Request){
 const q=new URL(req.url).searchParams
 const p=tailored({plan:q.get('plan'),type:q.get('type'),need:q.get('need')||'default'})
 if(!p)return new Response(null,{status:400})
 return new Response(new Uint8Array(await makePDF(p)),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Starter-'+p.plan+'-plan.pdf"','X-Robots-Tag':'noindex','Cache-Control':'public,max-age=3600'}})
}

export async function POST(req:Request){
 if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length')||Infinity)>2048)return new Response(null,{status:400})
 const p=tailored(await req.json().catch(()=>null)||{})
 if(!p)return new Response(null,{status:400})
 return new Response(new Uint8Array(await makePDF(p)),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Starter-'+p.plan+'-plan.pdf"','X-Robots-Tag':'noindex','Cache-Control':'private,no-store'}})
}
