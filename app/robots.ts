import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return process.env.PUBLIC_LAUNCH==='true'?{rules:{userAgent:'*',allow:'/',disallow:['/api/']},sitemap:'https://www.growthclarityco.com/sitemap.xml'}:{rules:{userAgent:'*',disallow:'/'}};}
