import template from '../../content/starter-finder.json'
export function GET(){
  return new Response(template.html,{headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}})
}
