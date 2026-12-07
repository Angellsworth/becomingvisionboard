"use client"

import type React from "react"
import { useMonthlyImages } from "@/lib/supabase/use-monthly-images"
import { useState, useRef, useEffect } from "react"
import { Upload } from "lucide-react"
import { uploadVisionImage, isLegacyImage, convertLegacyImage } from "@/lib/supabase/vision-images"
import { useArrangementRecovery } from "@/lib/use-arrangement-recovery"
import { DraggableVisionImage } from "./draggable-vision-image"
import { cn } from "@/lib/utils"

interface CollageImage {
  id: string
  url: string
  storagePath?: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  zIndex: number
  fit?: "contain" | "cover"
  zoom?: number
  focusX?: number
  focusY?: number
}

interface MonthlyCollageProps {
  month: string
  year: number
}

export function MonthlyCollage({ month, year }: MonthlyCollageProps) {
  const { ownerId, images: loadedImages, status, dirty, change: persistImages, legacy, importLegacy, dismissLegacy, retry } = useMonthlyImages<CollageImage>(year, month)
  const savedImages = loadedImages ?? []
  const [draft,setDraft]=useState<CollageImage[]|null>(null)
  const [selected,setSelected]=useState<string|null>(null)
  const images=draft??savedImages
  const editing=draft!==null
  const recovery=useArrangementRecovery(ownerId? `becoming-draft:${ownerId}:${year}:${month}`:null,loadedImages,draft)
  useEffect(()=>{
    if(status==="Saved"&&!dirty&&!editing)recovery.clear()
  },[status,dirty,editing])
  const history=useRef<CollageImage[][]>([])
  const future=useRef<CollageImage[][]>([])
  const draftRef=useRef(draft)
  draftRef.current=draft
  useEffect(()=>{if(!editing){history.current=[];future.current=[]}},[editing])
  const setImages=(update:(prev:CollageImage[])=>CollageImage[])=>{
    const prev=draftRef.current
    if(prev===null)return
    const next=update(prev)
    history.current=[...history.current.slice(-49),prev]
    future.current=[]
    draftRef.current=next
    setDraft(next)
  }
  const undo=()=>{
    const prev=history.current.pop(),now=draftRef.current
    if(!prev||!now)return
    future.current.push(now);draftRef.current=prev;setDraft(prev);setSelected(null)
  }
  const redo=()=>{
    const next=future.current.pop(),now=draftRef.current
    if(!next||!now)return
    history.current.push(now);draftRef.current=next;setDraft(next);setSelected(null)
  }
  useEffect(()=>{
    if(!editing)return
    const key=(e:KeyboardEvent)=>{
      if((e.target as HTMLElement)?.closest("input,textarea,[contenteditable=true]"))return
      if(!(e.metaKey||e.ctrlKey))return
      if(e.key.toLowerCase()==="z"){e.preventDefault();if(e.shiftKey)redo();else undo()}
      else if(e.key.toLowerCase()==="y"){e.preventDefault();redo()}
    }
    window.addEventListener("keydown",key)
    return ()=>window.removeEventListener("keydown",key)
  },[editing])
  useEffect(()=>{
    if(!editing)return
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""}
    window.addEventListener("beforeunload",warn)
    return ()=>window.removeEventListener("beforeunload",warn)
  },[editing])
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState("")
  const uploading = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if(editing)setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if(!editing)return
    const files = Array.from(e.dataTransfer.files).filter((file) => file.type.startsWith("image/"))
    if (files.length > 0) {
      addImages(files)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((file) => file.type.startsWith("image/"))
    if (files.length > 0) {
      addImages(files)
    }
  }

  const addImages = async (files: File[]) => {
    if (!editing || !ownerId || uploading.current) return
    uploading.current = true
    setUploadStatus("Uploading images…")
    let failures = 0
    try {
      for (const file of files) {
        try {
          const storagePath = await uploadVisionImage(file, ownerId)
        const newImage: CollageImage = {
          id: crypto.randomUUID(),
          url: "",
          storagePath,
          x: Math.random() * 60 + 10,
          y: Math.random() * 60 + 10,
          width: Math.random() * 12 + 18,
          height: Math.random() * 12 + 18,
          rotation: Math.random() * 8 - 4,
          zIndex: 0,
        }
        setImages((prev) => [...prev, { ...newImage, zIndex: prev.length }])
        } catch { failures++ }
      }
    } finally {
      uploading.current = false
      setUploadStatus(failures ? `${failures} image(s) could not upload. Choose JPEG, PNG or WebP and retry.` : "")
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const convertOlderImages = async () => {
    if (editing || !ownerId || uploading.current || dirty) return
    uploading.current = true
    setUploadStatus("Converting older images…")
    let failures = 0
    try {
      for (const image of images.filter(isLegacyImage)) {
        try {
          const storagePath = await convertLegacyImage(image.url, ownerId)
          persistImages(prev => prev.map(item => item.id === image.id && item.url === image.url && !item.storagePath ? {...item, url: "", storagePath} : item))
        } catch { failures++ }
      }
    } finally {
      uploading.current = false
      setUploadStatus(failures ? `${failures} image(s) could not convert; originals retained.` : "")
    }
  }

  if (!loadedImages) return <p role="status" className="text-center">{status}</p>

  return (
    <div className="rounded-2xl bg-[#FFFCF5] border border-[#D6C9B4] p-3 sm:p-6 shadow-sm text-[#15233C]">
      <h2 className="becoming-display text-3xl sm:text-4xl text-[#103B80] mb-3 text-center">This month’s vision</h2>
      <p role="status" className="text-center text-sm mb-4 text-[#006D73]">{uploadStatus || status} {dirty && <button onClick={retry} className="underline">Retry save</button>}</p>
      {!editing && images.some(isLegacyImage) && <div className="text-center mb-4"><button disabled={dirty || uploading.current} className="underline text-sm" onClick={convertOlderImages}>Move older images to private storage</button></div>}
      {!editing && legacy && <div className="mb-4 text-sm text-center"><p>Older images were found on this browser. Import only if they belong to you.</p><button className="underline mr-4" onClick={importLegacy}>Import my images</button><button className="underline" onClick={dismissLegacy}>Not now</button></div>}

      {recovery.warning && <p role="alert" className="text-center text-sm">{recovery.warning}</p>}
      {!editing && !dirty && recovery.recovery && <div className="text-center text-sm my-4 space-y-2">
        <p>{recovery.conflict?"Your saved board differs from this draft. Review carefully before saving.":"An unfinished arrangement was recovered from this device."}</p>
        <button className="underline mr-4" onClick={()=>{setDraft(recovery.recovery!.draft);setSelected(null)}}>Review recovered draft</button>
        <button className="underline" onClick={()=>{if(window.confirm("Discard the recovered draft?"))recovery.clear()}}>Discard draft</button>
      </div>}
      <div className="flex flex-wrap justify-center gap-3 my-4 text-sm">
        {!editing ? <button disabled={dirty||!!recovery.recovery||uploading.current} className="becoming-button min-h-11 disabled:opacity-50" onClick={()=>{if(!uploading.current){setDraft(savedImages.map(i=>({...i})));setSelected(null)}}}>Edit board</button> : <>
          <button disabled={uploading.current} className="rounded-full border border-[#103B80]/30 text-[#103B80] min-h-11 px-4 py-2 disabled:opacity-50" onClick={()=>{if(!uploading.current){recovery.clear();setDraft(null);setSelected(null)}}}>Cancel</button>
          <button disabled={uploading.current} className="becoming-button min-h-11 disabled:opacity-50" onClick={()=>{if(draft&&!uploading.current){persistImages(()=>draft);setDraft(null);setSelected(null)}}}>Save &amp; done</button>
          <button type="button" disabled={!history.current.length||uploading.current} className="min-h-11 px-3 rounded-full border border-[#103B80]/25 text-[#103B80] disabled:opacity-40" onClick={undo}>Undo</button>
          <button type="button" disabled={!future.current.length||uploading.current} className="min-h-11 px-3 rounded-full border border-[#103B80]/25 text-[#103B80] disabled:opacity-40" onClick={redo}>Redo</button>
          {selected&&<>
            <button className="min-h-11 px-2" onClick={()=>setImages(prev=>prev.map(i=>i.id===selected?{...i,zIndex:Math.max(0,...prev.map(p=>p.zIndex))+1}:i))}>Bring forward</button>
            <button className="min-h-11 px-2" onClick={()=>setImages(prev=>prev.map(i=>i.id===selected?{...i,zIndex:Math.min(0,...prev.map(p=>p.zIndex))-1}:i))}>Send backward</button>
            <button className="min-h-11 px-2" onClick={()=>{setImages(prev=>prev.filter(i=>i.id!==selected));setSelected(null)}}>Remove photo</button>
          </>}
        </>}
      </div>
      <div
        onPointerDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}
          onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative w-full aspect-[16/9] rounded-lg overflow-hidden transition-all",
          isDragging
            ? "bg-pacific-blue/20 border-2 border-dashed border-dusk-blue"
            : "bg-[#F7EBD8] border border-[#D6C9B4] shadow-inner",
        )}
      >
        {images.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 sm:gap-4 text-[#103B80] px-3">
            <img src="/becoming-mobile.webp" alt="" className="hidden sm:block w-24 h-20 rounded-t-full object-cover"/>
            <div className="text-center space-y-2">
              <p className="font-serif text-xl">Well, hello, possibility.</p>
              <p className="text-sm">Gather a little inspiration for this chapter.</p>
            </div>
            <button
              onClick={() => {if(!editing){if(!recovery.recovery&&!dirty){setDraft(savedImages.map(i=>({...i})));setSelected(null)}} else fileInputRef.current?.click()}}
              className="becoming-button text-sm min-h-11"
            >
              Add a little inspiration
            </button>
          </div>
        )}

        {images.map((image) => (
          <DraggableVisionImage
            key={image.id}
            image={image}
            editing={editing}
              selected={selected===image.id}
              onSelect={()=>setSelected(image.id)}
              onChange={patch=>setImages(prev=>prev.map(img=>img.id===image.id?{...img,...patch}:img))}
          />
        ))}

        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFileInput} className="hidden" />
      </div>

      {editing && images.length > 0 && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="becoming-button flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Add photos
          </button>
        </div>
      )}
    </div>
  )
}

