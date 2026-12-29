import {pages,loc} from '../catalog.mjs'
export function GET(){return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[0,1].flatMap(i=>pages.map(p=>'<url><loc>https://skckenneth.github.io'+loc(i,p.slug)+'</loc></url>')).join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}})}
