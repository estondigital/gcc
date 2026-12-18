'use client';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {usePathname} from 'next/navigation';

type Choice='accepted'|'declined';
const consentKey='gcc-analytics-v1';
const consentLifetime=15552000000;
const retiredMeasurementId='G-28TWC9G9TJ';
let memoryChoice:Choice|null=null;
declare global {interface Window{dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;gccTrack?:(event:string,params?:Record<string,string>)=>void;}}

export function track(event:string,params?:Record<string,string>){window.gccTrack?.(event,params);}
function getChoice():Choice|null{
  if(memoryChoice)return memoryChoice;
  try{
    const saved=JSON.parse(localStorage.getItem(consentKey)||'null');
    const age=Date.now()-saved?.at;
    return saved&&age>=0&&age<consentLifetime&&['accepted','declined'].includes(saved.value)?saved.value:null;
  }catch{return memoryChoice;}
}
function subscribe(callback:()=>void){
  const storage=(event:StorageEvent)=>{if(event.key===consentKey||event.key===null){memoryChoice=null;callback();}};
  window.addEventListener('storage',storage);
  window.addEventListener('gcc-consent-change',callback);
  return ()=>{window.removeEventListener('storage',storage);window.removeEventListener('gcc-consent-change',callback);};
}
const serverChoice=()=>null;
function consentSettings(allowed:boolean){
  return {analytics_storage:allowed?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
}
function clearAnalyticsCookies(){
  for(const part of document.cookie.split(';')){
    const name=part.trim().split('=')[0];
    if(/^_ga(?:_|$)/.test(name))for(const domain of ['',`; domain=${location.hostname}`,'; domain=.growthclarityco.com'])
      document.cookie=name+'=; Max-Age=0; path=/'+domain;
  }
}
function updateConsent(measurementId:string,allowed:boolean){
  const flags=window as unknown as Record<string,unknown>;
  // The retired destination may still be linked to the Google tag remotely.
  flags['ga-disable-'+retiredMeasurementId]=true;
  flags['ga-disable-'+measurementId]=!allowed;
  window.gtag?.('consent','update',consentSettings(allowed));
  if(!allowed){window.gccTrack=()=>{};clearAnalyticsCookies();}
}

// Only classify an exact referring origin after opt-in. Never send the URL.
function aiSource():Record<string,string>{
  const sources:Record<string,string>={
    'https://chatgpt.com':'chatgpt','https://chat.openai.com':'chatgpt',
    'https://claude.ai':'claude','https://gemini.google.com':'gemini',
    'https://www.perplexity.ai':'perplexity','https://perplexity.ai':'perplexity',
    'https://copilot.microsoft.com':'copilot'
  };
  if(!document.referrer)return {};
  try{
    const origin=new URL(document.referrer).origin;
    return Object.hasOwn(sources,origin)?{ai_source:sources[origin]}:{};
  }catch{return {};}
}
function pageGroup(path:string){
 const section=path.split('/')[1];
 if(!section)return 'home';
 if(section==='insights')return path==='/insights'?'insights':'article';
 if(['research','resources','services','book-discovery','contact','privacy','terms'].includes(section))return section;
 return 'company';
}

export function Analytics({enabled,measurementId}:{enabled:boolean;measurementId:string}){
  const pathname=usePathname();
  const choice=useSyncExternalStore(subscribe,getChoice,serverChoice);
  const [show,setShow]=useState<boolean|null>(null);
  const visit=useRef({pathname:'',measurementId:'',sent:false});
  useEffect(()=>{
    const open=()=>setShow(true);
    window.addEventListener('gcc-cookie-preferences',open);
    return ()=>window.removeEventListener('gcc-cookie-preferences',open);
  },[]);
  useEffect(()=>{
    if(visit.current.pathname!==pathname||visit.current.measurementId!==measurementId)
      visit.current={pathname,measurementId,sent:false};
    const configured=enabled&&/^G-[A-Z0-9]+$/.test(measurementId)&&measurementId!==retiredMeasurementId&&['growthclarityco.com','www.growthclarityco.com'].includes(location.hostname);
    const allowed=configured&&choice==='accepted';
    updateConsent(measurementId,allowed);
    if(!allowed)return;
    if(!document.getElementById('gcc-ga')){
      window.dataLayer=window.dataLayer||[];
      // gtag consumes an Arguments object, not a rest-parameter array.
      // eslint-disable-next-line prefer-rest-params
      window.gtag=function(){window.dataLayer!.push(arguments);};
      window.gtag('consent','default',consentSettings(false));
      window.gtag('consent','update',consentSettings(true));
      window.gtag('js',new Date());
      window.gtag('config','GT-NBJ39S8V',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+pathname,page_referrer:''});
      const script=document.createElement('script');
      script.id='gcc-ga';script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=GT-NBJ39S8V';
      document.head.append(script);
    }
    const source=aiSource();
    window.gccTrack=(event,params={})=>{
      if(getChoice()!=='accepted'){updateConsent(measurementId,false);return;}
      if(!['generate_lead','consulting_form_start','discovery_cta_click','insight_read','service_problem_select'].includes(event))return;
      const safe:Record<string,string>={...source,page_location:location.origin+pathname,page_referrer:''};
      for(const key of ['service','content_id'])if(params[key]&&/^[a-z0-9-]{1,80}$/.test(params[key]))safe[key]=params[key];
      window.gtag?.('event',event,{...safe,send_to:measurementId});
    };
    // Consent changes and Strict Mode effect replay are not additional page visits.
    if(!visit.current.sent){
      visit.current.sent=true;
      window.gtag?.('event','page_view',{...source,send_to:measurementId,page_location:location.origin+pathname,page_referrer:'',page_title:document.title,content_group:pageGroup(pathname)});
      if(pathname.startsWith('/insights/'))track('insight_read',{content_id:pathname.split('/')[2]});
    }
  },[choice,enabled,measurementId,pathname]);
  useEffect(()=>{
    const click=(event:MouseEvent)=>{if(!(event.target instanceof Element))return;
      const anchor=event.target.closest<HTMLAnchorElement>('a[data-discovery]');
      if(!anchor)return;
      const service=new URL(anchor.href).searchParams.get('service')||'unsure';
      track('discovery_cta_click',{service,...(location.pathname.startsWith('/insights/')?{content_id:location.pathname.split('/')[2]}:{})});};
    document.addEventListener('click',click);
    return ()=>document.removeEventListener('click',click);
  },[]);
  function choose(value:Choice){
    // Stop tracking before React rerenders or the visitor follows another link.
    if(value==='declined')updateConsent(measurementId,false);
    memoryChoice=value;
    try{localStorage.setItem(consentKey,JSON.stringify({value,at:Date.now()}));memoryChoice=null;}catch{/* Retain the choice in memory when storage is unavailable. */}
    window.dispatchEvent(new Event('gcc-consent-change'));
    setShow(false);
  }
  if(!(show??(enabled&&!choice)))return null;
  return <div className="cookie-panel" role="region" aria-label="Analytics preferences"><h2>Optional analytics</h2><p>With your permission, Google Analytics measures page visits, referrals from AI assistants and completed enquiries. Form answers and contact details are excluded. You can change your choice here at any time.</p><div className="cookie-actions"><button className="outline" onClick={()=>choose('declined')}>Decline analytics</button><button className="button" onClick={()=>choose('accepted')}>Accept analytics</button><button className="outline" onClick={()=>setShow(false)}>Close</button></div></div>;
}
