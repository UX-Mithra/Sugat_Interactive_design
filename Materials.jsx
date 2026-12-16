import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import './materials.css'

// These collection names come from Sugat's supplied navigation. Detail crops
// are illustrative, not photographs of the raw materials or verified SKUs.
const materials=[
 {name:'Sal Leaf',line:'Sal leaf tableware',hint:'Browse shapes and sizes',note:'Explore the Sal Leaf range and request a list of available shapes and sizes.',detail:'leafDetail'},
 {name:'Bagasse',line:'Bagasse tableware',hint:'Explore product options',note:'Explore the Bagasse range and request product specifications for your order.',detail:'bowlDetail'}
]
export default function Materials({controller,scene}){
 const [index,setIndex]=useState(0)
 const [copied,setCopied]=useState(false)
 const dialog=useRef(),draft=useRef(),selected=useRef(0),anim=useRef()
 const current=materials[index]
 function choose(i){
  if(selected.current===i)return
  selected.current=i
  setIndex(i);setCopied(false)
  const root=scene.current
  if(root.dataset.stage!=='materials'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  anim.current?.cancel()
  const layer=root.querySelector('#tableware .hover')
  const motion=layer.animate([
   {clipPath:'inset(0 0 0 0)',transform:'translateY(0)'},
   {clipPath:'inset(0 0 100% 0)',transform:'translateY(7px)',offset:.42},
   {clipPath:'inset(100% 0 0 0)',transform:'translateY(7px)',offset:.43},
   {clipPath:'inset(0 0 0 0)',transform:'translateY(0)'}
  ],{duration:670,easing:'cubic-bezier(.45,0,.25,1)'})
  anim.current=motion
  root.dataset.switching='true'
  motion.onfinish=motion.oncancel=()=>{if(anim.current===motion)delete root.dataset.switching}
 }
 useEffect(()=>{
  const open=e=>{choose(e.detail);controller.current?.materials(true)}
  window.addEventListener('open-material',open)
  return ()=>{window.removeEventListener('open-material',open);anim.current?.cancel()}
 },[])
 const message='Hello Sugat Traders,\n\nI am interested in your '+current.line+' collection. Could you share the available product types, dimensions, material composition, recommended uses and disposal guidance? Please include order quantities and export pricing.\n\nThank you.'
 async function copy(){
  try{await navigator.clipboard.writeText(draft.current.value);setCopied(true)}
  catch{draft.current.select()}
 }
 return <>
 <section className="materials" id="materials" aria-labelledby="material-heading">
  <div className="materialStory">
   <div className="craftKicker">Nature-inspired materials</div>
   <h2 id="material-heading"><span><b>Inspired</b></span> <span><b>by nature.</b></span> <span><em>Designed</em></span> <span><em>with purpose.</em></span></h2>
   <p>Explore the materials behind our tableware collections and discover thoughtfully sourced solutions for global businesses.</p>
   <button className="materialAction" aria-haspopup="dialog" onClick={()=>{setCopied(false);dialog.current.showModal()}}>Explore Our Materials <span>→</span></button>
  </div>
  <div className="materialCenter">
   <div className="textureFrame" aria-hidden="true">
    <div key={index} className={'materialTexture '+current.detail}/>
    <div className="rimLight"/>
   </div>
   <div className="materialSlot"><div className="wareShadow"/></div>
   <div className="materialCaption" aria-live="polite"><div key={index}>
    <h3>{current.name}</h3><p>{current.note}</p><span className="illustration">Illustrative tableware detail</span>
   </div></div>
  </div>
  <div className="materialPicker" role="group" aria-label="Choose a tableware material">
   <div className="craftKicker">Select a material</div>
   <div className="materialChoices">
    <i style={{transform:'translateY('+index*100+'%)'}}/>
    {materials.map((m,i)=><button key={m.name} onClick={()=>choose(i)} aria-pressed={index===i}>
     <span aria-hidden="true" className={'sample '+m.detail}/>
     <span className="materialLabel">{m.name}<span>{m.hint}</span></span><span className="materialArrow">↗</span>
    </button>)}
   </div>
   <button className="toCraft" onClick={()=>controller.current.visit(2,true)}>← Indian Handicrafts</button>
  </div>
 </section>
 <svg className="sizeRings" viewBox="0 0 240 240" aria-hidden="true">
  <circle cx="120" cy="120" r="103"/><circle cx="120" cy="120" r="114" strokeDasharray="1 4"/>
  {[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+' 120 120)'} d="M120 0v16"/>)}
 </svg>
 {createPortal(<dialog className="craftDialog materialDialog" ref={dialog} aria-labelledby="rangeTitle" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div><button aria-label="Close" className="closeDialog" onClick={()=>dialog.current.close()}>×</button>
   <small>Tableware collections</small><h2 id="rangeTitle">{current.line}</h2>
   <div className="rangeOptions">{materials.map((m,i)=><button key={m.name} aria-pressed={index===i} onClick={()=>choose(i)}>{m.name}</button>)}</div>
   <p>Request specifications for your chosen collection. Copy the draft or add the recipient in your email app before sending.</p>
   <textarea ref={draft} key={index} aria-label="Product enquiry draft" defaultValue={message} onChange={()=>setCopied(false)}/>
   <div className="craftActions"><button onClick={copy}>{copied?'Copied':'Copy enquiry'}</button>
   <button onClick={()=>{location.href='mailto:?subject='+encodeURIComponent(current.line+' enquiry')+'&body='+encodeURIComponent(draft.current.value)}}>Open email ↗</button></div>
  </div>
 </dialog>,document.body)}
 </>
}
