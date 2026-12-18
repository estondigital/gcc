import Link from 'next/link';
import {getServices} from '@/lib/sanity';
import {services} from '@/lib/content';
import {ServiceChoice,type Choice} from './service-choice';
import styles from './service-guide.module.css';

export const decisions:Record<string,Omit<Choice,'id'|'title'>>={
  'pipeline-revenue-intelligence':{
    problem:'Demos go well, but deals stall',
    check:'Compare who reaches a proposal by segment and response time before you spend more on leads.',
    output:'A breakdown of where deals slow down and which change to test first.',
    action:'Discuss my sales pipeline'
  },
  'icp-gtm-intelligence':{
    problem:'We attract the wrong buyers',
    check:'Look at which customers renew, what triggered the purchase and why similar prospects walked away.',
    output:'A target customer profile, exclusions and a positioning hypothesis to test.',
    action:'Review our target market'
  },
  'product-marketing-content':{
    problem:'Buyers can’t see why we’re different',
    check:'Take the alternative buyers mention most. Can they tell when switching to your product would be worth the effort?',
    output:'A positioning narrative and a comparison or solution page that sales can share.',
    action:'Discuss our product messaging'
  },
  'growth-experimentation':{
    problem:'Trials rarely become paid accounts',
    check:'Check whether users reach the first useful outcome. Compare similar accounts before choosing an onboarding change.',
    output:'An experiment brief with a baseline, a comparison group and a decision rule.',
    action:'Plan a conversion experiment'
  },
  'seo-aeo-content':{
    problem:'Buyers struggle to find us in search or AI',
    check:'Which questions do prospects ask before a demo? Check whether your site provides a specific answer backed by evidence.',
    output:'A buyer question map and a prioritised list of pages to create or improve.',
    action:'Discuss search and AI visibility'
  },
  'demand-generation-content':{
    problem:'Campaigns get clicks but few good leads',
    check:'Compare the promise in the campaign with the next step on the landing page and the follow-up email.',
    output:'Campaign messaging, a landing page and follow-up content for one audience.',
    action:'Review our campaign'
  },
  'content-strategy':{
    problem:'Our articles don’t support sales',
    check:'Compare the last five sales objections with the material your team actually sends to buyers.',
    output:'An audit and editorial roadmap organised by the decisions buyers need to make.',
    action:'Review our content strategy'
  },
  'gtm-operating-model':{
    problem:'Sales and marketing disagree on ownership',
    check:'Follow one enquiry from first contact to a sales decision. Where does ownership become unclear?',
    output:'A handover map with owners, decision points and a review schedule.',
    action:'Discuss team handovers'
  },
  'thought-leadership':{
    problem:'Our expertise is hard to communicate',
    check:'Identify one hard-earned insight a buyer can apply and the evidence your team can share publicly.',
    output:'An executive point of view developed through interviews, with article or LinkedIn copy.',
    action:'Discuss founder content'
  },
  'growth-constraint-review':{
    problem:'Growth has slowed and we’re unsure why',
    check:'Separate what changed in acquisition, activation and retention. Identify which explanation deserves the first investigation.',
    output:'A decision brief with competing explanations, evidence gaps and next steps.',
    action:'Discuss our growth slowdown'
  }
};

const faqs=[
  ['Should we start with product marketing or growth marketing?', 'If the right buyers cannot explain why they would switch, start with positioning and product marketing. If they understand the value but drop out during the trial, investigate that step and test a change.'],
  ['Can we start with limited data?', 'Yes. Bring a recent decision, a rough count of opportunities and the objections you hear most. We’ll identify what you can conclude and what still needs measuring. Keep customer records out of the form.'],
  ['How much will the work cost?', 'We scope the fee around the number of markets, interviews, data sources and deliverables. Tell us which decision is urgent and whether your team can implement the work. We can then discuss a focused review, a defined project or ongoing support.'],
  ['What happens after I enquire?', 'We review your business question and whether our services fit. If a conversation would help, we contact you to agree a time. Sending the form does not book a meeting or commit you to a project.']
];

