"use client"

const legacyKey = /^(collage|direction|practices|reflection)-(?:\d{4}-)?(?:january|february|march|april|may|june|july|august|september|october|november|december)$/i

export function collectLegacyBackup() {
  const entries: Record<string,string> = {}
  for (let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i)
    if(key && legacyKey.test(key)) {
      const value=localStorage.getItem(key)
      if(value!==null) entries[key]=value
    }
  }
  return { format:"becoming-browser-backup-v1", exportedAt:new Date().toISOString(), entries }
}

export function downloadLegacyBackup() {
  const backup=collectLegacyBackup()
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"})
  const url=URL.createObjectURL(blob)
  const link=document.createElement("a")
  link.href=url
  link.download="becoming-browser-backup-"+new Date().toISOString().slice(0,10)+".json"
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  return Object.keys(backup.entries).length
}

export async function readLegacyBackup(file: File): Promise<Record<string,string>> {
  if(file.size>20*1024*1024) throw Error("Backup exceeds 20 MB.")
  const parsed=JSON.parse(await file.text())
  if(parsed?.format!=="becoming-browser-backup-v1" || !parsed.entries || typeof parsed.entries!=="object" || Array.isArray(parsed.entries)) throw Error("Not a supported Becoming backup.")
  const entries:Record<string,string>={}
  for(const [key,value] of Object.entries(parsed.entries)) {
    if(!legacyKey.test(key) || key!==key.toLowerCase() || typeof value!=="string") throw Error("Invalid backup entry.")
    if(key.startsWith("collage-") || key.startsWith("practices-")) {
      const items=JSON.parse(value)
      if(!Array.isArray(items)) throw Error("Invalid backup list.")
      if(key.startsWith("collage-") && !items.every(i=>i && typeof i.id==="string" && typeof i.url==="string" && /^data:image\/(jpeg|png|webp|gif);base64,/i.test(i.url) && !i.storagePath && ["x","y","width","height","rotation","zIndex"].every(k=>typeof i[k]==="number" && Number.isFinite(i[k])))) throw Error("Unsupported image entry.")
      if(key.startsWith("practices-") && !items.every(i=>i && typeof i.id==="string" && typeof i.text==="string" && typeof i.isPaused==="boolean" && Array.isArray(i.completedDays) && i.completedDays.every((d:unknown)=>typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))) throw Error("Invalid practice entry.")
    }
    entries[key]=value
  }
  return entries
}

export function stageLegacyEntries(entries:Record<string,string>, selected:string[]) {
  let restored=0, skipped=0, failed=0
  for(const key of selected) {
    if(!legacyKey.test(key) || !Object.prototype.hasOwnProperty.call(entries,key)) continue
    const match=key.match(/^(collage|direction|practices|reflection)-(?:(\d{4})-)?([a-z]+)$/)
    if(!match) continue
    const canonical=match[1]+"-"+(match[2]??"2026")+"-"+match[3]
    const older=match[1]+"-"+match[3]
    try {
      if(localStorage.getItem(canonical)!==null || ((match[2]??"2026")==="2026" && localStorage.getItem(older)!==null)) {skipped++;continue}
      localStorage.setItem(canonical,entries[key])
      restored++
    } catch {failed++}
  }
  return {restored,skipped,failed}
}
