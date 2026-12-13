// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://www.growthclarityco.com/"}
import {act,createElement,StrictMode} from 'react';
import {createRoot,Root} from 'react-dom/client';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {Analytics,track} from '../components/analytics';

const navigation=vi.hoisted(()=>({pathname:'/'}));
vi.mock('next/navigation',()=>({usePathname:()=>navigation.pathname}));
const measurementId='G-S6D0BZ3X9L';
let root:Root;
let host:HTMLDivElement;
const commands=()=> (window.dataLayer||[]).map(command=>Array.from(command as ArrayLike<unknown>));
const events=(name:string)=>commands().filter(command=>command[0]==='event'&&command[1]===name);
async function render(enabled=true){await act(async()=>root.render(createElement(StrictMode,null,createElement(Analytics,{enabled,measurementId}))));}
async function click(label:string){
  const button=Array.from(host.querySelectorAll('button')).find(element=>element.textContent===label);
  expect(button).toBeDefined();
  await act(async()=>button!.click());
}
async function preferences(){await act(async()=>window.dispatchEvent(new Event('gcc-cookie-preferences')));}
beforeEach(()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  localStorage.clear();document.head.innerHTML='';document.body.innerHTML='';
  delete window.gtag;delete window.gccTrack;window.dataLayer=[];
  navigation.pathname='/';host=document.createElement('div');document.body.append(host);root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());vi.restoreAllMocks();});

it.each([
  ['chatgpt.com','chatgpt'],['claude.ai','claude'],['gemini.google.com','gemini'],
  ['www.perplexity.ai','perplexity'],['copilot.microsoft.com','copilot']
])('classifies %s only after consent and excludes conversation details',async(host,source)=>{
  const ref=vi.spyOn(document,'referrer','get').mockReturnValue('https://'+host+'/private?id=private');
  await render();
  expect(ref).not.toHaveBeenCalled();
  await click('Accept analytics');
  expect(events('page_view')[0][2]).toMatchObject({ai_source:source,page_referrer:''});
  navigation.pathname='/book-discovery';await render();
  track('generate_lead',{ai_source:'spoofed'});
  expect(events('generate_lead')[0][2]).toMatchObject({ai_source:source,page_referrer:''});
  expect(JSON.stringify(commands())).not.toContain('private');
  await preferences();await click('Decline analytics');track('generate_lead');
  expect(events('generate_lead')).toHaveLength(1);
});
it.each(['https://chatgpt.com.example.org/','https://www.google.com/','invalid'])('leaves ambiguous referral %s unclassified',async(url)=>{
  vi.spyOn(document,'referrer','get').mockReturnValue(url);
  await render();await click('Accept analytics');
  expect(events('page_view')[0][2]).not.toHaveProperty('ai_source');
});

describe('analytics consent and events',()=>{
  it.each(['invalid',JSON.stringify({value:'accepted',at:0}),JSON.stringify({value:'accepted',at:Date.now()+86400000})])('rejects malformed, expired or future consent: %s',async saved=>{
    localStorage.setItem('gcc-analytics-v1',saved);
    await render();track('generate_lead');
    expect(document.getElementById('gcc-ga')).toBeNull();
    expect(events('generate_lead')).toHaveLength(0);
  });
  it('makes no Google request before acceptance or after initial decline',async()=>{
    await render();expect(document.getElementById('gcc-ga')).toBeNull();
    await click('Decline analytics');track('generate_lead');
    expect(document.getElementById('gcc-ga')).toBeNull();expect(events('generate_lead')).toHaveLength(0);
  });
  it('uses consent before config, one initial page view, and no repeat on reacceptance',async()=>{
    localStorage.setItem('gcc-analytics-v1',JSON.stringify({value:'accepted',at:Date.now()}));
    await render();
    expect(commands().findIndex(c=>c[0]==='consent'&&c[1]==='default')).toBeLessThan(commands().findIndex(c=>c[0]==='config'));
    expect(events('page_view')).toHaveLength(1);
    await preferences();await click('Decline analytics');
    expect(commands().filter(c=>c[0]==='consent').at(-1)?.[2]).toMatchObject({analytics_storage:'denied'});
    track('generate_lead');expect(events('generate_lead')).toHaveLength(0);
    await preferences();await click('Accept analytics');
    expect(events('page_view')).toHaveLength(1);
    expect(commands().filter(c=>c[0]==='consent').at(-1)?.[2]).toMatchObject({analytics_storage:'granted',ad_storage:'denied'});
    expect((window as unknown as Record<string,unknown>)['ga-disable-G-28TWC9G9TJ']).toBe(true);
  });
  it('honours withdrawal from another tab after a local acceptance and clears GA cookies',async()=>{
    await render();await click('Accept analytics');
    document.cookie='_ga=test; path=/';
    await act(async()=>{
      localStorage.setItem('gcc-analytics-v1',JSON.stringify({value:'declined',at:Date.now()}));
      window.dispatchEvent(new StorageEvent('storage',{key:'gcc-analytics-v1'}));
    });
    track('discovery_cta_click');
    expect(events('discovery_cta_click')).toHaveLength(0);
    expect(document.cookie).not.toContain('_ga=');
    expect((window as unknown as Record<string,unknown>)['ga-disable-'+measurementId]).toBe(true);
  });
  it('counts actual navigation and return visits once while excluding contact information',async()=>{
    await render();await click('Accept analytics');
    navigation.pathname='/book-discovery';await render();
    track('generate_lead',{service:'growth-advisory',email:'private@example.com',content_id:'invalid/email'});
    navigation.pathname='/';await render();
    expect(events('page_view')).toHaveLength(3);
    expect(events('generate_lead')).toEqual([['event','generate_lead',{send_to:measurementId,page_location:'https://www.growthclarityco.com/book-discovery',page_referrer:'',service:'growth-advisory'}]]);
  });
  it('does not activate analytics when disabled even with stored acceptance',async()=>{
    localStorage.setItem('gcc-analytics-v1',JSON.stringify({value:'accepted',at:Date.now()}));
    await render(false);track('generate_lead');
    expect(document.getElementById('gcc-ga')).toBeNull();expect(events('generate_lead')).toHaveLength(0);
  });
  it('retains a session choice if browser storage cannot be written',async()=>{
    await render();
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked');});
    await click('Accept analytics');expect(events('page_view')).toHaveLength(1);
    await preferences();await click('Decline analytics');track('generate_lead');
    expect(events('generate_lead')).toHaveLength(0);
    vi.restoreAllMocks();
    await act(async()=>window.dispatchEvent(new StorageEvent('storage',{key:null})));
  });
});

it('drops query strings, referrers, arbitrary events and personal parameters',async()=>{
  history.replaceState({},'', '/?email=private@example.com&utm_content=private');
  await render();await click('Accept analytics');
  track('arbitrary_event',{email:'private@example.com'});
  track('generate_lead',{service:'unsure',name:'Private Person',email:'private@example.com',company:'Private Company',description:'Private notes',content_id:'private@example.com'});
  expect(events('arbitrary_event')).toHaveLength(0);
  expect(events('generate_lead')[0][2]).toEqual({service:'unsure',send_to:measurementId,page_location:'https://www.growthclarityco.com/',page_referrer:''});
  expect(JSON.stringify(commands())).not.toContain('private');
  history.replaceState({},'', '/');
});

it('groups new insight pages without sending URL parameters',async()=>{
 navigation.pathname='/insights/new-guide';
 await render();await click('Accept analytics');
 expect(events('page_view')[0][2]).toMatchObject({content_group:'article',page_location:'https://www.growthclarityco.com/insights/new-guide'});
 navigation.pathname='/';
});
