import {PDFDocument,StandardFonts,rgb,PDFName,PDFString} from 'pdf-lib'
import icon from '../content/starter-icon.json'
import catalogue from '../content/starter-mail.json'

export const inbox='starter@growthclarityco.com'
export const needs={
 default:['',''],
 traffic:['Few people find the offer','Check what visitors see when they search for the service in their own words.'],
 fit:['Enquiries are a poor fit','State who the offer suits and ask one question that confirms fit.'],
 drop:['Visitors leave before enquiring','Try the enquiry on a phone. Remove one avoidable step and test again.'],
 reply:['Follow-up is slow','Assign a reply owner and test how long a new request waits for a useful response.'],
 tracking:['Results are hard to measure','Match each received request to its source and outcome. Keep unknown sources separate.'],
 repeat:['Customers rarely return','Ask a returning customer which step they would like to skip next time.']
}
export function selection(plan:unknown,type:unknown,need:unknown='default'){
 if(typeof plan!=='string'||typeof type!=='string'||typeof need!=='string'||!Object.hasOwn(needs,need))return
 const entry=catalogue[(plan+'/'+type) as keyof typeof catalogue]
 if(!entry)return
 const l=entry.text.split('\n'), [issue,step]=needs[need as keyof typeof needs]
 const general=type==='other'
 return {plan,type,need,name:l[2],subject:entry.subject,stage:l[1].split(' · ')[1],business:general?'Your business':l[8].split(' · ')[1],price:l[3].replace('₹','INR '),goal:l[5],scope:l[6],focus:issue||l[5],fit:general&&!issue&&plan==='audit'?'Can a visitor choose a service, send a request and tell when to expect a reply?':l[9],actions:[l[12].slice(3),l[13].slice(3),step||l[14].slice(3)],metric:l[14].slice(11).replace(' over two similar periods.',''),url:l[20],tools:l[16].slice(16)}
}

