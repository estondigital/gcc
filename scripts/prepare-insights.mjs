import fs from 'node:fs';
import assert from 'node:assert/strict';
const articles=JSON.parse(fs.readFileSync('content/articles.json','utf8'));
const edits=[
 ['Why more SaaS demos can produce fewer sales opportunities','Compare two demo cohorts by buyer fit, sales progression and time before deciding whether to increase acquisition spend.','Compare counts and rates together','Imagine January brought 40 demos and 12 opportunities. February brought 60 demos and 10 opportunities. Volume rose by half, yet conversion fell from 30% to about 17%. Before cutting a campaign, give both groups the same number of days to progress.','Now separate your target accounts. If 10 of 25 became opportunities in January and 8 of 20 did in February, both groups converted at 40%. The bigger question is why fewer target accounts booked. Review the campaign audience and promise before changing the sales script.'],
 ['Where do qualified SaaS leads get lost between marketing and sales?','Trace a lead from qualification to first contact. Separate routing problems from buyer fit before changing your lead scoring rules.','Find the first missing action','Imagine 50 enquiries met the marketing criteria. Sales received 42, contacted 30 and booked 12 conversations. Reporting only 12 out of 50 hides eight missing assignments and twelve assigned leads without recorded outreach.','Pick one record from each gap. Check timestamps, the receiving queue and whether outreach happened outside the CRM. If an assignment rule skipped one region, repair it and compare the next batch before rewriting qualification criteria.'],
 ['How to prioritise SaaS growth experiments with limited data','Choose a test that can change a decision. Set a success measure, a safeguard and a stopping rule before spending on a larger rollout.','Choose between two plausible tests','Suppose buyers leave after asking about migration. You could redesign the pricing page or show a sample migration plan during the next five calls. The second option lets you hear which step worries buyers before paying for a redesign.','Ask each buyer to explain the next step in their own words. If several misunderstand who moves historical data, revise that section and repeat the exercise. Five calls can expose confusing language. They cannot establish a conversion lift.']
];
const framework=['How to connect six business frameworks in B2B SaaS','Follow a stalled SaaS deal from market selection to sales qualification. Use six connected decisions to find the next change worth testing.',
'Imagine a software company whose demo calendar is full, yet deals stall when buyers ask about migration. Marketing wants more leads. Sales wants better prospects. Product wants to build an importer. Which decision should come first?',
'## Start with one deal that stalled',
'Write down the last action the buyer took, the question they asked and what happened next. Keep the buyer’s words separate from the team’s explanation. “Who moves our history?” is an observation. “They need a new importer” is a hypothesis.',
'## 1. Strategy — which customers can you serve well?',
'Use SWOT to compare strengths and weaknesses with external opportunities and threats. Then use Porter’s Five Forces to examine alternatives. For a small team the strongest competitor might be staying with a spreadsheet. For a larger team it might be an incumbent with migration support. Pick one segment for the review.',
'## 2. Product strategy — what job is the buyer hiring you for?',
'Ask what triggered the search and what a successful switch would look like. A Jobs to Be Done interview might reveal that the buyer needs to reconcile records before month end. Capture that deadline and the cost of a missed handover. Check whether other buyers describe the same job.',
'## 3. Product development — what should you test first?',
'Compare a sample import, a migration checklist and a full importer. RICE weighs reach, impact and confidence against effort. Mark which estimates come from observed requests. If confidence is low, run a small assisted import using sample data before committing engineering time.',
'## 4. Marketing — what does the buyer need to see?',
'Use segmentation, targeting and positioning to choose the audience and promise. For a finance lead, show how to check the migrated balance. Give the page one action, such as requesting a sample reconciliation. Avoid promising a migration time until you have measured it.',
'## 5. Growth — where does progress stop?',
'Use the AARRR framework to separate acquisition, activation, retention, referral and revenue. For this example, define activation as completing a first reconciliation. Compare similar accounts over equal time windows. A demo booking alone tells you little about whether the buyer reached that milestone.',
'## 6. Sales — who can approve the switch?',
'Use MEDDIC to clarify the measurable benefit, economic buyer, decision criteria, decision process, pain and internal champion. Ask who signs off on data accuracy. A missing approver calls for a different response from a failed import.',
'## A worked example for the next sales review',
'In an illustrative group of 12 demos, eight buyers ask about migration. Three of those eight attempt an import. Two succeed, but neither has approval to switch. The five who never tried and the two waiting for approval need separate follow-up.',
'Ask the first group what stopped them from trying. Give the second group a sample sign-off checklist. Record whether each buyer takes the next step. With so few accounts, treat the answers as clues for a follow-up test.',
'## What to bring to the next meeting',
'Bring one anonymised example, the stage where progress stopped, two possible explanations and the smallest check that could distinguish them. Agree who will run it and when the team will review the result. If the answer changes the target segment, revisit the first decision.'];
function blocks(lines){return lines.map((line,i)=>({_type:'block',_key:'guide'+i,style:line.startsWith('## ')?'h2':'normal',markDefs:[],children:[{_type:'span',_key:'text',marks:[],text:line.replace(/^## /,'')}]}))}
const drafts=[{slug:'business-framework-stack',pillar:'GTM operating models',title:framework[0],description:framework[1],body:blocks(framework.slice(2))},...articles.map((a,i)=>{
 const [title,description,heading,example,action]=edits[i];
 return {...a,title,description,body:[...a.body.slice(0,-1),...blocks(['## '+heading,example,action])]};
})].map(({slug,title,description,pillar,body},i)=>({
 _id:'drafts.'+(i?'article-'+slug:'fcdf60d4-3731-40b7-9f9f-407ea8eaf52a'),_type:'article',status:'review',
 slug:{_type:'slug',current:slug},title,description,pillar,body,seo:{_type:'seoMetadata',title,description}
}));
const references=["https://www.christenseninstitute.org/theory/jobs-to-be-done/","https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/","https://support.google.com/analytics/answer/9670133?hl=en","https://knowledge.hubspot.com/records/use-lifecycle-stages","https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-pre-experiment-stage/"];
const labels=['Christensen Institute - Jobs to Be Done','Intercom - RICE prioritisation','Google Analytics - Defining and comparing cohorts','HubSpot - Contact and company lifecycle stages','Microsoft Research - Planning trustworthy experiments'];
for(const [i,d] of drafts.entries()){
 const block=(key,text,link=false)=>({_type:'block',_key:key,style:link?'normal':'h2',markDefs:link?[{_type:'link',_key:'source',href:references[Number(key.slice(-1))]}]:[],children:[{_key:key+'text',_type:'span',text,marks:link?['source']:[]}]});
 d.body.push(block('references','Further reading'),...[[0,1],[2,3],[3],[1,4]][i].map(j=>block('reference'+j,labels[j],true)));
 assert(d.title.length<=70 && d.description.length<=170);
 assert.equal(new Set(d.body.map(b=>b._key)).size,d.body.length);
}
fs.writeFileSync('docs/insights-review.md',drafts.map(d=>['# '+d.title,d.description,...d.body.map(b=>(b.style==='h2'?'## ':'')+b.children.map(c=>b.markDefs?.[0]?.href?'['+c.text+']('+b.markDefs[0].href+')':c.text).join(''))].join('\n\n')).join('\n\n---\n\n')+'\n');
fs.writeFileSync('content/insights-review.json',JSON.stringify(drafts,null,2)+'\n');
