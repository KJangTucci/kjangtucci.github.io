import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const docs=path.resolve('docs');
const files=(await fs.readdir(docs)).filter(f=>f.endsWith('.html'));
const pubs=JSON.parse(await fs.readFile('data/publications.json','utf8'));
for(const name of files){
 const html=await fs.readFile(path.join(docs,name),'utf8');
 assert.match(html,/<html lang="en">/);
 assert.match(html,/<main id="main">/);
 assert.match(html,/<h1>/);
 assert.doesNotMatch(html,/[\w.+-]+@strada\.org|mailto:/i,name+' exposes an email address');
 for(const [tag] of html.matchAll(/<a\b[^>]*href="https?:[^"]*"[^>]*>/g)){assert.match(tag,/target="_blank"/,name+' external link must open in a new tab: '+tag);assert.match(tag,/rel="noopener noreferrer"/,name+' external link needs rel: '+tag)}
 for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(/^(?:https?:|mailto:|#|data:)/i.test(url))continue;
   const target=path.resolve(docs,url.split('#')[0].split('?')[0]);
   assert.ok(target.startsWith(docs+path.sep),name+' escapes docs: '+url);
   await fs.access(target).catch(()=>{throw Error(name+' broken local link: '+url)});
 }
}
const index=await fs.readFile(path.join(docs,'publications.html'),'utf8');
assert.equal([...index.matchAll(/data-pub-id="/g)].length,pubs.length);
for(const p of pubs){
 const html=await fs.readFile(path.join(docs,'publication-'+p.id+'.html'),'utf8');
 assert.match(html,/name="citation_title"/);
 assert.match(html,/id="citation-text"/);
 await fs.access(path.join(docs,'assets','bib',p.id+'.bib'));
}
console.log('Validated '+files.length+' HTML pages and '+pubs.length+' publication records.');
