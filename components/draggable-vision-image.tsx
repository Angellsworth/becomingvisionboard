"use client"
import { useRef, useState, useEffect } from "react"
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
 useEffect(()=>{if(!selected||!editing)setCrop(false)},[selected,editing])
 const [preview,setPreview]=useState<Partial<VisionImage>|null>(null)
 const drag=useRef<{id:number;mode:string;px:number;py:number;cx:number;cy:number;w:number;h:number;initial:VisionImage}|null>(null)
 const touches=useRef(new Map<number,{x:number;y:number}>())
 const pinch=useRef<{distance:number;zoom:number;next:number}|null>(null)
 const distance=()=>{const [a,b]=Array.from(touches.current.values());return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 function pointerStart(e:PointerEvent<HTMLDivElement>){
   if(editing&&e.pointerType==="touch"&&!(e.target as HTMLElement).closest("button,input,label,fieldset,[data-handle]")){
     if(touches.current.size>=2)return
     touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
     e.currentTarget.setPointerCapture(e.pointerId)
     if(touches.current.size===2){
       const gap=distance()
       if(gap>0){const zoom=image.zoom??1;pinch.current={distance:gap,zoom,next:zoom};drag.current=null;setPreview(null);onSelect();setCrop(true)}
       return
     }
   }
   if(!pinch.current)start(e)
 }
 function pointerMove(e:PointerEvent<HTMLDivElement>){
   if(touches.current.has(e.pointerId))touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const gesture=pinch.current
   if(gesture){
     if(touches.current.size===2){gesture.next=Math.max(1,Math.min(3,gesture.zoom*distance()/gesture.distance));setPreview({zoom:gesture.next})}
     return
   }
   const next=calculate(e);if(next)setPreview(next)
 }
 function pointerFinish(e:PointerEvent<HTMLDivElement>,commit:boolean){
   const tracked=touches.current.delete(e.pointerId)
   if(pinch.current){
     if(!tracked)return
     const gesture=pinch.current
     if(!commit||touches.current.size===0){
       pinch.current=null;touches.current.clear();drag.current=null;setPreview(null)
       if(commit&&gesture.next!==gesture.zoom)onChange({zoom:gesture.next})
     }
     return
   }
   finish(e,commit)
 }
 useEffect(()=>{
   if(!editing||!selected){touches.current.clear();pinch.current=null;drag.current=null;setPreview(null)}
 },[editing,selected])
 useEffect(()=>{
   const frame=frameRef.current
   if(!frame||!editing||!selected||!crop)return
   const wheel=(e:WheelEvent)=>{
     e.preventDefault()
     const next=Math.max(1,Math.min(3,(image.zoom??1)*Math.exp(-e.deltaY*(e.deltaMode===1?.025:.002))))
     if(next!==(image.zoom??1))onChange({zoom:next})
   }
   frame.addEventListener("wheel",wheel,{passive:false})
   return ()=>frame.removeEventListener("wheel",wheel)
 },[editing,selected,crop,image.zoom,onChange])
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
   if(d.mode.startsWith("resize")){
     const a=i.rotation*Math.PI/180
     const localX=dx*Math.cos(a)+dy*Math.sin(a),localY=-dx*Math.sin(a)+dy*Math.cos(a)
     const side=d.mode.split(":")[1]??"se"
     const sx=side.includes("w")?-1:1,sy=side.includes("n")?-1:1
     if(side.length===1){
       const horizontal=side==="e"||side==="w"
       const width=horizontal?Math.max(2,Math.min(100,i.width+sx*localX*200/d.w)):i.width
       const height=horizontal?i.height:Math.max(2,Math.min(100,i.height+sy*localY*200/d.h))
       return {width,height,fit:"cover" as const,...clampPosition({...i,width,height},i.x+(i.width-width)/2,i.y+(i.height-height)/2)}
     }
     const scale=Math.max(0.25,Math.min(100/i.width,100/i.height,1+2*(sx*localX*i.width*d.w/100+sy*localY*i.height*d.h/100)/((i.width*d.w/100)**2+(i.height*d.h/100)**2)))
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
 return <div ref={frameRef} tabIndex={editing?0:undefined} onFocus={editing?onSelect:undefined} aria-label={editing?"Photo. Arrow keys move it.":undefined} className={"absolute select-none "+(editing?(crop&&selected?"touch-none cursor-grab":"touch-none cursor-move"):"")} style={{left:p.x+"%",top:p.y+"%",width:p.width+"%",height:p.height+"%",transform:"rotate("+p.rotation+"deg)",zIndex:editing&&selected?100000:p.zIndex}} onDoubleClick={()=>{if(editing&&selected)setCrop(true)}} onPointerDown={pointerStart} onPointerMove={pointerMove} onPointerUp={e=>pointerFinish(e,true)} onPointerCancel={e=>pointerFinish(e,false)} onLostPointerCapture={e=>pointerFinish(e,false)} onKeyDown={e=>{if(e.key==="Escape"){setCrop(false);return}keyboard(e)}}>
 <div className="w-full h-full overflow-hidden rounded-sm shadow-lg bg-white/80 pointer-events-none"><img ref={photoRef} src={src||"/placeholder.svg"} alt={failed?"Image unavailable":"Vision board photo"} draggable={false} className="w-full h-full" style={{objectFit:p.fit==="contain"?"contain":"cover",objectPosition:`${p.focusX??50}% ${p.focusY??50}%`,transform:`scale(${p.zoom??1})`,transformOrigin:`${p.focusX??50}% ${p.focusY??50}%`}}/></div>
 {editing&&selected&&<><div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 flex gap-1 rounded-lg bg-[#103B80] text-white p-1 shadow-lg whitespace-nowrap" style={{transform:`translateX(-50%) rotate(${-p.rotation}deg)`}} onDoubleClick={e=>e.stopPropagation()}>{[["Crop",()=>setCrop(v=>!v)],["Fit",fitPhoto],["Fill",()=>onChange({fit:"cover",zoom:1,focusX:50,focusY:50})],["−",()=>onChange({zoom:Math.max(1,(image.zoom??1)-.1)})],["+",()=>onChange({zoom:Math.min(3,(image.zoom??1)+.1)})],["Reset",()=>onChange({fit:"cover",zoom:1,focusX:50,focusY:50})]].map(([label,action])=><button key={String(label)} type="button" className="min-h-11 px-2 text-xs rounded hover:bg-white/20" onClick={action as ()=>void}>{label==="Crop"&&crop?"Done":String(label)}</button>)}</div><div className={"absolute inset-0 border-2 pointer-events-none "+(crop?"border-[#FFBF00]":"border-dusk-blue")}>{crop&&<><div className="absolute inset-x-0 top-1/3 border-t border-white/70"/><div className="absolute inset-x-0 top-2/3 border-t border-white/70"/><div className="absolute inset-y-0 left-1/3 border-l border-white/70"/><div className="absolute inset-y-0 left-2/3 border-l border-white/70"/></>}</div><div data-handle="rotate" title="Drag to rotate" className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-dusk-blue cursor-grab flex items-center justify-center"><RotateCw className="w-4 h-4 pointer-events-none"/></div>{!crop&&(["nw","n","ne","w","e","sw","s","se"] as const).map(side=><div key={side} data-handle={"resize:"+side} title="Drag to resize" className="absolute w-7 h-7 sm:w-5 sm:h-5 flex items-center justify-center" style={{left:side.includes("w")?"0%":side.includes("e")?"100%":"50%",top:side.includes("n")?"0%":side.includes("s")?"100%":"50%",transform:"translate(-50%,-50%)",cursor:side==="n"||side==="s"?"ns-resize":side==="w"||side==="e"?"ew-resize":side==="nw"||side==="se"?"nwse-resize":"nesw-resize"}}><span className="pointer-events-none w-3 h-3 bg-white border-2 border-dusk-blue rounded-sm"/></div>)}</>}
 </div>
}

