import {getCliClient} from 'sanity/cli';
import drafts from '../content/insights-review.json';
import assert from 'node:assert/strict';
async function run(){
 const c=getCliClient({apiVersion:'2025-02-19'}).withConfig({perspective:'raw',useCdn:false});
 assert.equal(c.config().projectId,'hfobpt0w');
 assert.equal(c.config().dataset,'production');
 const docs=await c.getDocuments(drafts.map(d=>d._id));
 console.log(await c.fetch('*[_type=="author"]{approvedForPublication,"name":select(approvedForPublication==true=>name)}'));

 const tx=c.transaction();
 let changes=0;
 for(const [i,d] of drafts.entries()){
  const doc=docs[i]!;
  assert(d._id.startsWith('drafts.')&&doc.status==='review'&&doc.title===d.title);
  const start=d.body.findIndex(b=>b._key==='references');
  assert(start>0);
  if(doc.body.length===start){
   assert.deepEqual(doc.body,d.body.slice(0,start));
   tx.patch(d._id,p=>p.ifRevisionId(doc._rev).set({body:d.body}));
   changes++;
  }else assert.deepEqual(doc.body,d.body);
 }
 if(changes)await tx.commit();
 const result=await c.getDocuments(drafts.map(d=>d._id));
 for(const [i,d] of drafts.entries()){
  assert.deepEqual(result[i]?.body,d.body);
  console.log(d.slug.current,result[i]?.status);
 }
}
run().catch(e=>{console.error(e.message.slice(0,150));process.exitCode=1});
