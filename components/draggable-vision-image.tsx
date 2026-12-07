"use client"
import { useRef, useState } from "react"
import type { PointerEvent, KeyboardEvent } from "react"
import { RotateCw } from "lucide-react"
import { useVisionImage } from "@/lib/supabase/vision-images"

export interface VisionImage {
  id:string; url:string; storagePath?:string; x:number; y:number; width:number; height:number; rotation:number; zIndex:number; fit?:"contain"|"cover"; zoom?:number; focusX?:number; focusY?:number
}
export function clampPosition(image:VisionImage,x:number,y:number) {
  return {x:Math.max(0,Math.min(Math.max(0,100-image.width),x)),y:Math.max(0,Math.min(Math.max(0,100-image.height),y))}
}
export function DraggableVisionImage({image,editing,selected,onSelect,onChange}:{image:VisionImage;editing:boolean;selected:boolean;onSelect:()=>void;onChange:(patch:Partial<VisionImage>)=>void}) {
 const {src,failed}=useVisionImage(image.url,image.storagePath)
 const frameRef=useRef<HTMLDivElement>(null)
 const photoRef=useRef<HTMLImageElement>(null)
 function fitPhoto(){
   const parent=frameRef.current?.parentElement, photo=photoRef.current
   if(!parent||!photo?.naturalWidth||!photo.naturalHeight||!parent.clientWidth||!parent.clientHeight)return
   const ratio=photo.naturalWidth/photo.naturalHeight
   const w=image.width*parent.clientWidth/100,h=image.height*parent.clientHeight/100
   const fittedWidth=Math.min(w,h*ratio)*100/parent.clientWidth
   const fittedHeight=Math.min(h,w/ratio)*100/parent.clientHeight
   onChange({fit:"contain",zoom:1,focusX:50,focusY:50,width:fittedWidth,height:fittedHeight,...clampPosition({...image,width:fittedWidth,height:fittedHeight},image.x+(image.width-fittedWidth)/2,image.y+(image.height-fittedHeight)/2)})
 }
 const [crop,setCrop]=useState(false)
 const [preview,setPreview]=useState<Partial<VisionImage>|null>(null)
 const drag=useRef<{id:number;mode:string;px:number;py:number;cx:number;cy:number;w:number;h:number;initial:VisionImage}|null>(null)
 function start(e:PointerEvent<HTMLDivElement>) {
   if(!editing||!e.isPrimary||e.button!==0||(e.target as HTMLElement).closest("button,input,label,fieldset"))return
   const parent=e.currentTarget.parentElement
   if(!parent||!parent.clientWidth||!parent.clientHeight)return
   const rect=e.currentTarget.getBoundingClientRect()
   onSelect()
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={id:e.pointerId,mode:(e.target as HTMLElement).dataset.handle||(crop&&selected?"crop":"move"),px:e.clientX,py:e.clientY,cx:rect.left+rect.width/2,cy:rect.top+rect.height/2,w:parent.clientWidth,h:parent.clientHeight,initial:image}
 }
 function calculate(e:PointerEvent<HTMLDivElement>) {
   const d=drag.current
   if(!d||d.id!==e.pointerId)return null
   const i=d.initial,dx=e.clientX-d.px,dy=e.clientY-d.py
   if(d.mode==="crop"){
     const a=i.rotation*Math.PI/180
     return {focusX:Math.max(0,Math.min(100,(i.focusX??50)-(dx*Math.cos(a)+dy*Math.sin(a))*100/(i.width*d.w/100))),focusY:Math.max(0,Math.min(100,(i.focusY??50)-(-dx*Math.sin(a)+dy*Math.cos(a))*100/(i.height*d.h/100)))}
   }
   if(d.mode==="rotate"){
     const a=Math.atan2(e.clientY-d.cy,e.clientX-d.cx)-Math.atan2(d.py-d.cy,d.px-d.cx)
     return {rotation:((i.rotation+a*180/Math.PI+540)%360)-180}
   }
   if(d.mode==="resize"){
     const a=i.rotation*Math.PI/180
     const localX=dx*Math.cos(a)+dy*Math.sin(a),localY=-dx*Math.sin(a)+dy*Math.cos(a)
     const scale=Math.max(0.25,Math.min(100/i.width,100/i.height,1+(localX*i.width*d.w/100+localY*i.height*d.h/100)/((i.width*d.w/100)**2+(i.height*d.h/100)**2)))
     const width=i.width*scale,height=i.height*scale
     return {width,height,...clampPosition({...i,width,height},i.x+(i.width-width)/2,i.y+(i.height-height)/2)}
   }
   return clampPosition(i,i.x+dx*100/d.w,i.y+dy*100/d.h)
 }
 function finish(e:PointerEvent<HTMLDivElement>,commit:boolean){
   const d=drag.current
   if(!d||d.id!==e.pointerId)return
   const next=calculate(e)
   drag.current=null;setPreview(null)
   if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
   if(commit&&next&&(e.clientX!==d.px||e.clientY!==d.py))onChange(next)
 }
 function keyboard(e:KeyboardEvent<HTMLDivElement>){
   if(!editing||e.target!==e.currentTarget)return
   const offsets:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
   const o=offsets[e.key];if(!o)return
   e.preventDefault();onSelect();onChange(clampPosition(image,image.x+o[0],image.y+o[1]))
 }
 const p={...image,...preview}
 return <div ref={frameRef} tabIndex={editing?0:undefined} onFocus={editing?onSelect:undefined} aria-label={editing?"Photo. Arrow keys move it.":undefined} className={"absolute select-none "+(editing?"touch-none cursor-move":"")} style={{left:p.x+"%",top:p.y+"%",width:p.width+"%",height:p.height+"%",transform:"rotate("+p.rotation+"deg)",zIndex:editing&&selected?100000:p.zIndex}} onDoubleClick={()=>{if(editing&&selected)setCrop(true)}} onPointerDown={start} onPointerMove={e=>{const next=calculate(e);if(next)setPreview(next)}} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)} onKeyDown={keyboard}>
 <div className="w-full h-full overflow-hidden rounded-sm shadow-lg bg-white/80 pointer-events-none"><img ref={photoRef} src={src||"/placeholder.svg"} alt={failed?"Image unavailable":"Vision board photo"} draggable={false} className="w-full h-full" style={{objectFit:p.fit==="contain"?"contain":"cover",objectPosition:`${p.focusX??50}% ${p.focusY??50}%`,transform:`scale(${p.zoom??1})`,transformOrigin:`${p.focusX??50}% ${p.focusY??50}%`}}/></div>
 {editing&&selected&&<><div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 flex gap-1 rounded-lg bg-[#103B80] text-white p-1 shadow-lg whitespace-nowrap" style={{transform:`translateX(-50%) rotate(${-p.rotation}deg)`}} onDoubleClick={e=>e.stopPropagation()}>{[["Crop",()=>setCrop(v=>!v)],["Fit",fitPhoto],["Fill",()=>onChange({fit:"cover",zoom:1,focusX:50,focusY:50})],["−",()=>onChange({zoom:Math.max(1,(image.zoom??1)-.1)})],["+",()=>onChange({zoom:Math.min(3,(image.zoom??1)+.1)})],["Reset",()=>onChange({fit:"cover",zoom:1,focusX:50,focusY:50})]].map(([label,action])=><button key={String(label)} type="button" className="min-h-11 px-2 text-xs rounded hover:bg-white/20" onClick={action as ()=>void}>{label==="Crop"&&crop?"Done":String(label)}</button>)}</div><div className="absolute inset-0 border-2 border-dusk-blue pointer-events-none"/><div data-handle="rotate" title="Drag to rotate" className="absolute top-0 left-1/2 -translate-x-1/2 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-dusk-blue cursor-grab flex items-center justify-center"><RotateCw className="w-4 h-4 pointer-events-none"/></div><div data-handle="resize" title="Drag to resize" className="absolute bottom-0 right-0 w-11 h-11 sm:w-7 sm:h-7 bg-white border-2 border-dusk-blue cursor-nwse-resize"/></>}
 </div>
}

export function PhotoFraming({image,onChange}:{image:VisionImage;onChange:(patch:Partial<VisionImage>)=>void}) {
 return <fieldset className="my-4 rounded-xl border border-[#103B80]/20 bg-[#F7EBD8] p-4 text-[#15233C] space-y-3">
 <legend className="px-2 font-semibold">Frame your photo</legend>
 <div className="flex flex-wrap gap-2">
 {(["contain","cover"] as const).map(fit=><button key={fit} type="button" aria-pressed={(image.fit??"cover")===fit} className="min-h-11 rounded-full border border-[#103B80] px-4 aria-pressed:bg-[#103B80] aria-pressed:text-white" onClick={()=>onChange({fit,zoom:1,focusX:50,focusY:50})}>{fit==="contain"?"Fit entire photo":"Fill frame"}</button>)}
 <button type="button" className="min-h-11 underline px-3" onClick={()=>onChange({fit:"cover",zoom:1,focusX:50,focusY:50})}>Reset framing</button>
 </div>
 <div className="grid gap-3 sm:grid-cols-3">
 <label className="flex flex-col gap-1 text-sm">Zoom ({Math.round((image.zoom??1)*100)}%)<input className="w-full h-11 accent-[#103B80]" type="range" min="1" max="3" step=".05" value={image.zoom??1} onChange={e=>onChange({zoom:Number(e.target.value)})}/></label>
 <label className="flex flex-col gap-1 text-sm">Horizontal focus<input className="w-full h-11 accent-[#103B80]" type="range" min="0" max="100" value={image.focusX??50} onChange={e=>onChange({focusX:Number(e.target.value)})}/></label>
 <label className="flex flex-col gap-1 text-sm">Vertical focus<input className="w-full h-11 accent-[#103B80]" type="range" min="0" max="100" value={image.focusY??50} onChange={e=>onChange({focusY:Number(e.target.value)})}/></label>
 </div>
 <p className="text-xs">Adjust the image inside its frame. Your original photo stays unchanged.</p>
 </fieldset>
}
