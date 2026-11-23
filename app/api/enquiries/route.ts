import {enquirySchema,deliverEnquiry} from '@/lib/enquiry';
import {integrationReady,saveToHubspot,notifyTeam,markNotified,verifyTurnstile} from '@/lib/integrations';
export const runtime='nodejs';
export const maxDuration=60;
const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const origin=request.headers.get('origin');
 const allowed=new Set([process.env.SITE_URL||'https://growthclarityco.com',...(process.env.VERCEL_URL?['https://'+process.env.VERCEL_URL]:[]),...(process.env.NODE_ENV==='development'?['http://localhost:3000','http://127.0.0.1:3000']:[])]);
 if(!origin||!allowed.has(origin))return reply({error:'Please submit from this website.'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Invalid submission format.'},415);
 let input:unknown;
 try{const reader=request.body?.getReader();if(!reader)return reply({error:'Missing submission.'},400);let raw='',size=0;const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16000){await reader.cancel();return reply({error:'Your enquiry is too long.'},413);}raw+=decoder.decode(value,{stream:true});}input=JSON.parse(raw+decoder.decode());}catch{return reply({error:'Invalid submission.'},400);}
 const parsed=enquirySchema.safeParse(input);if(!parsed.success)return reply({error:'Please check the required fields, website address and consent.',fields:parsed.error.flatten().fieldErrors},400);
 if(!integrationReady())return reply({error:'Online enquiries are not available yet. Please contact growth@growthclarityco.com.'},503);
 try{if(!await verifyTurnstile(parsed.data.turnstileToken,new URL(origin).hostname,parsed.data.reference))return reply({error:'Please complete the security check again.'},400);const result=await deliverEnquiry(parsed.data,{save:saveToHubspot,notify:notifyTeam,markNotified});return reply(result,201);}catch{console.error('Enquiry could not be confirmed',parsed.data.reference);return reply({error:'We could not confirm the save. Your details remain here. Please retry or contact us with reference '+parsed.data.reference},503);}
}
