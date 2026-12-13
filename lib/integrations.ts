import 'server-only';
import nodemailer from 'nodemailer';
import {enquiryText,htmlEscape,type Enquiry,type SaveResult} from './enquiry';
export function integrationReady(){return Boolean(process.env.HUBSPOT_ACCESS_TOKEN&&process.env.HUBSPOT_OWNER_ID&&process.env.TURNSTILE_SECRET_KEY&&process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY&&process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASSWORD&&process.env.NOTIFICATION_FROM);}
async function hubspot(path:string,method='GET',body?:unknown){const response=await fetch('https://api.hubspot.com'+path,{method,headers:{Authorization:'Bearer '+process.env.HUBSPOT_ACCESS_TOKEN,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(10000),cache:'no-store'});return response;}
async function requireJSON(response:Response){if(!response.ok)throw Error('CRM request failed');return response.json();}
function noteBody(data:Enquiry,status:string){return `<p><strong>Growth Clarity discovery enquiry [GCC:${data.reference}]</strong></p><p>Notification: ${status}</p><p>${htmlEscape(enquiryText(data)).replaceAll('\n','<br>')}</p>`;}
export async function saveToHubspot(data:Enquiry):Promise<SaveResult>{
 const endpoint='/crm/v3/objects/contacts/'+encodeURIComponent(data.email)+'?idProperty=email&properties=hubspot_owner_id&associations=notes';
 let existing=await hubspot(endpoint);let contact;
 const parts=data.name.split(/\s+/);const properties:Record<string,string>={email:data.email,firstname:parts[0],lastname:parts.slice(1).join(' '),company:data.company,website:data.companyWebsite};
 if(existing.status===404){const created=await hubspot('/crm/v3/objects/contacts','POST',{properties:{...properties,hubspot_owner_id:process.env.HUBSPOT_OWNER_ID!}});if(created.status===409){existing=await hubspot(endpoint);}else{contact=await requireJSON(created);}}
 if(!contact){const old=await requireJSON(existing);if(!old.properties?.hubspot_owner_id)properties.hubspot_owner_id=process.env.HUBSPOT_OWNER_ID!;contact=await requireJSON(await hubspot('/crm/v3/objects/contacts/'+encodeURIComponent(old.id),'PATCH',{properties}));
 // Common retries reuse a note with the same reference; concurrent/ambiguous writes are at-least-once.
 const ids=(old.associations?.notes?.results||[]).map((n:{id:string})=>({id:n.id})).slice(-100);
 if(ids.length){const notes=await requireJSON(await hubspot('/crm/v3/objects/notes/batch/read','POST',{properties:['hs_note_body'],inputs:ids}));const duplicate=notes.results?.find((n:{id:string;properties:{hs_note_body?:string}})=>n.properties.hs_note_body?.includes('[GCC:'+data.reference+']'));if(duplicate)return {contactId:contact.id,noteId:duplicate.id,duplicate:true};}}
 const note=await requireJSON(await hubspot('/crm/v3/objects/notes','POST',{properties:{hs_timestamp:new Date().toISOString(),hs_note_body:noteBody(data,'pending review'),hubspot_owner_id:process.env.HUBSPOT_OWNER_ID},associations:[{to:{id:contact.id},types:[{associationCategory:'HUBSPOT_DEFINED',associationTypeId:202}]}]}));
 return {contactId:contact.id,noteId:note.id};
}
export async function notifyTeam(data:Enquiry,result:SaveResult){
 const port=Number(process.env.SMTP_PORT||465);if(![465,587].includes(port))throw Error('Use a TLS-enabled SMTP port.');
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:port===465,requireTLS:port===587,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD},connectionTimeout:10000,socketTimeout:10000,tls:{minVersion:'TLSv1.2'}});
 try{const resultMail=await transport.sendMail({from:process.env.NOTIFICATION_FROM,to:process.env.NOTIFICATION_TO||'growth@growthclarityco.com',replyTo:data.email,subject:'New Growth Clarity discovery enquiry',text:enquiryText(data)+'\n\nHubSpot contact record: '+result.contactId,messageId:`<gcc-${data.reference}@growthclarityco.com>`});if(!resultMail.accepted.length)throw Error('Notification not accepted.');
 result.receipt='skipped';
 if(data.consent && !/@example\.(org|com|net)$/i.test(data.email) && !/^test\b/i.test(data.name)){
  try{
   const mail=await transport.sendMail({
    from:process.env.NOTIFICATION_FROM,to:data.email,replyTo:'growth@growthclarityco.com',
    subject:'Growth Clarity Co. | We received your enquiry',
    messageId:'<receipt-'+data.reference+'@growthclarityco.com>',
    text:[
     'Thanks for contacting Growth Clarity Co. Your enquiry reference is '+data.reference+'.',
     'Our team will review your enquiry. No meeting has been booked.',
     'If useful, reply with what changed, which buyers are affected and how you would measure improvement. Rough estimates are fine.',
     'Optional questions: https://www.growthclarityco.com/discovery-questions.txt',
     'Preparation checklist: https://www.growthclarityco.com/discovery-checklist.txt',
     'Please leave out private customer information, passwords and confidential documents.',
     'If you did not make this request, please disregard this email or contact growth@growthclarityco.com.'
    ].join('\n\n')
   });
   if(!mail.accepted.length)throw Error('Receipt not accepted');
   result.receipt='accepted';
  }catch{
   result.receipt='failed';
   console.error('Enquiry receipt requires review',{reference:data.reference});
  }
 }
 }finally{transport.close();}
}
export async function markNotified(result:SaveResult,data:Enquiry){await requireJSON(await hubspot('/crm/v3/objects/notes/'+encodeURIComponent(result.noteId),'PATCH',{properties:{hs_note_body:noteBody(data,'SMTP accepted; delivery not independently verified. Customer receipt: '+(result.receipt||'unknown'))}}));}
export async function verifyTurnstile(token:string,hostname:string,reference:string){const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY!,response:token,idempotency_key:reference}),signal:AbortSignal.timeout(10000)});if(!response.ok)return false;const result=await response.json();return result.success===true&&result.hostname===hostname&&result.action==='enquiry';}
