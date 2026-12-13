import {afterEach,expect,it,vi} from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import {deliverEnquiry,type Enquiry} from '@/lib/enquiry';
vi.mock('@/lib/sanity',()=>({
 getPage:async()=>null,
 getPublications:async()=>[],
 getArticles:async()=>[{slug:'private',seo:{noIndex:true}},{slug:'public'}]
}));
afterEach(()=>vi.unstubAllEnvs());
it('defaults to a closed site, including for AI search',async()=>{
 vi.stubEnv('PUBLIC_LAUNCH',undefined);
 expect(robots().rules).toEqual({userAgent:'*',disallow:'/'});
 expect(await sitemap()).toEqual([]);
});
it('allows public search on release, excluding private routes and hidden articles',async()=>{
 vi.stubEnv('PUBLIC_LAUNCH','true');
 expect(robots().rules).toEqual({userAgent:'*',allow:'/',disallow:['/api/']});
 const urls=(await sitemap()).map(item=>item.url);
 expect(urls).toContain('https://www.growthclarityco.com/insights/public');
 expect(urls.some(u=>u.endsWith('/private'))).toBe(false);
 expect(urls.every(u=>u.startsWith('https://www.growthclarityco.com/'))).toBe(true);
});
it('does not repeat email or change notification history for an existing note',async()=>{
 const notify=vi.fn(),markNotified=vi.fn();
 await deliverEnquiry({reference:crypto.randomUUID()} as Enquiry,{save:async()=>({contactId:'1',noteId:'2',duplicate:true}),notify,markNotified});
 expect(notify).not.toHaveBeenCalled();
 expect(markNotified).not.toHaveBeenCalled();
});
