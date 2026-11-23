import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {PortableText} from '@portabletext/react';
import {getPage,getArticles,getPublications} from '@/lib/sanity';
import {ContentPage} from '@/components/page-content';
export const revalidate=60;
type Props={params:Promise<{slug:string[]}>};
const publicationTypes:Record<string,'researchStudy'|'researchFinding'|'resource'>={'research/studies':'researchStudy','research/findings':'researchFinding','resources':'resource'};
const collectionFor=(path:string)=>Object.keys(publicationTypes).find(p=>path===p||path.startsWith(p+'/'));
const collectionTitle=(path:string)=>path==='resources'?'Resources':path.endsWith('studies')?'Research studies':'Research findings';
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const path=slug.join('/');const collection=collectionFor(path);
 const page=await getPage(path);const article=path.startsWith('insights/')?(await getArticles()).find(a=>a.slug===slug[1]):null;
 const publication=collection&&path!==collection?(await getPublications(publicationTypes[collection])).find(p=>p.slug===slug.at(-1)):null;
 const seo=page?.seo||article?.seo||publication?.seo;
 return {title:seo?.title||page?.title||article?.title||publication?.title||(collection?collectionTitle(collection):'Page not found'),description:seo?.description||page?.intro||article?.description||publication?.summary,alternates:{canonical:'/'+path},...(seo?.noIndex?{robots:{index:false,follow:false}}:{})};
}
export default async function Route({params}:Props){
 const {slug}=await params;const path=slug.join('/');
 if(slug[0]==='insights'&&slug.length===2){
  const article=(await getArticles()).find(a=>a.slug===slug[1]);if(!article)notFound();
  return <article className="prose"><Link href="/insights">← All insights</Link><p className="kicker">{article.pillar}</p><h1>{article.title}</h1><p>{article.description}</p><p className="note">{article.author?.name||'Growth Clarity Co. editorial'} · Practical framework</p><PortableText value={article.body}/>{article.author?.bio&&<aside><h2>About the author</h2><p>{article.author.bio}</p></aside>}<p><Link href="/research">Explore the research programme ↗</Link></p></article>;
 }
 const collection=collectionFor(path);
 if(collection){
  const list=await getPublications(publicationTypes[collection]);
  if(path!==collection){
   if(path.slice(collection.length+1).includes('/'))notFound();
   const item=list.find(p=>p.slug===slug.at(-1));if(!item)notFound();
   return <article className="prose"><Link href={'/'+collection}>← Back</Link><h1>{item.title}</h1><p>{item.summary}</p>{item.purpose&&<><h2>Study purpose</h2><p>{item.purpose}</p></>}{item.eligibility&&<><h2>Who can participate</h2><p>{item.eligibility}</p></>}{item.body&&<PortableText value={item.body}/>}{item.methodology&&<><h2>Methodology</h2><p>{item.methodology}</p></>}{item.evidence&&<><h2>Evidence and sources</h2><p>{item.evidence}</p></>}{item.limitations&&<><h2>Limitations</h2><p>{item.limitations}</p></>}{item.fileUrl?.startsWith('https://cdn.sanity.io/')&&<a href={item.fileUrl} className="button" target="_blank" rel="noopener noreferrer">Open resource file ↗</a>}</article>;
  }
  return <section className="section"><span className="kicker">Research & learning</span><h1>{collectionTitle(collection)}</h1>{list.length?<div className="cards">{list.map(item=><Link className="article-card" key={item._id} href={'/'+collection+'/'+item.slug}><h3>{item.title}</h3><p>{item.summary}</p></Link>)}</div>:<div className="empty"><h3>No publications yet.</h3><p>We will publish reviewed material with its context, evidence and limitations. No findings or results are claimed in this preview.</p></div>}</section>;
 }
 const page=await getPage(path);if(!page)notFound();return <ContentPage page={page}/>;
}
