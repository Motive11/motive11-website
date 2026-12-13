import { BASE, GROUPS, PACE } from './hq-menu';

export const catalogue = GROUPS.flatMap(group=>group.options);
export const findOption = (id:string) => catalogue.find(o=>o.id===id)!;
export const usd = (n:number) => '$'+n.toLocaleString('en-US');
export const paths = [
  {title:'Capture new leads', line:'Website inquiries go straight into one lead list.', ids:['leads','forms']},
  {title:'Send quotes and get paid', line:'Price book, quotes, invoices, and Stripe payments.', ids:['pricebook','quotes','invoices','cards']},
  {title:'See where the money goes', line:'Connect accounts, sort transactions, and see profit and loss.', ids:['feeds','sorted','pnl']},
];
export type Selection = Map<string,number>;
export function change(current:Selection,id:string,n:number){
  const picks=new Map(current);
  const o=findOption(id);
  if(!o || !Number.isInteger(n) || n<0 || n>(o.max??1) || (o.needs && !picks.has(o.needs)))return picks;
  if(n)picks.set(id,n);
  else {
    const remove=(key:string)=>{
      picks.delete(key);
      for(const child of catalogue)if(child.needs===key && picks.has(child.id))remove(child.id);
    };
    remove(id);
  }
  return picks;
}
export function estimate(picks:Selection){
  let build=BASE.price,run=BASE.monthly,days=BASE.days,total=0;
  for(const [id,n] of picks){
    const item=findOption(id);
    build+=item.price*n;
    run+=item.monthly??0;
    days+=item.days*n;
    total+=n;
  }
  const lo=Math.max(2,Math.ceil(days/PACE.daysPerWeek));
  const hi=Math.max(lo+1,Math.ceil(days*PACE.slack/PACE.daysPerWeek));
  return {build,run,total,when:lo+' to '+hi+' weeks'};
}
