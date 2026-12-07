export const budgetKeys=["sleep","work","care","transitions","recovery","intentions"] as const
export type BudgetKey=typeof budgetKeys[number]
export type BudgetDay=Record<BudgetKey,number>
export type CommitmentException={occurrence_date:string;skipped:boolean;start_minute:number;end_minute:number}
export type TimedCommitment={id:string;title:string;category:BudgetKey;weekdays:number[];start_minute:number;end_minute:number;effective_from:string;effective_until?:string|null;fixed:boolean;becoming_commitment_exceptions?:CommitmentException[]}
export function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export function weekDates(today:Date,offset=0){return Array.from({length:7},(_,i)=>{const d=new Date(today);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+offset*7+i);return d})}
export function occurrence(e:TimedCommitment,date:Date){
 const key=localDate(date)
 if(!e.weekdays.includes((date.getDay()+6)%7)||e.effective_from>key||(e.effective_until!=null&&key>=e.effective_until))return null
 const override=e.becoming_commitment_exceptions?.find(x=>x.occurrence_date===key)
 if(override?.skipped)return null
 return {...e,start_minute:override?.start_minute??e.start_minute,end_minute:override?.end_minute??e.end_minute,occurrence_date:key,adjusted:!!override}
}
export function dayParts(entries:TimedCommitment[],date:Date){
 const prev=new Date(date);prev.setDate(prev.getDate()-1)
 return entries.flatMap(e=>{
 const parts:{id:string;title:string;category:BudgetKey;start:number;end:number;fixed:boolean;entry:TimedCommitment;occurrence_date:string;continued:boolean;adjusted:boolean}[]=[]
 const prior=occurrence(e,prev),current=occurrence(e,date)
 if(prior&&prior.end_minute<prior.start_minute&&prior.end_minute>0)parts.push({id:e.id+"prev",title:e.title,category:e.category,start:0,end:prior.end_minute,fixed:e.fixed,entry:prior,occurrence_date:prior.occurrence_date,continued:true,adjusted:prior.adjusted})
 if(current)parts.push({id:e.id,title:e.title,category:e.category,start:current.start_minute,end:current.end_minute<current.start_minute?1440:current.end_minute,fixed:e.fixed,entry:current,occurrence_date:current.occurrence_date,continued:false,adjusted:current.adjusted})
 return parts
 }).sort((a,b)=>a.start-b.start)
}
export function reconcileDay(entries:TimedCommitment[],date:Date,estimate:BudgetDay,floor:number){
 const parts=dayParts(entries,date)
 const occupied=new Uint8Array(1440),byCategory=Object.fromEntries(budgetKeys.map(k=>[k,new Uint8Array(1440)])) as Record<BudgetKey,Uint8Array>
 let overlap=0
 for(const p of parts)for(let m=p.start;m<p.end;m++){if(occupied[m]===1)overlap++;occupied[m]=Math.min(2,occupied[m]+1);byCategory[p.category][m]=1}
 const timed=occupied.reduce((n,v)=>n+(v?1:0),0)
 const categoryMinutes=Object.fromEntries(budgetKeys.map(k=>[k,byCategory[k].reduce((n,v)=>n+v,0)])) as BudgetDay
 const residual=Object.fromEntries(budgetKeys.map(k=>[k,Math.max(0,estimate[k]-categoryMinutes[k])])) as BudgetDay
 const untimed=budgetKeys.reduce((n,k)=>n+residual[k],0)
 const left=1440-timed-untimed
 return {timed,categoryMinutes,residual,untimed,left,available:Math.max(0,left-floor),overlap,hasSleep:estimate.sleep>0||categoryMinutes.sleep>0,parts}
}
