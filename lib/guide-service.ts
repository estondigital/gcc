import routes from '@/content/insight-services.json';
import services from '@/content/services.json';

export function guideService(slug:string){
  return Object.hasOwn(routes,slug)?routes[slug as keyof typeof routes]:undefined;
}
export function serviceHref(id:string){
  const service=services.find(s=>s.id===id);
  return service?'/services/'+(service.division==='content'?'content-services':'growth-advisory')+'#'+id:'/services';
}
