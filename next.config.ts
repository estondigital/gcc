import type {NextConfig} from 'next';
const config:NextConfig={
 poweredByHeader:false,
 async redirects(){return [{source:'/scaling-saas',destination:'/services/growth-advisory',permanent:true},{source:'/consulting',destination:'/book-discovery',permanent:true},{source:'/methodology',destination:'/approach',permanent:true},{source:'/product',destination:'/platform',permanent:true}];},
 async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'DENY'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},...(process.env.PUBLIC_LAUNCH==='true'?[]:[{key:'X-Robots-Tag',value:'noindex, nofollow'}])]}];}
};
export default config;
