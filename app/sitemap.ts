import type {MetadataRoute} from 'next';
import {pages} from '@/lib/content';
import {getArticles,getPublications} from '@/lib/sanity';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.PUBLIC_LAUNCH!=='true')return [];
 const paths=['',...Object.keys(pages).filter(s=>s!=='home'),'book-discovery','privacy','terms','research/studies','research/findings','resources',...(await getArticles()).map(a=>'insights/'+a.slug)];
 for(const [path,type]of [['research/studies','researchStudy'],['research/findings','researchFinding'],['resources','resource']] as const)for(const p of await getPublications(type))paths.push(path+'/'+p.slug);
 return [...new Set(paths)].map(path=>({url:'https://growthclarityco.com/'+path}));
}
