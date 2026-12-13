import type {MetadataRoute} from 'next';
import {pages} from '@/lib/content';
import {getSitemapDocuments} from '@/lib/sanity';

// Regenerate on demand after five minutes. Let revalidation fail on a CMS
// outage so Next can continue serving the last successful sitemap.
export const revalidate=300;
const origin='https://www.growthclarityco.com/';
const fixed=['book-discovery','privacy','terms','research/studies','research/findings','resources'];
const prefixes={article:'insights',researchStudy:'research/studies',researchFinding:'research/findings',resource:'resources'};
const reserved=/^(?:api|admin|studio|preview|drafts|private|thank-you|login)(?:\/|$)|^(?:consulting|methodology|product|scaling-saas)$/;

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.PUBLIC_LAUNCH!=='true')return [];
 const urls=new Map<string,string|undefined>();
 const excluded=new Set<string>();
 for(const page of Object.values(pages)){
  const path=page.slug==='home'?'':page.slug;
  if(page.seo?.noIndex)excluded.add(path);
  else urls.set(path,undefined);
 }
 for(const path of fixed)urls.set(path,undefined);
 for(const doc of await getSitemapDocuments()){
  const {slug,_type}=doc;
  if(!slug||!/^[-a-zA-Z0-9_]+(?:\/[-a-zA-Z0-9_]+)*$/.test(slug))continue;
  if(_type==='page'){
   if(reserved.test(slug)||fixed.includes(slug)||/^(insights|resources|research\/(studies|findings))\//.test(slug))continue;
  }else if(slug.includes('/')||!Object.hasOwn(prefixes,_type))continue;
  const path=_type==='page'?(slug==='home'?'':slug):prefixes[_type]+'/'+slug;
  if(doc.noIndex){excluded.add(path);continue;}
  const updated=Date.parse(doc._updatedAt||'');
  urls.set(path,Number.isFinite(updated)&&updated<=Date.now()?new Date(updated).toISOString():undefined);
 }
 return [...urls].filter(([path])=>!excluded.has(path)).map(([path,lastModified])=>({
  url:origin+path,...(lastModified?{lastModified}:{})
 }));
}
