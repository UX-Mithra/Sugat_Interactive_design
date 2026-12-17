import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {flushSync,createPortal} from 'react-dom'
import gsap from 'gsap'
import {Flip} from 'gsap/Flip'
import {categories,products} from './products'
import './catalogue.css'
import Orders from './Orders'
import {useCatalogueExit} from './useCatalogueExit'
gsap.registerPlugin(Flip)
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const storageKey='sugat-inquiry'
function readList(){
 try{return products.filter(p=>JSON.parse(localStorage.getItem(storageKey)||'[]').includes(p.id)).map(p=>p.id)}catch{return []}
}
export default function Catalogue({controller}){
 const [filter,setFilter]=useState(0),[full,setFull]=useState(false)
 const [product,setProduct]=useState(null),[mode,setMode]=useState(''),[alt,setAlt]=useState(false)
 const [bagasse,setBagasse]=useState(false),[lastProduct,setLastProduct]=useState('')
 const [saved,setSaved]=useState(readList),[copied,setCopied]=useState(false)
 const grid=useRef(),dialog=useRef(),origin=useRef(),tabs=useRef(),draft=useRef(),animation=useRef()
 const listed=products.filter(p=>saved.includes(p.id))
 const ordered=bagasse?[...products.slice(4,8),...products.slice(0,4),...products.slice(8)]:products
 const visible=filter?ordered.filter(p=>p.category===categories[filter]):full?ordered:ordered.filter((_,i)=>i<4||i>=8&&i<12||i>=17&&i<21)
 const included=product&&saved.includes(product.id)
 const featured=visible.find(p=>p.id===lastProduct)||visible[visible.length-1]
 useCatalogueExit(grid,featured,filter,full,bagasse)
 useEffect(()=>{
  const main=document.querySelector('.journey main')
  const observer=new MutationObserver(()=>setBagasse(main.dataset.material==='bagasse'))
  observer.observe(main,{attributes:true,attributeFilter:['data-material']})
  return ()=>observer.disconnect()
 },[])
 function toggle(id){
  const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
  setSaved(next)
  try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{}
 }
 function select(i,expand=false){
  animation.current?.progress(1)
  const cards=[...grid.current.children]
  const state=Flip.getState(cards)
  flushSync(()=>{setFilter(i);setFull(expand)})
  if(!reduced())animation.current=Flip.from(state,{duration:.5,ease:'power2.inOut',absoluteOnLeave:true,scale:true,
   onEnter:els=>gsap.fromTo(els,{opacity:0,y:20},{opacity:1,y:0,duration:.36,clearProps:'opacity,transform'}),
   onLeave:els=>gsap.to(els,{opacity:0,scale:.92,duration:.22,clearProps:'opacity,transform'})})
  if(expand)tabs.current.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'})
 }
 useLayoutEffect(()=>{
  const el=tabs.current,mark=el.querySelector('i')
  function place(){
   const tab=el.querySelector('[aria-pressed=true]')
   mark.style.width=tab.offsetWidth+'px';mark.style.transform='translateX('+tab.offsetLeft+'px)'
  }
  place()
  const observer=new ResizeObserver(place);observer.observe(el)
  return ()=>observer.disconnect()
 },[filter])
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}
  }),{rootMargin:'100px'})
  for(const card of grid.current.children)observer.observe(card)
  return ()=>observer.disconnect()
 },[])
 function open(item,button){
  origin.current=button
  const image=item?grid.current.querySelector('[data-id="'+item.id+'"] img'):null
  const from=image?.getBoundingClientRect()
  flushSync(()=>{setProduct(item);setMode(item?'details':'list');setAlt(false);setCopied(false)})
  dialog.current.showModal()
  if(item){
   setLastProduct(item.id)
   const target=dialog.current.querySelector('.detailPhoto')
   image.style.visibility='hidden'

   fly(target,from,false)
  }
 }
 function fly(target,from,back){
  if(reduced()||!from)return
  const to=target.getBoundingClientRect()
  const start='translate('+(from.x+from.width/2-to.x-to.width/2)+'px,'+(from.y+from.height/2-to.y-to.height/2)+'px) scale('+Math.min(from.width/to.width,from.height/to.height)+')'
  // Keep the travelling image outside the drawer's scroll clip.
  const holder=target.parentElement
  holder.style.height=holder.offsetHeight+'px'
  Object.assign(target.style,{position:'fixed',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',zIndex:2})
  const motion=target.animate([{transform:start},{transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.75,.28,1)',direction:back?'reverse':'normal',fill:'both'})
  function restore(){
   target.removeAttribute('style')
   holder.style.height=''
  }
  motion.oncancel=restore
  if(!back)motion.onfinish=restore
  return motion
 }
 async function close(){
  const el=origin.current,img=product?grid.current.querySelector('[data-id="'+product.id+'"] img'):null,target=dialog.current.querySelector('.detailPhoto')
  if(img&&target){
   target.getAnimations().forEach(a=>{a.oncancel=null;a.cancel()})
   target.removeAttribute('style')
   target.parentElement.style.height=''
   target.src=product.src
   const motion=fly(target,img.getBoundingClientRect(),true)
   if(motion)await motion.finished.catch(()=>{})
  }
  if(img)img.style.visibility=''
  if(target){
   target.removeAttribute('style')
   target.parentElement.style.height=''
  }
  dialog.current.close();setProduct(null);setMode('');el?.focus({preventScroll:true})
 }
 useEffect(()=>{
  const show=()=>open(null,document.querySelector('.tools [aria-label="Enquiry list"]')||document.activeElement)
  window.addEventListener('sugat-list',show)
  return ()=>window.removeEventListener('sugat-list',show)
 },[])
 const items=product?[product]:listed
 const message='Hello Sugat Traders,\n\nI would like to request a '+mode+' for the following products.\n\n'+items.map(p=>'• '+p.name+' ('+p.category+')').join('\n')+'\n\nPlease confirm specifications, availability, packaging, minimum order quantities and export pricing.\n\nThank you.'
 return <section className="catalogue" aria-labelledby="catHeading" id="collections">
  <div className="catInner">
   <div className="catHero">
    <div className="catWords">
     <div className="craftKicker">Our product collections</div>
     <h2 id="catHeading"><span><b>Thoughtfully sourced.</b></span> <span><em>Made to be discovered.</em></span></h2>
     <p>Explore our collection of tableware, authentic Indian spices and traditional handicrafts for global trade buyers.</p>
     <button className="catalogueLink" onClick={()=>select(0,!full)}>{full?'View Featured Products':'View Full Catalogue'} <span>→</span></button>
    </div>
    <div className="catDestination" aria-hidden="true"/>
   </div>
   <div className="catBar">
    <div className="catTabs" ref={tabs} role="group" aria-label="Filter products">
     {categories.map((name,i)=><button key={name} aria-pressed={filter===i} onClick={()=>select(i,i===0)}>{name}</button>)}<i/>
    </div>
    <span role="status">{visible.length} products</span>
    <button className="listLink" onClick={e=>open(null,e.currentTarget)}>Inquiry ({saved.length})</button>
   </div>
   <div className="catGrid" ref={grid}>
    {ordered.map((item,i)=><button key={item.id} className="catCard" data-id={item.id} data-category={item.category} hidden={!visible.includes(item)} onClick={e=>open(item,e.currentTarget)} aria-haspopup="dialog">
     <span className="catSurface"><span className="catPath"><span className="catLift"><img src={item.src} alt="" loading={i<4?'eager':'lazy'} decoding="async"/></span></span></span>
     <span className="catInfo"><span>{item.category}</span><strong>{item.name}</strong><i aria-hidden="true">↗</i><span className="catMore">View details</span></span>
    </button>)}
   </div>
   {!visible.length&&<p>No products match this category.</p>}
   <div className="catFocus" data-product={featured.id}>
    <div className="catLanding" aria-hidden="true"/>
    <div><div className="craftKicker">{featured.category}</div><h3>{featured.name}</h3>
     <button onClick={e=>open(featured,e.currentTarget)}>View details <span>↗</span></button></div>
   </div>
   <div className="catEnd"><button onClick={()=>controller.current.catalogue()}>↑ Back to collections</button><button onClick={e=>open(null,e.currentTarget)}>Review inquiry ({saved.length}) →</button></div>
  </div>
  <Orders source={featured} selection={lastProduct} grid={grid}/>
  {createPortal(<dialog className="catDialog" ref={dialog} aria-labelledby="catTitle" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
   <div className="catSheet">
    <button className="catClose" aria-label="Close details" onClick={close}>×</button>
    {product&&<div className="detailMedia"><img className="detailPhoto" src={alt?product.alternate:product.src} alt={product.name}/>{product.alternate&&<button onClick={()=>setAlt(!alt)}>{alt?'Original view':'Alternate view'} ↗</button>}</div>}
    <div className="catBody">
     <div className="craftKicker">{product?.category||'Sugat Traders'}</div>
     <h2 id="catTitle">{product?.name||'Your inquiry'}</h2>
     {mode==='details'||mode==='list'?<>
      {product?<p>{product.description}</p>:listed.length?listed.map(p=><button className="removeItem" key={p.id} onClick={()=>toggle(p.id)}>{p.name}<span>Remove</span></button>):<p>Open a product and select “Add to Inquiry” to save it here.</p>}
      {product&&<button className="saveProduct" aria-pressed={included} onClick={()=>toggle(product.id)}>{included?'✓ Added to Inquiry · Remove':'+ Add to Inquiry'}</button>}
      {!!items.length&&<div className="catButtons">{['sample','quote'].map(type=><button key={type} onClick={()=>{setMode(type);setCopied(false)}}>Request a {type==='sample'?'Sample':'Quote'}</button>)}</div>}
     </>:<>
      <button className="saveProduct" onClick={()=>setMode(product?'details':'list')}>← Back</button>
      <p>Copy this {mode} request or add the recipient in your email app.</p>
      <textarea aria-label="Inquiry draft" ref={draft} defaultValue={message} onChange={()=>setCopied(false)}/>
      <div className="catButtons"><button onClick={async()=>{try{await navigator.clipboard.writeText(draft.current.value);setCopied(true)}catch{draft.current.select()}}}>{copied?'Copied':'Copy inquiry'}</button>
      <button onClick={()=>location.href='mailto:?subject='+encodeURIComponent('Sugat Traders '+mode+' request')+'&body='+encodeURIComponent(draft.current.value)}>Open email ↗</button></div>
     </>}
    </div>
   </div>
  </dialog>,document.body)}
 </section>
}
