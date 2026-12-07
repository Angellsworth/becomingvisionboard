"use client"
import { useState } from "react"
import { readLegacyBackup, stageLegacyEntries } from "@/lib/legacy-backup"

export function LegacyRestore() {
  const [entries,setEntries]=useState<Record<string,string>|null>(null)
  const [selected,setSelected]=useState<string[]>([])
  const [confirmed,setConfirmed]=useState(false)
  const [status,setStatus]=useState("")
  const [busy,setBusy]=useState(false)
  return <section className="text-sm text-center mb-4 space-y-3">
    <details>
      <summary className="cursor-pointer underline">Restore an older browser backup</summary>
      <p className="my-2">Select a private Becoming backup. Only missing browser entries will be restored. Visit each month to review and import into your account.</p>
      <input aria-label="Choose Becoming backup" type="file" accept=".json,application/json" disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0]
        setEntries(null);setSelected([]);setConfirmed(false);setStatus("")
        if(!file)return
        setBusy(true)
        try { const data=await readLegacyBackup(file);setEntries(data);setStatus(Object.keys(data).length+" entries found.") }
        catch {setStatus("Unable to read this backup. No data changed.")}
        finally {setBusy(false)}
      }}/>
      {entries && <div className="max-w-lg mx-auto text-left space-y-2">
        {Object.keys(entries).sort().map(key=><label key={key} className="flex gap-2 items-center"><input type="checkbox" checked={selected.includes(key)} onChange={e=>setSelected(prev=>e.target.checked?[...prev,key]:prev.filter(k=>k!==key))}/>{key}</label>)}
        <label className="flex gap-2 items-center"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>These selected entries belong to me.</label>
        <button type="button" disabled={!confirmed||!selected.length||busy} className="underline disabled:opacity-50" onClick={()=>{
          const result=stageLegacyEntries(entries,selected)
          setStatus(result.restored+" staged, "+result.skipped+" existing entries skipped, "+result.failed+" failed. Visit the relevant months to review imports.")
          setConfirmed(false)
        }}>Restore selected entries to this browser</button>
      </div>}
      <p role="status">{status}</p>
    </details>
  </section>
}
