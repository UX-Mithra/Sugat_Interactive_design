import React,{useState,useRef,useEffect} from 'react'
import './header.css'

const links={
 'Sal leaf tableware':'tableware','Bagasse tableware':'tableware','Herbal powders':null,
 'Indian spices':'spices',Handicrafts:'handicrafts','Our story':null,Gallery:null,Blogs:null
}
const icons={
 WhatsApp:<><path d="M4.1 16.6a9.4 9.4 0 1 1 3.5 3.5L3 21.4z"/><path fill="currentColor" stroke="none" d="M8 6.8q.8-.5 1.4.4l1.1 2.4q.2.5-1 1.7 1.1 2.4 3.8 3.6l1.4-1.5 2.9 1.4q.5 2.4-2.4 2.8-5.7-.8-8.3-7.2Q6.2 8.2 8 6.8"/></>,
 'Book a call':<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4m10-4v4M3 9h18M9 15l2 2 4-4"/></>,
 'Enquiry list':<><rect x="4" y="3" width="16" height="19" rx="2"/><path d="M9 2h6M9 10h6m-6 4h6m-6 4h3"/></>,
 Search:<><circle cx="10.4" cy="10.4" r="7.4"/><path d="m16 16 6 6"/></>,
 Cart:<><path d="M2 3h3l3 13h12l2-9H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="19" cy="20" r="1.4"/></>,
 Menu:<path d="M2 5h20M2 12h20M2 19h20"/>,
 Close:<path d="m5 5 14 14M5 19 19 5"/>
}
function Icon({name}){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}
export default function Header(){
 const [panel,setPanel]=useState(''),[query,setQuery]=useState('')
 const root=useRef(),search=useRef(),trigger=useRef()
 useEffect(()=>{
  if(!panel)return
  if(panel==='Search')search.current.focus()
  function dismiss(e){
   if(e.key==='Escape'){setPanel('');trigger.current?.focus()}
   if(e.type==='pointerdown'&&!root.current.contains(e.target))setPanel('')
  }
  document.addEventListener('keydown',dismiss)
  document.addEventListener('pointerdown',dismiss)
  return ()=>{document.removeEventListener('keydown',dismiss);document.removeEventListener('pointerdown',dismiss)}
 },[panel])
 function choose(name,event){
  if(!panel||!event.target.closest('.navPanel'))trigger.current=event.currentTarget
  setQuery('')
  if(['Our story','Indian spices','Herbal powders'].includes(name)){
   setPanel('')
   const story=document.getElementById(name==='Our story'?'our-story':'spice-collection')
   story.focus({preventScroll:true})
   story.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   return
  }
  if(name==='Enquiry list'){setPanel('');window.dispatchEvent(new Event('sugat-list'));return}
  if(links[name]){
   setPanel('')
   if(links[name]==='tableware'){window.dispatchEvent(new CustomEvent('open-material',{detail:name.startsWith('Sal')?0:1}));return}
   if(links[name]==='handicrafts'){window.dispatchEvent(new Event('open-crafts'));return}
   document.getElementById(links[name]).focus({preventScroll:true})
   window.scrollTo(0,0)
  }else setPanel(panel===name?'':name)
 }
 const nav=name=><button key={name} onClick={e=>choose(name,e)}>{name}</button>
 const matches=Object.keys(links).filter(n=>n.toLowerCase().includes(query.toLowerCase().trim()))
 const messages={Cart:'Your cart is empty.','Enquiry list':'Your enquiry list is empty.',WhatsApp:'WhatsApp contact is not available yet.','Book a call':'Call scheduling is not available yet.'}
 return <header ref={root} className="siteHeader">
  <a className="brand" href="#home" onClick={()=>setPanel('')}><span className="seal"><img alt="" src="/sugat.png"/></span><span>Sugat<b>Since 1967</b></span></a>
  <nav aria-label="Main">{Object.keys(links).map(nav)}</nav>
  <div className="tools">{Object.keys(icons).slice(0,-1).map(name=><button key={name} aria-label={name} aria-expanded={panel===name} onClick={e=>choose(name,e)}><Icon name={name}/>{name==='Book a call'&&name}</button>)}</div>
  {panel&&<div className="navPanel" role="region" aria-label={panel}>
   <div className="panelTitle">{panel}<button aria-label="Close" onClick={()=>{setPanel('');trigger.current?.focus()}}><Icon name="Close"/></button></div>
   {panel==='Menu'?Object.keys(links).concat(['WhatsApp','Book a call','Enquiry list']).map(nav):
    panel==='Search'?<><input ref={search} type="search" placeholder="Search Sugat" aria-label="Search Sugat" value={query} onChange={e=>setQuery(e.target.value)}/>{matches.length?matches.map(nav):'No matches found.'}</>:
    messages[panel]||panel+' is coming soon.'}
  </div>}
 </header>
}
