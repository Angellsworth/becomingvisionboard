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
