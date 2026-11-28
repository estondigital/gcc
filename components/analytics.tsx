'use client';
import {useEffect,useState,useSyncExternalStore} from 'react';
import {usePathname} from 'next/navigation';
type Choice='accepted'|'declined';
declare global {interface Window{dataLayer?:unknown[];gtag?:(...args:unknown[])=>void;gccTrack?:(event:string,params?:Record<string,string>)=>void;}}
export function track(event:string,params?:Record<string,string>){window.gccTrack?.(event,params);}
function getChoice():Choice|null{try{const saved=JSON.parse(localStorage.getItem('gcc-analytics-v1')||'null');return saved&&Date.now()-saved.at<15552000000&&['accepted','declined'].includes(saved.value)?saved.value:null;}catch{return null;}}
function subscribe(callback:()=>void){window.addEventListener('storage',callback);window.addEventListener('gcc-consent-change',callback);return ()=>{window.removeEventListener('storage',callback);window.removeEventListener('gcc-consent-change',callback);};}
const serverChoice=()=>null;
export function Analytics({enabled,measurementId}:{enabled:boolean;measurementId:string}){
 const pathname=usePathname();const storedChoice=useSyncExternalStore(subscribe,getChoice,serverChoice);const [sessionChoice,setSessionChoice]=useState<Choice|null>(null);const choice=sessionChoice||storedChoice;const [show,setShow]=useState<boolean|null>(null);
 useEffect(()=>{const open=()=>setShow(true);window.addEventListener('gcc-cookie-preferences',open);return ()=>window.removeEventListener('gcc-cookie-preferences',open);},[]);
 useEffect(()=>{
 const allowed=enabled&&choice==='accepted'&&/^G-[A-Z0-9]+$/.test(measurementId)&&['growthclarityco.com','www.growthclarityco.com'].includes(location.hostname);
 const flags=window as unknown as Record<string,unknown>;flags['ga-disable-'+measurementId]=!allowed;
 if(!allowed){window.gccTrack=()=>{};return;}
 if(!document.getElementById('gcc-ga')){window.dataLayer=window.dataLayer||[];window.gtag = function () {
  window.dataLayer!.push(arguments);
};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());window.gtag('config','GT-NBJ39S8V',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+pathname,page_referrer:''});const script=document.createElement('script');script.id='gcc-ga';script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=GT-NBJ39S8V';document.head.append(script);}
 window.gccTrack=(event,params={})=>{if(!['generate_lead','consulting_form_start','discovery_cta_click','insight_read'].includes(event))return;const safe:Record<string,string>={page_location:location.origin+pathname,page_referrer:''};for(const k of ['service','content_id'])if(params[k]&&/^[a-z0-9-]{1,80}$/.test(params[k]))safe[k]=params[k];window.gtag?.('event',event,{...safe,send_to:measurementId});};
window.gtag?.('event','page_view',{
  send_to:measurementId,
  page_location:location.origin+pathname,
  page_referrer:'',
  page_title:document.title
});
 if(pathname.startsWith('/insights/'))track('insight_read',{content_id:pathname.split('/')[2]});
 },[choice,enabled,measurementId,pathname]);
 useEffect(()=>{const click=(event:MouseEvent)=>{if((event.target as Element).closest?.('[data-discovery]'))track('discovery_cta_click');};document.addEventListener('click',click);return ()=>document.removeEventListener('click',click);},[]);
 function choose(value:Choice){setSessionChoice(value);setShow(false);try{localStorage.setItem('gcc-analytics-v1',JSON.stringify({value,at:Date.now()}));window.dispatchEvent(new Event('gcc-consent-change'));}catch{}if(value==='declined'){for(const part of document.cookie.split(';')){const name=part.trim().split('=')[0];if(/^_ga(?:_|$)/.test(name))for(const domain of ['',`; domain=${location.hostname}`,'; domain=.growthclarityco.com'])document.cookie=name+'=; Max-Age=0; path=/'+domain;}}}
 if(!(show??(enabled&&!choice)))return null;return <div className="cookie-panel" role="region" aria-label="Analytics preferences"><h2>Optional analytics</h2><p>With your permission, Google Analytics measures page visits and completed enquiries. Form answers and contact details are excluded. You can change your choice here at any time.</p><div className="cookie-actions"><button className="outline" onClick={()=>choose('declined')}>Decline analytics</button><button className="button" onClick={()=>choose('accepted')}>Accept analytics</button><button className="outline" onClick={()=>setShow(false)}>Close</button></div></div>;
}
