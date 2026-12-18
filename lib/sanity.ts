import 'server-only';
import {createClient} from '@sanity/client';
import {pages,articles,services,type PageContent} from './content';
const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const client=projectId?createClient({projectId,dataset:process.env.NEXT_PUBLIC_SANITY_DATASET||'production',apiVersion:'2026-11-01',useCdn:true,perspective:'published',token:process.env.SANITY_READ_TOKEN}):null;
// Preserve any subsequent editorial changes in Sanity.
const previousHeroes:Record<string,{title:string;intro:string}>={
  "home": {
    "title": "Find what’s constraining growth. Decide what to improve next.",
    "intro": "Growth Clarity Co. helps B2B SaaS and AI companies investigate growth challenges, strengthen GTM execution, and develop evidence-led content and demand strategies."
  },
  "services": {
    "title": "Better evidence. More focused execution.",
    "intro": "Choose support around the decision you need to make, with two connected service divisions for B2B software."
  },
  "services/growth-advisory": {
    "title": "Investigate the constraint. Decide with greater clarity.",
    "intro": "Growth Advisory & Project Services for founders, marketing leaders and revenue teams making consequential growth decisions."
  },
  "services/content-services": {
    "title": "Buyer understanding. Content with a purpose.",
    "intro": "Content Strategy & Content Services connecting ICP, messaging, discovery and demand for B2B SaaS and AI companies."
  },
  "insights": {
    "title": "Useful questions. Clearer decisions.",
    "intro": "Practical editorial guides for B2B software teams. These frameworks are not published research results or client case studies."
  },
  "contact": {
    "title": "Start the right conversation.",
    "intro": "For general questions, email growth@growthclarityco.com. For consulting or content support, submit a discovery enquiry."
  }
};
export async function getPage(slug:string):Promise<PageContent|null>{
 if(client){try{const page=await client.fetch<PageContent|null>('*[_type=="page" && slug.current==$slug][0]{...,"slug":slug.current}',{slug},{next:{revalidate:60}});if(page){
 const previous=previousHeroes[slug];
 const updated=pages[slug];
 if(previous && updated && page.title===previous.title && page.intro===previous.intro)
   return {...page,title:updated.title,intro:updated.intro};
 return page;
}}catch{console.error('CMS page fetch unavailable; using reviewed repository content.');}}
 return pages[slug]||null;
}
type SEO={title?:string;description?:string;noIndex?:boolean};
export type Article=Omit<(typeof articles)[number],'body'> & {coverImage?:{url?:string;alt?:string};body:import('@portabletext/react').PortableTextProps['value'];seo?:SEO;author?:{name:string;bio?:string;role?:string};publishedAt?:string};
export async function getArticles():Promise<Article[]>{
 if(!client)return articles;
 const query='*[_type=="article" && status=="published" && defined(slug.current) && count(body)>0 && (!defined(publishedAt) || dateTime(publishedAt)<=dateTime(now()))] | order(coalesce(publishedAt,_createdAt) desc, _id asc){...,"coverImage":coverImage{alt,"url":asset->url},"slug":slug.current,"author":select(approvedByline.articleId == _id && defined(author._ref) && approvedByline.authorId == author._ref && approvedByline.name == author->name => {"name":approvedByline.name,"role":approvedByline.role},author->approvedForPublication == true => author->{name,bio})}';
 try{
  return await client.fetch<Article[]>(query,{},{next:{revalidate:60}});
 }catch{
  console.warn('Retrying published insights directly from Sanity.');
  return client.withConfig({useCdn:false}).fetch<Article[]>(query,{},{cache:'no-store'});
 }
}
export async function getServices(){
 if(client){try{const result=await client.fetch<typeof services>('*[_type=="service"] | order(order asc){...,"id":slug.current}',{},{next:{revalidate:60}});if(result.length)return result;}catch{console.error('CMS services unavailable; using repository offers.');}}
 return services;
}
export type Publication={_id:string;title:string;slug:string;summary:string;body?:import('@portabletext/react').PortableTextProps['value'];status?:string;limitations?:string;methodology?:string;purpose?:string;eligibility?:string;evidence?:string;fileUrl?:string;seo?:SEO};
export async function getPublications(type:'researchStudy'|'researchFinding'|'resource'):Promise<Publication[]>{
 if(!client)return [];
 try{return await client.fetch<Publication[]>('*[_type==$type && status=="published" && defined(slug.current) && (!defined(publishedAt) || dateTime(publishedAt)<=dateTime(now()))] | order(publishedAt desc){...,"slug":slug.current,"fileUrl":file.asset->url}',{type},{next:{revalidate:60}});}catch{console.error('CMS publication fetch unavailable.');return [];}
}

type SitemapDocument={
 _type:'page'|'article'|'researchStudy'|'researchFinding'|'resource';
 slug:string;noIndex?:boolean;_updatedAt?:string;
};
export async function getSitemapDocuments():Promise<SitemapDocument[]>{
 if(!client)return articles.map(({slug})=>({_type:'article',slug}));
 // Request only published routing metadata. Never send article bodies or author details.
 return client.withConfig({useCdn:false,perspective:'published'}).fetch<SitemapDocument[]>(
  '*[defined(slug.current) && (_type=="page" || (_type in ["article","researchStudy","researchFinding","resource"] && status=="published" && (_type!="article" || count(body)>0) && (!defined(publishedAt) || dateTime(publishedAt)<=dateTime(now()))))] | order(_id asc){_type,_updatedAt,"slug":slug.current,"noIndex":seo.noIndex}',
  {},{next:{revalidate:300}});
}
