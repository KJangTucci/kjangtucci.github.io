'use strict';
const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('#site-nav');
if(menu&&nav){document.documentElement.classList.add('enhanced');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}})}
document.querySelectorAll('[data-email]').forEach(a=>{const r=v=>[...String(v||'')].reverse().join('');const addr=r(a.dataset.u)+'@'+r(a.dataset.d);a.href='mailto:'+addr;const t=a.querySelector('[data-email-text]');if(t)t.textContent=addr});
const normalize=v=>String(v??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function downloadText(filename,value){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
for(const shell of document.querySelectorAll('[data-filter-shell]')){
 const list=shell.querySelector('[data-items]');
 const records=[...list.querySelectorAll('[data-filter-item]')];
 const filters=[...shell.querySelectorAll('[data-filter]')];
 const input=shell.querySelector('[data-search-input]');
 const sorter=shell.querySelector('[data-sort]');
 const count=shell.querySelector('[data-count]');
 const empty=shell.querySelector('[data-empty]');
 const reset=shell.querySelector('[data-reset]');
 let visible=records;
 function apply(){
   const words=normalize(input?.value).split(/\s+/).filter(Boolean);
   const mode=sorter?.value||'recent';
   const sorted=[...records].sort((a,b)=>{
     const byTitle=a.dataset.sortTitle.localeCompare(b.dataset.sortTitle);
     if(mode==='title')return byTitle;
     const byYear=String(a.dataset.sortYear).localeCompare(String(b.dataset.sortYear),undefined,{numeric:true});
     return (mode==='recent'?-byYear:byYear)||byTitle;
   });
   visible=[];
   for(const r of sorted){
      const tokens=normalize(r.dataset.search);
      const match=words.every(w=>tokens.includes(w))&&filters.every(f=>!f.value||r.dataset[f.dataset.filter]===f.value);
      r.hidden=!match;if(match)visible.push(r);list.append(r);
   }
   if(count)count.textContent=visible.length+' '+(visible.length===1?count.dataset.unit.replace(/s$/,''):count.dataset.unit);
   if(empty)empty.hidden=visible.length!==0;
   const exp=shell.querySelector('[data-export]');if(exp)exp.disabled=visible.length===0;
 }
 input?.addEventListener('input',apply);sorter?.addEventListener('change',apply);filters.forEach(f=>f.addEventListener('change',apply));
 reset?.addEventListener('click',()=>{if(input)input.value='';for(const f of filters)f.value='';if(sorter)sorter.value='recent';apply();input?.focus()});
 const exp=shell.querySelector('[data-export]');
 exp?.addEventListener('click',async()=>{const original=exp.textContent;exp.disabled=true;try{downloadText('jin-jang-tucci-publications.bib',visible.map(r=>r.dataset.bibtex).filter(Boolean).join('\n\n')+'\n');exp.textContent='Export complete';}catch{exp.textContent='Export unavailable';}finally{setTimeout(()=>{exp.textContent=original;exp.disabled=visible.length===0},2500)}});
 apply();
}
for(const button of document.querySelectorAll('[data-copy]')){
 button.addEventListener('click',async()=>{const target=document.querySelector(button.dataset.copy);const str=target?.textContent||'';const original=button.textContent;let success=false;try{await navigator.clipboard.writeText(str);success=true}catch{const field=document.createElement('textarea');field.value=str;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();try{success=document.execCommand('copy')}catch{}field.remove();button.focus()}button.textContent=success?'Copied!':'Select text to copy';button.parentElement.querySelector('[data-copy-status]')?.replaceChildren(success?'Citation copied.':'Copy unavailable.');setTimeout(()=>{button.textContent=original},2000)});
}
