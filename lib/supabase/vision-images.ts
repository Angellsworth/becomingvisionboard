"use client"
import { useEffect, useState } from "react"
import { createBrowserClient } from "./client"

const bucket = "vision-images"
export async function uploadVisionImage(file: File, expectedOwner: string) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type)) throw Error("Choose a JPEG, PNG or WebP image.")
  if (file.size > 25 * 1024 * 1024) throw Error("Choose an image smaller than 25 MB.")
  const bitmap = await createImageBitmap(file)
  let blob: Blob
  try {
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext("2d")
    if (!ctx) throw Error("Image processing unavailable.")
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Could not process image.")),"image/webp",0.88))
  } finally { bitmap.close() }
  const client = createBrowserClient()
  const {data:{user},error:authError} = await client.auth.getUser()
  if (authError || user?.id !== expectedOwner) throw Error("Account changed. Sign in again.")
  const path = expectedOwner + "/" + crypto.randomUUID() + (blob.type === "image/png" ? ".png" : ".webp")
  const {error} = await client.storage.from(bucket).upload(path,blob,{contentType:blob.type,upsert:false})
  if(error) throw Error("Could not upload image. Please retry.")
  return path
}

export function useVisionImage(url: string, storagePath?: string) {
  const [resolved,setResolved] = useState<{path:string;url:string}|null>(null)
  const [failed,setFailed] = useState<string|null>(null)
  useEffect(()=>{
    if(!storagePath) return
    let active=true
    let objectUrl: string | undefined
    async function load(){
      try {
        const {data,error}=await createBrowserClient().storage.from(bucket).download(storagePath!)
        if(error || !data) throw Error("Image unavailable")
        if(!active) return
        objectUrl=URL.createObjectURL(data)
        setResolved({path:storagePath!,url:objectUrl})
      } catch { if(active) setFailed(storagePath!) }
    }
    void load()
    return ()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}
  },[storagePath])
  return {src:storagePath ? (resolved?.path===storagePath?resolved.url:undefined) : url, failed:!!storagePath && failed===storagePath}
}

export function isLegacyImage(image: {url:string;storagePath?:string}) {
  return !image.storagePath && /^data:image\/(jpeg|png|webp);base64,/i.test(image.url)
}

// Keep the original board entry until the uploaded object can be retrieved.
export async function convertLegacyImage(url:string, owner:string) {
  if (!/^data:image\/(jpeg|png|webp);base64,/i.test(url)) throw Error("Unsupported legacy image")
  const response = await fetch(url)
  const blob = await response.blob()
  const path = await uploadVisionImage(new File([blob],"legacy-image",{type:blob.type}),owner)
  const {data,error} = await createBrowserClient().storage.from(bucket).download(path)
  if(error || !data || !data.size) throw Error("Could not verify uploaded image")
  return path
}
