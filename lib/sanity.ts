import 'server-only';
import {createClient} from '@sanity/client';
import {pages,articles,services,type PageContent} from './content';
const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const client=projectId?createClient({projectId,dataset:process.env.NEXT_PUBLIC_SANITY_DATASET||'production',apiVersion:'2026-11-01',useCdn:true,perspective:'published',token:process.env.SANITY_READ_TOKEN}):null;
export async function getPage(slug:string):Promise<PageContent|null>{
 if(client){try{const page=await client.fetch<PageContent|null>('*[_type=="page" && slug.current==$slug][0]{...,"slug":slug.current}',{slug},{next:{revalidate:60}});if(page)return page;}catch{console.error('CMS page fetch unavailable; using reviewed repository content.');}}
 return pages[slug]||null;
}
type SEO={title?:string;description?:string;noIndex?:boolean};
export type Article=Omit<(typeof articles)[number],'body'> & {body:import('@portabletext/react').PortableTextProps['value'];seo?:SEO;author?:{name:string;bio?:string};publishedAt?:string};
export async function getArticles():Promise<Article[]>{
 if(client){try{const result=await client.fetch<Article[]>('*[_type=="article" && status=="published"] | order(publishedAt desc){...,"slug":slug.current,"author":select(author->approvedForPublication == true => author->{name,bio})}',{},{next:{revalidate:60}});if(result.length)return result;}catch{console.error('CMS articles unavailable; using repository guides.');}}
 return articles;
}
export async function getServices(){
 if(client){try{const result=await client.fetch<typeof services>('*[_type=="service"] | order(order asc){...,"id":slug.current}',{},{next:{revalidate:60}});if(result.length)return result;}catch{console.error('CMS services unavailable; using repository offers.');}}
 return services;
}
export type Publication={_id:string;title:string;slug:string;summary:string;body?:import('@portabletext/react').PortableTextProps['value'];status?:string;limitations?:string;methodology?:string;purpose?:string;eligibility?:string;evidence?:string;fileUrl?:string;seo?:SEO};
export async function getPublications(type:'researchStudy'|'researchFinding'|'resource'):Promise<Publication[]>{
 if(!client)return [];
 try{return await client.fetch<Publication[]>('*[_type==$type && status=="published"] | order(publishedAt desc){...,"slug":slug.current,"fileUrl":file.asset->url}',{type},{next:{revalidate:60}});}catch{console.error('CMS publication fetch unavailable.');return [];}
}
