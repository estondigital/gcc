import {describe,it,expect,vi,beforeEach} from 'vitest';
vi.mock('@/lib/integrations',()=>({integrationReady:vi.fn(()=>true),saveToHubspot:vi.fn(async()=>({contactId:'1',noteId:'2'})),notifyTeam:vi.fn(async()=>{}),markNotified:vi.fn(async()=>{}),verifyTurnstile:vi.fn(async()=>true)}));
import {POST} from '@/app/api/enquiries/route';
import {verifyTurnstile,saveToHubspot,integrationReady} from '@/lib/integrations';
const data=()=>({reference:crypto.randomUUID(),name:'Example Person',email:'person@example.com',company:'Example',companyWebsite:'https://example.com',stage:'Seed',challenge:'Pipeline quality',description:'A synthetic enquiry to verify handling.',motion:'Hybrid',service:'unsure',consent:true,fax:'',turnstileToken:'test-token'});
function request(body:unknown,origin='https://growthclarityco.com'){return new Request('https://growthclarityco.com/api/enquiries',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});}
beforeEach(()=>vi.clearAllMocks());
describe('server submission boundary',()=>{
 it('requires an allowed origin',async()=>{expect((await POST(request(data(),'https://foreign.example'))).status).toBe(403);expect(saveToHubspot).not.toHaveBeenCalled();});
 it('enforces a body limit',async()=>{expect((await POST(request({...data(),description:'x'.repeat(17000)}))).status).toBe(413);});
 it('rejects malformed JSON',async()=>{expect((await POST(new Request('https://growthclarityco.com/api/enquiries',{method:'POST',headers:{Origin:'https://growthclarityco.com','Content-Type':'application/json'},body:'{'}))).status).toBe(400);});
 it('fails closed without connection settings',async()=>{vi.mocked(integrationReady).mockReturnValueOnce(false);expect((await POST(request(data()))).status).toBe(503);expect(saveToHubspot).not.toHaveBeenCalled();});
 it('never saves a failed anti-spam check',async()=>{vi.mocked(verifyTurnstile).mockResolvedValueOnce(false);expect((await POST(request(data()))).status).toBe(400);expect(saveToHubspot).not.toHaveBeenCalled();});
 it('acknowledges a confirmed save without exposing CRM IDs',async()=>{const response=await POST(request(data()));expect(response.status).toBe(201);const body=await response.json();expect(body.saved).toBe(true);expect(body.contactId).toBeUndefined();expect(response.headers.get('Cache-Control')).toBe('no-store');});
});
