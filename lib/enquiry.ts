import {z} from 'zod';
import {services} from './content';
export const stages=['Pre-seed','Seed','Series A','Series B','Series C+','Bootstrapped','Established / enterprise','Prefer not to say'] as const;
export const challenges=['Pipeline quality','Acquisition efficiency','ICP and positioning','Activation and lifecycle','Revenue measurement','GTM alignment','Content strategy and execution','Other'] as const;
export const enquirySchema=z.object({reference:z.uuid(),name:z.string().trim().min(2).max(100),email:z.email().max(254).transform(s=>s.toLowerCase()),company:z.string().trim().min(2).max(200),companyWebsite:z.url().max(500).refine(v=>{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;},'Use a public HTTP or HTTPS company website.'),stage:z.enum(stages),challenge:z.enum(challenges),description:z.string().trim().min(20).max(3000),desiredOutcome:z.string().trim().max(1000).default(''),motion:z.enum(['PLG','Sales-led','Marketing-led','Hybrid','Founder-led','Partner-led','Not sure']),service:z.string().refine(v=>v==='unsure'||services.some(s=>s.id===v)),consent:z.literal(true),fax:z.literal(''),turnstileToken:z.string().min(1).max(2048)});
export type Enquiry=z.infer<typeof enquirySchema>;
export function htmlEscape(value:string){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}
export function enquiryText(data:Enquiry){return [`Reference: ${data.reference}`,`Name: ${data.name}`,`Email: ${data.email}`,`Company: ${data.company}`,`Website: ${data.companyWebsite}`,`Stage: ${data.stage}`,`GTM model: ${data.motion}`,`Service: ${data.service}`,`Primary challenge: ${data.challenge}`,`Project description: ${data.description}`,`Desired outcome: ${data.desiredOutcome||'Not supplied'}`,'Contact consent: yes · Notice version 2026-11-18','Enquiry owner: Tony Mathew · growth@growthclarityco.com'].join('\n');}
export type SaveResult={contactId:string;noteId:string;duplicate?:boolean;receipt?:"accepted"|"failed"|"skipped"};
export type Dependencies={save:(data:Enquiry)=>Promise<SaveResult>;notify:(data:Enquiry,result:SaveResult)=>Promise<void>;markNotified:(result:SaveResult,data:Enquiry)=>Promise<void>};
export async function deliverEnquiry(data:Enquiry,deps:Dependencies){const result=await deps.save(data);if(result.duplicate)return {reference:data.reference,saved:true,notification:"existing_record"};let notification:'sent'|'pending_manual_review'='pending_manual_review';try{await deps.notify(data,result);notification='sent';await deps.markNotified(result,data);}catch (error) {
  const details = error as {
    code?: unknown;
    responseCode?: unknown;
  } | null;

  console.error('Enquiry notification requires review', {
    reference: data.reference,
    stage: notification === 'sent' ? 'update_note' : 'send_email',
    code:
      typeof details?.code === 'string' &&
      /^[A-Z0-9_]{1,40}$/.test(details.code)
        ? details.code
        : 'UNKNOWN',
    responseCode:
      typeof details?.responseCode === 'number'
        ? details.responseCode
        : null
  });
}return {reference:data.reference,saved:true,notification};}
