"use client"

import { useAnnualBoard } from "@/lib/supabase/use-annual-board"
import { useCalendar } from "./calendar-provider"
import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Upload } from "lucide-react"
import { uploadVisionImage, isLegacyImage, convertLegacyImage } from "@/lib/supabase/vision-images"
import { LegacyRestore } from "./legacy-restore"
import { downloadLegacyBackup } from "@/lib/legacy-backup"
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

export function AnnualCollage() {
  const { year } = useCalendar()
  return <AnnualBoard key={year} year={year} />
}

function AnnualBoard({ year }: { year: number }) {
  const { ownerId, board, status, dirty, change, retry } = useAnnualBoard<CollageImage>(year)
  const savedImages = board?.images ?? []
  const annualTheme = board?.theme ?? ""
  const persistImages = (update: (previous: CollageImage[]) => CollageImage[]) => change(previous => ({ ...previous, images: update(previous.images) }))
  const setAnnualTheme = (theme: string) => change(previous => ({ ...previous, theme }))
  const [draft,setDraft]=useState<CollageImage[]|null>(null)
  const [selected,setSelected]=useState<string|null>(null)
  const images=draft??savedImages
  const editing=draft!==null
  const recovery=useArrangementRecovery(ownerId? `becoming-draft:${ownerId}:${year}:annual`:null,board?.images??null,draft)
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
  const [editingTheme, setEditingTheme] = useState(false)
  const [uploadStatus, setUploadStatus] = useState("")
  const uploading = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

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
          width: Math.random() * 15 + 15,
          height: Math.random() * 15 + 15,
          rotation: Math.random() * 10 - 5,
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

  if (!board) return <p role="status" className="p-12 text-center">{status}</p>

  return (
    <div className="min-h-screen bg-gradient-to-b from-paper via-grape-soda/10 to-pacific-blue/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-12 space-y-4">
          <h1 className="font-serif text-4xl sm:text-7xl md:text-8xl font-light tracking-wide text-ink">
            BECOMING {year}
          </h1>
          {editingTheme ? (
            <input
              type="text"
              value={annualTheme}
              onChange={(e) => setAnnualTheme(e.target.value)}
              onBlur={() => setEditingTheme(false)}
              onKeyDown={(e) => e.key === "Enter" && setEditingTheme(false)}
              className="w-full text-center font-serif text-2xl sm:text-3xl font-light text-dusk-blue bg-transparent border-b-2 border-silver focus:border-pacific-blue outline-none px-4 py-3 min-h-11 max-w-md mx-auto"
              autoFocus
            />
          ) : (
            <p
              onClick={() => setEditingTheme(true)}
              className="font-serif text-2xl sm:text-3xl font-light text-grape-soda cursor-pointer hover:text-dusk-blue transition-colors"
            >
              {annualTheme}
            </p>
          )}
        </div>

        <div className="mb-4 text-center text-sm" role="status">{uploadStatus || status} {dirty && <button onClick={retry} className="underline">Retry save</button>}</div>
        <div className="text-center mb-4"><button className="text-sm underline" onClick={() => { try { const count = downloadLegacyBackup(); setUploadStatus(count ? "Backup downloaded. Keep it private." : "No older browser entries found.") } catch { setUploadStatus("Could not export browser backup.") } }}>Download older browser data backup</button></div>
        {!editing && images.some(isLegacyImage) && <div className="text-center mb-4"><button disabled={dirty || uploading.current} className="underline text-sm" onClick={convertOlderImages}>Move older images to private storage</button></div>}
        <LegacyRestore />
      {recovery.warning && <p role="alert" className="text-center text-sm">{recovery.warning}</p>}
      {!editing && !dirty && recovery.recovery && <div className="text-center text-sm my-4 space-y-2">
        <p>{recovery.conflict?"Your saved board differs from this draft. Review carefully before saving.":"An unfinished arrangement was recovered from this device."}</p>
        <button className="underline mr-4" onClick={()=>{setDraft(recovery.recovery!.draft);setSelected(null)}}>Review recovered draft</button>
        <button className="underline" onClick={()=>{if(window.confirm("Discard the recovered draft?"))recovery.clear()}}>Discard draft</button>
      </div>}
      <div className="flex flex-wrap justify-center gap-3 my-4 text-sm">
        {!editing ? <button disabled={dirty||!!recovery.recovery||uploading.current} className="rounded-md bg-dusk-blue text-white px-4 py-2" onClick={()=>{if(!uploading.current){setDraft(savedImages.map(i=>({...i})));setSelected(null)}}}>Edit Vision Board</button> : <>
          <button disabled={uploading.current} className="rounded-md border px-4 py-2" onClick={()=>{if(!uploading.current){recovery.clear();setDraft(null);setSelected(null)}}}>Cancel</button>
          <button disabled={uploading.current} className="rounded-md bg-dusk-blue text-white px-4 py-2" onClick={()=>{if(draft&&!uploading.current){persistImages(()=>draft);setDraft(null);setSelected(null)}}}>Save arrangement</button>
          <button type="button" disabled={!history.current.length||uploading.current} className="min-h-11 px-3 disabled:opacity-40" onClick={undo}>Undo</button>
          <button type="button" disabled={!future.current.length||uploading.current} className="min-h-11 px-3 disabled:opacity-40" onClick={redo}>Redo</button>
          {selected&&<>
            <button className="min-h-11 px-2" onClick={()=>setImages(prev=>prev.map(i=>i.id===selected?{...i,zIndex:Math.max(0,...prev.map(p=>p.zIndex))+1}:i))}>Bring forward</button>
            <button className="min-h-11 px-2" onClick={()=>setImages(prev=>prev.map(i=>i.id===selected?{...i,zIndex:Math.min(0,...prev.map(p=>p.zIndex))-1}:i))}>Send backward</button>
            <button className="min-h-11 px-2" onClick={()=>{setImages(prev=>prev.filter(i=>i.id!==selected));setSelected(null)}}>Remove photo</button>
          </>}
        </>}
      </div>
        {/* Collage Canvas */}
        <div
          ref={canvasRef}
          onPointerDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative w-full aspect-[16/10] rounded-lg overflow-hidden transition-all",
            isDragging
              ? "bg-pacific-blue/20 border-2 border-dashed border-dusk-blue"
              : "bg-gradient-to-br from-grape-soda/10 via-paper to-pacific-blue/10 border border-silver/30",
          )}
        >
          {images.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-6 text-dusk-blue/70">
              <Upload className="w-8 h-8 sm:w-12 sm:h-12" />
              <div className="text-center space-y-2">
                <p className="font-serif text-2xl">Add your inspiration</p>
                <p className="text-sm">Choose photos from your device</p>
              </div>
              <button
                onClick={() => {if(!editing){if(!recovery.recovery&&!dirty){setDraft(savedImages.map(i=>({...i})));setSelected(null)}} else fileInputRef.current?.click()}}
                className="px-6 py-3 bg-dusk-blue text-white rounded-md hover:bg-pacific-blue transition-colors font-medium"
              >
                Choose Images
              </button>
            </div>
          )}

          {/* Collage Images */}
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

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileInput}
            className="hidden"
          />
        </div>

        {/* Add More Images Button */}
        {editing && images.length > 0 && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-6 py-3 bg-dusk-blue text-white rounded-md hover:bg-pacific-blue transition-colors font-medium"
            >
              <Upload className="w-4 h-4" />
              Add More Images
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-12 text-center text-grape-soda text-sm space-y-2">
          <p>Create your visual vision for the year ahead</p>
          <p className="text-xs">Edit your board to move, rotate or resize photos.</p>
        </div>
      </div>
    </div>
  )
}