const goals={default:'',calls:'more qualified calls',bookings:'more confirmed bookings',quotes:'more quote requests',sales:'more completed sales',hours:'less admin time'}
const trials={default:'',ads:'paid ads',page:'website changes',follow:'follow-up changes',posts:'published content'}
const capacity={default:'',solo:'working solo',staff:'an in-house team',partner:'an external partner'}
function choice(map:Record<string,string>,key:unknown){
 if(key===undefined)return ''
 return typeof key==='string'&&Object.hasOwn(map,key)?map[key]:undefined
}
export function tailored(d:Record<string,unknown>){
 const p=selection(d.plan,d.type,d.need)
 if(!p)return
 const values=[d.client,d.company,d.city,d.site].map(x=>x===undefined?'':typeof x==='string'?x.trim():'!')
 const [client,company,city,raw]=values,site=raw.replace(/^https?:\/\//i,'').replace(/\/$/,'')
 if(client.length>48||company.length>64||city.length>40||raw.length>80||[client,company,city].some(v=>!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 &'’(),.-]*$/.test(v)||/\.[a-z]{2,}/i.test(v))||site&&!/^(?:[a-z0-9-]+\.)+[a-z]{2,24}$/i.test(site))return
 const goal=choice(goals,d.outcome),prior=choice(trials,d.tried),team=choice(capacity,d.team)
 if(goal===undefined||prior===undefined||team===undefined)return
 const actions=[...p.actions]
 if(prior)actions[0]='Review the last five results from '+prior+'. Mark where the customer stopped.'
 if(p.need!=='default')actions[1]=actions[2]
 if(team)actions[1]=({solo:'Set aside one hour. ',staff:'Choose one team owner. ',partner:'Brief your partner. '} as Record<string,string>)[String(d.team)]+actions[1]
 actions[2]=goal?'Compare two similar weeks. Check whether your change led to '+goal+'.':p.need==='default'?p.actions[2]:'Compare '+p.metric+' over two similar periods.'
 const context=[goal?'Goal: '+goal:'',prior?'Tried: '+prior:'',team?'Resources: '+team:''].filter(Boolean).join('  /  ')
 return {...p,client,company,city,site,goal,prior,team,actions,context}
}
export type Plan=NonNullable<ReturnType<typeof tailored>>

export async function personalise(p:Plan,country:string|null,consent:boolean){
 const key=process.env.GEMINI_API_KEY
 if(!key||!consent||country!=='IN')return
 const prompt='Write three different practical 30-day marketing tasks for an Indian business. One short imperative sentence per task, up to 105 characters each. First diagnose, then test a change, then measure. Reflect the specific business and problem. Use plain English. No prices, personal data, medical advice, guarantees, contacts, links, numbers or formatting. Return only a JSON array of three strings. '+JSON.stringify({business:p.business,service:p.name,problem:p.focus,context:p.fit,metric:p.metric,desiredOutcome:p.goal,alreadyTried:p.prior,availableTeam:p.team})
 try{
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'ARRAY',items:{type:'STRING'},minItems:3,maxItems:3}}}),signal:AbortSignal.timeout(7000)})
  if(!r.ok)return
  const tasks=JSON.parse((await r.json()).candidates[0].content.parts[0].text)
  if(Array.isArray(tasks)&&tasks.length===3&&new Set(tasks).size===3&&tasks.every(t=>typeof t==='string'&&/^[A-Za-z][A-Za-z ,’'()-]{15,103}\.$/.test(t)&&!/(guarantee|password|patient|diagnos|medical|confidential|prescri|revenue will)/i.test(t)))return tasks as string[]
 }catch{return}
}
export async function makePDF(p:Plan,custom?:string[]){
 const pdf=await PDFDocument.create(),pg=pdf.addPage([595,842]),reg=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold)
 pdf.setTitle(p.name+' | Starter Growth Lab');pdf.setAuthor('Starter Growth Lab')
 const ink=rgb(.025,.19,.19),teal=rgb(.015,.39,.34),mint=rgb(.06,.94,.65),soft=rgb(.92,.98,.96),white=rgb(1,1,1),grey=rgb(.22,.33,.34)
 function rect(x:number,y:number,w:number,h:number,color=ink){pg.drawRectangle({x,y:842-y-h,width:w,height:h,color})}
 function txt(t:string,x:number,y:number,size:number,color=ink,b=false,width=515,max=1){
  const font=b?bold:reg
  let lines:string[]=[]
  do{
   lines=['']
   for(const w of t.split(' ')){
    const i=lines.length-1,s=(lines[i]+' '+w).trim()
    if(font.widthOfTextAtSize(s,size)>width&&lines[i])lines.push(w)
    else lines[i]=s
   }
   if(lines.length<=max)break
   size-=.25
  }while(size>8)
  if(lines.length>max)throw Error('Layout overflow')
  lines.forEach((line,i)=>pg.drawText(line,{x,y:842-y-i*size*1.29,size,font,color}))
 }
 rect(0,0,595,205)
 pg.drawImage(await pdf.embedPng(Buffer.from(icon,'base64')),{x:38,y:776,width:37,height:37})
 txt('Starter Growth Lab',84,53,16,white,true)
 txt('30-DAY PLAN    /    '+p.stage.toUpperCase(),353,52,10,mint,true,206)
 txt(p.name,40,114,30,white,true)
 txt(p.scope,40,148,13,white,false,490,2)
 rect(40,200,515,5,mint)
 txt([p.client?'Prepared for '+p.client:'',p.company,p.city,p.site].filter(Boolean).join('  /  ')||'YOUR FIRST PRIORITY',40,232,11,teal,true,515,2)
 txt(p.focus,40,275,19,ink,true)
 txt(p.fit,40,297,11.5,grey,false,505,2);txt(p.context||p.business,40,331,10,teal,true,514)
 txt('Your next steps based on these needs',40,365,17,ink,true)
 const tasks=custom||p.actions
 tasks.forEach((task,i)=>{
  const y=383+i*65
  rect(40,y,515,1,rgb(.8,.87,.85))
  txt(['DAYS 1–7','DAYS 8–21','DAYS 22–30'][i],40,y+24,10,teal,true,90)
  txt(task,151,y+22,11.5,ink,false,398,2)
 })
 rect(40,581,515,98,soft)
 txt('HOW TO MEASURE PROGRESS',55,605,9,teal,true)
 txt(p.metric.charAt(0).toUpperCase()+p.metric.slice(1),55,631,15,ink,true,484)
 txt(p.plan==='audit'?'Example only. Six enquiries from 300 visits is two per 100. Compare similar weeks and check how many enquiries were a good fit.':'Compare two similar periods. Record your starting figure and what changed. Use '+p.tools.replaceAll(' · ',' or ')+' if useful.',55,652,10.5,grey,false,477,2)
 txt(p.price,40,724,17,ink,true,239)
 rect(296,696,259,44,mint)
 txt('Request a free website review  >',318,723,12,ink,true,218)
 const a=pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[296,102,555,146],Border:[0,0,0],A:{Type:'Action',S:PDFName.of('URI'),URI:PDFString.of(p.url)}})
 pg.node.addAnnot(pdf.context.register(a))
 txt(p.plan==='audit'?'The audit covers recommendations. Confirm implementation costs and taxes separately.':'Confirm scope, taxes and any extra software or media costs before starting.',40,764,10.5,grey)
 rect(40,785,515,1,soft)
 txt(inbox,40,808,10,teal,true)
 txt(custom?'AI-assisted suggestions · Review before use':'Suggested actions · Results will vary',328,808,9.5,grey,false,227)
 return Buffer.from(await pdf.save())
}
