import {ServiceGuide,decisions} from './service-guide';
import {guideService} from '@/lib/guide-service';
import {ArticleCover} from '@/components/article-cover';
import {ServiceData} from './structured';
import Link from 'next/link';
import Image from 'next/image';
import {approach,type PageContent} from '@/lib/content';
import {getArticles,getServices} from '@/lib/sanity';
export function DiscoveryCTA(){return <section className="section cta"><span className="kicker">A focused first conversation</span><h2>Which growth decision is holding you up?</h2><p>Tell us about your company, the challenge and the decision ahead. We review every enquiry before arranging a conversation.</p><Link className="button" data-discovery href="/book-discovery">Request a discovery conversation ↗</Link></section>;}
export function Process({items}:{items:string[]}){return <figure className="process"><figcaption>From question to decision <span>GROWTH CLARITY</span></figcaption><ol>{items.map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span><strong>{item}</strong></li>)}</ol></figure>;}
export function Divisions(){return <div className="divisions"><Link href="/services/growth-advisory"><span className="kicker">01 / Growth Advisory</span><h3>Where are you losing<br/>qualified buyers?</h3><p>Compare buyer fit, response times and deal progression before you change targeting or increase spend.</p><strong>Explore Growth Advisory ↗</strong></Link><Link href="/services/content-services"><span className="kicker">02 / Content Strategy</span><h3>What do buyers need<br/>before they commit?</h3><p>Answer questions about cost, implementation and product fit with a guide your buyer can share internally.</p><strong>Explore Content Strategy ↗</strong></Link></div>;}
export async function ArticleCards({all=false}:{all?:boolean}){const list=await getArticles();return <div className="cards">{(all?list:list.slice(0,3)).map(a=><Link className="article-card" key={a.slug} href={'/insights/'+a.slug}><ArticleCover article={a} card/><span className="kicker">{a.pillar}</span><h3>{a.title}</h3><p>{a.description}</p><strong>Read the guide ↗</strong></Link>)}</div>;}
export async function ContentPage({page}:{page:PageContent}){
 if(page.slug==="services")return <ServiceGuide/>;
 const division=page.slug==='services/growth-advisory'?'advisory':page.slug==='services/content-services'?'content':null;
 const offerings=division?(await getServices()).filter(s=>s.division===division):[];
 const guides=division?await getArticles():[];
 return <><section className="hero"><div><span className="kicker">{page.eyebrow}</span><h1>{division==='advisory'?'Growth Advisory for B2B SaaS Teams':division==='content'?'Content Strategy for B2B SaaS Buyers':page.title}</h1><p>{division==='advisory'?'Choose the market to pursue, find where deals slow down and decide which growth experiment deserves your budget. Start with the problem your team needs to solve.':division==='content'?'Turn recurring buyer questions into product explanations, search guides and campaigns that help prospects evaluate your offer. Choose the obstacle your buyers face.':page.intro}</p>{division&&<Link className="button" href="#problems">Find a service by problem ↓</Link>}{page.slug==='home'&&<><Link className="button" data-discovery href="/book-discovery">Request a discovery conversation ↗</Link><p className="note">For founders, marketing leaders and revenue teams.</p></>}</div><Process items={page.steps}/></section>{page.banner&&<div className="banner"><Image src={'/banners/'+page.banner+'.jpg'} alt={['home','product'].includes(page.banner)?'Abstract forms and light':'A collaborative working session'} width={1440} height={432} priority={page.slug==='home'}/></div>}<BuyerExample slug={page.slug}/>{page.sections.map((section,index)=><section key={section.title} className="section"><span className="kicker">{section.eyebrow}</span><h2>{section.title}</h2>{section.body&&<p>{section.body}</p>}{section.kind==='services'&&<Divisions/>}{section.kind==='approach'&&<><ol className="steps">{approach.map((step,i)=><li key={step.title}><span>0{i+1}</span><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol><Link className="text-link" href={page.slug==='approach'?'/services':'/approach'}>{page.slug==='approach'?'Compare services':'Explore our approach'} ↗</Link></>}{section.kind==='insights'&&<><ArticleCards all={page.slug==='insights'}/>{page.slug!=='insights'&&<Link className="text-link" href="/insights">Browse all guides ↗</Link>}</>}{section.cards&&<div className="cards">{section.cards.map(card=><article key={card.title}><h3>{card.title}</h3><p>{card.body}</p>{card.href&&<Link className="text-link" href={card.href}>Explore {card.title} ↗</Link>}</article>)}</div>}{division&&index===0&&<div id="problems">{offerings.map((s,i)=><details key={s.id} className="offer" id={s.id} open><summary><span>0{i+1}</span>{decisions[s.id]?.problem||s.title}</summary><div><ServiceData title={s.title} challenge={s.challenge} path={page.slug+'#'+s.id}/><h3>{s.title}</h3><p>{decisions[s.id]?.check||s.challenge}</p><p className="problem">{decisions[s.id]?.output}</p><div className="split"><div><h4>Who it serves</h4><p>{s.audience}</p><h4>Useful client inputs</h4><p>{s.inputs}.</p></div><div><h4>Typical deliverables</h4><ul>{s.deliverables.map(d=><li key={d}>{d}</li>)}</ul><p className="note">Final scope and acceptance criteria are agreed before work begins.</p></div></div><Link className="text-link" data-discovery href={'/book-discovery?service='+s.id}>{decisions[s.id]?.action||s.title} ↗</Link>{guides.filter(a=>guideService(a.slug)===s.id).slice(0,2).map(a=><p key={a.slug}><Link className="text-link" href={'/insights/'+a.slug}>{a.title} ↗</Link></p>)}</div></details>)}<p className="note">Focused reviews, scoped projects and ongoing support are available by agreement. Rankings, pipeline growth and ROI are not guaranteed.</p></div>}</section>)}<BuyerQuestions slug={page.slug}/>{['home','services','services/growth-advisory','services/content-services','approach','about'].includes(page.slug)&&<DiscoveryCTA/>}</>;
}

const questions:Record<string,[string,string][]>={
 'services':[
  ['Which service fits a team with traffic but few enquiries?','Start with a growth review if you cannot tell where visitors leave. If sales calls already reveal a recurring question about pricing, fit or implementation, a focused content project can address that question on the page where buyers decide.'],
  ['What should I include in my enquiry?','Describe who you sell to, what changed and the decision you need to make. For example, “Trial signups rose, but fewer finance teams booked a demo. Should we change targeting or onboarding?” Leave customer records out of the form.']
 ],
 'services/growth-advisory':[
  ['How do I tell poor lead quality from slow follow-up?','Group enquiries by buyer segment and source. Within each group, compare qualification rates for similar enquiries answered at different speeds. Check whether sales prioritised stronger leads first. A difference may reflect that choice, so test a faster response on one segment before changing the whole process.'],
  ['Can we start without a clean CRM?','Start with counts of enquiries, completed demos and qualified opportunities for one period. Agree what each stage means. Mark missing outcomes as unknown and check a small sample before using the figures to allocate budget.'],
  ['What should a pipeline decision brief contain?','Include the decision, the segment affected, the evidence, an alternative explanation and a test with an owner and review date. For example, a sales lead could test a same-day reply and review the share of qualified enquiries that attend a demo.']
 ],
 'services/content-services':[
  ['Which buyer question should we answer first?','List the questions from your last few stalled deals. Pick one that repeatedly stopped a buyer from taking the next step. If buyers keep asking about migration, link the answer from the pricing or product page before the demo request.'],
  ['What belongs in a SaaS migration guide?','Show which data can move, who prepares the export, how to validate a small sample and what happens if the import fails. Have a product specialist verify limits and timing before publishing.'],
  ['How do we know whether a guide helped sales?','Compare guide readers who request a demo with those who attend and qualify. Ask sales whether the same objection still delays deals. Readers may already have stronger buying intent, so use a controlled test before crediting the guide for a lift.']
 ]
};
function BuyerQuestions({slug}:{slug:string}){
 if(!Object.hasOwn(questions,slug))return null;
 return <section className="section" aria-labelledby="buyer-questions">
  <h2 id="buyer-questions">Questions before you start</h2>
  {questions[slug].map(([question,answer])=><details className="offer" key={question}>
   <summary>{question}</summary><div><p>{answer}</p></div>
  </details>)}
 </section>;
}

const examples:Record<string,[string,string,string,string]>={
 'startup-growth':['Where does your pipeline slow down?','Share your buyer segment and the stage where progress stalls. Aggregate counts are enough. Leave out customer names.','Discuss your startup pipeline','/book-discovery?service=pipeline-revenue-intelligence'],
 home:['More demos, fewer deals?','Compare the share of demos that reach a sales opportunity by buyer segment. If only one segment slipped, start there before changing the whole campaign.','Explore growth guides','/insights'],
 services:['Unsure where to start?','Tell us what changed and which decision is on hold. A short description is enough for the first conversation.','Discuss your growth question','/book-discovery?service=unsure'],
 'services/growth-advisory':['What would a pipeline review show?','Illustration only. Two campaigns bring 40 enquiries each. One produces 12 opportunities and the other four. Check deal size, follow-up time and buyer fit before shifting spend. A review can turn that comparison into a decision brief.','Request a pipeline review','/book-discovery?service=pipeline-revenue-intelligence'],
 'services/content-services':['What would a buyer guide cover?','Suppose prospects keep asking how long migration takes. A guide could show prerequisites, who owns each step and what can delay launch. Track whether readers request a technical conversation.','Discuss a buyer guide','/book-discovery?service=product-marketing-content'],
 approach:['What changes after a review?','For example, if demos stall after pricing, compare objections across similar deals. Test a clearer pricing explanation with one segment and agree when to review progression.','Explore advisory projects','/services/growth-advisory'],
 about:['Who reviews your enquiry?','Tony Mathew is the contact for discovery enquiries. Tell us what changed and which decision your team needs to make. You can start without sharing internal reports.','Send a discovery enquiry','/book-discovery'],
 insights:['Where should you start?','If traffic is up but enquiries are flat, compare the questions your pages answer with the questions buyers ask before a demo.','Explore content strategy','/services/content-services'],
 research:['Looking for practical guidance?','Use our editorial guides to review a funnel today. Research participation is separate.','Read the guides','/insights'],
 platform:['Need help with reporting today?','Our advisory team can review pipeline definitions and reporting gaps while the platform is in development.','Explore current services','/services/growth-advisory']
};
function BuyerExample({slug}:{slug:string}){
 const item=Object.hasOwn(examples,slug)?examples[slug]:null;
 if(!item)return null;
 const [title,body,label,href]=item;
 return <section className="section"><h2>{title}</h2><p>{body}</p><Link className="text-link" data-discovery={href.startsWith('/book-discovery')||undefined} href={href}>{label} ↗</Link>
  {slug==='services/growth-advisory'&&<p><Link className="text-link" href="/startup-growth">See how buyer mix changes demo conversion ↗</Link></p>}
 </section>;
}
