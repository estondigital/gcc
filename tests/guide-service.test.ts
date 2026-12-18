import {expect,it} from 'vitest';
import {guideService,serviceHref} from '../lib/guide-service';
import map from '../content/insight-services.json';
import services from '../content/services.json';

it('maps every 2027 article and the existing guide to a real service',()=>{
  expect(Object.keys(map).length).toBeGreaterThanOrEqual(73);
  expect(new Set(Object.values(map))).toEqual(new Set(services.map(s=>s.id)));
  for(const [slug,id] of Object.entries(map)){
    const division=services.find(s=>s.id===id)?.division;
    expect(guideService(slug)).toBe(id);
    expect(serviceHref(id)).toBe('/services/'+(division==='advisory'?'growth-advisory':'content-services')+'#'+id);
  }
  expect(serviceHref('unsure')).toBe('/services');
  expect(guideService('constructor')).toBeUndefined();
});
