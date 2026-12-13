import {afterEach,expect,it,vi} from 'vitest';
const cms=vi.hoisted(()=>({fetch:vi.fn(),direct:vi.fn()}));
vi.mock('server-only',()=>({}));
vi.mock('@sanity/client',()=>({createClient:()=>({fetch:cms.fetch,withConfig:()=>({fetch:cms.direct})})}));
vi.mock('@/lib/content',()=>({articles:[{slug:'fallback'}],pages:{},services:[]}));
async function load(){
 vi.stubEnv('NEXT_PUBLIC_SANITY_PROJECT_ID','hfobpt0w');
 return (await import('../lib/sanity')).getArticles();
}
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()});
it('honours an intentionally empty library',async()=>{
 cms.fetch.mockResolvedValueOnce([]);
 expect(await load()).toEqual([]);
 expect(cms.direct).not.toHaveBeenCalled();
});
it('recovers the same published library on CDN failure',async()=>{
 cms.fetch.mockRejectedValueOnce(Error('offline'));
 cms.direct.mockResolvedValueOnce([{slug:'real-guide'}]);
 expect(await load()).toEqual([{slug:'real-guide'}]);
 expect(cms.direct.mock.calls[0][0]).toEqual(cms.fetch.mock.calls[0][0]);
});
it('never swaps in local guides during a CMS outage',async()=>{
 cms.fetch.mockRejectedValueOnce(Error('offline'));
 cms.direct.mockRejectedValueOnce(Error('unavailable'));
 await expect(load()).rejects.toThrow('unavailable');
});
