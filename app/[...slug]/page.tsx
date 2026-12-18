import {guideService,serviceHref} from '@/lib/guide-service';
import {decisions} from '@/components/service-guide';
import {ArticleCover} from '@/components/article-cover';
import {Trail,ArticleData} from '@/components/structured';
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
 const serviceTitle=path==='services'?'B2B SaaS Growth Strategy & Go-to-Market Advisory':path==='services/growth-advisory'?'Growth Advisory for SaaS Pipeline, Targeting and Conversion':path==='services/content-services'?'B2B SaaS Content Strategy, Product Marketing & AI Discovery':undefined;
 return {title:serviceTitle||seo?.title||page?.title||article?.title||publication?.title||(collection?collectionTitle(collection):'Page not found'),description:seo?.description||page?.intro||article?.description||publication?.summary||(collection?({resources:'Browse Growth Clarity Co. resources for B2B software teams and explore practical guides.', 'research/studies':'Find Growth Clarity Co. research studies, participation criteria and study purposes.', 'research/findings':'Review findings from Growth Clarity Co. research, including methods, evidence and limitations.'} as Record<string,string>)[collection]:undefined),alternates:{canonical:'/'+path},...(seo?.noIndex?{robots:{index:false,follow:false}}:{})};
}
const nextStep:Record<string,[string,string]>={
 'business-framework-stack':['gtm-operating-model','Discuss how your teams make decisions'],
 'pipeline-volume-quality':['pipeline-revenue-intelligence','Review your pipeline quality'],
 'marketing-sales-conversion':['gtm-operating-model','Discuss your sales handoff'],
 'prioritise-growth-experiments':['growth-experimentation','Plan a growth experiment']
};
export default async function Route({params}:Props){
 const {slug}=await params;const path=slug.join('/');
 if(slug[0]==='insights'&&slug.length===2){
  const library=await getArticles();const article=library.find(a=>a.slug===slug[1]);if(!article)notFound();
  const mapped=guideService(article.slug);
  const [service,label]=Object.hasOwn(nextStep,article.slug)?nextStep[article.slug]:mapped?[mapped,decisions[mapped]?.action||'Discuss this service']:['unsure','Discuss this question with us'];
  return <article className="prose"><Trail path={path} title={article.title}/><ArticleData article={article}/><p className="kicker">{article.pillar}</p><h1>{article.title}</h1><p>{article.description}</p><p className="note">{article.author?.name||'Growth Clarity Co. editorial'}{article.author?.role ? ', '+article.author.role : ''} · Practical framework</p><ArticleCover article={article}/><PortableText value={article.body}/>{!article.author?.name&&<aside><h2>About the editorial team</h2><p>Growth Clarity Co. writes practical guides for B2B software teams on demand, sales handoffs and revenue measurement. <Link href="/about">About Growth Clarity Co.</Link></p></aside>}{article.author?.bio&&<aside><h2>About the author</h2><p>{article.author.bio}</p></aside>}<aside><h2>How does this apply to your team?</h2><p>Share one decision and the signal that prompted it. We’ll review your enquiry before arranging a call.</p><Link data-discovery className="button" href={'/book-discovery?service='+service}>{label} ↗</Link><p><Link href={serviceHref(service)}>{decisions[service]?.problem||'Compare services'} · See what’s included ↗</Link></p></aside>{library.length>1&&<nav aria-label="Related guides"><h2>More practical guides</h2><ul>{library.filter(a=>a.slug!==article.slug).sort((a,b)=>2*(Number(guideService(b.slug)===service)-Number(guideService(a.slug)===service))+Number(b.pillar===article.pillar)-Number(a.pillar===article.pillar)).slice(0,2).map(a=><li key={a.slug}><Link href={'/insights/'+a.slug}>{a.title}</Link></li>)}</ul></nav>}<p><Link href="/research">Explore the research programme ↗</Link></p></article>;
 }
 const collection=collectionFor(path);
 if(collection){
  const list=await getPublications(publicationTypes[collection]);
  if(path!==collection){
   if(path.slice(collection.length+1).includes('/'))notFound();
   const item=list.find(p=>p.slug===slug.at(-1));if(!item)notFound();
   return <article className="prose"><Trail path={path} title={item.title}/><h1>{item.title}</h1><p>{item.summary}</p>{item.purpose&&<><h2>Study purpose</h2><p>{item.purpose}</p></>}{item.eligibility&&<><h2>Who can participate</h2><p>{item.eligibility}</p></>}{item.body&&<PortableText value={item.body}/>}{item.methodology&&<><h2>Methodology</h2><p>{item.methodology}</p></>}{item.evidence&&<><h2>Evidence and sources</h2><p>{item.evidence}</p></>}{item.limitations&&<><h2>Limitations</h2><p>{item.limitations}</p></>}{item.fileUrl?.startsWith('https://cdn.sanity.io/')&&<a href={item.fileUrl} className="button" target="_blank" rel="noopener noreferrer">Open resource file ↗</a>}</article>;
  }
  return <section className="section"><Trail path={path} title={collectionTitle(collection)}/><span className="kicker">Research & learning</span><h1>{collectionTitle(collection)}</h1>{list.length?<div className="cards">{list.map(item=><Link className="article-card" key={item._id} href={'/'+collection+'/'+item.slug}><h3>{item.title}</h3><p>{item.summary}</p></Link>)}</div>:<div className="empty"><h3>No publications yet.</h3><Link href="/insights">Read practical guides ↗</Link><p>We will publish reviewed material with its context, evidence and limitations. No findings or results are claimed in this preview.</p></div>}</section>;
 }
 const page=await getPage(path);if(!page)notFound();return <><Trail path={path} title={page.title}/><ContentPage page={page}/></>;
}
