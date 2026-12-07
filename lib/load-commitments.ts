import {createClient} from "@/lib/supabase/client"
import type {TimedCommitment} from "@/lib/life-capacity"
const fields="id,title,category,weekdays,start_minute,end_minute,effective_from,fixed"
const exceptions="becoming_commitment_exceptions(occurrence_date,skipped,start_minute,end_minute)"
export async function loadCommitments(client:ReturnType<typeof createClient>,owner:string){
 const current=await client.from("becoming_commitments").select(fields+",effective_until,"+exceptions).eq("user_id",owner).order("id")
 if(!current.error)return {entries:(current.data??[]) as unknown as TimedCommitment[],historyReady:true,exceptionReady:true}
 // Only fall back for a missing schema feature, never for arbitrary network or authorization errors.
 if(!["42703","PGRST204","PGRST200"].includes(current.error.code))throw current.error
 const previous=await client.from("becoming_commitments").select(fields+","+exceptions).eq("user_id",owner).order("id")
 if(!previous.error)return {entries:(previous.data??[]) as unknown as TimedCommitment[],historyReady:false,exceptionReady:true}
 if(!["42703","PGRST204","PGRST200"].includes(previous.error.code))throw previous.error
 const original=await client.from("becoming_commitments").select(fields).eq("user_id",owner).order("id")
 if(original.error)throw original.error
 return {entries:(original.data??[]) as unknown as TimedCommitment[],historyReady:false,exceptionReady:false}
}
