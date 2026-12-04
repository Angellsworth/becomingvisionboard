"use client"

import type React from "react"
import { useMonthlyImages } from "@/lib/supabase/use-monthly-images"
import { useState, useRef, useCallback } from "react"
import { Upload } from "lucide-react"
import { uploadVisionImage, isLegacyImage, convertLegacyImage } from "@/lib/supabase/vision-images"
import { DraggableVisionImage, clampPosition } from "./draggable-vision-image"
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
}

interface MonthlyCollageProps {
  month: string
  year: number
}

export function MonthlyCollage({ month, year }: MonthlyCollageProps) {
  const { ownerId, images: loadedImages, status, dirty, change: setImages, legacy, importLegacy, dismissLegacy, retry } = useMonthlyImages<CollageImage>(year, month)
  const images = loadedImages ?? []
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState("")
  const uploading = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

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
    if (!ownerId || uploading.current) return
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
    if (!ownerId || uploading.current || dirty) return
    uploading.current = true
    setUploadStatus("Converting older images…")
    let failures = 0
    try {
      for (const image of images.filter(isLegacyImage)) {
        try {
          const storagePath = await convertLegacyImage(image.url, ownerId)
          setImages(prev => prev.map(item => item.id === image.id && item.url === image.url && !item.storagePath ? {...item, url: "", storagePath} : item))
        } catch { failures++ }
      }
    } finally {
      uploading.current = false
      setUploadStatus(failures ? `${failures} image(s) could not convert; originals retained.` : "")
    }
  }

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id))
  }

  const updateImagePosition = (id: string, x: number, y: number) => {
    setImages((prev) =>
      prev.map((img) =>
        img.id === id ? { ...img, ...clampPosition(img, x, y) } : img,
      ),
    )
  }

  if (!loadedImages) return <p role="status" className="text-center">{status}</p>

  return (
    <div>
      <h2 className="font-serif text-3xl font-light text-ink mb-6 text-center">Monthly Vision</h2>
      <p role="status" className="text-center text-sm mb-4">{uploadStatus || status} {dirty && <button onClick={retry} className="underline">Retry save</button>}</p>
      {images.some(isLegacyImage) && <div className="text-center mb-4"><button disabled={dirty || uploading.current} className="underline text-sm" onClick={convertOlderImages}>Move older images to private storage</button></div>}
      {legacy && <div className="mb-4 text-sm text-center"><p>Older images were found on this browser. Import only if they belong to you.</p><button className="underline mr-4" onClick={importLegacy}>Import my images</button><button className="underline" onClick={dismissLegacy}>Not now</button></div>}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative w-full aspect-[16/9] rounded-lg overflow-hidden transition-all",
          isDragging
            ? "bg-pacific-blue/20 border-2 border-dashed border-dusk-blue"
            : "bg-gradient-to-br from-grape-soda/15 via-paper to-pacific-blue/15 border border-silver/30",
        )}
      >
        {images.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-dusk-blue/70">
            <Upload className="w-12 h-12" />
            <div className="text-center space-y-2">
              <p className="font-serif text-xl">Create your monthly vision</p>
              <p className="text-sm">Drag images or click to upload</p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-dusk-blue text-white rounded-md hover:bg-pacific-blue transition-colors font-medium"
            >
              Add Images
            </button>
          </div>
        )}

        {images.map((image) => (
          <DraggableVisionImage
            key={image.id}
            image={image}
            onRemove={removeImage}
            onUpdatePosition={updateImagePosition}
              onRotate={(id,angle)=>setImages(prev=>prev.map(img=>img.id===id?{...img,rotation:Math.max(-45,Math.min(45,angle))}:img))}
          />
        ))}

        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFileInput} className="hidden" />
      </div>

      {images.length > 0 && (
        <div className="mt-4 flex justify-center">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-transparent border border-grape-soda/40 text-dusk-blue rounded-md hover:bg-grape-soda/20 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Add More Images
          </button>
        </div>
      )}
    </div>
  )
}

