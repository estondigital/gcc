import {createHmac} from 'node:crypto'
import {put,head} from '@vercel/blob'
import nodemailer from 'nodemailer'
import {inbox,makePDF,tailored,personalise,type Plan} from '../../../lib/starter-pdf'

const host='www.growthclarityco.com'
const result=(status:number)=>Response.json({accepted:status===200},{status,headers:{'Cache-Control':'no-store',...(status===429?{'Retry-After':'600'}:{})}})
function transport(){
 const port=Number(process.env.SMTP_PORT||465)
 if(![465,587].includes(port))throw Error('port')
 return nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:port===465,requireTLS:port===587,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD},connectionTimeout:7000,socketTimeout:9000,tls:{minVersion:'TLSv1.2'}})
}
async function reserve(value:string){
 const hash=createHmac('sha256',process.env.STARTER_PLAN_HMAC!).update(value+':'+Math.floor(Date.now()/600000)).digest('hex')
 const path='starter-plan-limits/'+hash
 try {
   await put(path,'1',{access:'public',addRandomSuffix:false,allowOverwrite:false,ttlDays:1})
   return true
 } catch(error){
   if(await head(path).catch(()=>null))return false
   throw error
 }
}
export async function POST(req:Request){
 if(req.headers.get('origin')!=='https://'+host || req.headers.get('host')!==host)return result(403)
 if(req.headers.get('content-type')?.split(';')[0]!=='application/json'||Number(req.headers.get('content-length')||Infinity)>5000)return result(400)
 const data=await req.json().catch(()=>null)
 const {email,plan,type,token}=data||{}
 if(typeof email!=='string'||email.length>254||!/^([a-z0-9_+%-]+\.)*[a-z0-9_+%-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)||typeof token!=='string'||!token||token.length>2048||typeof plan!=='string'||typeof type!=='string')return result(400)
 const entry=tailored(data)
 if(!entry?.client||!entry.company)return result(400)
 const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim()
 if(!ip||!process.env.STARTER_PLAN_HMAC||!process.env.TURNSTILE_SECRET_KEY)return result(503)
 try{
   const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY,response:token,remoteip:ip}),signal:AbortSignal.timeout(6500)})
   if(!check.ok)return result(503)
   const proof=await check.json()
   if(proof.success!==true||proof.action!=='starter_plan'||proof.hostname!==host)return result(403)
   if(!await reserve('ip:'+ip)||!await reserve('mail:'+email.toLowerCase()))return result(429)

   const tasks=await personalise(entry,req.headers.get('x-vercel-ip-country'),data.ai===true)
   const pdf=await deliver(entry,email,tasks)
   return Response.json({accepted:true,ai:!!tasks,pdf:pdf.toString('base64')},{headers:{'Cache-Control':'no-store'}})
 }catch{return result(503)}
}
async function deliver(entry:Plan,email:string,tasks?:string[]){
 const pdf=await makePDF(entry,tasks)
 const smtp=transport()
 try{
  const info=await smtp.sendMail({
   from:{name:'Starter Growth Lab',address:inbox},replyTo:inbox,to:email,
   bcc:email.toLowerCase()===inbox?undefined:inbox,subject:entry.subject,
   text:['Hello '+entry.client+',','','We created this one-page '+entry.name+' plan for '+entry.company+' based on the needs you shared.',entry.business,entry.focus,entry.context,entry.fit,'',...(tasks||entry.actions).map((a,i)=>(i+1)+'. '+a),'',tasks?'These AI-assisted suggestions are a starting point for review.':'Your plan uses the Starter Growth Lab service guide.','Request a free website review',entry.url,'','Starter Growth Lab',inbox].join('\n'),
   attachments:[{filename:'Starter-'+entry.plan+'-plan.pdf',content:pdf,contentType:'application/pdf'}]
  })
  if(!info.accepted.some(a=>String(a).toLowerCase()===email.toLowerCase()))throw Error('recipient rejected')
  if(info.rejected.length)console.warn('Starter plan copy rejected by mail server')
  return pdf
 }finally{smtp.close()}
}
