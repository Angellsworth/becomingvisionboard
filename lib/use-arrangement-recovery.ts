"use client"
import {useEffect,useState} from "react"
type Recovery<T>={base:T[];draft:T[]}
export function useArrangementRecovery<T>(key:string|null,saved:T[]|null,draft:T[]|null) {
 const [recovery,setRecovery]=useState<Recovery<T>|null>(null)
 const [warning,setWarning]=useState("")
 useEffect(()=>{
   setRecovery(null)
   if(!key||!saved)return
   try {
     const raw=localStorage.getItem(key)
     if(!raw)return
     const data=JSON.parse(raw)
     if(Array.isArray(data.base)&&Array.isArray(data.draft)) {
       if(JSON.stringify(data.draft)===JSON.stringify(saved))localStorage.removeItem(key)
       else setRecovery(data)
     }
   } catch {setWarning("Draft recovery is unavailable on this browser.")}
 },[key,!!saved])
 useEffect(()=>{
   if(!key||!saved||draft===null)return
   try {
     const existing=localStorage.getItem(key)
     const base=existing?JSON.parse(existing).base:saved
     localStorage.setItem(key,JSON.stringify({base,draft}))
     setWarning("")
   } catch {setWarning("Draft could not be backed up on this device. Keep this page open.")}
 },[key,draft,saved])
 function clear(){
   if(key)try{localStorage.removeItem(key)}catch{setWarning("Could not clear local draft.")}
   setRecovery(null)
 }
 return {recovery,warning,clear,conflict:!!recovery&&JSON.stringify(recovery.base)!==JSON.stringify(saved)}
}
