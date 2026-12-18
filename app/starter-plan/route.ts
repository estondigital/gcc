import template from '../../content/starter-plan.json'
export const dynamic = 'force-dynamic'
export function GET(){
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''
  return new Response(template.html.replaceAll('__STARTER_KEY__', /^[\w-]+$/.test(key) ? key : ''),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
}
