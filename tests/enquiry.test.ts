import {describe,it,expect,vi} from 'vitest';
import {enquirySchema,deliverEnquiry,htmlEscape} from '@/lib/enquiry';
const valid=()=>({reference:crypto.randomUUID(),name:'Example Person',email:'person@example.com',company:'Example SaaS',companyWebsite:'https://example.com',stage:'Seed',challenge:'Pipeline quality',description:'A synthetic enquiry for automated validation.',desiredOutcome:'A clear next priority.',motion:'Hybrid',service:'unsure',consent:true,fax:'',turnstileToken:'synthetic-test-token'});
describe('enquiry validation',()=>{
 it('accepts the intended form and normalises email',()=>{expect(enquirySchema.parse({...valid(),email:'Person@Example.com'}).email).toBe('person@example.com');});
 it.each([{consent:false},{fax:'bot'},{companyWebsite:'javascript:alert(1)'},{companyWebsite:'https://name:password@example.com'},{email:'bad'},{description:'short'},{stage:'unknown'},{motion:'unknown'},{service:'unknown'},{turnstileToken:''},{description:'x'.repeat(3001)}])('rejects invalid or unsafe fields: %j',change=>{expect(enquirySchema.safeParse({...valid(),...change}).success).toBe(false);});
 it('escapes CRM HTML',()=>{expect(htmlEscape('<script>"&')).toBe('&lt;script&gt;&quot;&amp;');});
});
describe('delivery semantics',()=>{
 it('never reports success or emails when CRM fails',async()=>{const notify=vi.fn();await expect(deliverEnquiry(enquirySchema.parse(valid()),{save:async()=>{throw Error('offline');},notify,markNotified:vi.fn()})).rejects.toThrow('offline');expect(notify).not.toHaveBeenCalled();});
 it('preserves the CRM save when notification fails',async()=>{const log=vi.spyOn(console,'error').mockImplementation(()=>{});const result=await deliverEnquiry(enquirySchema.parse(valid()),{save:async()=>({contactId:'1',noteId:'2'}),notify:async()=>{throw Error('smtp');},markNotified:vi.fn()});expect(result.saved).toBe(true);expect(result.notification).toBe('pending_manual_review');log.mockRestore();});
 it('marks notification only after provider acceptance',async()=>{const order:string[]=[];const result=await deliverEnquiry(enquirySchema.parse(valid()),{save:async()=>{order.push('crm');return {contactId:'1',noteId:'2'};},notify:async()=>{order.push('smtp');},markNotified:async()=>{order.push('status');}});expect(order).toEqual(['crm','smtp','status']);expect(result.notification).toBe('sent');});
});
