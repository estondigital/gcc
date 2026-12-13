import type {MetadataRoute} from 'next';
import {pages} from '@/lib/content';
import {getPage,getArticles,getPublications} from '@/lib/sanity';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.PUBLIC_LAUNCH!=='true')return [];
 const paths=['',...Object.keys(pages).filter(s=>s!=='home'),'book-discovery','privacy','terms','research/studies','research/findings','resources',...(await getArticles()).filter(a=>!a.seo?.noIndex).map(a=>'insights/'+a.slug)];
 for(const [path,type]of [['research/studies','researchStudy'],['research/findings','researchFinding'],['resources','resource']] as const)for(const p of await getPublications(type))if(!p.seo?.noIndex)paths.push(path+'/'+p.slug);
 const excluded=new Set(await Promise.all(Object.keys(pages).map(async p=>(await getPage(p))?.seo?.noIndex?(p==='home'?'':p):null))); return [...new Set(paths)].filter(p=>!excluded.has(p)).map(path=>({url:'https://www.growthclarityco.com/'+path}));
}
