import Link from 'next/link';
import type {Article} from '@/lib/sanity';
const origin='https://www.growthclarityco.com';
const company={'@type':'Organization',name:'Growth Clarity Co.',url:origin};
export function Schema({data}:{data:Record<string,unknown>}){
 const json=JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:json}}/>;
}
export function ArticleData({article:a}:{article:Article}){
 return <Schema data={{'@type':'Article',headline:a.title,image:a.coverImage?.url,description:a.description,
 mainEntityOfPage:origin+'/insights/'+a.slug,publisher:company,datePublished:a.publishedAt,
 author:a.author?.name?{'@type':'Person',name:a.author.name,description:a.author.role||a.author.bio}:company}}/>;
}
export function ServiceData({path,title,challenge}:{path:string;title:string;challenge:string}){
 return <Schema data={{'@type':'Service',name:title,description:challenge,provider:company,url:origin+'/'+path}}/>;
}
export function Trail({path,title}:{path:string;title:string}){
 const parts=path.split('/');
 const crumbs=[{name:'Home',url:'/'},...parts.map((p,i)=>({
 name:i===parts.length-1?title:p[0].toUpperCase()+p.slice(1).replaceAll('-',' '),
 url:'/'+parts.slice(0,i+1).join('/')
 }))];
 return <nav className="trail" aria-label="Breadcrumb">
 <Schema data={{'@type':'BreadcrumbList',itemListElement:crumbs.map(({name,url},i)=>({'@type':'ListItem',position:i+1,name,item:origin+url}))}}/>
 {crumbs.map(({name,url},i)=><span key={url}>{i>0&&<span aria-hidden="true"> / </span>}{i===crumbs.length-1?<span aria-current="page">{name}</span>:<Link href={url}>{name}</Link>}</span>)}</nav>;
}
