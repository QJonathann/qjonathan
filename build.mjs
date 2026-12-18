import {mkdirSync,readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {writeViews} from './generate.mjs';
import {defaultSite,metadata,routes} from './seo.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const base=new URL(process.argv[2]||defaultSite);
if(base.protocol!=='https:'||base.hash||base.search||base.username||base.password||/[&<>"]/.test(base.href))
  throw Error('Expected the HTTPS address of the website without query or fragment');
if(!base.pathname.endsWith('/'))base.pathname+='/';
const absolute=part=>new URL(part,base).href;
const output='dist/';
mkdirSync(output,{recursive:true});
const docs={},paths={};
for(const [file,slug] of Object.entries(routes))paths[file]=base.pathname+slug;
const assets=readdirSync('.').filter(f=>/^(?:style\.css|print\.css|(?:preferences|quality|navigation|particles|shapes|scene)\.js|favicon\.(?:svg|ico)|apple-touch-icon\.png|share-(?:index|ekg|usv)-(?:pl|en)\.png|(?:Jonathan-Ciupera-Ferro-CV|USV|EKG)-(?:PL|EN)\.pdf)$/.test(f));
for(const file of assets)copyFileSync(file,output+file);
function link(doc){
  return doc.replace(/\b(href|src)="([^"]+)"/g,(all,attr,value)=>{
    if(/^(?:[a-z]+:|[#/?])/i.test(value))return all;
    const [file,anchor]=value.split('#');
    if(!Object.hasOwn(paths,file)&&!assets.includes(file)&&file!=='views.js')throw Error('Unknown local file '+value);
    return attr+'="'+(paths[file]??base.pathname+file)+(anchor?'#'+anchor:'')+'"';
  });
}
for(const [file,slug] of Object.entries(routes)){
  const doc=link(metadata(readFileSync(file,'utf8'),file,base));
  if(!doc.includes('rel="canonical" href="'+absolute(slug)+'"'))throw Error('Missing canonical '+file);
  docs[file]=doc;
  mkdirSync(output+slug,{recursive:true});
  writeFileSync(output+slug+'index.html',doc);
}

// Deep links get static HTML, so refreshing a link works on plain GitHub Pages.
const sections={
  "o-mnie": [
    "about",
    "pl/o-mnie"
  ],
  "projekty": [
    "projects",
    "pl/projekty"
  ],
  "droga": [
    "experience",
    "pl/doswiadczenie"
  ],
  "wiecej": [
    "more",
    "pl/pozostale"
  ],
  "kontakt": [
    "contact",
    "pl/kontakt"
  ]
};
for(const [id,[en,pl]] of Object.entries(sections)){
  for(const [slug,source,other] of [[en,'index.html',pl],[pl,'index-pl.html',en]]){
    const section=docs[source].replace('<html lang=', '<html data-section="'+id+'" lang=')
      .replace(/(<a class="language" href=")[^"]+"/,'$1'+base.pathname+other+'"');
    mkdirSync(output+slug,{recursive:true});
    writeFileSync(output+slug+'/index.html',section);
  }
  const old=pl.slice(3);
  const target=base.pathname+pl;
  mkdirSync(output+old,{recursive:true});
  writeFileSync(output+old+'/index.html','<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Jonathan Ciupera Ferro</title><link rel="canonical" href="'+absolute(pl+'/')+'"><script>location.replace('+JSON.stringify(target)+'+location.search+location.hash)</script><noscript><meta http-equiv="refresh" content="0;url='+target+'"></noscript></head><body><a href="'+target+'">Przejdź do sekcji</a></body></html>');
}

writeViews(output,docs,paths);
writeFileSync(output+'404.html',link(readFileSync('404.html','utf8').replace('<base href="./">','')));
const urls=Object.values(routes).map(absolute);
writeFileSync(output+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
writeFileSync(output+'robots.txt','User-agent: *\nAllow: /\nSitemap: '+absolute('sitemap.xml')+'\n');
console.log('Prepared '+urls.length+' pages for '+base.href);

