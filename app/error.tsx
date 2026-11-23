'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="section"><h1>We couldn’t load this page.</h1><p>Please try again. If the issue continues, contact growth@growthclarityco.com.</p><button className="button" onClick={reset}>Try again</button></section>;}
