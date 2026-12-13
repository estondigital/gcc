import {expect,it,vi,afterEach} from 'vitest';
import sitemap from '@/app/sitemap';
const read=vi.hoisted(()=>vi.fn());
vi.mock('@/lib/sanity',()=>({getSitemapDocuments:read}));
afterEach(()=>{vi.unstubAllEnvs();vi.resetAllMocks()});
it('refreshes CMS-only pages and publications with clean URLs, stable dates and opt outs',async()=>{
 vi.stubEnv('PUBLIC_LAUNCH','true');
 read.mockResolvedValueOnce([
  {_type:'page',slug:'about',noIndex:true},
  {_type:'page',slug:'new/page',_updatedAt:'2026-03-10T10:00:00Z'},
  {_type:'page',slug:'services'},{_type:'page',slug:'api/enquiries'},
  {_type:'article',slug:'utm?utm_source=private'},{_type:'article',slug:'../bad'},
  {_type:'researchFinding',slug:'proof'},{_type:'resource',slug:'guide'},
  {_type:'researchStudy',slug:'pilot'}
 ]).mockResolvedValueOnce([]);
 const items=await sitemap();
 const paths=items.map(item=>new URL(item.url).pathname);
 expect(new Set(paths).size).toBe(paths.length);
 expect(paths).toContain('/startup-growth');
 expect(paths).toEqual(expect.arrayContaining(['/','/services','/new/page','/research/findings/proof','/research/studies/pilot','/resources/guide']));
 expect(paths).not.toContain('/about');
 expect(paths).not.toContain('/api/enquiries');
 expect(items.find(i=>i.url.endsWith('/new/page'))?.lastModified).toBe('2026-03-10T10:00:00.000Z');
 expect(JSON.stringify(items)).not.toMatch(/utm|bad/);
 expect(JSON.stringify(await sitemap())).not.toContain('new/page');
});
it('does not replace the cached sitemap with partial results on CMS failure',async()=>{
 vi.stubEnv('PUBLIC_LAUNCH','true');
 read.mockRejectedValueOnce(Error('offline'));
 await expect(sitemap()).rejects.toThrow('offline');
});
