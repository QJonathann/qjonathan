// Check the public files before upload. Uses only Node's built-in modules.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {routes,defaultSite} from './seo.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const base=new URL(process.argv[2]||defaultSite);
if(!base.pathname.endsWith('/'))base.pathname+='/';
const read=f=>readFileSync('dist/'+f,'utf8');
const siteMap=read('sitemap.xml'),urls=Object.values(routes).map(slug=>new URL(slug,base).href);
assert.deepEqual([...siteMap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),urls);
assert(read('robots.txt').includes('Sitemap: '+base.href+'sitemap.xml'));
assert(read('404.html').includes('content="noindex"'));
const titles=new Set(),descriptions=new Set();
let count=0;
for(const [file,slug] of Object.entries(routes)){
  const doc=read(slug+'index.html');
  const url=base.href+slug;
  const lang=file.endsWith('-pl.html')?'pl':'en',key=file.split(/[.-]/)[0];
  const get=regex=>{const m=doc.match(regex);assert(m,file+' '+regex);return m[1]};
  assert.equal(get(/<html lang="([^"]+)"/),lang);
  assert(!doc.includes('noindex')&&!doc.includes('�'));
  assert.equal(doc.match(/<h1>/g)?.length,1);
  assert.equal(get(/rel="canonical" href="([^"]+)"/),url);
  assert.equal(get(/property="og:url" content="([^"]+)"/),url);
  const title=get(/<title>(.+?)<\/title>/),description=get(/name="description" content="([^"]+)"/);
  assert(title.includes('Jonathan Ciupera Ferro'));
  titles.add(title);descriptions.add(description);
  for(const l of ['en','pl','x-default']){
    const alt=base.href+routes[key+(l==='pl'?'-pl':'')+'.html'];
    assert(doc.includes('hreflang="'+l+'" href="'+alt+'"'));
  }
  assert.equal(doc.match(/type="application\/ld\+json"/g)?.length,1);
  const graph=JSON.parse(get(/type="application\/ld\+json">(.+?)<\/script>/))['@graph'];
  const person=graph.find(o=>o['@type']==='Person');
  assert.equal(person.name,'Jonathan Ciupera Ferro');
  assert(!person.image&&!person.thumbnailUrl);
  const page=graph.find(o=>o['@type']===(key==='index'?'ProfilePage':'WebPage'));
  assert(page.url===url&&page.name===title&&page.description===description);
  assert(graph.some(o=>o['@id']===page.mainEntity['@id']));
  if(key!=='index'){
    const pdf=graph.find(o=>o['@type']==='CreativeWork').subjectOf.url;
    assert(doc.includes('href="'+new URL(pdf).pathname+'"'));
  }
  for(const [,value] of doc.matchAll(/(?:href|src)="(.*?)"/g)){
    if(!value)continue;
    const dest=new URL(value,url);
    if(dest.origin!==base.origin)continue;
    assert(dest.pathname.startsWith(base.pathname),value);
    const rel=dest.pathname.slice(base.pathname.length),path=dest.pathname.endsWith('/')?rel+'index.html':rel;
    assert(existsSync('dist/'+path),path);
    if(dest.hash)assert(read(path).includes('id="'+dest.hash.slice(1)+'"'),value);
    count++;
  }
  const cover=get(/property="og:image" content="([^"]+)"/);
  assert(cover.startsWith(base.href)&&existsSync('dist/'+cover.slice(base.href.length)));
  assert.equal(cover,get(/name="twitter:image" content="([^"]+)"/));
}
assert.equal(titles.size,6);assert.equal(descriptions.size,6);
console.log('Verified 6 pages, metadata, structured data and '+count+' local links.');

