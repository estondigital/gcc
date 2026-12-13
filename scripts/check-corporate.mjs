import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {spawn} from 'node:child_process';
const live=process.argv.includes('--live');
const origin='https://www.growthclarityco.com';
const base=live?origin:'http://127.0.0.1:3479';
const server=live?null:spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3479'],{windowsHide:true,stdio:'inherit'});
try{
 if(server)await new Promise(r=>setTimeout(r,2500));
 const paths=new Set(['/','/book-discovery','/discovery-questions.txt','/discovery-checklist.txt']);
 const launch=process.argv.includes('--launch');
 const robots=await (await fetch(base+'/robots.txt')).text();
 const response=await fetch(base+'/sitemap.xml');
 assert.equal(response.status,200);
 const xml=new JSDOM(await response.text(),{contentType:'text/xml'}).window.document;
 const listed=[...xml.querySelectorAll('loc')].map(n=>n.textContent);
 if(launch){
  assert(robots.includes('Sitemap: '+origin+'/sitemap.xml')&&robots.includes('Allow: /')&&!/^Disallow: [/]$/m.test(robots));
  assert(listed.length>0&&new Set(listed).size===listed.length);
  for(const link of listed){
   const u=new URL(link);
   assert.equal(link,origin+u.pathname);
   paths.add(u.pathname);
  }
 }else{assert.equal(listed.length,0);assert(robots.includes('Disallow: /'));}
 const schemas=new Set();
 let pages=0;
 for(const p of paths){
  assert(paths.size<150);
  const res=await fetch(base+p,{redirect:'manual',signal:AbortSignal.timeout(20000)});
  assert.equal(res.status,200,p);
  if(!res.headers.get('content-type').includes('text/html'))continue;
  pages++;
  const doc=new JSDOM(await res.text(),{url:origin+p}).window.document;
  const value=s=>doc.querySelector('meta[name="'+s+'"]')?.content;
  if(launch&&(listed.includes(origin+p)||p==='/')){
   assert(listed.includes(origin+p));
   assert.doesNotMatch((res.headers.get('x-robots-tag')||'')+' '+value('robots'),/noindex|nofollow/i,p);
  }else if(!launch)assert.match(value('robots'),/noindex.*nofollow/,p);
  if(p==='/'){
   if(live)assert(value('google-site-verification'));
   assert.equal(value('msvalidate.01'),'14395AB0D61C069CE9268CA56E8B33D4');
  }
  assert.equal(doc.querySelector('link[rel=canonical]')?.href,origin+p,p);
  assert(doc.title&&value('description')&&doc.querySelector('h1'),p);
  for(const el of doc.querySelectorAll('script[type="application/ld+json"]'))schemas.add(JSON.parse(el.textContent)['@type']);
  for(const a of doc.links){const u=new URL(a.href);if(u.origin===origin)paths.add(u.pathname)}
 }
 const legacy=await fetch(base+'/scaling-saas',{redirect:'manual'});
 assert.equal(legacy.status,308);
 assert.equal(new URL(legacy.headers.get('location'),base).pathname,'/services/growth-advisory');
 assert.equal((await fetch(base+'/qa-missing-page')).status,404);
 console.log({listed:listed.length,pages,paths:paths.size,schemas});
 for(const type of ['Organization','BreadcrumbList','Service','Article'])assert(schemas.has(type),type);
}finally{server?.kill()}
