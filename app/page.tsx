import {ContentPage} from '@/components/page-content';
import {getPage} from '@/lib/sanity';
export const revalidate=60;
export const metadata={alternates:{canonical:'/'}};
export default async function Home(){const page=await getPage('home');return page?<ContentPage page={page}/>:null;}
