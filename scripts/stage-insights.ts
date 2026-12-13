import {getCliClient} from 'sanity/cli';
import drafts from '../content/insights-review.json';
import assert from 'node:assert/strict';

async function stage(){
 const c=getCliClient({apiVersion:'2025-02-19'}).withConfig({useCdn:false,perspective:'raw'});
 assert.equal(c.config().projectId,'hfobpt0w');
 assert.equal(c.config().dataset,'production');
 assert(c.config().token,'Sign in to Sanity first');
 const existing=await c.getDocument(drafts[0]._id.slice(7));
 assert.equal(existing?._rev,'we6gaKhhTV1Naid018jUJD','Source changed. Review before staging.');
 const tx=c.transaction();
 for(const d of drafts){
  assert(d._id.startsWith('drafts.') && d.status==='review');
  const conflicts:string[]=await c.fetch<string[]>('*[_type=="article" && slug.current==$slug && _id!=$source]._id',{slug:d.slug.current,source:d===drafts[0]?existing!._id:'none'});
  assert(!conflicts.length,'Existing draft or duplicate slug: '+d.slug.current);
  const source=d===drafts[0]?existing:undefined;
  tx.create({...d,...(source?.author?{author:source.author}:{}),...(source?.publishedAt?{publishedAt:source.publishedAt}:{}),seo:{...source?.seo,...d.seo}});
 }
 await tx.commit();
 const saved=await c.getDocuments(drafts.map(d=>d._id));
 assert(saved.every((d,i)=>d?.status==='review' && d.title===drafts[i].title));
 console.log('Four drafts verified. No publication.');
}
stage().catch(e=>{console.error(e.message);process.exitCode=1;});

