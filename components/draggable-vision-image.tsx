"use client"
import { useRef, useState } from "react"
import type { PointerEvent, KeyboardEvent } from "react"
import { X, RotateCcw, RotateCw } from "lucide-react"
import { useVisionImage } from "@/lib/supabase/vision-images"

export interface VisionImage {
  id:string; url:string; storagePath?:string; x:number; y:number; width:number; height:number; rotation:number; zIndex:number
}
export function clampPosition(image:VisionImage,x:number,y:number) {
  return {x:Math.max(0,Math.min(Math.max(0,100-image.width),x)),y:Math.max(0,Math.min(Math.max(0,100-image.height),y))}
}
export function DraggableVisionImage({image,onRemove,onUpdatePosition,onRotate}:{image:VisionImage;onRemove:(id:string)=>void;onUpdatePosition:(id:string,x:number,y:number)=>void;onRotate:(id:string,angle:number)=>void}) {
  const {src,failed}=useVisionImage(image.url,image.storagePath)
  const [preview,setPreview]=useState<{x:number;y:number}|null>(null)
  const drag=useRef<{id:number;clientX:number;clientY:number;x:number;y:number;width:number;height:number}|null>(null)
  function start(e:PointerEvent<HTMLDivElement>) {
    if(!e.isPrimary || e.button!==0 || (e.target as Element).closest("button")) return
    const parent=e.currentTarget.parentElement
    if(!parent || !parent.clientWidth || !parent.clientHeight) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,clientX:e.clientX,clientY:e.clientY,x:image.x,y:image.y,width:parent.clientWidth,height:parent.clientHeight}
    setPreview({x:image.x,y:image.y})
  }
  function position(e:PointerEvent<HTMLDivElement>) {
    const d=drag.current
    if(!d || d.id!==e.pointerId) return null
    return clampPosition(image,d.x+(e.clientX-d.clientX)*100/d.width,d.y+(e.clientY-d.clientY)*100/d.height)
  }
  function finish(e:PointerEvent<HTMLDivElement>,commit:boolean) {
    const d=drag.current
    if(!d || d.id!==e.pointerId)return
    const next=position(e)
    drag.current=null
    setPreview(null)
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
    if(commit && next && (e.clientX!==d.clientX || e.clientY!==d.clientY))onUpdatePosition(image.id,next.x,next.y)
  }
  function keyboard(e:KeyboardEvent<HTMLDivElement>) {
    if(e.target!==e.currentTarget || drag.current)return
    const offsets:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
    const offset=offsets[e.key]
    if(!offset)return
    e.preventDefault()
    const step=e.shiftKey?5:1
    const next=clampPosition(image,image.x+offset[0]*step,image.y+offset[1]*step)
    onUpdatePosition(image.id,next.x,next.y)
  }
  const p=preview??image
  return <div tabIndex={0} role="group" aria-label="Vision board image. Use arrow keys to move." className="absolute group cursor-move touch-none select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-dusk-blue" style={{left:p.x+"%",top:p.y+"%",width:image.width+"%",height:image.height+"%",transform:"rotate("+image.rotation+"deg)",zIndex:preview?1000:image.zIndex}} onPointerDown={start} onPointerMove={e=>{const next=position(e);if(next)setPreview(next)}} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)} onKeyDown={keyboard}>
    <img src={src||"/placeholder.svg"} alt={failed?"Image unavailable — refresh to retry":"Vision board image"} draggable={false} className="w-full h-full object-cover rounded-sm shadow-lg pointer-events-none"/>
    <div className="absolute bottom-0 left-0 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
      <button type="button" aria-label="Rotate counterclockwise" title="Rotate left" onClick={()=>onRotate(image.id,image.rotation-5)} className="w-8 h-8 rounded-full bg-paper text-ink shadow flex items-center justify-center"><RotateCcw className="w-4 h-4"/></button>
      <button type="button" aria-label="Straighten image" title="Straighten" onClick={()=>onRotate(image.id,0)} className="w-8 h-8 rounded-full bg-paper text-ink shadow text-xs">0°</button>
      <button type="button" aria-label="Rotate clockwise" title="Rotate right" onClick={()=>onRotate(image.id,image.rotation+5)} className="w-8 h-8 rounded-full bg-paper text-ink shadow flex items-center justify-center"><RotateCw className="w-4 h-4"/></button>
    </div>
    <button type="button" aria-label="Remove image from vision board" onClick={()=>{if(window.confirm("Remove this image from your vision board?"))onRemove(image.id)}} className="absolute top-0 right-0 w-8 h-8 bg-vintage-berry text-white rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 flex items-center justify-center"><X className="w-4 h-4"/></button>
  </div>
}
