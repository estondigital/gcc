import Image from 'next/image';
import type {Article} from '@/lib/sanity';

export function ArticleCover({article,card=false}:{article:Article;card?:boolean}){
 const cover=article.coverImage;
 if(!cover?.url?.startsWith('https://cdn.sanity.io/images/hfobpt0w/production/')) return null;
 return <Image unoptimized width={1600} height={900}
   src={cover.url+(card?'?w=768&h=432&fit=crop':'?w=1600&h=900&fit=crop')}
   alt={card?'':cover.alt||''} loading={card?'lazy':'eager'}
   style={{width:'100%',height:'auto',borderRadius:16,marginBlock:'0 1.25rem'}}/>;
}
