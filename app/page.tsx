import {ContentPage} from '@/components/page-content';
import {getPage} from '@/lib/sanity';
export const revalidate=60;
export async function generateMetadata(){const page=await getPage('home');return {alternates:{canonical:'/'},...(page?.seo?.noIndex?{robots:{index:false,follow:false}}:{})};}
export default async function Home(){const page=await getPage('home');return page?<ContentPage page={page}/>:null;}
