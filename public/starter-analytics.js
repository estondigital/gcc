(() => {
  const path=location.pathname.replace(/\/$/,''); const plan=path==='/starter-plan', finder=path==='/starter-finder'||path==='/services/finder'; if(location.hostname!=='starter.growthclarityco.com' && !(location.hostname==='www.growthclarityco.com' && (plan||path==='/starter-finder')))return;
  const id='G-FJXPD41M4H', key='starter-analytics-v1';
  let accepted=false, saved;
  try { saved=localStorage.getItem(key); } catch {}
  const panel=document.createElement('aside');
  panel.setAttribute('aria-label','Analytics preferences');
  panel.style.cssText='position:relative;z-index:3;background:#082f30;color:white;padding:12px 4%;font:15px/1.5 Arial';
  panel.innerHTML='<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px"><span>Allow Google Analytics cookies to help us understand visits? <a style="text-decoration:underline" href="https://starter.growthclarityco.com/privacy/">Privacy</a></span><button class="choice">Allow</button><button class="choice">Decline</button></div>';
  const [yes,no]=panel.querySelectorAll('button');
  for(const btn of [yes,no])btn.style.cssText='padding:8px 18px;background:#15f4a4;color:#082f30;font-weight:600;border:0;border-radius:28px';
  const settings=document.createElement('button');
  settings.textContent='Cookie settings';
  settings.style.cssText='color:inherit;background:none;padding:0;border:0;font:inherit;text-decoration:underline';
  const footer=document.querySelector('footer a[href="/privacy/"]'); if(footer)footer.after(settings); else (document.querySelector('.plan-top')||document.body).append(settings);
  document.body.prepend(panel);
  settings.onclick=()=>{panel.hidden=false;yes.focus()};

  function gtag(){window.dataLayer.push(arguments)}
  const context={send_to:id,page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:''};
  for(const field of ['source','medium','campaign']){
    const value=new URLSearchParams(location.search).get('utm_'+field);
    if(value&&/^[a-z][a-z0-9_-]{0,49}$/i.test(value))context[field==='campaign'?'campaign_name':'campaign_'+field]=value;
  }
  function track(name){
    if(accepted)gtag('event',name,{...context});
  }
  const allowed=new Set(['plan_email_request','plan_email_accepted','plan_email_error','plan_rate_limit','plan_verification_error','plan_validation_error','plan_ai_ready','plan_standard_ready','finder_email_click','finder_whatsapp_click']);
  window.sglEvent=name=>{if(allowed.has(name))track(name)};
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    if(a.id==='consult')track('plan_review_click');
    else if(a.id==='your-plan')track('finder_plan_click');
    else if(/^\/(starter-finder|services\/finder)\/?$/.test(a.pathname))track('finder_cta_click');
    else if(/^\/(starter-plan|services\/plan)\/?$/.test(a.pathname))track('plan_cta_click');
    else if(a.protocol==='mailto:')track('contact_email_click');
    else if(a.protocol==='tel:')track('contact_phone_click');
    else if(a.hostname==='wa.me')track('contact_whatsapp_click');
  },true);
  if(plan||finder){
    const prefix=plan?'plan_':'finder_';
    let started=false,invalid=false;
    document.addEventListener('input',e=>{
      if(!accepted||!e.target.matches('select,textarea,input:not([type=hidden])'))return;
      invalid=false;
      if(!started){track(prefix+'start');started=true}
    },true);
    document.addEventListener('invalid',()=>{if(!invalid)track(prefix+'validation_error');invalid=true},true);
    document.addEventListener('change',e=>{
      const fields=['business-type','offer','priority','outcome','tried','team','ai','biz','goal'];
      if(fields.includes(e.target.id))track(prefix+e.target.id.replace('-','_')+'_change');
    },true);
  }
  function enable(){
    if(accepted)return;
    if(location.search)history.replaceState(history.state,'',location.pathname+location.hash);
    accepted=true;
    window.dataLayer=window.dataLayer||[];

    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    gtag('config',id,{...context,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none'});
    gtag('event','page_view',{send_to:id,page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:'',
      allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none'});
    if(plan||finder)track(plan?'plan_view':'finder_view');
    const tag=document.createElement('script');
    tag.async=true;
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
  }
  function choose(value){
    panel.hidden=true;
    try{localStorage.setItem(key,value)}catch{}
    if(value==='yes')enable();
    else {
      window['ga-disable-'+id]=true;
      for(const name of ['_ga','_ga_FJXPD41M4H'])document.cookie=name+'=; Max-Age=0; path=/; Secure';
      if(accepted){accepted=false;location.reload()}
    }
  }
  yes.onclick=()=>{window['ga-disable-'+id]=false;choose('yes')};
  no.onclick=()=>choose('no');
  panel.hidden=!!saved;
  if(saved==='yes')document.addEventListener('DOMContentLoaded',enable,{once:true});
})();
