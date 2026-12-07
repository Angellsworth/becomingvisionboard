import test from "node:test"
import assert from "node:assert/strict"
import {localDate,weekDates,occurrence,dayParts,reconcileDay} from "../lib/life-capacity.ts"
const d=s=>new Date(s+"T12:00:00")
const zero={sleep:0,work:0,care:0,transitions:0,recovery:0,intentions:0}
const entry=(over={})=>({id:"a",title:"Work",category:"work",weekdays:[0,1,2,3],start_minute:450,end_minute:1170,effective_from:"2026-12-07",fixed:true,...over})
const sleep=entry({id:"s",title:"Sleep",category:"sleep",weekdays:[0,1,2,3,4,5,6],start_minute:1320,end_minute:360})
const exception=(date,start,end,skipped=false)=>({occurrence_date:date,start_minute:start,end_minute:end,skipped})
test("Monday-first week crosses year and month correctly",()=>{
 assert.deepEqual(weekDates(d("2027-01-01")).map(localDate),["2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03"])
 assert.equal(localDate(weekDates(d("2027-01-01"),1)[0]),"2027-01-04")
})
test("recurrence honors selected weekdays and effective date",()=>{
 assert.equal(occurrence(entry(),d("2026-12-06")),null)
 assert.equal(occurrence(entry(),d("2026-11-30")),null)
 assert.equal(occurrence(entry(),d("2026-12-11")),null)
 assert.equal(occurrence(entry(),d("2026-12-07")).start_minute,450)
})
test("overnight split uses occurrence start date",()=>{
 assert.deepEqual(dayParts([sleep],d("2026-12-07")).map(p=>[p.start,p.end,p.continued]),[[1320,1440,false]])
 assert.deepEqual(dayParts([sleep],d("2026-12-08")).map(p=>[p.start,p.end,p.occurrence_date]),[[0,360,"2026-12-07"],[1320,1440,"2026-12-08"]])
 assert.equal(reconcileDay([sleep],d("2026-12-08"),zero,0).timed,480)
})
test("midnight endpoint does not create empty next-day part",()=>{
 const e=entry({end_minute:0,start_minute:1200,weekdays:[0]})
 assert.equal(dayParts([e],d("2026-12-07"))[0].end,1440)
 assert.equal(dayParts([e],d("2026-12-08")).length,0)
})
test("single-night adjustment affects both dates but not other nights",()=>{
 const e={...sleep,becoming_commitment_exceptions:[exception("2026-12-07",1260,480)]}
 assert.equal(reconcileDay([e],d("2026-12-07"),zero,0).timed,180)
 assert.equal(reconcileDay([e],d("2026-12-08"),zero,0).timed,600)
 assert.equal(reconcileDay([e],d("2026-12-09"),zero,0).timed,480)
})
test("skip removes both overnight parts; removing override restores them",()=>{
 const e={...sleep,becoming_commitment_exceptions:[exception("2026-12-07",1320,360,true)]}
 assert.equal(dayParts([e],d("2026-12-07")).length,0)
 assert.equal(reconcileDay([e],d("2026-12-08"),zero,0).timed,120)
 assert.equal(reconcileDay([{...e,becoming_commitment_exceptions:[]}],d("2026-12-08"),zero,0).timed,480)
})
test("overlapping time is counted once including triple overlap",()=>{
 const entries=[entry({start_minute:60,end_minute:180}),entry({id:"b",category:"care",start_minute:120,end_minute:240}),entry({id:"c",start_minute:140,end_minute:160})]
 const x=reconcileDay(entries,d("2026-12-07"),zero,0)
 assert.equal(x.timed,180);assert.equal(x.overlap,60);assert.equal(x.categoryMinutes.work,120);assert.equal(x.categoryMinutes.care,120)
})
test("touching intervals are not overlapping",()=>{
 const x=reconcileDay([entry({start_minute:60,end_minute:120}),entry({id:"b",start_minute:120,end_minute:180})],d("2026-12-07"),zero,0)
 assert.equal(x.timed,120);assert.equal(x.overlap,0)
})
test("category estimate is total not additive and reserve protects free time",()=>{
 const x=reconcileDay([entry()],d("2026-12-07"),{...zero,work:780,sleep:480,recovery:60},60)
 assert.equal(x.timed,720);assert.equal(x.residual.work,60);assert.equal(x.untimed,600);assert.equal(x.left,120);assert.equal(x.available,60);assert.equal(x.hasSleep,true)
})
test("overbooking stays signed; available cannot be negative",()=>{
 const x=reconcileDay([entry()],d("2026-12-07"),{...zero,sleep:600,care:240},60)
 assert.equal(x.left,-120);assert.equal(x.available,0)
})
test("empty plan is not evidence of sleep or recorded activity",()=>{
 const x=reconcileDay([],d("2026-12-07"),zero,60)
 assert.equal(x.hasSleep,false);assert.equal(x.timed,0);assert.equal(x.left,1440)
})
test("nominal civil-day budget stays explicit across DST",()=>{
 const x=reconcileDay([],d("2027-03-14"),zero,0)
 assert.equal(x.left,1440)
})

test("future revision preserves earlier work and starts on exclusive boundary",()=>{
 const old=entry({effective_until:"2026-12-14"})
 const newer=entry({id:"b",effective_from:"2026-12-14",weekdays:[0,1,2,3,4],start_minute:480,end_minute:930})
 assert.equal(reconcileDay([old,newer],d("2026-12-07"),zero,0).timed,720)
 assert.equal(reconcileDay([old,newer],d("2026-12-14"),zero,0).timed,450)
 assert.equal(occurrence(old,d("2026-12-14")),null)
 assert.equal(reconcileDay([old,newer],d("2026-12-18"),zero,0).timed,450)
})
test("old overnight session finishes on revision boundary",()=>{
 const old={...sleep,effective_until:"2026-12-08"}
 const newer={...sleep,id:"s2",effective_from:"2026-12-08",start_minute:1260,end_minute:480}
 assert.deepEqual(dayParts([old,newer],d("2026-12-08")).map(p=>[p.entry.id,p.start,p.end]),[["s",0,360],["s2",1260,1440]])
 assert.equal(reconcileDay([old,newer],d("2026-12-09"),zero,0).timed,660)
})
test("earlier exception remains effective after a future split",()=>{
 const old={...sleep,effective_until:"2026-12-09",becoming_commitment_exceptions:[exception("2026-12-07",1320,480)]}
 const newer={...sleep,id:"s2",effective_from:"2026-12-09"}
 assert.equal(reconcileDay([old,newer],d("2026-12-08"),zero,0).timed,600)
 assert.equal(reconcileDay([old,newer],d("2026-12-10"),zero,0).timed,480)
})
