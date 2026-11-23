import {createClient,type SanityDocumentStub} from '@sanity/client';
import {pages,services,articles} from '../lib/content';
try{process.loadEnvFile('.env.local');}catch{}
const slug=(current:string)=>({_type:'slug',current});
const documents:(SanityDocumentStub & {_id:string})[]=[
 ...Object.values(pages).map(p=>({...p,_id:'page-'+p.slug.replaceAll('/','-'),_type:'page',slug:slug(p.slug),sections:p.sections.map((s,i)=>({...s,_key:String(i),cards:s.cards?.map((c,j)=>({...c,_key:String(j)}))}))})),
 ...services.map((s,i)=>({...s,_id:'service-'+s.id,_type:'service',slug:slug(s.id),order:i})),
 ...articles.map(a=>({...a,_id:'article-'+a.slug,_type:'article',slug:slug(a.slug)}))
];
if(!process.argv.includes('--write'))console.log('Dry run: would create missing documents only:',documents.map(d=>d._id));
else{
 if(!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID||!process.env.SANITY_WRITE_TOKEN)throw Error('Set the Sanity project ID and a server-only write token in .env.local.');
 const client=createClient({projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,dataset:process.env.NEXT_PUBLIC_SANITY_DATASET||'production',apiVersion:'2026-11-01',token:process.env.SANITY_WRITE_TOKEN,useCdn:false});
 let tx=client.transaction();for(const document of documents)tx=tx.createIfNotExists(document);await tx.commit();console.log('Created missing seed documents; existing editorial changes preserved.');
}
