import template from '../../content/starter-plan.json'
export const dynamic = 'force-dynamic'
export function GET(req:Request){
 const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''
 const option=process.env.GEMINI_API_KEY&&req.headers.get('x-vercel-ip-country')==='IN'
  ? '<label class="fine" style="display:flex;align-items:flex-start;gap:8px"><input style="width:auto;min-height:0" id="ai" type="checkbox">I am 18+ and want Gemini to tailor my business plan. Google may review the selected categories and suggestions. We exclude your email and enquiry text. If unavailable, we send the standard PDF.</label>':''
 return new Response(template.html.replace('__AI_CHOICE__',option).replaceAll('__STARTER_KEY__', /^[\w-]+$/.test(key) ? key : ''),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
}
