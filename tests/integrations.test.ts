import {beforeEach,afterEach,describe,expect,it,vi} from 'vitest';
vi.mock('server-only',()=>({}));
vi.mock('nodemailer',()=>({default:{createTransport:vi.fn()}}));
import nodemailer from 'nodemailer';
import {saveToHubspot,verifyTurnstile,notifyTeam} from '@/lib/integrations';
import {enquirySchema} from '@/lib/enquiry';
const enquiry=()=>enquirySchema.parse({reference:'22222222-2222-4222-8222-222222222222',name:'Example Person',email:'person@example.com',company:'Example',companyWebsite:'https://example.com',stage:'Seed',challenge:'Pipeline quality',description:'A synthetic enquiry with <script>unsafe HTML</script>.',motion:'Hybrid',service:'unsure',consent:true,fax:'',turnstileToken:'synthetic'});
const fetchMock=vi.fn();
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
beforeEach(()=>{vi.resetAllMocks();vi.stubGlobal('fetch',fetchMock);vi.stubEnv('HUBSPOT_ACCESS_TOKEN','synthetic-test-only');vi.stubEnv('HUBSPOT_OWNER_ID','123');vi.stubEnv('TURNSTILE_SECRET_KEY','synthetic-test-only');});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
describe('HubSpot adapter contract',()=>{
 it('creates a contact and escaped associated note owned by Tony',async()=>{
  fetchMock.mockResolvedValueOnce(json({},404)).mockResolvedValueOnce(json({id:'contact-1'})).mockResolvedValueOnce(json({id:'note-1'}));
  expect(await saveToHubspot(enquiry())).toEqual({contactId:'contact-1',noteId:'note-1'});
  const contact=JSON.parse(fetchMock.mock.calls[1][1].body);expect(contact.properties.hubspot_owner_id).toBe('123');
  const note=JSON.parse(fetchMock.mock.calls[2][1].body);expect(note.associations[0].to.id).toBe('contact-1');expect(note.associations[0].types[0].associationTypeId).toBe(202);expect(note.properties.hs_note_body).toContain('&lt;script&gt;');expect(note.properties.hs_note_body).not.toContain('<script>');
 });
 it('preserves existing contact ownership and reuses a matching enquiry note',async()=>{
  fetchMock.mockResolvedValueOnce(json({id:'c2',properties:{hubspot_owner_id:'456'},associations:{notes:{results:[{id:'n2'}]}}})).mockResolvedValueOnce(json({id:'c2'})).mockResolvedValueOnce(json({results:[{id:'n2',properties:{hs_note_body:'[GCC:'+enquiry().reference+']'}}]}));
  expect(await saveToHubspot(enquiry())).toEqual({contactId:'c2',noteId:'n2',duplicate:true});
  expect(JSON.parse(fetchMock.mock.calls[1][1].body).properties.hubspot_owner_id).toBeUndefined();expect(fetchMock).toHaveBeenCalledTimes(3);
 });
 it('stops when HubSpot rejects authentication',async()=>{fetchMock.mockResolvedValueOnce(json({},401));await expect(saveToHubspot(enquiry())).rejects.toThrow('CRM request failed');expect(fetchMock).toHaveBeenCalledTimes(1);});
});
describe('Turnstile verification',()=>{
 it.each([{success:false,hostname:'growthclarityco.com',action:'enquiry'},{success:true,hostname:'other.example',action:'enquiry'},{success:true,hostname:'growthclarityco.com',action:'other'}])('rejects invalid verification %j',async result=>{fetchMock.mockResolvedValueOnce(json(result));expect(await verifyTurnstile('token','growthclarityco.com',enquiry().reference)).toBe(false);});
 it('requires successful verification, the expected host and action',async()=>{fetchMock.mockResolvedValueOnce(json({success:true,hostname:'growthclarityco.com',action:'enquiry'}));expect(await verifyTurnstile('token','growthclarityco.com',enquiry().reference)).toBe(true);});
});
describe('SMTP adapter',()=>{
 it('uses the authorised sender, visitor Reply-To and TLS',async()=>{
  vi.stubEnv('SMTP_PORT','465');vi.stubEnv('NOTIFICATION_FROM','growth@growthclarityco.com');vi.stubEnv('NOTIFICATION_TO','growth@growthclarityco.com');
  const sendMail=vi.fn(async()=>({accepted:['growth@growthclarityco.com']}));const close=vi.fn();vi.mocked(nodemailer.createTransport).mockReturnValue({sendMail,close} as unknown as ReturnType<typeof nodemailer.createTransport>);
  await notifyTeam(enquiry(),{contactId:'c1',noteId:'n1'});
  expect(nodemailer.createTransport).toHaveBeenCalledWith(expect.objectContaining({secure:true,port:465}));expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({from:'growth@growthclarityco.com',to:'growth@growthclarityco.com',replyTo:'person@example.com'}));expect(close).toHaveBeenCalled();
 });
});

it.each([true,false])('separates receipt acceptance (%s) from team notification',async accepted=>{
 const sendMail=vi.fn().mockResolvedValueOnce({accepted:['team']}).mockResolvedValueOnce({accepted:accepted?['visitor']:[]});
 vi.mocked(nodemailer.createTransport).mockReturnValue({sendMail,close:vi.fn()} as unknown as ReturnType<typeof nodemailer.createTransport>);
 const data={...enquiry(),email:'visitor@company.test'};
 const result={contactId:'c',noteId:'n'};
 await notifyTeam(data,result);
 expect(result).toHaveProperty('receipt',accepted?'accepted':'failed');
 const receipt=sendMail.mock.calls[1][0];
 expect(receipt.to).toBe(data.email);
 expect(receipt.text).toContain(data.reference);
 expect(receipt.text).toContain('discovery-questions.txt');
 expect(receipt.text).not.toContain(data.description);
});
