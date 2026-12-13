// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://www.growthclarityco.com/book-discovery"}
import {act,createElement,useEffect} from 'react';
import {createRoot,Root} from 'react-dom/client';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {EnquiryForm} from '../components/enquiry-form';
const mocks=vi.hoisted(()=>({track:vi.fn()}));
vi.mock('../components/analytics',()=>({track:mocks.track}));
vi.mock('next/script',()=>({default:function Script({onReady}:{onReady:()=>void}){useEffect(()=>{onReady();},[onReady]);return null;}}));
let root:Root,host:HTMLDivElement;
let options:Record<string,unknown>;
const fetchMock=vi.fn();
const reply=(status:number,body:unknown)=>({ok:status<300,json:async()=>body});
const button=()=>host.querySelector('button[type="submit"]') as HTMLButtonElement;
async function token(){await act(async()=>{(options.callback as (token:string)=>void)('synthetic-test-token');});}
async function submit(){await act(async()=>{host.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});}
beforeEach(async()=>{
 Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});vi.clearAllMocks();vi.stubGlobal('fetch',fetchMock);
 window.turnstile={render:vi.fn((_node,opts)=>{options=opts;return 'widget';}),reset:vi.fn(),remove:vi.fn()};
 host=document.createElement('div');document.body.append(host);root=createRoot(host);
 await act(async()=>{root.render(createElement(EnquiryForm,{ready:true,siteKey:'test-key',initialService:'unsure'}));});
 const values:Record<string,string>={name:'TEST Person',email:'private@example.com',company:'TEST Company',companyWebsite:'https://example.com',stage:'Seed',motion:'Hybrid',challenge:'Pipeline quality',description:'TEST synthetic form validation and conversion verification.'};
 for(const [name,value] of Object.entries(values))(host.querySelector(`[name="${name}"]`) as HTMLInputElement).value=value;
 (host.querySelector('[name="consent"]') as HTMLInputElement).checked=true;
 await token();
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();delete window.turnstile;vi.unstubAllGlobals();});
it('emits one conversion only after a confirmed save and removes the submit form',async()=>{
 let resolve!:(value:unknown)=>void;fetchMock.mockReturnValueOnce(new Promise(r=>{resolve=r;}));
 await submit();expect(button().disabled).toBe(true);expect(mocks.track).not.toHaveBeenCalled();
 await submit();expect(fetchMock).toHaveBeenCalledTimes(1);
 await act(async()=>resolve(reply(201,{saved:true,reference:'test-reference'})));
 expect(mocks.track).toHaveBeenCalledExactlyOnceWith('generate_lead',{service:'unsure'});
 expect(host.querySelectorAll('details.brief li')).toHaveLength(5);
 expect(host.querySelectorAll('a[download]')).toHaveLength(2);
 expect(host.querySelector('details.brief')?.hasAttribute('open')).toBe(false);
 expect(host.querySelector('form')).toBeNull();expect(host.textContent).toContain('test-reference');
 expect(JSON.stringify(mocks.track.mock.calls)).not.toContain('private@example.com');
});
it.each([400,403,429,503])('does not count rejected submissions (%s)',async status=>{
 fetchMock.mockResolvedValueOnce(reply(status,{error:'Unable to confirm save'}));await submit();
 expect(host.querySelector('.brief')).toBeNull();
 expect(mocks.track).not.toHaveBeenCalled();expect(host.querySelector('[role="alert"]')?.textContent).toContain('Unable to confirm save');
 expect(window.turnstile?.reset).toHaveBeenCalled();expect(button().disabled).toBe(true);
});
it('retries a network failure with the same reference and counts only the successful retry',async()=>{
 fetchMock.mockRejectedValueOnce(new Error('Network unavailable'));await submit();expect(mocks.track).not.toHaveBeenCalled();
 await token();fetchMock.mockResolvedValueOnce(reply(201,{saved:true,reference:'retry-reference'}));await submit();
 const bodies=fetchMock.mock.calls.map(call=>JSON.parse(call[1].body));expect(bodies[0].reference).toBe(bodies[1].reference);
 expect(mocks.track).toHaveBeenCalledExactlyOnceWith('generate_lead',{service:'unsure'});
});
it('native email and consent validation block invalid form submission',()=>{
 (host.querySelector('[name="email"]') as HTMLInputElement).value='invalid';
 expect(host.querySelector('form')!.checkValidity()).toBe(false);
 (host.querySelector('[name="email"]') as HTMLInputElement).value='private@example.com';
 (host.querySelector('[name="consent"]') as HTMLInputElement).checked=false;
 expect(host.querySelector('form')!.checkValidity()).toBe(false);expect(fetchMock).not.toHaveBeenCalled();expect(mocks.track).not.toHaveBeenCalled();
});
