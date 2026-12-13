import { AFTER, BASE, GROUPS, INDUSTRY, GUARANTEE } from './hq-menu';
import { estimate, change, findOption, paths, usd, type Selection } from './assembly';

const lab=document.querySelector<HTMLElement>('.lab')!;
const el=(selector:string)=>lab.querySelector<HTMLElement>(selector)!;
const all=<T extends HTMLElement=HTMLElement>(selector:string)=>[...lab.querySelectorAll<T>(selector)];
const text=(selector:string,value:string)=>{el(selector).textContent=value};
const nav=el('[data-nav]') as HTMLSelectElement;
const sector=el('#sector') as HTMLSelectElement;
const company=el('#company') as HTMLInputElement;
const modal=el('.confirm') as HTMLDialogElement;
const mobile=matchMedia('(max-width:1023px)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const sheet=el('.sheets');
const undo=el('[data-undo]') as HTMLButtonElement;
const history:{picks:Selection;after:string}[]=[];
let after='eyes',picks:Selection=new Map(),section='start',plan='';
let timeout=0;
const active=(b:HTMLElement,on:boolean)=>b.setAttribute('aria-pressed',String(on));
const groupOf=(id:string)=>GROUPS.find(g=>g.options.some(o=>o.id===id))!.id;
function notify(message:string){
 const note=el('.notice');
 note.hidden=false;
 note.textContent=message;
 clearTimeout(timeout);
 timeout=window.setTimeout(()=>note.hidden=true,3200);
}
function store(next:Selection,support=after){
 history.push({picks,after});
 if(history.length>80)history.shift();
 const removed=[...picks.keys()].filter(k=>!next.has(k));
 after=support;
 picks=next;
 render();
 if(removed.length>1)notify('Removed '+removed.length+' add-ons together. Undo to restore.');
}
function mark(id:string,on:boolean){
 for(const node of all('[data-key="'+id+'"],[data-socket="'+id+'"]'))node.classList.toggle('focus',on);
}
function go(id:string,focusOption?:string){
 el('.notice').hidden=true;
 section=nav.value=id;
 for(const panel of all('[data-sheet]'))panel.hidden=panel.dataset.sheet!==section;
 for(const b of all('[data-key]'))mark(b.dataset.key!,b.dataset.key===id);
 sheet.scrollTop=0;
 const target=focusOption?el('[data-add="'+focusOption+'"]'):el('[data-sheet="'+id+'"] :is(h1,h2)');
 target.tabIndex=focusOption?0:-1;
 target.focus({preventScroll:true});
 const scroll=focusOption?target:mobile.matches?el('.editor'):null;
 if(scroll)scroll.scrollIntoView({block:focusOption?'center':'start',behavior:reduced.matches?'instant':'smooth'});
 if(!mobile.matches && lab.getBoundingClientRect().top<0)lab.scrollIntoView({block:'start'});
 text('[data-review]',id==='review'?'Edit Build →':'Review Build →');
}
function mode(day:boolean){
 el('.notice').hidden=true;
 el('[data-model]').hidden=day;
 el('[data-day]').hidden=!day;
 for(const btn of all('[data-mode]'))active(btn,day===(btn.dataset.mode==='day'));
}
function render(){
 const price=estimate(picks);
 const support=AFTER.find(a=>a.id===after)!;
 const industry=INDUSTRY.options.find(o=>o.id===sector.value)??INDUSTRY.options.at(-1)!;
 const name=company.value.trim()||'Your HQ';
 const sectorLabel=industry.id==='pack-none'?'':industry.name;
 text('[data-business]',company.value.trim()||sectorLabel||name);
 text('[data-plan]',name);
 text('[data-industry]',[sectorLabel,price.total+' add-on'+(price.total===1?'':'s')].filter(Boolean).join(' · '));
 text('[data-total]',usd(price.build));
 text('[data-run]','~'+usd(price.run)+'/mo');
 text('[data-month]','+ ~'+usd(price.run+support.monthly)+'/month');
 text('[data-care]',usd(support.monthly)+'/mo');
 text('[data-time]',price.when);
 text('[data-count]',String(price.total));
 text('[data-active]',price.total+' add-on'+(price.total===1?'':'s'));
 undo.disabled=!history.length;
 for(const group of GROUPS){
   const on=group.options.some(o=>picks.has(o.id));
   for(const e of all('[data-key="'+group.id+'"],[data-socket="'+group.id+'"]'))e.classList.toggle('powered',on);
   el('option[value="'+group.id+'"]').textContent=group.name+(on?' ✓':'');
 }
 for(const b of all('[data-after]'))active(b,b.dataset.after===after);
 for(const b of all('[data-path]')){
   const missing=paths[Number(b.dataset.path)].ids.filter(id=>!picks.has(id));
   active(b,!missing.length);
   b.querySelector('strong')!.textContent=missing.length?'+'+usd(missing.reduce((n,id)=>n+findOption(id).price,0)):'Added';
 }
 for(const b of all<HTMLButtonElement>('[data-add]')){
   const id=b.dataset.add!,o=findOption(id),n=picks.get(id)??0,locked=!!o.needs&&!picks.has(o.needs);
   active(b,n>0);
   b.disabled=locked||n===o.max;
   const box=b.parentElement!;
   if(o.needs)box.querySelector<HTMLElement>('.needs')!.hidden=!locked;
   if(o.max){
     box.querySelector('output')!.textContent=String(n);
     box.querySelector<HTMLButtonElement>('[data-minus]')!.disabled=!n;
     box.querySelector<HTMLButtonElement>('[data-plus]')!.disabled=locked||n===o.max;
   }
 }
 const lines=el('[data-lines]');
 lines.replaceChildren();
 const rows=['Base HQ  '+usd(BASE.price)];
 function row(id:string,label:string,amount:number){
   const btn=document.createElement('button');
   btn.type='button';
   btn.textContent=label;
   const cost=document.createElement('b');
   cost.textContent=usd(amount)+' ↗';
   btn.append(cost);
   btn.onclick=()=>id==='base'?go(id):go(groupOf(id),id);
   lines.append(btn);
 }
 row('base','Base HQ',BASE.price);
 const notes:string[]=[];
 for(const [id,n] of picks){
   const o=findOption(id),label=o.name+(n>1?' × '+n:'');
   row(id,label,n*o.price);
   rows.push(label+'  '+usd(n*o.price));
   if(o.monthlyNote?.startsWith('plus '))notes.push(o.monthlyNote.slice(5));
 }
 text('[data-support]',support.name+' · '+usd(support.monthly)+'/month ↗');
 text('[data-costs]',usd(price.build)+' to build in about '+price.when+' from the agreed start, plus ~'+usd(price.run)+'/month for services.');
 text('[data-notes]',notes.length?'Also budget for '+notes.join(', ')+'.':'');
 plan=['Motive11 | HQ estimate',name,sectorLabel,'',...rows,'',el('[data-costs]').textContent,
   el('[data-support]').textContent?.replace(' ↗',''),BASE.monthlyNote,el('[data-notes]').textContent,
   GUARANTEE,'Estimate only. Final quote and start date follow a conversation.'].join('\r\n');

 const defaults:Record<string,string>={'ashcombe-rhee':'Matter','corbett-ridge':'Project','larkfield-insurance':'Policy'};
 const item=industry.words?.item??defaults[industry.demo??'']??'Job';
 text('[data-day-title]', 'A '+item.toLowerCase()+' in your HQ');
 (el('[data-demo]') as HTMLAnchorElement).href='https://demo.motive11.com/'+industry.demo;
 const steps=[
   picks.has('forms')?'A website inquiry arrives in your lead list.':picks.has('leads')?'Log the first call in your lead list.':'Add the contact and assign a task.',
   picks.has('booking')?'They book a time on your site.':'Put the first meeting on the calendar.',
   picks.has('quotes')?(picks.has('approve')?'They approve your quote from a link.':'Send a quote from your price book.'):'Check the process in Knowledge.',
   picks.has('portal')?'They sign in to see progress.':'The team updates the '+item.toLowerCase()+' as it moves along.',
   picks.has('cards')?'They pay your invoice by card.':picks.has('invoices')?'Email the invoice as a PDF.':'Mark the work complete.',
   picks.has('pnl')?'Check profit and loss.':picks.has('reviews')?'Review the draft request for a Google review.':'Review the work in Reports.'
 ];
 el('[data-steps]').replaceChildren(...steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
}
for(const b of all('[data-key]')){
 const id=b.dataset.key!;
 b.onclick=()=>go(id);
 b.onpointerenter=()=>{if(!mobile.matches)mark(id,true)};
 b.onpointerleave=()=>mark(id,section===id);
}
for(const b of all('[data-go]'))b.onclick=()=>go(b.dataset.go!);
nav.onchange=()=>go(nav.value);
sector.onchange=render;
company.oninput=render;
el('[data-review]').onclick=()=>go(section==='review'?'start':'review');
for(const btn of all('[data-mode]'))btn.onclick=()=>mode(btn.dataset.mode==='day');
for(const btn of all('[data-path]'))btn.onclick=()=>{
 const ids=paths[Number(btn.dataset.path)].ids;
 const on=ids.every(id=>picks.has(id));
 const next=ids.reduce((acc,id)=>change(acc,id,on?0:1),picks);
 store(next);
 if(!on)notify('Added '+(picks.size-history[history.length-1].picks.size)+' items to your HQ.');
};
for(const btn of all('[data-add],[data-minus],[data-plus]'))btn.onclick=()=>{
 const id=btn.dataset.add||btn.dataset.minus||btn.dataset.plus!;
 const n=picks.get(id)??0;
 store(change(picks,id,btn.dataset.minus?n-1:findOption(id).max?n+1:n?0:1));
};
for(const btn of all('[data-requires]'))btn.onclick=()=>{
 const id=btn.dataset.requires!;
 go(groupOf(id),id);
 notify('Add '+findOption(id).name+' first.');
};
for(const btn of all('[data-after]'))btn.onclick=()=>{
 const id=btn.dataset.after!;
 if(id===after)return;
 if(id==='own')modal.showModal();
 else store(picks,id);
};
el('[data-own]').onclick=()=>{store(picks,'own');modal.close()};
el('[data-cancel]').onclick=()=>modal.close();
el('[data-reset]').onclick=()=>{store(new Map(),'eyes');notify('Picks reset. Undo to restore.')};
undo.onclick=()=>{
 const prior=history.pop();
 if(prior){picks=prior.picks;after=prior.after;render();notify('Last change undone.')}
};
el('[data-download]').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([plan],{type:'text/plain;charset=utf-8'}));
 a.download='Motive11-HQ-plan.txt';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
document.querySelectorAll<HTMLAnchorElement>('.site-header a[href="/build-your-hq"], #mobile-nav a[href="/build-your-hq"]').forEach(a=>{
 a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  document.querySelector<HTMLButtonElement>('[data-menu-toggle][aria-expanded=true]')?.click();
  go('start');
  lab.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
 });
});
nav.value='start';
render();