export async function ServiceGuide(){
  const catalogue=await getServices();
  const choices=Object.entries(decisions).map(([id,item])=>{
    const service=catalogue.find(s=>s.id===id)??services.find(s=>s.id===id)!;
    return {id,title:service.title,...item};
  });
  return <div className={styles.guide}>
    <section className={styles.top}>
      <div><span className="kicker">B2B SaaS &amp; AI · Growth services</span>
        <h1>B2B SaaS Growth Strategy &amp; Go-to-Market Advisory</h1>
        <p>Where are you losing buyers? Choose the problem you see. We help B2B software teams choose a market, improve conversion and answer the questions holding up a sale.</p>
        <Link className="text-link" href="#compare">Compare Growth Advisory and Content Strategy ↓</Link>
      </div>
      <ServiceChoice choices={choices}/>
    </section>
    <section className={'section '+styles.example}>
      <div><span className="kicker">A founder’s decision · Illustrative example</span>
        <h2>Should we buy more demos?</h2>
        <p>Suppose 20 out of 40 demos led to proposals last quarter. This quarter, 20 out of 80 did. The team ran twice as many demos and produced the same number of proposals.</p>
        <p>First compare similar buyers over the same follow-up window. If the extra demos came from smaller firms that rarely buy, review targeting. If good prospects repeatedly ask about switching, test a migration guide.</p>
        <Link href="/startup-growth" className="text-link">Explore the pipeline example ↗</Link>
      </div>
      <div className={styles.chart} aria-label="Demo to proposal conversion">
        <span className="kicker">Demos reaching a proposal</span>
        {[[40,50],[80,25]].map(([count,rate],i)=><div key={count}>
          <strong>{i?'This':'Last'} quarter · {rate}%</strong>
          <div className={styles.track}><div style={{width:rate+'%'}}/></div>
          <small>20 proposals from {count} demos</small>
        </div>)}
      </div>
    </section>
    <section id="compare" className="section">
      <span className="kicker">Compare services</span><h2>Do you need a decision or something to put in front of buyers?</h2>
      <div className={styles.columns}>{['advisory','content'].map((division,i)=><div key={division}>
        <h3><Link href={i?"/services/content-services":"/services/growth-advisory"}>{i?'Content Strategy':'Growth Advisory'}</Link></h3>
        <p>{i?'Explain why buyers should choose you, answer objections and create material for search, campaigns and sales.':'Decide where to invest, who to target and how to test changes across acquisition, conversion and retention.'}</p>
        {choices.filter(item=>services.find(s=>s.id===item.id)?.division===division).map(item=>
          <details className="offer" key={item.id}>
            <summary>{item.problem}</summary>
            <div><strong>{item.title}</strong><p>{item.output}</p><Link className="text-link" href={(i?"/services/content-services":"/services/growth-advisory")+"#"+item.id}>Explore {item.title} ↗</Link><br/>
              <Link className="text-link" data-discovery href={'/book-discovery?service='+item.id}>{item.action} ↗</Link>
            </div>
          </details>)}
        <Link className="text-link" href={i?'/services/content-services':'/services/growth-advisory'}>{i?'See content deliverables':'See advisory deliverables'} ↗</Link>
      </div>)}</div>
    </section>
    <section className="section"><span className="kicker">Before you enquire</span><h2>Questions founders ask</h2>
      {faqs.map(([q,a])=><details className="offer" key={q}><summary>{q}</summary><div><p>{a}</p></div></details>)}
    </section>
    <section className="section"><h2>Still deciding where to start?</h2><p>Tell us who you sell to, what changed and the decision you need to make. We’ll review your enquiry and suggest a starting point.</p>
      <Link className="button" data-discovery href="/book-discovery?service=unsure">Help me choose a service ↗</Link>
    </section>
  </div>;
}
